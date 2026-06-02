import { ClipboardList, Headphones, Home, Mic } from "lucide-react";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/AppSidebar";
import { LogoutButton } from "@/components/LogoutButton";
import { getAuthContext, isStaffRole } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const links = [
  { href: "/student", label: "대시보드", icon: Home },
  { href: "/student/assignments", label: "과제", icon: ClipboardList },
  { href: "/student/review", label: "오답 복습", icon: Headphones },
  { href: "/student/shadowing", label: "쉐도잉", icon: Mic }
];

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const auth = await getAuthContext();

  if (!auth?.profile || (auth.profile.role !== "student" && !isStaffRole(auth.profile.role))) {
    redirect("/login?next=/student");
  }

  return (
    <div className="app-layout">
      <AppSidebar title="학생 학습실" links={links} footer={<LogoutButton />} />
      <main className="app-main">{children}</main>
    </div>
  );
}
