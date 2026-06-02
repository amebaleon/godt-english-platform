import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext, isStaffRole } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { getServiceSupabase } from "@/lib/supabase/server";

const membershipSchema = z.object({
  classId: z.string().uuid().nullable()
});

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({ key: `admin-student-class:${ip}`, limit: 60, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const auth = await getAuthContext();
  if (!isStaffRole(auth?.profile?.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = membershipSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_membership" }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  await supabase.from("class_members").delete().eq("student_id", id);

  if (parsed.data.classId) {
    const { error } = await supabase.from("class_members").insert({
      class_id: parsed.data.classId,
      student_id: id,
      status: "active"
    });

    if (error) {
      return NextResponse.json({ error: "membership_create_failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
