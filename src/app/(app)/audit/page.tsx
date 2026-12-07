import { Suspense } from "react";
import Link from "next/link";
import { verifyAuditChain } from "@/actions/audit";
import { AuditFilters } from "@/components/audit-filters";
import { AuditTimeline, type AuditEntryRow } from "@/components/audit-timeline";
import { ChainStatusBanner } from "@/components/chain-status-banner";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 25;

type SearchParams = {
  user?: string;
  action?: string;
  from?: string;
  to?: string;
  page?: string;
};

function AuditSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-12 w-full animate-pulse rounded-[10px] bg-raised" />
      <div className="flex flex-wrap gap-2">
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-9 w-32 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
      </div>
      <div className="space-y-2 rounded-[10px] border border-border bg-surface p-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-12 w-full animate-pulse rounded-[6px] bg-raised" />
        ))}
      </div>
    </div>
  );
}

function buildPageHref(params: SearchParams, page: number): string {
  const qs = new URLSearchParams();
  if (params.user) qs.set("user", params.user);
  if (params.action) qs.set("action", params.action);
  if (params.from) qs.set("from", params.from);
  if (params.to) qs.set("to", params.to);
  if (page > 1) qs.set("page", String(page));
  const str = qs.toString();
  return str ? `/audit?${str}` : "/audit";
}

async function AuditContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<SearchParams>;
}) {
  await requireRole("admin");

  const [params, supabase, initialChainResult] = await Promise.all([
    searchParamsPromise,
    createClient(),
    verifyAuditChain(),
  ]);

  const userId = params.user?.trim() ?? "";
  const action =
    params.action === "create" ||
    params.action === "update" ||
    params.action === "delete"
      ? params.action
      : "";
  const from =
    params.from && /^\d{4}-\d{2}-\d{2}$/.test(params.from) ? params.from : "";
  const to =
    params.to && /^\d{4}-\d{2}-\d{2}$/.test(params.to) ? params.to : "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const rangeFrom = (page - 1) * PAGE_SIZE;
  const rangeTo = rangeFrom + PAGE_SIZE - 1;

  let query = supabase
    .from("audit_logs")
    .select("*", { count: "exact" })
    .order("seq", { ascending: false })
    .range(rangeFrom, rangeTo);

  if (userId) {
    query = query.eq("user_id", userId);
  }
  if (action) {
    query = query.eq("action", action);
  }
  if (from) {
    query = query.gte("created_at", `${from}T00:00:00+08:00`);
  }
  if (to) {
    query = query.lte("created_at", `${to}T23:59:59.999+08:00`);
  }

  const [{ data: logs, count }, { data: profiles }] = await Promise.all([
    query,
    supabase.from("profiles").select("id, full_name").order("full_name"),
  ]);

  const profileMap = new Map<string, string>();
  for (const p of profiles ?? []) {
    profileMap.set(p.id, p.full_name);
  }

  const entries: AuditEntryRow[] = (logs ?? []).map((log) => ({
    ...log,
    actor_name: profileMap.get(log.user_id) ?? "Unknown user",
  }));

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <ChainStatusBanner initialResult={initialChainResult} />

      <AuditFilters
        users={profiles ?? []}
        initialUserId={userId}
        initialAction={action}
        initialFrom={from}
        initialTo={to}
      />

      <AuditTimeline entries={entries} showTransactionLink />

      {totalPages > 1 ? (
        <div className="flex items-center justify-between pt-2 text-xs text-muted">
          <span>
            Page {page} of {totalPages} ({totalCount} total entries)
          </span>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Link
                href={buildPageHref({ user: userId, action, from, to }, page - 1)}
                className="flex h-8 items-center rounded-[6px] bg-button px-3 text-text transition-colors duration-150 hover:bg-raised"
              >
                Previous
              </Link>
            ) : (
              <span className="flex h-8 items-center rounded-[6px] bg-button px-3 text-faint opacity-50">
                Previous
              </span>
            )}
            {page < totalPages ? (
              <Link
                href={buildPageHref({ user: userId, action, from, to }, page + 1)}
                className="flex h-8 items-center rounded-[6px] bg-button px-3 text-text transition-colors duration-150 hover:bg-raised"
              >
                Next
              </Link>
            ) : (
              <span className="flex h-8 items-center rounded-[6px] bg-button px-3 text-faint opacity-50">
                Next
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AuditPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold leading-tight text-text">
          Audit trail
        </h1>
        <p className="mt-1 text-sm text-muted">
          Append-only, hash-chained log of every transaction change.
        </p>
      </div>

      <Suspense fallback={<AuditSkeleton />}>
        <AuditContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
