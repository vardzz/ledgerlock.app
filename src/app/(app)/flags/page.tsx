import { Suspense } from "react";
import { type FlagCardData } from "@/components/flag-card";
import { FlagsView } from "@/components/flags-view";
import { describeAuditEntry } from "@/lib/audit";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { RiskLevel } from "@/types/database";

const RISK_ORDER: Record<RiskLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function FlagsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-10 w-64 animate-pulse rounded-[8px] bg-raised" />
        <div className="h-9 w-24 animate-pulse rounded-[6px] bg-raised" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-32 w-full animate-pulse rounded-[10px] bg-raised"
          />
        ))}
      </div>
    </div>
  );
}

async function FlagsContent() {
  await requireRole("admin");

  const supabase = await createClient();
  const [{ data: flags }, { data: profiles }] = await Promise.all([
    supabase
      .from("flags")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name"),
  ]);

  const profileMap = new Map<string, string>();
  for (const p of profiles ?? []) {
    profileMap.set(p.id, p.full_name);
  }

  const auditSeqs = (flags ?? []).map((f) => f.audit_seq);
  const auditMap = new Map<
    number,
    {
      action: "create" | "update" | "delete";
      user_id: string;
      old_value: typeof flags extends null ? never : unknown;
      new_value: typeof flags extends null ? never : unknown;
    }
  >();

  if (auditSeqs.length > 0) {
    const { data: logs } = await supabase
      .from("audit_logs")
      .select("seq, action, user_id, old_value, new_value")
      .in("seq", auditSeqs);

    for (const log of logs ?? []) {
      auditMap.set(log.seq, log);
    }
  }

  const cards: FlagCardData[] = (flags ?? [])
    .map((flag) => {
      const audit = auditMap.get(flag.audit_seq);
      const actorName = audit
        ? (profileMap.get(audit.user_id) ?? "Unknown user")
        : "Unknown user";

      const summary = audit
        ? describeAuditEntry(
            audit.action,
            actorName,
            audit.old_value as Parameters<typeof describeAuditEntry>[2],
            audit.new_value as Parameters<typeof describeAuditEntry>[3],
          )
        : `Audit entry #${flag.audit_seq} flagged for review.`;

      const reasons = Array.isArray(flag.reasons)
        ? flag.reasons.map(String)
        : [];

      return {
        id: flag.id,
        audit_seq: flag.audit_seq,
        transaction_id: flag.transaction_id,
        risk: flag.risk,
        score: flag.score,
        reasons,
        status: flag.status,
        review_note: flag.review_note,
        reviewer_name: flag.reviewed_by
          ? (profileMap.get(flag.reviewed_by) ?? "Admin")
          : null,
        created_at: flag.created_at,
        summary,
      };
    })
    .sort((a, b) => {
      const riskDiff = RISK_ORDER[a.risk] - RISK_ORDER[b.risk];
      if (riskDiff !== 0) return riskDiff;
      return b.created_at.localeCompare(a.created_at);
    });

  return <FlagsView flags={cards} />;
}

export default function FlagsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold leading-tight text-text">
          Flags
        </h1>
        <p className="mt-1 text-sm text-muted">
          Transactions and changes flagged for management review.
        </p>
      </div>

      <Suspense fallback={<FlagsSkeleton />}>
        <FlagsContent />
      </Suspense>
    </div>
  );
}
