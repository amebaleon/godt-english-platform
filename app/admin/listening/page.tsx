import { ListeningManager } from "@/components/ListeningManager";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type TestFile = { file_type: string };
type TestRow = {
  id: string;
  title: string;
  level: string | null;
  question_count: number;
  status: string;
  created_at: string;
  test_files: TestFile[] | TestFile | null;
};

type AssignmentRow = {
  id: string;
  title: string;
  due_at: string | null;
  created_at: string;
  tests: { title: string } | { title: string }[] | null;
  assignment_targets:
    | {
        class_id: string | null;
        student_id: string | null;
        classes: { name: string } | { name: string }[] | null;
        profiles: { name: string } | { name: string }[] | null;
      }[]
    | {
        class_id: string | null;
        student_id: string | null;
        classes: { name: string } | { name: string }[] | null;
        profiles: { name: string } | { name: string }[] | null;
      }
    | null;
};

function asArray<T>(value: T[] | T | null | undefined): T[] {
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

export default async function AdminListeningPage() {
  const supabase = getServiceSupabase();

  const [{ data: tests }, { data: classes }, { data: students }, { data: assignments }] = supabase
    ? await Promise.all([
        supabase
          .from("tests")
          .select("id, title, level, question_count, status, created_at, test_files(file_type)")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase.from("classes").select("id, name").eq("status", "active").order("name").limit(100),
        supabase.from("profiles").select("id, name").eq("role", "student").eq("status", "active").order("name").limit(200),
        supabase
          .from("assignments")
          .select("id, title, due_at, created_at, tests(title), assignment_targets(class_id, student_id, classes(name), profiles(name))")
          .order("created_at", { ascending: false })
          .limit(12)
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">듣기 관리</span>
          <h1>듣기 자료를 올리고, 확인하고, 반이나 학생에게 배정합니다</h1>
          <p className="muted">기존 듣기 테스트, 시험 업로드, 과제 배포를 한 화면으로 합쳤습니다.</p>
        </div>
      </div>
      <ListeningManager
        tests={((tests ?? []) as TestRow[]).map((test) => ({
          id: test.id,
          title: test.title,
          level: test.level,
          question_count: test.question_count,
          status: test.status,
          created_at: test.created_at,
          files: asArray(test.test_files)
        }))}
        classes={(classes ?? []) as { id: string; name: string }[]}
        students={(students ?? []) as { id: string; name: string }[]}
        assignments={((assignments ?? []) as unknown as AssignmentRow[]).map((assignment) => ({
          ...assignment,
          assignment_targets: asArray(assignment.assignment_targets)
        }))}
      />
    </>
  );
}
