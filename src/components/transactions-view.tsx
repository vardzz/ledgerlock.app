"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, ReceiptText, Trash2 } from "lucide-react";
import { DeleteTransactionModal } from "@/components/delete-transaction-modal";
import { TransactionModal } from "@/components/transaction-modal";
import { TransactionsToolbar } from "@/components/transactions-toolbar";
import { formatTxDate } from "@/lib/dates";
import { formatPeso } from "@/lib/money";
import type { Profile, Transaction } from "@/types/database";

export type TransactionRow = Transaction & {
  creator_name: string;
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

  return (
    <div className="space-y-4">
      <TransactionsToolbar
        initialQuery={initialQuery}
        initialType={initialType}
        initialDate={initialDate}
        onAddClick={() => setAddOpen(true)}
      />

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[10px] border border-border bg-surface px-6 py-14 text-center">
          <ReceiptText className="mb-3 h-6 w-6 text-muted" strokeWidth={1.5} />
          <p className="text-sm text-muted">
            {initialQuery || initialType || initialDate
              ? "No transactions match the current filters."
              : "No transactions recorded yet."}
          </p>
          {!initialQuery && !initialType && !initialDate ? (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="mt-4 flex h-9 cursor-pointer items-center gap-1.5 rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>Add transaction</span>
            </button>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-border bg-sunken">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-xs font-medium text-muted">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Recorded by</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const canModify =
                  !tx.is_deleted &&
                  (profile.role === "admin" || tx.created_by === profile.id);
                const sign = tx.type === "income" ? "+" : "−";

                return (
                  <tr
                    key={tx.id}
                    onClick={() => router.push(`/transactions/${tx.id}`)}
                    className="h-11 cursor-pointer border-b border-border last:border-b-0 transition-colors duration-150 hover:bg-raised"
                  >
                    <td className="whitespace-nowrap px-4 text-muted">
                      {formatTxDate(tx.tx_date)}
                    </td>
                    <td className="max-w-[260px] truncate px-4 font-medium text-text">
                      {tx.description}
                    </td>
                    <td className="whitespace-nowrap px-4 text-muted">
                      {tx.category ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 text-right font-mono tabular-nums text-text">
                      {sign}
                      {formatPeso(tx.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 text-muted">
                      {tx.creator_name}
                    </td>
                    <td className="whitespace-nowrap px-4">
                      {tx.is_deleted ? (
                        <span className="inline-flex items-center rounded-full border border-risk-high/30 bg-risk-high/12 px-2 py-1 text-xs leading-none text-risk-high">
                          Deleted
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-border bg-surface px-2 py-1 text-xs leading-none text-muted">
                          Active
                        </span>
                      )}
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
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] bg-button text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
                          >
                            <Pencil className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTx(tx)}
                            aria-label={`Delete ${tx.description}`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-risk-high/30 bg-transparent text-risk-high transition-colors duration-150 hover:bg-risk-high/12"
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
