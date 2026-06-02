import { NextResponse } from "next/server";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";

function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-blog-image:${ip}`, limit: 20, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const formData = await request.formData().catch(() => null);
  const image = formData?.get("image");

  if (!(image instanceof File) || image.size === 0 || !image.type.startsWith("image/")) {
    return NextResponse.json({ error: "image_required" }, { status: 400 });
  }

  if (image.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "image_too_large" }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const path = `blog/${auth.user.id}/${Date.now()}-${safeName(image.name)}`;
  const { error } = await supabase.storage.from("public-assets").upload(path, image, {
    contentType: image.type,
    upsert: false
  });

  if (error) {
    return NextResponse.json({ error: "upload_failed" }, { status: 500 });
  }

  const { data } = supabase.storage.from("public-assets").getPublicUrl(path);
  return NextResponse.json({ ok: true, url: data.publicUrl });
}
