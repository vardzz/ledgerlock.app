"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpDown,
  Info,
  Pencil,
  Plus,
  ReceiptText,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { DeleteTransactionModal } from "@/components/delete-transaction-modal";
import { TransactionModal } from "@/components/transaction-modal";
import { TransactionsToolbar } from "@/components/transactions-toolbar";
import { formatTxDate } from "@/lib/dates";
import { formatTxAmount, TX_TYPE_META } from "@/lib/tx-types";
import type { Profile, RiskLevel, Transaction } from "@/types/database";

export type TransactionRow = Transaction & {
  creator_name: string;
  flag_risk?: RiskLevel | null;
};

type SortField = "tx_date" | "amount";
type SortDir = "asc" | "desc";

const PAGE_SIZE = 20;

const FLAG_ROW_STYLES: Record<
  RiskLevel,
  { rowTint: string; badge: string; label: string; Icon: typeof ShieldAlert }
> = {
  high: {
    rowTint: "tint-risk-high-8 border-l-[3px] border-l-risk-high",
    badge: "tint-risk-high-12 border text-risk-high",
    label: "Flagged · High",
    Icon: ShieldAlert,
  },
  medium: {
    rowTint: "tint-risk-medium-8 border-l-[3px] border-l-risk-medium",
    badge: "tint-risk-medium-12 border text-risk-medium",
    label: "Flagged · Medium",
    Icon: AlertTriangle,
  },
  low: {
    rowTint: "tint-risk-low-8 border-l-[3px] border-l-risk-low",
    badge: "tint-risk-low-12 border text-risk-low",
    label: "Flagged · Low",
    Icon: Info,
  },
};

