"use client";

import { useState, useTransition } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import {
  verifyAuditChain,
  type ChainVerificationResult,
} from "@/actions/audit";

export function ChainStatusBanner({
  initialResult,
}: {
  initialResult: ChainVerificationResult;
}) {
  const [result, setResult] = useState<ChainVerificationResult>(initialResult);
  const [isPending, startTransition] = useTransition();

  function handleVerify() {
    startTransition(async () => {
      const next = await verifyAuditChain();
      setResult(next);
    });
  }

  const isError = Boolean(result.error);
  const isIntact = !isError && result.intact;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-[10px] border px-4 py-3 ${
        isIntact
          ? "border-success/30 bg-success/12 text-success"
          : "border-risk-high/30 bg-risk-high/12 text-risk-high"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5 text-sm font-medium">
        {isIntact ? (
          <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.5} />
        ) : (
          <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={1.5} />
        )}

        <span>
          {isError
            ? result.error
            : isIntact
              ? `Chain intact · ${result.totalEntries} ${
                  result.totalEntries === 1 ? "entry" : "entries"
                } verified.`
              : `Tampering detected at entry #${result.brokenSeq ?? "?"}.`}
        </span>
      </div>

      <button
        type="button"
        onClick={handleVerify}
        disabled={isPending}
        className="h-9 cursor-pointer rounded-[6px] bg-button px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Verifying..." : "Verify chain"}
      </button>
    </div>
  );
}
