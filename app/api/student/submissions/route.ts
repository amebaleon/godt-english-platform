import { NextResponse } from "next/server";
import { gradeSubmission } from "@/lib/grading";
import { submissionSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getAuthContext } from "@/lib/auth";
import { getServiceSupabase } from "@/lib/supabase/server";

async function canSubmitAssignment(assignmentId: string, studentId: string) {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return false;
  }

  const { data: direct } = await supabase
    .from("assignment_targets")
    .select("assignment_id")
    .eq("assignment_id", assignmentId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (direct) {
    return true;
  }

  const { data: memberships } = await supabase
    .from("class_members")
    .select("class_id")
    .eq("student_id", studentId)
    .eq("status", "active");

  const classIds = (memberships ?? []).map((membership) => membership.class_id);
  if (classIds.length === 0) {
    return false;
  }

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
  const limit = Number(process.env.SUBMISSION_RATE_LIMIT_PER_MINUTE ?? 60);
  const rate = checkRateLimit({ key: `submission:${ip}`, limit, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const body = await request.json().catch(() => null);
  const parsed = submissionSchema.safeParse(body);

  if (!parsed.success || !/^[0-9a-f-]{36}$/i.test(parsed.data?.assignmentId ?? "")) {
    return NextResponse.json({ error: "invalid_submission" }, { status: 400 });
  }

  const auth = await getAuthContext();
  const supabase = getServiceSupabase();

  if (auth?.profile?.role !== "student" || !supabase) {
    return NextResponse.json({ error: "login_required" }, { status: 401 });
  }

  if (!(await canSubmitAssignment(parsed.data.assignmentId, auth.user.id))) {
    return NextResponse.json({ error: "assignment_not_assigned" }, { status: 403 });
  }

  const { data: assignment } = await supabase.from("assignments").select("id, test_id").eq("id", parsed.data.assignmentId).maybeSingle();

  if (!assignment) {
    return NextResponse.json({ error: "assignment_not_found" }, { status: 404 });
  }

  const { data: questions } = await supabase.from("questions").select("id, answer_index").eq("test_id", assignment.test_id);
  const correct = Object.fromEntries((questions ?? []).map((question) => [question.id, question.answer_index ?? 0]));

  if (Object.keys(correct).length === 0) {
    return NextResponse.json({ error: "questions_not_found" }, { status: 404 });
  }

  const result = gradeSubmission(correct, parsed.data.answers);
  const { data: submission } = await supabase
    .from("submissions")
    .upsert(
      {
        assignment_id: parsed.data.assignmentId,
        student_id: auth.user.id,
        status: "submitted",
        score: result.score,
        submitted_at: new Date().toISOString()
      },
      { onConflict: "assignment_id,student_id" }
    )
    .select("id")
    .single();

  if (submission) {
    await supabase.from("submission_answers").upsert(
      parsed.data.answers.map((answer) => ({
        submission_id: submission.id,
        question_id: answer.questionId,
        selected_index: answer.selectedIndex,
        is_correct: correct[answer.questionId] === answer.selectedIndex,
        updated_at: new Date().toISOString()
      })),
      { onConflict: "submission_id,question_id" }
    );
  }

  return NextResponse.json({
    ok: true,
    assignmentId: parsed.data.assignmentId,
    result
  });
}
