import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";

const createTestSchema = z.object({
  title: z.string().min(2).max(120),
  level: z.string().max(40).optional(),
  questionCount: z.number().int().min(1).max(100),
  answerKey: z.string().max(500).optional()
});

function parseAnswerKey(value: string | undefined, count: number) {
  const answers = (value ?? "")
    .split(/[\s,]+/)
    .map((item) => Number(item))
    .filter((item) => Number.isInteger(item) && item >= 1 && item <= 5);

  return Array.from({ length: count }, (_, index) => answers[index] ?? null);
}

function getFile(formData: FormData, key: string) {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-tests:${ip}`, limit: 20, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }

  const paper = getFile(formData, "paper");
  const audio = getFile(formData, "audio");

  const parsed = createTestSchema.safeParse({
    title: formData.get("title"),
    level: formData.get("level") || undefined,
    questionCount: Number(formData.get("questionCount")),
    answerKey: String(formData.get("answerKey") ?? "")
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_test", issues: parsed.error.flatten() }, { status: 400 });
  }

  if (!paper || !paper.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "paper_pdf_required" }, { status: 400 });
  }

  if (!audio || !audio.type.startsWith("audio/")) {
    return NextResponse.json({ error: "single_audio_required" }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { data: test, error: testError } = await supabase
    .from("tests")
    .insert({
      title: parsed.data.title,
      level: parsed.data.level ?? null,
      question_count: parsed.data.questionCount,
      status: "ready",
      created_by: auth.user.id
    })
    .select("id, title, level, question_count, status")
    .single();

  if (testError || !test) {
    return NextResponse.json({ error: "insert_failed" }, { status: 500 });
  }

  const paperPath = `${test.id}/paper-${Date.now()}-${paper.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const audioPath = `${test.id}/audio-${Date.now()}-${audio.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  const [{ error: paperError }, { error: audioError }] = await Promise.all([
    supabase.storage.from("test-originals").upload(paperPath, paper, { contentType: paper.type || "application/pdf", upsert: false }),
    supabase.storage.from("test-audio").upload(audioPath, audio, { contentType: audio.type, upsert: false })
  ]);

  if (paperError || audioError) {
    await supabase.from("tests").delete().eq("id", test.id);
    return NextResponse.json({ error: "file_upload_failed" }, { status: 500 });
  }

  const answers = parseAnswerKey(parsed.data.answerKey, parsed.data.questionCount);
  const questions = answers.map((answer, index) => ({
    test_id: test.id,
    number: index + 1,
    answer_index: answer,
    points: 1,
    status: "active"
  }));

  const { data: insertedQuestions, error: questionError } = await supabase.from("questions").insert(questions).select("id, number");
  const { error: filesError } = await supabase.from("test_files").insert([
    { test_id: test.id, file_type: "paper", storage_path: paperPath, mime_type: paper.type || "application/pdf" },
    { test_id: test.id, file_type: "audio", storage_path: audioPath, mime_type: audio.type }
  ]);

  if (questionError || filesError) {
    await supabase.from("tests").delete().eq("id", test.id);
    return NextResponse.json({ error: "test_finalize_failed" }, { status: 500 });
  }

  const scripts = (insertedQuestions ?? [])
    .map((question) => ({
      question_id: question.id,
      text: String(formData.get(`script_${question.number}`) ?? "").trim()
    }))
    .filter((script) => script.text.length > 0);

  if (scripts.length > 0) {
    const { error: scriptsError } = await supabase.from("scripts").insert(scripts);
    if (scriptsError) {
      await supabase.from("tests").delete().eq("id", test.id);
      return NextResponse.json({ error: "scripts_create_failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, test });
}
