"use client";

import { useState, useTransition } from "react";
import { softDeleteTransaction } from "@/actions/transactions";
import { ConfirmModal } from "@/components/confirm-modal";
import { useToast } from "@/components/toast-provider";
import { formatPeso } from "@/lib/money";
import type { Transaction } from "@/types/database";

export function DeleteTransactionModal({
  transaction,
  onClose,
}: {
  transaction: Transaction | null;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { showToast } = useToast();

  function handleConfirm() {
    if (!transaction) return;
    setError(null);
    startTransition(async () => {
      const result = await softDeleteTransaction(transaction.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      showToast("Transaction hidden; audit record kept");
      setReason("");
      onClose();
    });
  }

  return (
    <ConfirmModal
      open={Boolean(transaction)}
      title="Delete transaction"
      confirmLabel="Delete transaction"
      isPending={isPending}
      destructive
      error={error}
      onConfirm={handleConfirm}
      onClose={() => {
        setReason("");
        setError(null);
        onClose();
      }}
      description={
        transaction ? (
          <p>
            Are you sure you want to delete{" "}
            <span className="font-medium text-text">
              {transaction.description}
            </span>{" "}
            (
            <span className="font-mono tabular-nums text-text">
              {formatPeso(transaction.amount)}
            </span>
            )? This transaction will be hidden from active totals, but stays
            permanently in the audit trail.
          </p>
        ) : null
      }
    >
      <div className="space-y-1.5">
        <label
          htmlFor="delete-reason"
          className="block text-xs font-medium text-muted"
        >
          Reason for deleting (optional)
        </label>
        <input
          id="delete-reason"
          type="text"
          maxLength={200}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Duplicate entry"
          className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint md:h-9"
        />
        <p className="text-xs text-muted">
          This is saved in the audit trail so your admin understands the change.
        </p>
      </div>
    </ConfirmModal>
  );
}
