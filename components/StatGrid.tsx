import type { LucideIcon } from "lucide-react";

export function StatGrid({ items }: { items: { label: string; value: string; note: string; icon: LucideIcon }[] }) {
  return (
    <div className="grid four">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div className="metric-card" key={item.label}>
            <div className="icon-badge">
              <Icon size={22} />
            </div>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
            <p className="muted">{item.note}</p>
          </div>
        );
      })}
    </div>
  );
}
