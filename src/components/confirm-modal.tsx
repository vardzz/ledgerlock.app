"use client";

import { useEffect, useRef } from "react";
import { AlertCircle, X } from "lucide-react";

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  isPending = false,
  destructive = true,
  error,
  onConfirm,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  isPending?: boolean;
  destructive?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isPending) onClose();
      }}
    >
      <div className="w-full max-w-[440px] rounded-[10px] border border-border bg-surface p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="confirm-modal-title"
            className="text-lg font-semibold text-text"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close modal"
            title="Close (Esc)"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-button text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="text-sm text-muted">{description}</div>

        {children ? <div className="mt-4">{children}</div> : null}

        <div aria-live="polite" className="mt-4">
          {error ? (
            <p className="tint-risk-high-12 flex items-center gap-2 rounded-[6px] border px-3 py-2 text-xs text-risk-high">
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="h-11 rounded-[6px] bg-button px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-raised md:h-9"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            aria-busy={isPending}
            className={
              destructive
                ? "h-11 rounded-[6px] border border-risk-high/30 bg-transparent px-4 text-sm font-medium text-risk-high transition-colors duration-150 hover:bg-risk-high/12 md:h-9"
                : "h-11 rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 md:h-9"
            }
          >
            {isPending ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
