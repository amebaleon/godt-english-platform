import { NextResponse } from "next/server";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";
import { blogPostSchema } from "@/lib/validators";
import { createSlug } from "@/lib/slug";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-blog:${ip}`, limit: 30, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = blogPostSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_blog_post", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const slug = parsed.data.slug?.trim() || createSlug(parsed.data.title);

  const { data, error } = await supabase
    .from("blog_posts")
    .upsert({
      title: parsed.data.title,
      slug,
      excerpt: parsed.data.excerpt,
      body: parsed.data.body,
      status: parsed.data.status,
      visibility: parsed.data.visibility,
      author_id: auth.user.id,
      published_at: parsed.data.status === "published" && parsed.data.visibility === "public" ? new Date().toISOString() : null
    }, { onConflict: "slug" })
    .select("id, slug, status, visibility")
    .single();

  if (error) {
    return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, post: data });
}
