import { Suspense } from "react";
import { ErrorState } from "@/components/error-state";
import { ReportsView, type ReportSummary } from "@/components/reports-view";
import { describeAuditEntry } from "@/lib/audit";
import { requireRole } from "@/lib/auth";
import type { ReportCsvRow } from "@/lib/csv";
import { formatManilaDateTime } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { RiskLevel } from "@/types/database";

type SearchParams = {
  from?: string;
  to?: string;
};

function ReportsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
          <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 animate-pulse rounded-[6px] bg-raised" />
          <div className="h-9 w-24 animate-pulse rounded-[6px] bg-raised" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-[10px] bg-raised"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-[10px] bg-raised" />
    </div>
  );
}

async function ReportsContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<SearchParams>;
}) {
  await requireRole("admin");

  const [params, supabase] = await Promise.all([
    searchParamsPromise,
    createClient(),
  ]);

  const from =
    params.from && /^\d{4}-\d{2}-\d{2}$/.test(params.from) ? params.from : "";
  const to =
    params.to && /^\d{4}-\d{2}-\d{2}$/.test(params.to) ? params.to : "";

  let txQuery = supabase
    .from("transactions")
    .select("type, amount")
    .eq("is_deleted", false);
  if (from) txQuery = txQuery.gte("tx_date", from);
  if (to) txQuery = txQuery.lte("tx_date", to);

  let auditQuery = supabase
    .from("audit_logs")
    .select("*")
    .order("seq", { ascending: false });
  if (from) auditQuery = auditQuery.gte("created_at", `${from}T00:00:00+08:00`);
  if (to) auditQuery = auditQuery.lte("created_at", `${to}T23:59:59.999+08:00`);

  const [
    { data: txs, error: txError },
    { data: logs, error: logsError },
    { data: profiles },
    { data: flags },
  ] = await Promise.all([
    txQuery,
    auditQuery,
    supabase.from("profiles").select("id, full_name"),
    supabase.from("flags").select("audit_seq, risk, status"),
  ]);

  if (txError || logsError) {
    return (
      <ErrorState
        title="Could not load report"
        message="We couldn't fetch the report data for this date range. Please try again."
      />
    );
  }

  let totalIncomeCentavos = 0;
  let totalExpensesCentavos = 0;
  let totalAssetsCentavos = 0;
  let totalLiabilitiesCentavos = 0;
  let totalEquityCentavos = 0;
  for (const tx of txs ?? []) {
    if (tx.type === "income") totalIncomeCentavos += tx.amount;
    else if (tx.type === "expense") totalExpensesCentavos += tx.amount;
    else if (tx.type === "asset") totalAssetsCentavos += tx.amount;
    else if (tx.type === "liability") totalLiabilitiesCentavos += tx.amount;
    else if (tx.type === "equity") totalEquityCentavos += tx.amount;
  }

  const profileMap = new Map<string, string>();
  for (const p of profiles ?? []) {
    profileMap.set(p.id, p.full_name);
  }

  const flagRiskBySeq = new Map<number, RiskLevel>();
  let openFlagsCount = 0;
  for (const f of flags ?? []) {
    flagRiskBySeq.set(f.audit_seq, f.risk);
    if (f.status === "open") openFlagsCount += 1;
  }

  const rows: ReportCsvRow[] = (logs ?? []).map((log) => {
    const actorName = profileMap.get(log.user_id) ?? "Unknown user";
    const snap =
      log.new_value &&
      typeof log.new_value === "object" &&
      !Array.isArray(log.new_value)
        ? (log.new_value as Record<string, unknown>)
        : {};
    const amountCentavos = typeof snap.amount === "number" ? snap.amount : null;

    return {
      seq: log.seq,
      createdAt: formatManilaDateTime(log.created_at),
      action: log.action,
      actorName,
      transactionId: log.transaction_id,
      description: String(snap.description ?? "—"),
      type: String(snap.type ?? ""),
      amountPesos:
        amountCentavos !== null ? (amountCentavos / 100).toFixed(2) : "",
      summary: describeAuditEntry(
        log.action,
        actorName,
        log.old_value,
        log.new_value,
      ),
      flagRisk: flagRiskBySeq.get(log.seq) ?? null,
    };
  });

  const summary: ReportSummary = {
    totalIncomeCentavos,
    totalExpensesCentavos,
    totalAssetsCentavos,
    totalLiabilitiesCentavos,
    totalEquityCentavos,
    auditCount: rows.length,
    openFlagsCount,
  };

  return (
    <ReportsView
      rows={rows}
      summary={summary}
      initialFrom={from}
      initialTo={to}
    />
  );
}

export default function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold leading-tight text-text">
          Reports
        </h1>
        <p className="mt-1 text-sm text-muted">
          Summary of totals and changes made, ready to export or print.
        </p>
      </div>

      <Suspense fallback={<ReportsSkeleton />}>
        <ReportsContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
