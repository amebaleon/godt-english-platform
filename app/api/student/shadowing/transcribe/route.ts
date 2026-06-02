import { NextResponse } from "next/server";
import { compareShadowing } from "@/lib/grading";
import { getAuthContext } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";

function getFile(formData: FormData, key: string) {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

async function canAccessAssignment(assignmentId: string, studentId: string) {
  const supabase = getServiceSupabase();
  if (!supabase) return false;

  const { data: direct } = await supabase
    .from("assignment_targets")
    .select("assignment_id")
    .eq("assignment_id", assignmentId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (direct) return true;

  const { data: memberships } = await supabase.from("class_members").select("class_id").eq("student_id", studentId).eq("status", "active");
  const classIds = (memberships ?? []).map((membership) => membership.class_id);
  if (classIds.length === 0) return false;

  const { data: classTarget } = await supabase
    .from("assignment_targets")
    .select("assignment_id")
    .eq("assignment_id", assignmentId)
    .in("class_id", classIds)
    .maybeSingle();

  return Boolean(classTarget);
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = Number(process.env.SHADOWING_RATE_LIMIT_PER_MINUTE ?? 20);
  const rate = checkRateLimit({ key: `shadowing-transcribe:${ip}`, limit, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  const supabase = getServiceSupabase();
  if (auth?.profile?.role !== "student" || !supabase) {
    return NextResponse.json({ error: "login_required" }, { status: 401 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "openai_not_configured" }, { status: 500 });
  }

  const formData = await request.formData().catch(() => null);
  const audio = formData ? getFile(formData, "audio") : null;
  const assignmentId = String(formData?.get("assignmentId") ?? "");
  const questionId = String(formData?.get("questionId") ?? "");
  const script = String(formData?.get("script") ?? "").trim();

  if (!audio || !assignmentId || !questionId || script.length < 3 || audio.size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "invalid_shadowing_audio" }, { status: 400 });
  }

  if (!(await canAccessAssignment(assignmentId, auth.user.id))) {
    return NextResponse.json({ error: "assignment_not_assigned" }, { status: 403 });
  }

  const openAiForm = new FormData();
  openAiForm.set("model", "whisper-1");
  openAiForm.set("file", audio, audio.name || "shadowing.webm");
  openAiForm.set("language", "en");

  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`
    },
    body: openAiForm
  });

  if (!response.ok) {
    return NextResponse.json({ error: "transcription_failed" }, { status: 502 });
  }

  const transcription = (await response.json()) as { text?: string };
  const recognizedText = transcription.text ?? "";
  const result = compareShadowing(script, recognizedText);
  const { data: scriptRow } = await supabase.from("scripts").select("id").eq("question_id", questionId).maybeSingle();

  await supabase.from("shadowing_attempts").insert({
    student_id: auth.user.id,
    question_id: questionId,
    script_id: scriptRow?.id ?? null,
    recognized_text: recognizedText,
    score: result.score,
    passed: result.passed
  });

  return NextResponse.json({
    ok: true,
    recognizedText,
    ...result
  });
}
