import Link from "next/link";
import { Headphones } from "lucide-react";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AssignmentRow = {
  id: string;
  title: string;
  due_at: string | null;
  settings: Record<string, unknown>;
  tests: { title: string; question_count: number } | { title: string; question_count: number }[] | null;
};

function firstJoin<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

async function loadAssignments(studentId: string, staff: boolean) {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return [];
  }

  if (staff) {
    const { data } = await supabase
      .from("assignments")
      .select("id, title, due_at, settings, tests(title, question_count)")
      .order("created_at", { ascending: false })
      .limit(50);
    return (data ?? []) as AssignmentRow[];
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
    .select("id, title, due_at, settings, tests(title, question_count)")
    .in("id", assignmentIds)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data ?? []) as AssignmentRow[];
}

export default async function StudentAssignmentsPage() {
  const auth = await getAuthContext();
  const rows = auth ? await loadAssignments(auth.user.id, isStaffRole(auth.profile?.role)) : [];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">과제 목록</span>
          <h1>배정된 듣기 과제</h1>
          <p className="muted">과제를 열어 음원을 듣고 OMR 답안을 제출합니다.</p>
        </div>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>과제</th>
              <th>듣기 자료</th>
              <th>마감</th>
              <th>문항</th>
              <th>작업</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((assignment) => {
              const test = firstJoin(assignment.tests);
              return (
                <tr key={assignment.id}>
                  <td>
                    <strong>{assignment.title}</strong>
                  </td>
                  <td>{test?.title ?? "듣기 자료 없음"}</td>
                  <td>{assignment.due_at ? new Date(assignment.due_at).toLocaleString("ko-KR") : "마감 없음"}</td>
                  <td>{test?.question_count ?? "-"}</td>
                  <td>
                    <Link className="btn" href={`/student/assignments/${assignment.id}`}>
                      <Headphones size={18} /> 듣기 풀기
                    </Link>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5}>아직 배정된 듣기 과제가 없습니다.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
