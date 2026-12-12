import { Suspense } from "react";
import { ErrorState } from "@/components/error-state";
import {
  TransactionsView,
  type TransactionRow,
} from "@/components/transactions-view";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isTxType } from "@/lib/tx-types";
import type { RiskLevel } from "@/types/database";

type SearchParams = {
  q?: string;
  type?: string;
  date?: string;
};

const RISK_PRIORITY: Record<RiskLevel, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

function TransactionsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <div className="h-9 w-60 animate-pulse rounded-[6px] bg-raised" />
          <div className="h-9 w-28 animate-pulse rounded-[6px] bg-raised" />
          <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
      </div>
      <div className="space-y-2 rounded-[10px] border border-border bg-surface p-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="h-10 w-full animate-pulse rounded-[6px] bg-raised" />
        ))}
      </div>
    </div>
  );
}

async function TransactionsContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<SearchParams>;
}) {
  const [profile, params, supabase] = await Promise.all([
    requireUser(),
    searchParamsPromise,
    createClient(),
  ]);

  const q = params.q?.trim() ?? "";
  const type = isTxType(params.type) ? params.type : "";
  const date = params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : "";

  let query = supabase
    .from("transactions")
    .select(
      "*, creator:profiles!transactions_created_by_fkey(full_name)",
    )
    .order("tx_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (type) {
    query = query.eq("type", type);
  }
  if (date) {
    query = query.eq("tx_date", date);
  }
  if (q) {
    const safeQ = q.replace(/[,()*.%\\]/g, "").trim();
    if (safeQ) {
      query = query.or(
        `description.ilike.%${safeQ}%,category.ilike.%${safeQ}%`,
      );
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error("Failed to load transactions:", error.message);
    return (
      <ErrorState
        title="Could not load transactions"
        message="We couldn't fetch your transaction list. Please try again."
      />
    );
  }

  const txIds = (data ?? []).map((tx) => tx.id);
  const creatorIds = Array.from(new Set((data ?? []).map((tx) => tx.created_by)));
  const admin = createAdminClient();

  const [creatorProfilesRes, openFlagsRes] = await Promise.all([
    creatorIds.length > 0
      ? admin.from("profiles").select("id, full_name").in("id", creatorIds)
      : Promise.resolve({ data: [] as Array<{ id: string; full_name: string }> }),
    txIds.length > 0 && profile.role === "admin"
      ? admin
          .from("flags")
          .select("transaction_id, risk")
          .in("transaction_id", txIds)
          .eq("status", "open")
      : Promise.resolve({
          data: [] as Array<{ transaction_id: string; risk: RiskLevel }>,
        }),
  ]);

  const creatorNameMap = new Map<string, string>();
  for (const p of creatorProfilesRes.data ?? []) {
    creatorNameMap.set(p.id, p.full_name);
  }

  const flagRiskMap = new Map<string, RiskLevel>();
  for (const f of openFlagsRes.data ?? []) {
    const prev = flagRiskMap.get(f.transaction_id);
    if (!prev || RISK_PRIORITY[f.risk] > RISK_PRIORITY[prev]) {
      flagRiskMap.set(f.transaction_id, f.risk);
    }
  }

  const rows: TransactionRow[] = (data ?? []).map((item) => {
    const creator = item.creator as { full_name: string } | null;
    const { creator: _ignored, ...tx } = item;
    void _ignored;
    return {
      ...tx,
      creator_name:
        creator?.full_name ?? creatorNameMap.get(tx.created_by) ?? "Unknown",
      flag_risk: flagRiskMap.get(tx.id) ?? null,
    };
  });

  return (
    <TransactionsView
      transactions={rows}
      profile={profile}
      initialQuery={q}
      initialType={type}
      initialDate={date}
    />
  );
}

export default function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold leading-tight text-text">
          Transactions
        </h1>
        <p className="mt-1 text-sm text-muted">
          Record money coming in or going out. Every change stays in the history.
        </p>
      </div>

      <Suspense fallback={<TransactionsSkeleton />}>
        <TransactionsContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
