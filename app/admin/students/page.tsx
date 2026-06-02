import { StudentCreateForm } from "@/components/StudentCreateForm";
import { StudentTable } from "@/components/StudentTable";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminStudentsPage() {
  const supabase = getServiceSupabase();
  const [{ data: students }, { data: classes }, { data: memberships }] = supabase
    ? await Promise.all([
        supabase
          .from("profiles")
          .select("id, name, username, phone, grade, school, status, created_at")
          .eq("role", "student")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase.from("classes").select("id, name").eq("status", "active").order("name").limit(100),
        supabase.from("class_members").select("student_id, class_id").eq("status", "active")
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">학생 관리</span>
          <h1>학생 계정과 소속 반을 관리합니다</h1>
          <p className="muted">반 전체에 공유한 듣기 과제는 여기서 지정한 소속 반을 기준으로 학생에게 보입니다.</p>
        </div>
      </div>
      <StudentCreateForm />
      <section className="section">
        <StudentTable
          students={(students ?? []) as Parameters<typeof StudentTable>[0]["students"]}
          classes={(classes ?? []) as Parameters<typeof StudentTable>[0]["classes"]}
          memberships={(memberships ?? []) as Parameters<typeof StudentTable>[0]["memberships"]}
        />
      </section>
    </>
  );
}
