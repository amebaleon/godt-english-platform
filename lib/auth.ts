import { getServerSupabase } from "@/lib/supabase/server";
import { getServiceSupabase } from "@/lib/supabase/server";

export type UserRole = "student" | "teacher" | "admin" | "super_admin";

export type AuthContext = {
  user: { id: string; email?: string };
  profile: {
    id: string;
    role: UserRole;
    name: string;
    username: string | null;
    school: string | null;
    grade: string | null;
  } | null;
};

export function isStaffRole(role?: string | null) {
  return role === "teacher" || role === "admin" || role === "super_admin";
}

export function isAdminRole(role?: string | null) {
  return role === "admin" || role === "super_admin";
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = await getServerSupabase();

  if (!supabase) {
    return null;
  }

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;

  if (!user) {
    return null;
  }

  const serviceSupabase = getServiceSupabase();
  const profileClient = serviceSupabase ?? supabase;
  const { data: profile } = await profileClient
    .from("profiles")
    .select("id, role, name, username, school, grade")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user: { id: user.id, email: user.email ?? undefined },
    profile: profile as AuthContext["profile"]
  };
}
