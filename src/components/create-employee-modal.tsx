"use client";

import { useActionState, useEffect } from "react";
import { AlertCircle, X } from "lucide-react";
import {
  createEmployeeAccount,
  type CreateEmployeeState,
} from "@/actions/users";

const initialState: CreateEmployeeState = {};

export function CreateEmployeeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    createEmployeeAccount,
    initialState,
  );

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
      aria-labelledby="create-employee-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[420px] rounded-[10px] border border-border bg-surface p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="create-employee-title"
            className="text-lg font-semibold text-text"
          >
            Create employee account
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
          <div className="space-y-1.5">
            <label
              htmlFor="emp-full-name"
              className="block text-xs font-medium text-muted"
            >
              Full name
            </label>
            <input
              id="emp-full-name"
              name="fullName"
              type="text"
              required
              minLength={2}
              maxLength={100}
              placeholder="e.g. Maria Santos"
              className="h-9 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="emp-email"
              className="block text-xs font-medium text-muted"
            >
              Email
            </label>
            <input
              id="emp-email"
              name="email"
              type="email"
              required
              placeholder="employee@company.com"
              className="h-9 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="emp-password"
              className="block text-xs font-medium text-muted"
            >
              Temporary password
            </label>
            <input
              id="emp-password"
              name="password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              placeholder="Minimum 8 characters"
              className="h-9 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
            />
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
              {isPending ? "Creating..." : "Create employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
