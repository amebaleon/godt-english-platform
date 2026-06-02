type TurnstileResponse = {
  success: boolean;
  "error-codes"?: string[];
};

export async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    return { ok: true, mode: "disabled" as const };
  }

  if (!token) {
    return { ok: false, mode: "missing" as const };
  }

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      secret,
      response: token,
      remoteip: ip
    })
  });

  const data = (await response.json()) as TurnstileResponse;
  return data.success ? { ok: true, mode: "verified" as const } : { ok: false, mode: "failed" as const, errors: data["error-codes"] ?? [] };
}
