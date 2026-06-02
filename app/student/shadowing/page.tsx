import { getAuthContext } from "@/lib/auth";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ScriptRow = {
  id: string;
  text: string;
  questions: { number: number } | { number: number }[] | null;
};

function firstJoin<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export default async function ShadowingPage() {
  const auth = await getAuthContext();
  const supabase = getServiceSupabase();
  const { data } =
    auth?.profile?.role === "student" && supabase
      ? await supabase.from("scripts").select("id, text, questions(number)").order("created_at", { ascending: false }).limit(20)
      : { data: [] };
  const rows = (data ?? []) as unknown as ScriptRow[];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">쉐도잉</span>
          <h1>문장을 듣고 따라 말합니다</h1>
          <p className="muted">듣기 자료에 스크립트가 연결되면 이곳에서 연습할 수 있습니다.</p>
        </div>
      </div>
      <div className="grid three">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <span className="status-pill orange">연습 가능</span>
            <h2>{firstJoin(row.questions)?.number ?? "-"}번 문장</h2>
            <p>{row.text}</p>
          </article>
        ))}
        {rows.length === 0 ? <p className="muted">아직 연습할 스크립트가 없습니다.</p> : null}
      </div>
    </>
  );
}
