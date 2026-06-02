import { NextResponse } from "next/server";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";
import { assignmentCreateSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-assignments:${ip}`, limit: 40, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = assignmentCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_assignment", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { data: assignment, error: assignmentError } = await supabase
    .from("assignments")
    .insert({
      test_id: parsed.data.testId,
      title: parsed.data.title,
      due_at: parsed.data.dueAt ?? null,
      visible_from: parsed.data.visibleFrom ?? new Date().toISOString(),
      settings: { mode: parsed.data.mode },
      created_by: auth.user.id
    })
    .select("id, title")
    .single();

  if (assignmentError || !assignment) {
    return NextResponse.json({ error: "assignment_create_failed" }, { status: 500 });
  }

  const { error: targetError } = await supabase.from("assignment_targets").insert({
    assignment_id: assignment.id,
    class_id: parsed.data.classId ?? null,
    student_id: parsed.data.studentId ?? null
  });

  if (targetError) {
    await supabase.from("assignments").delete().eq("id", assignment.id);
    return NextResponse.json({ error: "target_create_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, assignment });
}
