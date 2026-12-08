"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { updateFlagStatus } from "@/actions/flags";
import { ConfirmModal } from "@/components/confirm-modal";
import { useToast } from "@/components/toast-provider";
import { formatManilaDateTime } from "@/lib/dates";
import type { FlagStatus, RiskLevel } from "@/types/database";

export type FlagCardData = {
  id: string;
  audit_seq: number;
  transaction_id: string;
  risk: RiskLevel;
  score: number;
  reasons: string[];
  status: FlagStatus;
  review_note: string | null;
  reviewer_name: string | null;
  created_at: string;
  summary: string;
};

const RISK_STYLES: Record<
  RiskLevel,
  {
    label: string;
    borderLeft: string;
    badge: string;
    Icon: typeof ShieldAlert;
  }
> = {
  high: {
    label: "High",
    borderLeft: "border-l-risk-high",
    badge: "tint-risk-high-12 border text-risk-high",
    Icon: ShieldAlert,
  },
  medium: {
    label: "Medium",
    borderLeft: "border-l-risk-medium",
    badge: "tint-risk-medium-12 border text-risk-medium",
    Icon: AlertTriangle,
  },
  low: {
    label: "Low",
    borderLeft: "border-l-risk-low",
    badge: "tint-risk-low-12 border text-risk-low",
    Icon: Info,
  },
};

export function FlagCard({ flag }: { flag: FlagCardData }) {
  const [noteOpen, setNoteOpen] = useState(Boolean(flag.review_note));
  const [note, setNote] = useState(flag.review_note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [confirmDismissOpen, setConfirmDismissOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { showToast } = useToast();

  const isCalm = flag.status !== "open";
  const style = RISK_STYLES[flag.risk];
  const RiskIcon = style.Icon;

  function submitStatus(nextStatus: FlagStatus, toastMsg: string) {
    setError(null);
    startTransition(async () => {
      const result = await updateFlagStatus({
        flagId: flag.id,
        status: nextStatus,
        reviewNote: note,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setConfirmDismissOpen(false);
      showToast(toastMsg);
    });
  }

  return (
    <>
      <article
        className={`rounded-[10px] border border-border bg-surface p-5 ${
          isCalm ? "" : `border-l-[3px] ${style.borderLeft}`
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs leading-none ${
                isCalm
                  ? "border-border bg-sunken text-muted"
                  : style.badge
              }`}
            >
              <RiskIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{style.label}</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-muted">
              Score {flag.score} · Entry #{flag.audit_seq}
            </span>
            <span className="text-xs text-muted">
              · {formatManilaDateTime(flag.created_at)}
            </span>
          </div>

          <Link
            href={`/transactions/${flag.transaction_id}`}
            className="text-xs text-muted underline-offset-4 hover:text-text hover:underline"
          >
            View transaction
          </Link>
        </div>

        <p
          className={`mt-3 text-sm font-medium ${
            isCalm ? "text-muted" : "text-text"
          }`}
        >
          {flag.summary}
        </p>

        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted">
          {flag.reasons.map((reason, idx) => (
            <li key={idx}>{reason}</li>
          ))}
        </ul>

        {flag.reviewer_name && flag.status !== "open" ? (
          <p className="mt-3 text-xs text-muted">
            Marked as <span className="capitalize">{flag.status}</span> by{" "}
            {flag.reviewer_name}
          </p>
        ) : null}

        {noteOpen ? (
          <div className="mt-4 space-y-1.5">
            <label
              htmlFor={`note-${flag.id}`}
              className="block text-xs font-medium text-muted"
            >
              Review note
            </label>
            <textarea
              id={`note-${flag.id}`}
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add context or explanation for this review..."
              className="w-full rounded-[6px] border border-border bg-input px-3 py-2 text-sm text-text placeholder:text-faint"
            />
          </div>
        ) : null}

        <div aria-live="polite" className="mt-3">
          {error ? (
            <p className="tint-risk-high-12 flex items-center gap-2 rounded-[6px] border px-3 py-2 text-xs text-risk-high">
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {flag.status !== "reviewed" ? (
            <button
              type="button"
              disabled={isPending}
              aria-busy={isPending}
              onClick={() => submitStatus("reviewed", "Flag marked as reviewed")}
              className="flex h-10 items-center gap-1.5 rounded-[6px] bg-primary px-3 text-xs font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 md:h-9"
            >
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Mark reviewed</span>
            </button>
          ) : null}

          {flag.status !== "dismissed" ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => setConfirmDismissOpen(true)}
              className="flex h-10 items-center gap-1.5 rounded-[6px] bg-button px-3 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised md:h-9"
            >
              <XCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Dismiss</span>
            </button>
          ) : null}

          {flag.status !== "open" ? (
            <button
              type="button"
              disabled={isPending}
              aria-busy={isPending}
              onClick={() => submitStatus("open", "Flag reopened for review")}
              className="flex h-10 items-center gap-1.5 rounded-[6px] bg-button px-3 text-xs font-medium text-muted transition-colors duration-150 hover:bg-raised hover:text-text md:h-9"
            >
              <span>Reopen</span>
            </button>
          ) : null}

          {!noteOpen ? (
            <button
              type="button"
              onClick={() => setNoteOpen(true)}
              className="flex h-10 items-center rounded-[6px] px-3 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-text md:h-9"
            >
              Add note
            </button>
          ) : (
            <button
              type="button"
              disabled={isPending}
              aria-busy={isPending}
              onClick={() => submitStatus(flag.status, "Review note saved")}
              className="flex h-10 items-center rounded-[6px] bg-button px-3 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised md:h-9"
            >
              Save note
            </button>
          )}
        </div>
      </article>

      <ConfirmModal
        open={confirmDismissOpen}
        title="Dismiss flag"
        confirmLabel="Dismiss flag"
        isPending={isPending}
        destructive={false}
        error={error}
        onConfirm={() => submitStatus("dismissed", "Flag dismissed")}
        onClose={() => setConfirmDismissOpen(false)}
        description={
          <p>
            Dismissing <span className="font-medium text-text">{flag.summary}</span>{" "}
            marks it as resolved without further action. It stays visible under
            the Dismissed tab.
          </p>
        }
      />
    </>
  );
}
