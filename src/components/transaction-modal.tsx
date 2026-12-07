"use client";

import { useActionState, useEffect } from "react";
import { AlertCircle, X } from "lucide-react";
import {
  createTransaction,
  updateTransaction,
  type TransactionActionState,
} from "@/actions/transactions";
import { todayManilaDate } from "@/lib/dates";
import type { Transaction } from "@/types/database";

const initialState: TransactionActionState = {};

export function TransactionModal({
  open,
  transaction,
  onClose,
}: {
  open: boolean;
  transaction?: Transaction | null;
  onClose: () => void;
}) {
  const isEditing = Boolean(transaction);
  const action = isEditing ? updateTransaction : createTransaction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) {
      onClose();
    }
  }, [state.success, onClose]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[440px] rounded-[10px] border border-border bg-surface p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="transaction-modal-title"
            className="text-lg font-semibold text-text"
          >
            {isEditing ? "Edit transaction" : "Add transaction"}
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

        <form action={formAction} className="space-y-4">
          {transaction ? (
            <input type="hidden" name="id" value={transaction.id} />
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="tx-type"
                className="block text-xs font-medium text-muted"
              >
                Type
              </label>
              <select
                id="tx-type"
                name="type"
                defaultValue={transaction?.type ?? "expense"}
                className="h-9 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tx-date"
                className="block text-xs font-medium text-muted"
              >
                Date
              </label>
              <input
                id="tx-date"
                name="txDate"
                type="date"
                required
                defaultValue={transaction?.tx_date ?? todayManilaDate()}
                className="h-9 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tx-description"
              className="block text-xs font-medium text-muted"
            >
              Description
            </label>
            <input
              id="tx-description"
              name="description"
              type="text"
              required
              maxLength={200}
              defaultValue={transaction?.description ?? ""}
              placeholder="e.g. Office Supplies"
              className="h-9 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="tx-amount"
                className="block text-xs font-medium text-muted"
              >
                Amount
              </label>
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-3 font-mono text-sm text-muted">
                  ₱
                </span>
                <input
                  id="tx-amount"
                  name="amountPesos"
                  type="text"
                  inputMode="decimal"
                  required
                  defaultValue={
                    transaction ? (transaction.amount / 100).toFixed(2) : ""
                  }
                  placeholder="0.00"
                  className="h-9 w-full rounded-[6px] border border-border bg-input pl-7 pr-3 font-mono text-sm tabular-nums text-text placeholder:text-faint focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tx-category"
                className="block text-xs font-medium text-muted"
              >
                Category
              </label>
              <input
                id="tx-category"
                name="category"
                type="text"
                maxLength={60}
                defaultValue={transaction?.category ?? ""}
                placeholder="Optional"
                className="h-9 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
              />
            </div>
          </div>

          <div aria-live="polite">
            {state.error ? (
              <p className="flex items-center gap-2 rounded-[6px] border border-risk-high/30 bg-risk-high/12 px-3 py-2 text-xs text-risk-high">
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>{state.error}</span>
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 cursor-pointer rounded-[6px] bg-button px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-raised"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="h-9 cursor-pointer rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Add transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
