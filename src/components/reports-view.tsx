"use client";

import { useRouter } from "next/navigation";
import { Download, FileBarChart, Printer, X } from "lucide-react";
import { buildAuditReportCsv, type ReportCsvRow } from "@/lib/csv";
import { formatPeso } from "@/lib/money";

export type ReportSummary = {
  totalIncomeCentavos: number;
  totalExpensesCentavos: number;
  auditCount: number;
  openFlagsCount: number;
};

const ACTION_BADGE: Record<
  string,
  { label: string; className: string }
> = {
  create: {
    label: "Created",
    className: "border-border bg-surface text-text",
  },
  update: {
    label: "Edited",
    className: "border-border bg-surface text-muted",
  },
  delete: {
    label: "Deleted",
    className: "border-risk-high/30 bg-risk-high/12 text-risk-high",
  },
};

export function ReportsView({
  rows,
  summary,
  initialFrom,
  initialTo,
}: {
  rows: ReportCsvRow[];
  summary: ReportSummary;
  initialFrom: string;
  initialTo: string;
}) {
  const router = useRouter();

  function updateRange(nextFrom: string, nextTo: string) {
    const params = new URLSearchParams();
    if (nextFrom) params.set("from", nextFrom);
    if (nextTo) params.set("to", nextTo);
    const qs = params.toString();
    router.push(qs ? `/reports?${qs}` : "/reports");
  }

  function handleExportCsv() {
    const csv = buildAuditReportCsv(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const fromLabel = initialFrom || "all";
    const toLabel = initialTo || "latest";
    link.href = url;
    link.download = `ledgerlock-report-${fromLabel}-to-${toLabel}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const statCards = [
    {
      label: "Income in range",
      value: `+${formatPeso(summary.totalIncomeCentavos)}`,
    },
    {
      label: "Expenses in range",
      value: `−${formatPeso(summary.totalExpensesCentavos)}`,
    },
    {
      label: "Audit events",
      value: String(summary.auditCount),
    },
    {
      label: "Open flags",
      value: String(summary.openFlagsCount),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            aria-label="From date"
            value={initialFrom}
            onChange={(e) => updateRange(e.target.value, initialTo)}
            className="h-9 rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
          />
          <span className="text-xs text-muted">to</span>
          <input
            type="date"
            aria-label="To date"
            value={initialTo}
            onChange={(e) => updateRange(initialFrom, e.target.value)}
            className="h-9 rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
          />
          {initialFrom || initialTo ? (
            <button
              type="button"
              onClick={() => router.push("/reports")}
              className="flex h-9 cursor-pointer items-center gap-1 rounded-[6px] px-2.5 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Clear</span>
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={rows.length === 0}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-[6px] bg-button px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-[6px] bg-primary px-3.5 text-xs font-medium text-primary-text transition-opacity duration-150 hover:opacity-90"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Print</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <section
            key={card.label}
            className="rounded-[10px] border border-border bg-surface p-5"
          >
            <p className="text-xs font-medium text-muted">{card.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">
              {card.value}
            </p>
          </section>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[10px] border border-border bg-surface px-6 py-12 text-center">
          <FileBarChart className="mb-3 h-6 w-6 text-muted" strokeWidth={1.5} />
          <p className="text-sm text-muted">
            No audit events found for the selected date range.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-border bg-sunken">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-xs font-medium text-muted">
                <th className="px-4 py-3">Seq</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const sign = row.type === "income" ? "+" : "−";
                const badge = ACTION_BADGE[row.action] ?? {
                  label: row.action,
                  className: "border-border bg-surface text-muted",
                };
                return (
                  <tr
                    key={row.seq}
                    className="h-11 border-b border-border last:border-b-0 transition-colors duration-150 hover:bg-raised"
                  >
                    <td className="whitespace-nowrap px-4 font-mono text-[13px] tabular-nums text-muted">
                      #{row.seq}
                    </td>
                    <td className="whitespace-nowrap px-4 text-xs text-muted">
                      {row.createdAt}
                    </td>
                    <td className="whitespace-nowrap px-4">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-1 text-xs leading-none ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 text-text">
                      {row.actorName}
                    </td>
                    <td className="max-w-[260px] truncate px-4 text-text">
                      {row.description}
                    </td>
                    <td className="whitespace-nowrap px-4 text-right font-mono tabular-nums text-text">
                      {row.amountPesos ? `${sign}₱${row.amountPesos}` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
