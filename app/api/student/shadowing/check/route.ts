import { NextResponse } from "next/server";
import { compareShadowing } from "@/lib/grading";
import { shadowingSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = Number(process.env.SHADOWING_RATE_LIMIT_PER_MINUTE ?? 20);
  const rate = checkRateLimit({ key: `shadowing:${ip}`, limit, windowMs: 60_000 });

  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt);
  }

  const body = await request.json().catch(() => null);
  const parsed = shadowingSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_shadowing", issues: parsed.error.flatten() }, { status: 400 });
  }

  const result = compareShadowing(parsed.data.script, parsed.data.recognizedText);
  return NextResponse.json({ ok: true, questionId: parsed.data.questionId, ...result });
}