export function TransactionsView({
  transactions,
  profile,
  initialQuery,
  initialType,
  initialDate,
}: {
  transactions: TransactionRow[];
  profile: Profile;
  initialQuery: string;
  initialType: string;
  initialDate: string;
}) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);
  const [sortField, setSortField] = useState<SortField>("tx_date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  function toggleSort(field: SortField) {
    setPage(1);
    if (sortField === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  const sortedTransactions = useMemo(() => {
    const copy = [...transactions];
    copy.sort((a, b) => {
      const cmp =
        sortField === "amount"
          ? a.amount - b.amount
          : a.tx_date.localeCompare(b.tx_date);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [transactions, sortField, sortDir]);

  const totalCount = sortedTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pagedTransactions = sortedTransactions.slice(
    startIdx,
    startIdx + PAGE_SIZE,
  );

  function renderStatusBadges(tx: TransactionRow) {
    const flagStyle = tx.flag_risk ? FLAG_ROW_STYLES[tx.flag_risk] : null;
    const FlagIcon = flagStyle?.Icon;

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {tx.is_deleted ? (
          <span className="tint-risk-high-12 inline-flex items-center rounded-full border px-2 py-1 text-xs leading-none text-risk-high">
            Deleted
          </span>
        ) : tx.version > 1 ? (
          <span className="inline-flex items-center rounded-full border border-border-strong bg-surface px-2 py-1 text-xs leading-none text-text">
            Edited
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-border bg-surface px-2 py-1 text-xs leading-none text-muted">
            Active
          </span>
        )}

        {flagStyle && FlagIcon ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs leading-none ${flagStyle.badge}`}
          >
            <FlagIcon className="h-3 w-3" strokeWidth={1.5} />
            <span>{flagStyle.label}</span>
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 rounded-[6px] border border-border bg-surface px-3 py-2 text-xs text-muted">
        <Info className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
        <span>
          Every change is recorded. Fixing a genuine mistake is fine. Click any
          row to view its change history.
        </span>
      </p>

      <TransactionsToolbar
        initialQuery={initialQuery}
        initialType={initialType}
        initialDate={initialDate}
        onAddClick={() => setAddOpen(true)}
      />

      {totalCount === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[10px] border border-border bg-surface px-6 py-14 text-center">
          <ReceiptText className="mb-3 h-6 w-6 text-muted" strokeWidth={1.5} />
          <p className="text-sm text-muted">
            {initialQuery || initialType || initialDate
              ? "No transactions match your current filters."
              : "No transactions recorded yet."}
          </p>
          {!initialQuery && !initialType && !initialDate ? (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="mt-4 flex h-11 items-center gap-1.5 rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 md:h-9"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>Add transaction</span>
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {/* Mobile card layout (< 768px) */}
          <div className="space-y-3 md:hidden">
            {pagedTransactions.map((tx) => {
              const canModify =
                !tx.is_deleted &&
                (profile.role === "admin" || tx.created_by === profile.id);
              const flagStyle = tx.flag_risk
                ? FLAG_ROW_STYLES[tx.flag_risk]
                : null;

              return (
                <article
                  key={tx.id}
                  data-clickable="true"
                  onClick={() => router.push(`/transactions/${tx.id}`)}
                  className={`rounded-[10px] border border-border p-4 transition-colors duration-150 hover:bg-raised ${
                    flagStyle ? flagStyle.rowTint : "bg-surface"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-text">
                        {tx.description}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatTxDate(tx.tx_date)} · {TX_TYPE_META[tx.type].label} ·{" "}
                        {tx.category ?? "Uncategorized"}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-sm font-semibold tabular-nums text-text">
                      {formatTxAmount(tx.type, tx.amount)}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    {renderStatusBadges(tx)}
                    {canModify ? (
                      <div
                        className="flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setEditingTx(tx)}
                          aria-label={`Edit ${tx.description}`}
                          title="Edit transaction"
                          className="flex h-11 w-11 items-center justify-center rounded-[6px] bg-button text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
                        >
                          <Pencil className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingTx(tx)}
                          aria-label={`Delete ${tx.description}`}
                          title="Delete transaction"
                          className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-risk-high/30 bg-transparent text-risk-high transition-colors duration-150 hover:bg-risk-high/12"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop table (>= 768px) */}
          <div className="hidden overflow-x-auto rounded-[10px] border border-border bg-sunken md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-border bg-surface text-xs font-medium text-muted">
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("tx_date")}
                      title="Sort by date"
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors duration-150 hover:text-text"
                    >
                      <span>Date</span>
                      <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("amount")}
                      title="Sort by amount"
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors duration-150 hover:text-text"
                    >
                      <span>Amount</span>
                      <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </th>
                  <th className="px-4 py-3">Recorded by</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedTransactions.map((tx) => {
                  const canModify =
                    !tx.is_deleted &&
                    (profile.role === "admin" || tx.created_by === profile.id);
                  const flagStyle = tx.flag_risk
                    ? FLAG_ROW_STYLES[tx.flag_risk]
                    : null;

                  return (
                    <tr
                      key={tx.id}
                      data-clickable="true"
                      onClick={() => router.push(`/transactions/${tx.id}`)}
                      className={`h-11 border-b border-border last:border-b-0 transition-colors duration-150 hover:bg-raised ${
                        flagStyle ? flagStyle.rowTint : ""
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 text-muted">
                        {formatTxDate(tx.tx_date)}
                      </td>
                      <td className="max-w-[240px] truncate px-4 font-medium text-text">
                        {tx.description}
                      </td>
                      <td className="whitespace-nowrap px-4 text-muted">
                        {TX_TYPE_META[tx.type].label}
                      </td>
                      <td className="whitespace-nowrap px-4 text-muted">
                        {tx.category ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 text-right font-mono tabular-nums text-text">
                        {formatTxAmount(tx.type, tx.amount)}
                      </td>
                      <td className="whitespace-nowrap px-4 text-muted">
                        {tx.creator_name}
                      </td>
                      <td className="whitespace-nowrap px-4">
                        {renderStatusBadges(tx)}
                      </td>
                      <td
                        className="whitespace-nowrap px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {canModify ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingTx(tx)}
                              aria-label={`Edit ${tx.description}`}
                              title="Edit transaction"
                              className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-button text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
                            >
                              <Pencil className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingTx(tx)}
                              aria-label={`Delete ${tx.description}`}
                              title="Delete transaction"
                              className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-risk-high/30 bg-transparent text-risk-high transition-colors duration-150 hover:bg-risk-high/12"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-faint">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted">
            <span>
              Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, totalCount)} of{" "}
              {totalCount}
            </span>
            {totalPages > 1 ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-10 rounded-[6px] bg-button px-3 text-text transition-colors duration-150 hover:bg-raised md:h-9"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-10 rounded-[6px] bg-button px-3 text-text transition-colors duration-150 hover:bg-raised md:h-9"
                >
                  Next
                </button>
              </div>
            ) : null}
          </div>
        </>
      )}

      <TransactionModal
        key="add-modal"
        open={addOpen}
        onClose={() => setAddOpen(false)}
      />

      <TransactionModal
        key={editingTx?.id ?? "edit-modal"}
        open={Boolean(editingTx)}
        transaction={editingTx}
        onClose={() => setEditingTx(null)}
      />

      <DeleteTransactionModal
        transaction={deletingTx}
        onClose={() => setDeletingTx(null)}
      />
    </div>
  );
}
