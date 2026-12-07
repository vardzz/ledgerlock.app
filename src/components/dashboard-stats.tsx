import { formatPeso } from "@/lib/money";

export function DashboardStats({
  totalIncomeCentavos,
  totalExpensesCentavos,
  openFlagsCount,
  changesThisWeekCount,
}: {
  totalIncomeCentavos: number;
  totalExpensesCentavos: number;
  openFlagsCount: number;
  changesThisWeekCount: number;
}) {
  const cards = [
    {
      label: "Total income",
      value: `+${formatPeso(totalIncomeCentavos)}`,
      caption: "Active income entries",
    },
    {
      label: "Total expenses",
      value: `−${formatPeso(totalExpensesCentavos)}`,
      caption: "Active expense entries",
    },
    {
      label: "Open flags",
      value: String(openFlagsCount),
      caption: "Items awaiting review",
    },
    {
      label: "Changes this week",
      value: String(changesThisWeekCount),
      caption: "Audit entries in last 7 days",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <section
          key={card.label}
          className="rounded-[10px] border border-border bg-surface p-5"
        >
          <p className="text-xs font-medium text-muted">{card.label}</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
            {card.value}
          </p>
          <p className="mt-1 text-xs text-muted">{card.caption}</p>
        </section>
      ))}
    </div>
  );
}
