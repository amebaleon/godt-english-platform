import { NextResponse } from "next/server";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";
import { classSchema } from "@/lib/validators";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-class-edit:${ip}`, limit: 40, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = classSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_class", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { error } = await supabase
    .from("classes")
    .update({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      status: parsed.data.status
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: "class_update_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-class-delete:${ip}`, limit: 20, windowMs: 60_000 });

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

  const { error } = await supabase.from("classes").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: "class_delete_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
