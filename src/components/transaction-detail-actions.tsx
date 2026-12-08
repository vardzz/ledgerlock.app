"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { DeleteTransactionModal } from "@/components/delete-transaction-modal";
import { TransactionModal } from "@/components/transaction-modal";
import type { Transaction } from "@/types/database";

export function TransactionDetailActions({
  transaction,
  canModify,
}: {
  transaction: Transaction;
  canModify: boolean;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!canModify) {
    return null;
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          title="Edit this transaction"
          className="flex h-11 items-center gap-1.5 rounded-[6px] bg-button px-3 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised md:h-9"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          title="Soft-delete this transaction"
          className="flex h-11 items-center gap-1.5 rounded-[6px] border border-risk-high/30 bg-transparent px-3 text-xs font-medium text-risk-high transition-colors duration-150 hover:bg-risk-high/12 md:h-9"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Delete</span>
        </button>
      </div>

      <TransactionModal
        key={editOpen ? `detail-edit-${transaction.id}` : "detail-edit-closed"}
        open={editOpen}
        transaction={transaction}
        onClose={() => setEditOpen(false)}
      />

      <DeleteTransactionModal
        transaction={deleteOpen ? transaction : null}
        onClose={() => setDeleteOpen(false)}
      />
    </>
  );
}
