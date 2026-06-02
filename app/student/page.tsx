import Link from "next/link";
import { Headphones } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AssignmentRow = {
  id: string;
  title: string;
  due_at: string | null;
  tests: { title: string; question_count: number } | { title: string; question_count: number }[] | null;
};

function firstJoin<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

async function loadAssignments(studentId: string) {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return [];
  }

  const { data: memberships } = await supabase
    .from("class_members")
    .select("class_id")
    .eq("student_id", studentId)
    .eq("status", "active");

  const classIds = (memberships ?? []).map((membership) => membership.class_id);
  const targetFilters = [`student_id.eq.${studentId}`];
  if (classIds.length > 0) {
    targetFilters.push(`class_id.in.(${classIds.join(",")})`);
  }

  const { data: targets } = await supabase.from("assignment_targets").select("assignment_id").or(targetFilters.join(","));
  const assignmentIds = [...new Set((targets ?? []).map((target) => target.assignment_id))];
  if (assignmentIds.length === 0) {
    return [];
  }

  const { data } = await supabase
    .from("assignments")
    .select("id, title, due_at, tests(title, question_count)")
    .in("id", assignmentIds)
    .order("created_at", { ascending: false })
    .limit(6);

  return (data ?? []) as AssignmentRow[];
}

export default async function StudentDashboardPage() {
  const auth = await getAuthContext();
  const assignments = auth?.profile?.role === "student" ? await loadAssignments(auth.user.id) : [];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">학생 대시보드</span>
          <h1>오늘 풀어야 할 듣기 과제</h1>
          <p className="muted">선생님이 배정한 실제 과제만 표시됩니다.</p>
        </div>
        <Link className="btn primary" href="/student/assignments">
          전체 과제 보기
        </Link>
      </div>
      <div className="grid three">
        {assignments.map((assignment) => {
          const test = firstJoin(assignment.tests);
          return (
            <article className="card" key={assignment.id}>
              <span className="status-pill orange">배정됨</span>
              <h2>{assignment.title}</h2>
              <p className="muted">듣기 자료: {test?.title ?? "자료 없음"}</p>
              <p className="muted">마감: {assignment.due_at ? new Date(assignment.due_at).toLocaleString("ko-KR") : "마감 없음"}</p>
              <p>{test?.question_count ?? "-"}문항</p>
              <Link className="btn" href={`/student/assignments/${assignment.id}`}>
                <Headphones size={18} /> 풀기
              </Link>
            </article>
          );
        })}
        {assignments.length === 0 ? <p className="muted">아직 배정된 듣기 과제가 없습니다.</p> : null}
      </div>
    </>
  );
}
