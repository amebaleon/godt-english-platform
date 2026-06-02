import { FileAudio, Home, PenSquare, School, Settings, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { AdminAuthGuard } from "@/components/AdminAuthGuard";
import { AppSidebar } from "@/components/AppSidebar";
import { LogoutButton } from "@/components/LogoutButton";
import { getAuthContext, isStaffRole } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

const links = [
  { href: "/admin", label: "대시보드", icon: Home },
  { href: "/admin/listening", label: "듣기 관리", icon: FileAudio },
  { href: "/admin/students", label: "학생 관리", icon: Users },
  { href: "/admin/classes", label: "반 관리", icon: School },
  { href: "/admin/blog", label: "블로그 작성", icon: PenSquare },
  { href: "/admin/settings", label: "설정", icon: Settings }
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const auth = await getAuthContext();

  if (!isStaffRole(auth?.profile?.role)) {
    redirect("/login?next=/admin");
  }

  return (
    <div className="app-layout">
      <AdminAuthGuard />
      <AppSidebar title="관리자" links={links} footer={<LogoutButton />} />
      <main className="app-main">{children}</main>
    </div>
  );
}
