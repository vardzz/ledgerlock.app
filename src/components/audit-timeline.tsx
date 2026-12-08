"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Info,
  ScrollText,
  ShieldAlert,
} from "lucide-react";
import { AuditDiffView } from "@/components/audit-diff-view";
import { useToast } from "@/components/toast-provider";
import { describeAuditEntry } from "@/lib/audit";
import { formatManilaDateTime } from "@/lib/dates";
import type { AuditAction, AuditLog, RiskLevel } from "@/types/database";

export type AuditEntryRow = AuditLog & {
  actor_name: string;
  flag_risk?: RiskLevel | null;
};

const ACTION_BADGE: Record<
  AuditAction,
  { label: string; className: string }
> = {
  create: {
    label: "Created",
    className: "border-border bg-surface text-text",
  },
  update: {
    label: "Edited",
    className: "border-border-strong bg-surface text-text",
  },
  delete: {
    label: "Deleted",
    className: "tint-risk-high-12 border text-risk-high",
  },
};

const FLAG_STYLES: Record<
  RiskLevel,
  { rowTint: string; badge: string; label: string; Icon: typeof ShieldAlert }
> = {
  high: {
    rowTint: "tint-risk-high-8",
    badge: "tint-risk-high-12 border text-risk-high",
    label: "Flagged · High",
    Icon: ShieldAlert,
  },
  medium: {
    rowTint: "tint-risk-medium-8",
    badge: "tint-risk-medium-12 border text-risk-medium",
    label: "Flagged · Medium",
    Icon: AlertTriangle,
  },
  low: {
    rowTint: "tint-risk-low-8",
    badge: "tint-risk-low-12 border text-risk-low",
    label: "Flagged · Low",
    Icon: Info,
  },
};

export function AuditTimeline({
  entries,
  showTransactionLink = false,
  defaultExpandedSeq,
}: {
  entries: AuditEntryRow[];
  showTransactionLink?: boolean;
  defaultExpandedSeq?: number;
}) {
  const { showToast } = useToast();
  const [expandedSeqs, setExpandedSeqs] = useState<Set<number>>(() =>
    defaultExpandedSeq !== undefined ? new Set([defaultExpandedSeq]) : new Set(),
  );
  const [copiedSeq, setCopiedSeq] = useState<number | null>(null);

  function toggleRow(seq: number) {
    setExpandedSeqs((prev) => {
      const next = new Set(prev);
      if (next.has(seq)) {
        next.delete(seq);
      } else {
        next.add(seq);
      }
      return next;
    });
  }

  async function handleCopyHash(seq: number, hash: string) {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedSeq(seq);
      showToast(`Copied hash for entry #${seq}`);
      setTimeout(
        () => setCopiedSeq((current) => (current === seq ? null : current)),
        2000,
      );
    } catch {
      showToast("Could not copy hash", "error");
    }
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[10px] border border-border bg-surface px-6 py-12 text-center">
        <ScrollText className="mb-3 h-6 w-6 text-muted" strokeWidth={1.5} />
        <p className="text-sm text-muted">No changes recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[10px] border border-border bg-sunken">
      <ul className="divide-y divide-border">
        {entries.map((entry) => {
          const isExpanded = expandedSeqs.has(entry.seq);
          const badge = ACTION_BADGE[entry.action];
          const flagStyle = entry.flag_risk
            ? FLAG_STYLES[entry.flag_risk]
            : null;
          const FlagIcon = flagStyle?.Icon;
          const sentence = describeAuditEntry(
            entry.action,
            entry.actor_name,
            entry.old_value,
            entry.new_value,
          );

          return (
            <li
              key={entry.seq}
              className={`transition-colors duration-150 ${
                flagStyle ? flagStyle.rowTint : ""
              }`}
            >
              <button
                type="button"
                onClick={() => toggleRow(entry.seq)}
                aria-expanded={isExpanded}
                title={isExpanded ? "Hide technical details" : "Show before & after details"}
                className="flex w-full items-start justify-between gap-4 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-raised"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 shrink-0 text-muted">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
                    ) : (
                      <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </span>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs tabular-nums text-muted">
                        #{entry.seq}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs leading-none ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      {flagStyle && FlagIcon ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs leading-none ${flagStyle.badge}`}
                        >
                          <FlagIcon className="h-3 w-3" strokeWidth={1.5} />
                          <span>{flagStyle.label}</span>
                        </span>
                      ) : null}
                      <span className="text-sm text-text">{sentence}</span>
                    </div>
                    <p className="text-xs text-muted">
                      {entry.actor_name} · {formatManilaDateTime(entry.created_at)}
                    </p>
                  </div>
                </div>
              </button>

              {isExpanded ? (
                <div className="border-t border-border bg-bg px-4 py-4 md:pl-11">
                  <AuditDiffView
                    oldValue={entry.old_value}
                    newValue={entry.new_value}
                    actorName={entry.actor_name}
                    createdAt={entry.created_at}
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="text-muted">Hash:</span>
                      <code className="truncate font-mono text-[13px] text-text">
                        {entry.hash.slice(0, 16)}…{entry.hash.slice(-8)}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyHash(entry.seq, entry.hash)}
                        aria-label={`Copy full hash for entry #${entry.seq}`}
                        title="Copy full SHA-256 hash"
                        className="flex h-9 items-center gap-1 rounded-[6px] bg-button px-2.5 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-text md:h-7"
                      >
                        {copiedSeq === entry.seq ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-success" strokeWidth={1.5} />
                            <span className="text-success">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    {showTransactionLink ? (
                      <Link
                        href={`/transactions/${entry.transaction_id}`}
                        className="text-xs text-muted underline-offset-4 hover:text-text hover:underline"
                      >
                        View transaction
                      </Link>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
