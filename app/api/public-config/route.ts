import { NextResponse } from "next/server";
import { resolveSupabaseAnonKey, resolveSupabaseUrl } from "@/lib/supabase/config";

export function GET() {
  const supabaseUrl = resolveSupabaseUrl();
  const supabaseAnonKey = resolveSupabaseAnonKey();

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json({ error: "public_config_missing" }, { status: 500 });
  }

  return NextResponse.json({
    supabaseUrl,
    supabaseAnonKey
  });
}
