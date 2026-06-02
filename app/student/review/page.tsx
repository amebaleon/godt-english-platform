import { WrongAnswerShadowing } from "@/components/WrongAnswerShadowing";
import { getAuthContext } from "@/lib/auth";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type WrongAnswerRow = {
  id: string;
  selected_index: number | null;
  questions:
    | {
        id: string;
        number: number;
        answer_index: number | null;
        scripts: { text: string } | { text: string }[] | null;
      }
    | {
        id: string;
        number: number;
        answer_index: number | null;
        scripts: { text: string } | { text: string }[] | null;
      }[]
    | null;
  submissions:
    | { assignment_id: string; assignments: { title: string } | { title: string }[] | null }
    | { assignment_id: string; assignments: { title: string } | { title: string }[] | null }[]
    | null;
};

function firstJoin<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export default async function ReviewPage() {
  const auth = await getAuthContext();
  const supabase = getServiceSupabase();
  let data: unknown[] = [];

  if (auth?.profile?.role === "student" && supabase) {
    const { data: submissions } = await supabase.from("submissions").select("id").eq("student_id", auth.user.id);
    const submissionIds = (submissions ?? []).map((submission) => submission.id);
    if (submissionIds.length > 0) {
      const { data: answers } = await supabase
        .from("submission_answers")
        .select("id, selected_index, questions(id, number, answer_index, scripts(text)), submissions(assignment_id, assignments(title))")
        .eq("is_correct", false)
        .in("submission_id", submissionIds)
        .order("updated_at", { ascending: false })
        .limit(20);
      data = answers ?? [];
    }
  }

  const rows = data as unknown as WrongAnswerRow[];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">오답 복습</span>
          <h1>틀린 문항만 다시 듣고 읽습니다</h1>
          <p className="muted">오답 문항에 스크립트가 있으면 다시 읽기 숙제로 녹음하고 자동 채점합니다.</p>
        </div>
      </div>
      <div className="grid three">
        {rows.map((row) => {
          const question = firstJoin(row.questions);
          const submission = firstJoin(row.submissions);
          const assignment = firstJoin(submission?.assignments ?? null);
          const script = firstJoin(question?.scripts ?? null)?.text ?? "";

          return (
            <article className="card" key={row.id}>
              <span className="status-pill orange">복습 필요</span>
              <h2>{question?.number ?? "-"}번</h2>
              <p>{assignment?.title ?? "과제 정보 없음"}</p>
              <p className="muted">내 답: {row.selected_index ?? "-"} · 정답: {question?.answer_index ?? "-"}</p>
              {question?.id && submission?.assignment_id && script ? (
                <WrongAnswerShadowing assignmentId={submission.assignment_id} questionId={question.id} script={script} />
              ) : (
                <p className="muted">이 문항은 아직 다시 읽을 스크립트가 없습니다.</p>
              )}
            </article>
          );
        })}
        {rows.length === 0 ? <p className="muted">아직 복습할 오답이 없습니다.</p> : null}
      </div>
    </>
  );
}
