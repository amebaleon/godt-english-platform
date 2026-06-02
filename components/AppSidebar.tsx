import { ActiveLink } from "@/components/ActiveLink";
import type { LucideIcon } from "lucide-react";

export function AppSidebar({
  title,
  links,
  footer
}: {
  title: string;
  links: { href: string; label: string; icon: LucideIcon }[];
  footer?: React.ReactNode;
}) {
  return (
    <aside className="sidebar">
      <h2>{title}</h2>
      <nav>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <div className="sidebar-link-row" key={link.href}>
              <Icon size={18} aria-hidden="true" />
              <ActiveLink href={link.href} label={link.label} exact={link.href === "/admin" || link.href === "/student"} />
            </div>
          );
        })}
      </nav>
      {footer ? <div className="sidebar-footer">{footer}</div> : null}
    </aside>
  );
}
