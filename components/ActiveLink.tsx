"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ActiveLink({
  href,
  label,
  exact = false,
  className = ""
}: {
  href: string;
  label: string;
  exact?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link className={`${className} ${active ? "active" : ""}`.trim()} href={href} aria-current={active ? "page" : undefined}>
      {label}
    </Link>
  );
}
