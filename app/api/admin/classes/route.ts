import { NextResponse } from "next/server";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";
import { classSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-class-create:${ip}`, limit: 30, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = classSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_class", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("classes")
    .insert({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      status: parsed.data.status,
      teacher_id: auth.user.id
    })
    .select("id, name")
    .single();

  if (error) {
    return NextResponse.json({ error: "class_create_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, class: data });
}
