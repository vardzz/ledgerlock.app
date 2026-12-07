"use client";

import { useEffect, useState, useTransition } from "react";
import { AlertCircle, X } from "lucide-react";
import { softDeleteTransaction } from "@/actions/transactions";
import { formatPeso } from "@/lib/money";
import type { Transaction } from "@/types/database";

export function DeleteTransactionModal({
  transaction,
  onClose,
}: {
  transaction: Transaction | null;
  onClose: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!transaction) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [transaction, onClose]);

  if (!transaction) {
    return null;
  }

  function handleConfirm() {
    if (!transaction) return;
    setError(null);
    startTransition(async () => {
      const result = await softDeleteTransaction(transaction.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[420px] rounded-[10px] border border-border bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="delete-modal-title"
            className="text-lg font-semibold text-text"
          >
            Delete transaction
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] bg-button text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="text-sm text-muted">
          Are you sure you want to delete{" "}
          <span className="font-medium text-text">
            {transaction.description}
          </span>{" "}
          (<span className="font-mono tabular-nums text-text">{formatPeso(transaction.amount)}</span>)?
          This marks the transaction as deleted while preserving its full audit
          history.
        </p>

        <div aria-live="polite" className="mt-4">
          {error ? (
            <p className="flex items-center gap-2 rounded-[6px] border border-risk-high/30 bg-risk-high/12 px-3 py-2 text-xs text-risk-high">
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="h-9 cursor-pointer rounded-[6px] bg-button px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-raised disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isPending}
            className="h-9 cursor-pointer rounded-[6px] border border-risk-high/30 bg-transparent px-4 text-sm font-medium text-risk-high transition-colors duration-150 hover:bg-risk-high/12 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Deleting..." : "Delete transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}
