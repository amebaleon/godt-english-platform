import { ClipboardCheck, Headphones, Target, TrendingUp } from "lucide-react";
import { StatGrid } from "@/components/StatGrid";
import { getAuthContext } from "@/lib/auth";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function StudentStatsPage() {
  const auth = await getAuthContext();
  const supabase = getServiceSupabase();

  const [submissions, shadowing] =
    auth?.profile?.role === "student" && supabase
      ? await Promise.all([
          supabase.from("submissions").select("id, score").eq("student_id", auth.user.id),
          supabase.from("shadowing_attempts").select("similarity").eq("student_id", auth.user.id)
        ])
      : [{ data: [] }, { data: [] }];

  const submissionIds = ((submissions.data ?? []) as { id: string }[]).map((submission) => submission.id);
  const wrongAnswerCount =
    auth?.profile?.role === "student" && supabase && submissionIds.length > 0
      ? (await supabase.from("submission_answers").select("id", { count: "exact", head: true }).eq("is_correct", false).in("submission_id", submissionIds)).count ?? 0
      : 0;

  const scores = ((submissions.data ?? []) as { score: number | null }[]).map((item) => item.score).filter((score): score is number => typeof score === "number");
  const shadowScores = ((shadowing.data ?? []) as { similarity: number | null }[]).map((item) => item.similarity).filter((score): score is number => typeof score === "number");
  const average = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
  const shadowAverage = shadowScores.length ? Math.round(shadowScores.reduce((sum, score) => sum + score, 0) / shadowScores.length) : 0;

  const metrics = [
    { label: "평균 점수", value: `${average}점`, note: "제출한 과제 기준", icon: TrendingUp },
    { label: "완료 과제", value: `${scores.length}개`, note: "실제 제출 수", icon: ClipboardCheck },
    { label: "오답 문항", value: `${wrongAnswerCount}개`, note: "복습 대상", icon: Target },
    { label: "쉐도잉 평균", value: `${shadowAverage}%`, note: "연습 기록 기준", icon: Headphones }
  ];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">학습 기록</span>
          <h1>내 제출과 복습 기록</h1>
        </div>
      </div>
      <StatGrid items={metrics} />
    </>
  );
}
