"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, Info, X } from "lucide-react";
import {
  createTransaction,
  updateTransaction,
  type TransactionActionState,
} from "@/actions/transactions";
import { useToast } from "@/components/toast-provider";
import { todayManilaDate } from "@/lib/dates";
import { isTxType, TX_TYPE_META, TX_TYPES } from "@/lib/tx-types";
import type { Transaction, TxType } from "@/types/database";

const LAST_CATEGORY_KEY = "ledgerlock:lastCategory";
const initialState: TransactionActionState = {};

function stripCommas(value: string): string {
  return value.replace(/,/g, "").trim();
}

function formatThousands(raw: string): string {
  const cleaned = stripCommas(raw);
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return raw;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return raw;
  return new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

type FieldErrors = {
  description?: string;
  amountPesos?: string;
  txDate?: string;
};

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
  const { showToast } = useToast();

  const [type, setType] = useState<TxType>(
    transaction?.type ?? "expense",
  );
  const [txDate, setTxDate] = useState(
    transaction?.tx_date ?? todayManilaDate(),
  );
  const [description, setDescription] = useState(
    transaction?.description ?? "",
  );
  const [amountDisplay, setAmountDisplay] = useState(
    transaction ? formatThousands((transaction.amount / 100).toFixed(2)) : "",
  );
  const [category, setCategory] = useState(() => {
    if (transaction) return transaction.category ?? "";
    if (typeof window !== "undefined") {
      return window.localStorage.getItem(LAST_CATEGORY_KEY) ?? "";
    }
    return "";
  });
  const [reason, setReason] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const descRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const handledSuccessRef = useRef(false);

  useEffect(() => {
    if (open) {
      descRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (state.success && !handledSuccessRef.current) {
      handledSuccessRef.current = true;
      if (!isEditing && typeof window !== "undefined") {
        window.localStorage.setItem(LAST_CATEGORY_KEY, category.trim());
      }
      showToast(
        isEditing ? "Changes saved to audit trail" : "Transaction recorded",
      );
      onClose();
    }
  }, [state.success, isEditing, category, showToast, onClose]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isPending) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, isPending, onClose]);

  if (!open) {
    return null;
  }

  function validateField(name: keyof FieldErrors, val: string): string | undefined {
    if (name === "description") {
      const trimmed = val.trim();
      if (trimmed.length < 2) return "Enter at least 2 characters.";
      if (trimmed.length > 200) return "Keep description under 200 characters.";
    }
    if (name === "amountPesos") {
      const cleaned = stripCommas(val);
      if (!/^\d+(\.\d{1,2})?$/.test(cleaned) || Number(cleaned) <= 0) {
        return "Enter a valid amount greater than 0 (e.g. 1,500.00).";
      }
      if (Number(cleaned) > 100_000_000) {
        return "Amount exceeds maximum allowed limit.";
      }
    }
    if (name === "txDate") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
        return "Choose a valid date.";
      }
    }
    return undefined;
  }

  function handleBlur(name: keyof FieldErrors, val: string) {
    const err = validateField(name, val);
    setFieldErrors((prev) => ({ ...prev, [name]: err }));
    if (name === "amountPesos" && !err) {
      setAmountDisplay(formatThousands(val));
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const nextErrors: FieldErrors = {
      description: validateField("description", description),
      amountPesos: validateField("amountPesos", amountDisplay),
      txDate: validateField("txDate", txDate),
    };
    setFieldErrors(nextErrors);

    if (nextErrors.description) {
      e.preventDefault();
      descRef.current?.focus();
      return;
    }
    if (nextErrors.amountPesos) {
      e.preventDefault();
      amountRef.current?.focus();
      return;
    }
    if (nextErrors.txDate) {
      e.preventDefault();
      dateRef.current?.focus();
      return;
    }

    handledSuccessRef.current = false;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isPending) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-[10px] border border-border bg-surface p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="transaction-modal-title"
            className="text-lg font-semibold text-text"
          >
            {isEditing ? "Edit transaction" : "Add transaction"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close modal"
            title="Close (Esc)"
            className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-button text-muted transition-colors duration-150 hover:bg-raised hover:text-text md:h-8 md:w-8"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="mb-4 flex items-start gap-2 rounded-[6px] border border-border bg-sunken px-3 py-2 text-xs text-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          <span>Every change is recorded. Fixing a genuine mistake is fine.</span>
        </p>

        <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4">
          {transaction ? (
            <input type="hidden" name="id" value={transaction.id} />
          ) : null}
          <input
            type="hidden"
            name="amountPesos"
            value={stripCommas(amountDisplay)}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                value={type}
                onChange={(e) => {
                  if (isTxType(e.target.value)) setType(e.target.value);
                }}
                className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text md:h-9"
              >
                {TX_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {TX_TYPE_META[t].optionLabel}
                  </option>
                ))}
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
                ref={dateRef}
                id="tx-date"
                name="txDate"
                type="date"
                required
                value={txDate}
                aria-invalid={Boolean(fieldErrors.txDate)}
                onChange={(e) => setTxDate(e.target.value)}
                onBlur={(e) => handleBlur("txDate", e.target.value)}
                className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text md:h-9"
              />
              {fieldErrors.txDate ? (
                <p className="flex items-center gap-1.5 text-xs text-risk-high">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{fieldErrors.txDate}</span>
                </p>
              ) : null}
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
              ref={descRef}
              id="tx-description"
              name="description"
              type="text"
              required
              maxLength={200}
              value={description}
              aria-invalid={Boolean(fieldErrors.description)}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={(e) => handleBlur("description", e.target.value)}
              placeholder="e.g. Office Supplies"
              className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint md:h-9"
            />
            {fieldErrors.description ? (
              <p className="flex items-center gap-1.5 text-xs text-risk-high">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span>{fieldErrors.description}</span>
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                  ref={amountRef}
                  id="tx-amount"
                  type="text"
                  inputMode="decimal"
                  required
                  value={amountDisplay}
                  aria-invalid={Boolean(fieldErrors.amountPesos)}
                  onChange={(e) => setAmountDisplay(e.target.value)}
                  onBlur={(e) => handleBlur("amountPesos", e.target.value)}
                  placeholder="0.00"
                  className="h-11 w-full rounded-[6px] border border-border bg-input pl-7 pr-3 font-mono text-sm tabular-nums text-text placeholder:text-faint md:h-9"
                />
              </div>
              {fieldErrors.amountPesos ? (
                <p className="flex items-center gap-1.5 text-xs text-risk-high">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{fieldErrors.amountPesos}</span>
                </p>
              ) : null}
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
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Operations (optional)"
                className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint md:h-9"
              />
            </div>
          </div>

          {isEditing ? (
            <div className="space-y-1.5">
              <label
                htmlFor="tx-reason"
                className="block text-xs font-medium text-muted"
              >
                Reason for change (optional)
              </label>
              <input
                id="tx-reason"
                type="text"
                maxLength={200}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Corrected receipt total"
                className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint md:h-9"
              />
              <p className="text-xs text-muted">
                This is saved in the audit trail so your admin understands the change.
              </p>
            </div>
          ) : null}

          <div aria-live="polite">
            {state.error ? (
              <p className="tint-risk-high-12 flex items-center gap-2 rounded-[6px] border px-3 py-2 text-xs text-risk-high">
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>{state.error}</span>
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="h-11 rounded-[6px] bg-button px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-raised md:h-9"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              aria-busy={isPending}
              className="h-11 rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 md:h-9"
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
