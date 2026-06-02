import { NextResponse } from "next/server";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";

type TestFile = {
  file_type: string;
  storage_path: string;
};

function bucketFor(fileType: string) {
  return fileType === "audio" ? "test-audio" : "test-originals";
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-test-delete:${ip}`, limit: 20, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const [{ data: files }, { data: assignments }] = await Promise.all([
    supabase.from("test_files").select("file_type, storage_path").eq("test_id", id),
    supabase.from("assignments").select("id").eq("test_id", id)
  ]);

  const assignmentIds = (assignments ?? []).map((assignment) => assignment.id);
  if (assignmentIds.length > 0) {
    const { data: submissions } = await supabase.from("submissions").select("id").in("assignment_id", assignmentIds);
    const submissionIds = (submissions ?? []).map((submission) => submission.id);

    if (submissionIds.length > 0) {
      await supabase.from("submission_answers").delete().in("submission_id", submissionIds);
    }

    await supabase.from("submissions").delete().in("assignment_id", assignmentIds);
    await supabase.from("wrong_question_reviews").delete().in("assignment_id", assignmentIds);
    await supabase.from("assignment_targets").delete().in("assignment_id", assignmentIds);
    await supabase.from("assignments").delete().in("id", assignmentIds);
  }

  const { error } = await supabase.from("tests").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "test_delete_failed" }, { status: 500 });
  }

  const byBucket = ((files ?? []) as TestFile[]).reduce<Record<string, string[]>>((acc, file) => {
    const bucket = bucketFor(file.file_type);
    acc[bucket] = [...(acc[bucket] ?? []), file.storage_path];
    return acc;
  }, {});

  await Promise.all(
    Object.entries(byBucket).map(([bucket, paths]) => (paths.length > 0 ? supabase.storage.from(bucket).remove(paths) : null))
  );

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
