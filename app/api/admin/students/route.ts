import { NextResponse } from "next/server";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";
import { studentCreateSchema } from "@/lib/validators";

function studentAuthEmail(username: string) {
  return `${username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "-")}@students.godti.local`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-students:${ip}`, limit: 30, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = studentCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_student", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email: studentAuthEmail(parsed.data.username),
    password: parsed.data.password,
    email_confirm: true
  });

  if (createError || !created.user) {
    return NextResponse.json({ error: "user_create_failed" }, { status: 500 });
  }

  const { error: profileError } = await supabase.from("profiles").insert({
    id: created.user.id,
    role: "student",
    username: parsed.data.username,
    name: parsed.data.name,
    phone: parsed.data.phone || null,
    school: parsed.data.school ?? null,
    grade: parsed.data.grade ?? null,
    status: "active"
  });

  if (profileError) {
    await supabase.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: "profile_create_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, studentId: created.user.id });
}
