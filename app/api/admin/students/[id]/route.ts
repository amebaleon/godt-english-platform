import { NextResponse } from "next/server";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";
import { studentUpdateSchema } from "@/lib/validators";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-student-edit:${ip}`, limit: 40, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = studentUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_student", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      name: parsed.data.name,
      username: parsed.data.username,
      phone: parsed.data.phone || null,
      school: parsed.data.school ?? null,
      grade: parsed.data.grade ?? null,
      status: parsed.data.status
    })
    .eq("id", id)
    .eq("role", "student");

  if (profileError) {
    return NextResponse.json({ error: "profile_update_failed" }, { status: 500 });
  }

  if (parsed.data.password) {
    const { error: userError } = await supabase.auth.admin.updateUserById(id, {
      password: parsed.data.password
    });

    if (userError) {
      return NextResponse.json({ error: "auth_update_failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-student-delete:${ip}`, limit: 20, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { error } = await supabase.auth.admin.deleteUser(id);

  if (error) {
    return NextResponse.json({ error: "delete_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
