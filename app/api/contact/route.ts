import { NextResponse } from "next/server";
import { inquirySchema } from "@/lib/validators";
import { getServiceSupabase } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";
import { verifyTurnstile } from "@/lib/security/turnstile";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = Number(process.env.CONTACT_RATE_LIMIT_PER_MINUTE ?? 5);
  const rate = checkRateLimit({ key: `contact:${ip}`, limit, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const body = await request.json().catch(() => null);
  const parsed = inquirySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_inquiry", issues: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.startedAt && Date.now() - parsed.data.startedAt < 1500) {
    return NextResponse.json({ error: "too_fast" }, { status: 400 });
  }

  const turnstile = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!turnstile.ok) {
    return NextResponse.json({ error: "bot_check_failed", detail: turnstile }, { status: 403 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const { error } = await supabase.from("inquiries").insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    grade: parsed.data.grade,
    school: parsed.data.school ?? null,
    message: parsed.data.message,
    status: "new"
  });

  if (error) {
    return NextResponse.json({ error: "insert_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
