import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServerSupabase, getServiceSupabase } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `login:${ip}`, limit: 12, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_login" }, { status: 400 });
  }

  const service = getServiceSupabase();
  const supabase = await getServerSupabase();

  if (!service || !supabase) {
    return NextResponse.json({ error: "auth_not_configured" }, { status: 500 });
  }

  let email = parsed.data.identifier.trim();

  if (!email.includes("@")) {
    const { data: profile } = await service
      .from("profiles")
      .select("id")
      .ilike("username", email)
      .maybeSingle();

    if (!profile?.id) {
      return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
    }

    const { data: userData, error: userError } = await service.auth.admin.getUserById(profile.id);

    if (userError || !userData.user?.email) {
      return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
    }

    email = userData.user.email;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.password
  });

  if (error || !data.user) {
    return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }

  const { data: profile } = await service
    .from("profiles")
    .select("role, name, username")
    .eq("id", data.user.id)
    .maybeSingle();

  return NextResponse.json({
    ok: true,
    profile
  });
}
