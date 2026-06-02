"use client";

import { ActiveLink } from "@/components/ActiveLink";

const publicLinks = [
  ["소개", "/about"],
  ["수업", "/courses"],
  ["커리큘럼", "/curriculum"],
  ["듣기 학습", "/listening-system"],
  ["학습 노트", "/blog"],
  ["상담", "/contact"]
] as const;

export function PublicNav() {
  return (
    <nav className="nav-links" aria-label="공개 메뉴">
      {publicLinks.map(([label, href]) => (
        <ActiveLink key={href} href={href} label={label} exact={href !== "/blog"} />
      ))}
    </nav>
  );
}
