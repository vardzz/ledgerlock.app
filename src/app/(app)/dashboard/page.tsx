import { Suspense } from "react";
import { DashboardStats } from "@/components/dashboard-stats";
import { FlagsRiskChart } from "@/components/flags-risk-chart";
import {
  RecentActivityFeed,
  type RecentActivityItem,
} from "@/components/recent-activity-feed";
import { describeAuditEntry } from "@/lib/audit";
import { requireRole } from "@/lib/auth";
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
  const sevenDaysAgoIso = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const [
    { data: activeTxs },
    { data: flags },
    { count: weekChangesCount },
    { data: recentLogs },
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

  let totalIncomeCentavos = 0;
  let totalExpensesCentavos = 0;
  for (const tx of activeTxs ?? []) {
    if (tx.type === "income") {
      totalIncomeCentavos += tx.amount;
    } else {
      totalExpensesCentavos += tx.amount;
    }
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
      <DashboardStats
        totalIncomeCentavos={totalIncomeCentavos}
        totalExpensesCentavos={totalExpensesCentavos}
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
          Financial totals, open review flags, and recent audit activity.
        </p>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
