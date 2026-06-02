export const SUPABASE_URL = "https://antzlfoxtyvabtktmell.supabase.co";
export const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFudHpsZm94dHl2YWJ0a3RtZWxsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxNjQ5MTYsImV4cCI6MjA4Nzc0MDkxNn0.dyQzLIncSKCLBaYwm476MP-lyNVvXnAsRw4zcAx_l5k";

export function resolveSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || SUPABASE_URL;
}

export function resolveSupabaseAnonKey() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return !key || key.startsWith("*") ? SUPABASE_ANON_KEY : key;
}
