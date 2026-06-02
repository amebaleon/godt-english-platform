import { ClipboardCheck, GraduationCap, School, TrendingUp } from "lucide-react";
import { ClassManager } from "@/components/ClassManager";
import { StatGrid } from "@/components/StatGrid";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SubmissionRow = {
  id: string;
  status: string;
  score: number | null;
  submitted_at: string | null;
  profiles: { name: string } | { name: string }[] | null;
  assignments: { title: string } | { title: string }[] | null;
};

function firstJoin<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export default async function AdminClassesPage() {
  const supabase = getServiceSupabase();
  const [classesResult, studentsResult, assignmentsResult, submissionsResult, recentSubmissionsResult] = supabase
    ? await Promise.all([
        supabase.from("classes").select("id, name, description, status").order("created_at", { ascending: false }).limit(100),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student").eq("status", "active"),
        supabase.from("assignments").select("id", { count: "exact", head: true }),
        supabase.from("submissions").select("id", { count: "exact", head: true }).eq("status", "submitted"),
        supabase
          .from("submissions")
          .select("id, status, score, submitted_at, profiles(name), assignments(title)")
          .order("submitted_at", { ascending: false, nullsFirst: false })
          .limit(12)
      ])
    : [{ data: [] }, { count: 0 }, { count: 0 }, { count: 0 }, { data: [] }];

  const classes = classesResult.data ?? [];
  const metrics = [
    { label: "운영 반", value: String(classes.filter((item) => item.status === "active").length), note: "활성 반", icon: School },
    { label: "활성 학생", value: String(studentsResult.count ?? 0), note: "수강 중", icon: GraduationCap },
    { label: "배정 과제", value: String(assignmentsResult.count ?? 0), note: "반 또는 학생에게 공유", icon: ClipboardCheck },
    { label: "제출 완료", value: String(submissionsResult.count ?? 0), note: "실제 제출 기록", icon: TrendingUp }
  ];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">반 관리</span>
          <h1>반 생성, 운영 상태, 제출 현황을 한 화면에서 봅니다</h1>
          <p className="muted">따로 있던 통계와 제출 현황을 이곳으로 합쳤습니다.</p>
        </div>
      </div>
      <StatGrid items={metrics} />
      <section className="section">
        <ClassManager classes={classes as Parameters<typeof ClassManager>[0]["classes"]} />
      </section>
      <section className="section">
        <div className="section-title tight">
          <div>
            <span className="eyebrow">제출 현황</span>
            <h2>최근 제출과 점수</h2>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>학생</th>
                <th>과제</th>
                <th>상태</th>
                <th>점수</th>
                <th>제출 시간</th>
              </tr>
            </thead>
            <tbody>
              {((recentSubmissionsResult.data ?? []) as SubmissionRow[]).map((submission) => (
                <tr key={submission.id}>
                  <td>
                    <strong>{firstJoin(submission.profiles)?.name ?? "학생 정보 없음"}</strong>
                  </td>
                  <td>{firstJoin(submission.assignments)?.title ?? "과제 정보 없음"}</td>
                  <td>{submission.status === "submitted" ? "제출 완료" : submission.status}</td>
                  <td>{submission.score ?? "-"}</td>
                  <td>{submission.submitted_at ? new Date(submission.submitted_at).toLocaleString("ko-KR") : "-"}</td>
                </tr>
              ))}
              {(recentSubmissionsResult.data ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5}>아직 제출 기록이 없습니다. 학생이 듣기 과제를 제출하면 이곳에 표시됩니다.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
