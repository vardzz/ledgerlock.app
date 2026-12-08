import Link from "next/link";

export function FlagsRiskChart({
  high,
  medium,
  low,
}: {
  high: number;
  medium: number;
  low: number;
}) {
  const max = Math.max(1, high, medium, low);

  const rows = [
    { label: "High", count: high, barClass: "bg-risk-high" },
    { label: "Medium", count: medium, barClass: "bg-risk-medium" },
    { label: "Low", count: low, barClass: "bg-risk-low" },
  ];

  return (
    <section className="rounded-[10px] border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold leading-tight text-text">
          Flags by risk
        </h2>
        <Link
          href="/flags"
          className="text-xs text-muted underline-offset-4 hover:text-text hover:underline"
        >
          View flags
        </Link>
      </div>

      <div className="space-y-3.5">
        {rows.map((row) => {
          const widthPct = Math.round((row.count / max) * 100);
          return (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted">{row.label}</span>
                <span className="font-mono tabular-nums text-text">
                  {row.count}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-sunken">
                <div
                  className={`h-full rounded-full transition-all duration-150 ${row.barClass}`}
                  style={{ width: `${row.count === 0 ? 0 : Math.max(4, widthPct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
