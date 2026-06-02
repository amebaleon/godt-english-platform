import type { LucideIcon } from "lucide-react";

export function CardGrid({ cards }: { cards: { title: string; text: string; icon: LucideIcon }[] }) {
  return (
    <div className="grid three">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article className="card" key={card.title}>
            <div className="icon-badge">
              <Icon size={22} />
            </div>
            <h3>{card.title}</h3>
            <p>{card.text}</p>
          </article>
        );
      })}
    </div>
  );
}
