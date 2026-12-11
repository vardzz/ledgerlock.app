import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { formatPeso } from "@/lib/money";

export function DashboardStats({
  totalIncomeCentavos,
  totalExpensesCentavos,
  totalAssetsCentavos,
  totalLiabilitiesCentavos,
  totalEquityCentavos,
  openFlagsCount,
  changesThisWeekCount,
}: {
  totalIncomeCentavos: number;
  totalExpensesCentavos: number;
  totalAssetsCentavos: number;
  totalLiabilitiesCentavos: number;
  totalEquityCentavos: number;
  openFlagsCount: number;
  changesThisWeekCount: number;
}) {
  const hasOpenFlags = openFlagsCount > 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <section className="rounded-[10px] border border-border bg-surface p-5">
        <p className="text-xs font-medium text-muted">Total income</p>
        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
          +{formatPeso(totalIncomeCentavos)}
        </p>
        <p className="mt-1 text-xs text-muted">Active money in</p>
      </section>

      <section className="rounded-[10px] border border-border bg-surface p-5">
        <p className="text-xs font-medium text-muted">Total expenses</p>
        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
          −{formatPeso(totalExpensesCentavos)}
        </p>
        <p className="mt-1 text-xs text-muted">Active money out</p>
      </section>

      <Link
        href="/flags"
        className={`block rounded-[10px] border p-5 transition-colors duration-150 ${
          hasOpenFlags
            ? "tint-risk-medium-12 hover:bg-raised"
            : "border-border bg-surface hover:bg-raised"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-muted">Open flags</p>
          {hasOpenFlags ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-risk-medium">
              <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Needs review</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>All clear</span>
            </span>
          )}
        </div>
        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
          {openFlagsCount}
        </p>
        <p className="mt-1 text-xs text-muted">
          {hasOpenFlags ? "Click to review flagged items" : "No items awaiting review"}
        </p>
      </Link>

      <Link
        href="/audit"
        className="block rounded-[10px] border border-border bg-surface p-5 transition-colors duration-150 hover:bg-raised"
      >
        <p className="text-xs font-medium text-muted">Changes this week</p>
        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
          {changesThisWeekCount}
        </p>
        <p className="mt-1 text-xs text-muted">Recorded in the last 7 days</p>
      </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/transactions?type=asset"
          className="block rounded-[10px] border border-border bg-surface p-5 transition-colors duration-150 hover:bg-raised"
        >
          <p className="text-xs font-medium text-muted">Total assets</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
            {formatPeso(totalAssetsCentavos)}
          </p>
          <p className="mt-1 text-xs text-muted">What the business owns</p>
        </Link>

        <Link
          href="/transactions?type=liability"
          className="block rounded-[10px] border border-border bg-surface p-5 transition-colors duration-150 hover:bg-raised"
        >
          <p className="text-xs font-medium text-muted">Total liabilities</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
            {formatPeso(totalLiabilitiesCentavos)}
          </p>
          <p className="mt-1 text-xs text-muted">What the business owes</p>
        </Link>

        <Link
          href="/transactions?type=equity"
          className="block rounded-[10px] border border-border bg-surface p-5 transition-colors duration-150 hover:bg-raised"
        >
          <p className="text-xs font-medium text-muted">Total equity</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
            {formatPeso(totalEquityCentavos)}
          </p>
          <p className="mt-1 text-xs text-muted">Owner&apos;s share</p>
        </Link>
      </div>
    </div>
  );
}
