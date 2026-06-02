import { notFound, redirect } from "next/navigation";
import { AssignmentWorkspace } from "@/components/AssignmentWorkspace";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function canAccessAssignment(assignmentId: string, userId: string, staff: boolean) {
  if (staff) {
    return true;
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return false;
  }

  const { data: direct } = await supabase
    .from("assignment_targets")
    .select("assignment_id")
    .eq("assignment_id", assignmentId)
    .eq("student_id", userId)
    .maybeSingle();

  if (direct) {
    return true;
  }

  const { data: memberships } = await supabase
    .from("class_members")
    .select("class_id")
    .eq("student_id", userId)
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

export default async function AssignmentSolvePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await getAuthContext();

  if (!auth) {
    redirect(`/login?next=/student/assignments/${id}`);
  }

  const supabase = getServiceSupabase();
  if (!supabase || !(await canAccessAssignment(id, auth.user.id, isStaffRole(auth.profile?.role)))) {
    notFound();
  }

  const { data: assignment } = await supabase
    .from("assignments")
    .select("id, title, test_id, tests(title)")
    .eq("id", id)
    .maybeSingle();

  if (!assignment) {
    notFound();
  }

  const testId = assignment.test_id as string;
  const [{ data: dbQuestions }, { data: files }] = await Promise.all([
    supabase.from("questions").select("id, number, answer_index, scripts(id, text)").eq("test_id", testId).order("number"),
    supabase.from("test_files").select("file_type, storage_path").eq("test_id", testId)
  ]);

  const questions = ((dbQuestions ?? []) as unknown as {
    id: string;
    number: number;
    answer_index: number | null;
    scripts: { id: string; text: string }[] | { id: string; text: string } | null;
  }[]).map((question) => {
    const scriptRow = Array.isArray(question.scripts) ? question.scripts[0] : question.scripts;
    return {
      id: question.id,
      number: question.number,
      answer: question.answer_index ?? 1,
      prompt: `${question.number}번 문항의 답을 OMR에 표시하세요.`,
      choices: ["1번", "2번", "3번", "4번", "5번"],
      script: scriptRow?.text ?? "제출 후 오답 복습에서 다시 확인합니다.",
      segment: "전체 음원"
    };
  });

  if (questions.length === 0) {
    notFound();
  }

  const paperPath = files?.find((file) => file.file_type === "paper")?.storage_path;
  const audioPath = files?.find((file) => file.file_type === "audio")?.storage_path;

  const [{ data: paper }, { data: audio }] = await Promise.all([
    paperPath ? supabase.storage.from("test-originals").createSignedUrl(paperPath, 60 * 30) : Promise.resolve({ data: null }),
    audioPath ? supabase.storage.from("test-audio").createSignedUrl(audioPath, 60 * 30) : Promise.resolve({ data: null })
  ]);

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">듣기 테스트</span>
          <h1>{assignment.title}</h1>
          <p className="muted">답을 선택하면 다음 문항으로 이동하고, 제출하면 즉시 채점합니다.</p>
        </div>
      </div>
      <AssignmentWorkspace assignmentId={id} title={assignment.title} questions={questions} paperUrl={paper?.signedUrl ?? null} audioUrl={audio?.signedUrl ?? null} />
    </>
  );
}
