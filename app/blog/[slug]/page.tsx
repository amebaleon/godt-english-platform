import { notFound } from "next/navigation";
import { markdownToHtml } from "@/lib/markdown";
import { getServiceSupabase } from "@/lib/supabase/server";

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = getServiceSupabase();

  if (!supabase) {
    notFound();
  }

  const { data: post } = await supabase
    .from("blog_posts")
    .select("title, excerpt, body, published_at")
    .eq("slug", slug)
    .eq("status", "published")
    .eq("visibility", "public")
    .maybeSingle();

  if (!post) {
    notFound();
  }

  return (
    <main>
      <article className="section">
        <div className="container readable">
          <span className="eyebrow">{post.published_at ? new Date(post.published_at).toLocaleDateString("ko-KR") : "블로그"}</span>
          <h1>{post.title}</h1>
          <p className="lead">{post.excerpt}</p>
          <div className="panel card blog-body" dangerouslySetInnerHTML={{ __html: markdownToHtml(post.body as string) }} />
        </div>
      </article>
    </main>
  );
}
