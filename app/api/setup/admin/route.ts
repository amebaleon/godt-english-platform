import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";
import { adminBootstrapSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `setup-admin:${ip}`, limit: 5, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const setupToken = process.env.ADMIN_SETUP_TOKEN;
  if (!setupToken) {
    return NextResponse.json({ error: "setup_disabled" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = adminBootstrapSchema.safeParse(body);

  if (!parsed.success || parsed.data.token !== setupToken) {
    return NextResponse.json({ error: "invalid_setup_request" }, { status: 403 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { count } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .in("role", ["admin", "super_admin"]);

  if ((count ?? 0) > 0) {
    return NextResponse.json({ error: "admin_already_exists" }, { status: 409 });
  }

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true
  });

  if (createError || !created.user) {
    return NextResponse.json({ error: "user_create_failed" }, { status: 500 });
  }

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: created.user.id,
    role: "super_admin",
    username: parsed.data.email,
    name: parsed.data.name,
    status: "active"
  });

  if (profileError) {
    await supabase.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: "profile_create_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, userId: created.user.id });
}
