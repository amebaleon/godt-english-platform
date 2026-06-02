import Link from "next/link";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const supabase = getServiceSupabase();
  const { data: posts } = supabase
    ? await supabase
        .from("blog_posts")
        .select("title, slug, excerpt, published_at")
        .eq("status", "published")
        .eq("visibility", "public")
        .order("published_at", { ascending: false })
        .limit(20)
    : { data: [] };

  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">영어 학습 노트</span>
          <h1>듣기와 내신 공부를 집에서도 이어갈 수 있도록</h1>
          <p>수업에서 자주 나오는 질문, 학년별 공부법, 시험 전 점검 포인트를 차분히 정리해 둡니다.</p>
        </div>
      </section>
      <section className="section">
        <div className="container grid three">
          {(posts ?? []).map((post) => (
            <article className="card" key={post.slug}>
              <span className="tag">{post.published_at ? new Date(post.published_at).toLocaleDateString("ko-KR") : "학습 글"}</span>
              <h2>{post.title}</h2>
              <p className="muted">{post.excerpt}</p>
              <Link className="btn" href={`/blog/${post.slug}`}>
                자세히 읽기
              </Link>
            </article>
          ))}
          {(posts ?? []).length === 0 ? (
            <div className="panel card">
              <h2>곧 학습 글을 올릴 예정입니다</h2>
              <p className="muted">듣기 공부법과 시험 대비 안내를 준비하고 있습니다.</p>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
