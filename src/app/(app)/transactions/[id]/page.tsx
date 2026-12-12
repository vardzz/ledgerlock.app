import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { AuditTimeline, type AuditEntryRow } from "@/components/audit-timeline";
import { TransactionDetailActions } from "@/components/transaction-detail-actions";
import { requireUser } from "@/lib/auth";
import { formatManilaDateTime, formatTxDate } from "@/lib/dates";
import { formatTxAmount, TX_TYPE_META } from "@/lib/tx-types";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { transactionIdSchema } from "@/lib/validators";
import type { RiskLevel } from "@/types/database";

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-36 w-full animate-pulse rounded-[10px] bg-raised" />
      <div className="h-48 w-full animate-pulse rounded-[10px] bg-raised" />
    </div>
  );
}

async function TransactionDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const [profile, { id }, supabase] = await Promise.all([
    requireUser(),
    paramsPromise,
    createClient(),
  ]);

  if (!transactionIdSchema.safeParse(id).success) {
    notFound();
  }

  const { data: tx, error } = await supabase
    .from("transactions")
    .select(
      "*, creator:profiles!transactions_created_by_fkey(full_name), updater:profiles!transactions_updated_by_fkey(full_name)",
    )
    .eq("id", id)
    .single();

  if (error || !tx) {
    notFound();
  }

  const admin = createAdminClient();
  const [{ data: logs }, { data: flags }] = await Promise.all([
    admin
      .from("audit_logs")
      .select("*")
      .eq("transaction_id", id)
      .order("seq", { ascending: false }),
    profile.role === "admin"
      ? admin
          .from("flags")
          .select("audit_seq, risk, status")
          .eq("transaction_id", id)
      : Promise.resolve({ data: [] as Array<{ audit_seq: number; risk: RiskLevel; status: string }> }),
  ]);

  const userIds = Array.from(
    new Set([
      ...(logs ?? []).map((l) => l.user_id),
      tx.created_by,
      ...(tx.updated_by ? [tx.updated_by] : []),
    ]),
  );
  const profileMap = new Map<string, string>();
  if (userIds.length > 0) {
    const { data: actors } = await admin
      .from("profiles")
      .select("id, full_name")
      .in("id", userIds);
    for (const actor of actors ?? []) {
      profileMap.set(actor.id, actor.full_name);
    }
  }

  const flagBySeq = new Map<number, RiskLevel>();
  let openFlagCount = 0;
  for (const f of flags ?? []) {
    flagBySeq.set(f.audit_seq, f.risk);
    if (f.status === "open") openFlagCount += 1;
  }

  const entries: AuditEntryRow[] = (logs ?? []).map((log) => ({
    ...log,
    actor_name: profileMap.get(log.user_id) ?? "Unknown user",
    flag_risk: flagBySeq.get(log.seq) ?? null,
  }));

  const creator = tx.creator as { full_name: string } | null;
  const updater = tx.updater as { full_name: string } | null;
  const creatorName =
    creator?.full_name ?? profileMap.get(tx.created_by) ?? "Unknown";
  const updaterName =
    updater?.full_name ??
    (tx.updated_by ? profileMap.get(tx.updated_by) : undefined);
  const canModify =
    !tx.is_deleted &&
    (profile.role === "admin" || tx.created_by === profile.id);

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/transactions" className="hover:text-text hover:underline">
          Transactions
        </Link>
        <span>/</span>
        <span className="truncate text-text">{tx.description}</span>
      </nav>

      {profile.role === "admin" && openFlagCount > 0 ? (
        <div className="tint-risk-medium-12 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-text">
            <AlertTriangle className="h-4 w-4 shrink-0 text-risk-medium" strokeWidth={1.5} />
            <span>
              This transaction has {openFlagCount} open{" "}
              {openFlagCount === 1 ? "flag" : "flags"} that needs review.
            </span>
          </p>
          <Link
            href="/flags"
            className="flex h-9 items-center rounded-[6px] bg-button px-3 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised"
          >
            Go to Flags
          </Link>
        </div>
      ) : null}

      <section className="rounded-[10px] border border-border bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold leading-tight text-text">
                {tx.description}
              </h1>
              {tx.is_deleted ? (
                <span className="tint-risk-high-12 inline-flex items-center rounded-full border px-2 py-1 text-xs leading-none text-risk-high">
                  Deleted
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-border bg-sunken px-2 py-1 text-xs leading-none text-muted">
                  {TX_TYPE_META[tx.type].label}
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-muted">ID: {tx.id}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <p className="font-mono text-2xl font-semibold tabular-nums text-text">
                {formatTxAmount(tx.type, tx.amount)}
              </p>
              <p className="mt-1 text-xs text-muted">Version {tx.version}</p>
            </div>
            <TransactionDetailActions transaction={tx} canModify={canModify} />
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2 md:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-muted">Transaction date</dt>
            <dd className="mt-1 text-text">{formatTxDate(tx.tx_date)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">Category</dt>
            <dd className="mt-1 text-text">{tx.category ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">Recorded by</dt>
            <dd className="mt-1 text-text">{creatorName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">Last updated</dt>
            <dd className="mt-1 text-text">
              {updaterName
                ? `${updaterName} · ${formatManilaDateTime(tx.updated_at)}`
                : formatManilaDateTime(tx.updated_at)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-text">Change history</h2>
        <AuditTimeline
          entries={entries}
          defaultExpandedSeq={entries[0]?.seq}
        />
      </section>
    </div>
  );
}

export default function TransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-4">
      <Link
        href="/transactions"
        className="inline-flex h-9 items-center gap-1.5 text-sm text-muted transition-colors duration-150 hover:text-text"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        <span>Back to transactions</span>
      </Link>

      <Suspense fallback={<DetailSkeleton />}>
        <TransactionDetailContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
