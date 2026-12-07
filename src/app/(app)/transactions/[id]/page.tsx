import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuditTimeline, type AuditEntryRow } from "@/components/audit-timeline";
import { requireUser } from "@/lib/auth";
import { formatManilaDateTime, formatTxDate } from "@/lib/dates";
import { formatPeso } from "@/lib/money";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { transactionIdSchema } from "@/lib/validators";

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
  const [, { id }, supabase] = await Promise.all([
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
  const { data: logs } = await admin
    .from("audit_logs")
    .select("*")
    .eq("transaction_id", id)
    .order("seq", { ascending: false });

  const userIds = Array.from(new Set((logs ?? []).map((l) => l.user_id)));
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

  const entries: AuditEntryRow[] = (logs ?? []).map((log) => ({
    ...log,
    actor_name: profileMap.get(log.user_id) ?? "Unknown user",
  }));

  const creator = tx.creator as { full_name: string } | null;
  const updater = tx.updater as { full_name: string } | null;
  const sign = tx.type === "income" ? "+" : "−";

  return (
    <div className="space-y-6">
      <section className="rounded-[10px] border border-border bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold leading-tight text-text">
                {tx.description}
              </h1>
              {tx.is_deleted ? (
                <span className="inline-flex items-center rounded-full border border-risk-high/30 bg-risk-high/12 px-2 py-1 text-xs leading-none text-risk-high">
                  Deleted
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-border bg-sunken px-2 py-1 text-xs capitalize leading-none text-muted">
                  {tx.type}
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-muted">ID: {tx.id}</p>
          </div>

          <div className="text-right">
            <p className="font-mono text-2xl font-semibold tabular-nums text-text">
              {sign}
              {formatPeso(tx.amount)}
            </p>
            <p className="mt-1 text-xs text-muted">Version {tx.version}</p>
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
            <dd className="mt-1 text-text">
              {creator?.full_name ?? "Unknown"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">Last updated</dt>
            <dd className="mt-1 text-text">
              {updater?.full_name
                ? `${updater.full_name} · ${formatManilaDateTime(tx.updated_at)}`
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
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors duration-150 hover:text-text"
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
