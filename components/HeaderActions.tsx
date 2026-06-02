import Link from "next/link";
import { BookOpenCheck, UserCircle } from "lucide-react";
import { getAuthContext, isStaffRole } from "@/lib/auth";

export async function HeaderActions() {
  const auth = await getAuthContext();

  if (auth?.profile) {
    const href = isStaffRole(auth.profile.role) ? "/admin" : "/student";
    const label = isStaffRole(auth.profile.role) ? "관리자 페이지" : "내 학습실";
    return (
      <div className="nav-actions">
        <Link className="btn ghost" href={href}>
          <UserCircle size={18} />
          {label}
        </Link>
        <Link className="btn primary" href="/contact">
          상담 문의
        </Link>
      </div>
    );
  }

  return (
    <div className="nav-actions">
      <Link className="btn ghost" href="/login">
        <BookOpenCheck size={18} />
        로그인
      </Link>
      <Link className="btn primary" href="/contact">
        상담 문의
      </Link>
    </div>
  );
}
