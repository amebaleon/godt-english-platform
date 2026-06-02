import Link from "next/link";
import { ClipboardList, FileAudio, School, Users } from "lucide-react";
import { StatGrid } from "@/components/StatGrid";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type TestRow = {
  id: string;
  title: string;
  status: string;
  question_count: number;
  created_at: string;
};

export default async function AdminDashboardPage() {
  const supabase = getServiceSupabase();
  const [studentCount, classCount, testCount, assignmentCount, recentTests] = supabase
    ? await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student").eq("status", "active"),
        supabase.from("classes").select("id", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("tests").select("id", { count: "exact", head: true }),
        supabase.from("assignments").select("id", { count: "exact", head: true }),
        supabase.from("tests").select("id, title, status, question_count, created_at").order("created_at", { ascending: false }).limit(8)
      ])
    : [{ count: 0 }, { count: 0 }, { count: 0 }, { count: 0 }, { data: [] }];

  const metrics = [
    { label: "재원 학생", value: String(studentCount.count ?? 0), note: "활성 학생", icon: Users },
    { label: "운영 반", value: String(classCount.count ?? 0), note: "활성 반", icon: School },
    { label: "듣기 자료", value: String(testCount.count ?? 0), note: "등록된 PDF/음원 세트", icon: FileAudio },
    { label: "배정 과제", value: String(assignmentCount.count ?? 0), note: "학생 또는 반에 공유됨", icon: ClipboardList }
  ];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">관리자 대시보드</span>
          <h1>오늘 운영 상태를 한눈에 확인합니다</h1>
          <p className="muted">학생, 반, 듣기 자료, 배정 과제 현황을 실제 기록 기준으로 보여줍니다.</p>
        </div>
        <Link className="btn primary" href="/admin/listening">
          듣기 관리
        </Link>
      </div>
      <StatGrid items={metrics} />
      <section className="section">
        <div className="section-title tight">
          <div>
            <span className="eyebrow">최근 듣기 자료</span>
            <h2>바로 배정 가능한 자료</h2>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>듣기 자료</th>
                <th>상태</th>
                <th>문항</th>
                <th>등록일</th>
              </tr>
            </thead>
            <tbody>
              {((recentTests.data ?? []) as TestRow[]).map((test) => (
                <tr key={test.id}>
                  <td>
                    <strong>{test.title}</strong>
                  </td>
                  <td>{test.status === "ready" ? "배정 가능" : test.status}</td>
                  <td>{test.question_count}문항</td>
                  <td>{new Date(test.created_at).toLocaleString("ko-KR")}</td>
                </tr>
              ))}
              {(recentTests.data ?? []).length === 0 ? (
                <tr>
                  <td colSpan={4}>아직 등록된 듣기 자료가 없습니다.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
