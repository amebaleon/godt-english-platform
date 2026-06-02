import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";

export async function GET() {
  const auth = await getAuthContext();

  if (!auth) {
    return NextResponse.json({ user: null }, { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } });
  }

  return NextResponse.json(
    {
      user: auth.user,
      profile: auth.profile
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
