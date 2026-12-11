import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { DashboardStats } from "@/components/dashboard-stats";
import { ErrorState } from "@/components/error-state";
import { FlagsRiskChart } from "@/components/flags-risk-chart";
import {
  RecentActivityFeed,
  type RecentActivityItem,
} from "@/components/recent-activity-feed";
import { describeAuditEntry } from "@/lib/audit";
import { requireRole } from "@/lib/auth";
import { daysAgoIso } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-[10px] bg-raised"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-[10px] bg-raised" />
        <div className="h-64 animate-pulse rounded-[10px] bg-raised" />
      </div>
    </div>
  );
}

async function DashboardContent() {
  await requireRole("admin");

  const supabase = await createClient();
  const sevenDaysAgoIso = daysAgoIso(7);

  const [
    { data: activeTxs, error: txError },
    { data: flags, error: flagsError },
    { count: weekChangesCount, error: countError },
    { data: recentLogs, error: logsError },
    { data: profiles },
  ] = await Promise.all([
    supabase
      .from("transactions")
      .select("type, amount")
      .eq("is_deleted", false),
    supabase.from("flags").select("risk, status"),
    supabase
      .from("audit_logs")
      .select("seq", { count: "exact", head: true })
      .gte("created_at", sevenDaysAgoIso),
    supabase
      .from("audit_logs")
      .select("seq, transaction_id, action, user_id, old_value, new_value, created_at")
      .order("seq", { ascending: false })
      .limit(8),
    supabase.from("profiles").select("id, full_name"),
  ]);

  if (txError || flagsError || countError || logsError) {
    return (
      <ErrorState
        title="Could not load dashboard"
        message="We couldn't fetch the latest totals and activity. Please try again."
      />
    );
  }

  let totalIncomeCentavos = 0;
  let totalExpensesCentavos = 0;
  let totalAssetsCentavos = 0;
  let totalLiabilitiesCentavos = 0;
  let totalEquityCentavos = 0;
  for (const tx of activeTxs ?? []) {
    if (tx.type === "income") totalIncomeCentavos += tx.amount;
    else if (tx.type === "expense") totalExpensesCentavos += tx.amount;
    else if (tx.type === "asset") totalAssetsCentavos += tx.amount;
    else if (tx.type === "liability") totalLiabilitiesCentavos += tx.amount;
    else if (tx.type === "equity") totalEquityCentavos += tx.amount;
  }

  let openFlagsCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;
  for (const flag of flags ?? []) {
    if (flag.status === "open") {
      openFlagsCount += 1;
    }
    if (flag.risk === "high") highCount += 1;
    else if (flag.risk === "medium") mediumCount += 1;
    else lowCount += 1;
  }

  const profileMap = new Map<string, string>();
  for (const p of profiles ?? []) {
    profileMap.set(p.id, p.full_name);
  }

  const recentItems: RecentActivityItem[] = (recentLogs ?? []).map((log) => ({
    seq: log.seq,
    transaction_id: log.transaction_id,
    action: log.action,
    created_at: log.created_at,
    summary: describeAuditEntry(
      log.action,
      profileMap.get(log.user_id) ?? "Unknown user",
      log.old_value,
      log.new_value,
    ),
  }));

  return (
    <div className="space-y-6">
      {openFlagsCount > 0 ? (
        <section
          role="status"
          className="tint-risk-medium-12 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border px-4 py-3"
        >
          <div className="flex items-center gap-2.5 text-sm text-text">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-risk-medium"
              strokeWidth={1.5}
            />
            <span>
              <strong className="font-semibold font-mono tabular-nums">
                {openFlagsCount}
              </strong>{" "}
              {openFlagsCount === 1 ? "item needs" : "items need"} your review.
            </span>
          </div>
          <Link
            href="/flags"
            className="flex h-10 items-center gap-1.5 rounded-[6px] bg-button px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised md:h-9"
          >
            <span>Review flags</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </section>
      ) : null}

      <DashboardStats
        totalIncomeCentavos={totalIncomeCentavos}
        totalExpensesCentavos={totalExpensesCentavos}
        totalAssetsCentavos={totalAssetsCentavos}
        totalLiabilitiesCentavos={totalLiabilitiesCentavos}
        totalEquityCentavos={totalEquityCentavos}
        openFlagsCount={openFlagsCount}
        changesThisWeekCount={weekChangesCount ?? 0}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <FlagsRiskChart high={highCount} medium={mediumCount} low={lowCount} />
        <RecentActivityFeed items={recentItems} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold leading-tight text-text">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted">
          See if anything needs your attention, alongside totals and recent changes.
        </p>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
