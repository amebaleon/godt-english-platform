import { createBrowserClient } from "@supabase/ssr";
import { resolveSupabaseAnonKey, resolveSupabaseUrl } from "@/lib/supabase/config";

export function getBrowserSupabase() {
  const url = resolveSupabaseUrl();
  const anonKey = resolveSupabaseAnonKey();

  if (!url || !anonKey) {
    return null;
  }

  return createBrowserClient(url, anonKey);
}

export async function getRuntimeBrowserSupabase() {
  const response = await fetch("/api/public-config", { cache: "no-store" });

  if (!response.ok) {
    return null;
  }

  const config = (await response.json()) as {
    supabaseUrl?: string;
    supabaseAnonKey?: string;
  };

  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    return null;
  }

  return createBrowserClient(config.supabaseUrl, config.supabaseAnonKey);
}
