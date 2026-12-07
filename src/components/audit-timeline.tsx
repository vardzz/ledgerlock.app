"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronRight, Copy, ScrollText } from "lucide-react";
import { AuditDiffView } from "@/components/audit-diff-view";
import { describeAuditEntry } from "@/lib/audit";
import { formatManilaDateTime } from "@/lib/dates";
import type { AuditAction, AuditLog } from "@/types/database";

export type AuditEntryRow = AuditLog & {
  actor_name: string;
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
    className: "border-border bg-surface text-muted",
  },
  delete: {
    label: "Deleted",
    className: "border-risk-high/30 bg-risk-high/12 text-risk-high",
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
      setTimeout(() => setCopiedSeq((current) => (current === seq ? null : current)), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[10px] border border-border bg-surface px-6 py-12 text-center">
        <ScrollText className="mb-3 h-6 w-6 text-muted" strokeWidth={1.5} />
        <p className="text-sm text-muted">No audit entries recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[10px] border border-border bg-sunken">
      <ul className="divide-y divide-border">
        {entries.map((entry) => {
          const isExpanded = expandedSeqs.has(entry.seq);
          const badge = ACTION_BADGE[entry.action];
          const sentence = describeAuditEntry(
            entry.action,
            entry.actor_name,
            entry.old_value,
            entry.new_value,
          );

          return (
            <li key={entry.seq} className="transition-colors duration-150">
              <button
                type="button"
                onClick={() => toggleRow(entry.seq)}
                aria-expanded={isExpanded}
                className="flex w-full cursor-pointer items-start justify-between gap-4 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-raised"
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
                        className="flex h-7 cursor-pointer items-center gap-1 rounded-[6px] bg-button px-2 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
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
