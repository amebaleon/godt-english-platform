import Link from "next/link";
import { BlogEditor } from "@/components/BlogEditor";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const supabase = getServiceSupabase();
  const { data: posts } = supabase
    ? await supabase.from("blog_posts").select("id, title, slug, status, visibility, updated_at").order("updated_at", { ascending: false }).limit(20)
    : { data: [] };

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">블로그 작성</span>
          <h1>학원 블로그 글을 보기 좋게 작성합니다</h1>
          <p className="muted">제목, 목록, 굵게, 링크 버튼을 사용해 학습 글을 정리할 수 있습니다.</p>
        </div>
        <Link className="btn" href="/blog">
          공개 블로그 보기
        </Link>
      </div>
      <BlogEditor />
      <section className="section">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>제목</th>
                <th>상태</th>
                <th>공개 범위</th>
                <th>주소</th>
                <th>수정일</th>
              </tr>
            </thead>
            <tbody>
              {(posts ?? []).map((post) => (
                <tr key={post.id}>
                  <td>
                    <strong>{post.title}</strong>
                  </td>
                  <td>{post.status === "published" ? "공개" : "임시 저장"}</td>
                  <td>{post.visibility === "members" ? "회원 공개" : "전체 공개"}</td>
                  <td>/blog/{post.slug}</td>
                  <td>{new Date(post.updated_at).toLocaleString("ko-KR")}</td>
                </tr>
              ))}
              {(posts ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5}>아직 작성한 글이 없습니다.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
