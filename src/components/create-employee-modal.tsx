"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, Info, X } from "lucide-react";
import {
  createEmployeeAccount,
  type CreateEmployeeState,
} from "@/actions/users";
import { useToast } from "@/components/toast-provider";

const initialState: CreateEmployeeState = {};

type FieldErrors = {
  fullName?: string;
  email?: string;
  password?: string;
};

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
  const { showToast } = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const handledSuccessRef = useRef(false);

  useEffect(() => {
    if (open) {
      nameRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (state.success && !handledSuccessRef.current) {
      handledSuccessRef.current = true;
      showToast("Employee account created");
      onClose();
    }
  }, [state.success, showToast, onClose]);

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

  function validateField(name: keyof FieldErrors, val: string) {
    if (name === "fullName" && val.trim().length < 2) {
      return "Full name must be at least 2 characters.";
    }
    if (
      name === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
    ) {
      return "Enter a valid email address.";
    }
    if (name === "password" && val.length < 8) {
      return "Temporary password must be at least 8 characters.";
    }
    return undefined;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const next: FieldErrors = {
      fullName: validateField("fullName", fullName),
      email: validateField("email", email),
      password: validateField("password", password),
    };
    setFieldErrors(next);

    if (next.fullName) {
      e.preventDefault();
      nameRef.current?.focus();
      return;
    }
    if (next.email) {
      e.preventDefault();
      emailRef.current?.focus();
      return;
    }
    if (next.password) {
      e.preventDefault();
      passwordRef.current?.focus();
      return;
    }

    handledSuccessRef.current = false;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-employee-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isPending) onClose();
      }}
    >
      <div className="w-full max-w-[440px] rounded-[10px] border border-border bg-surface p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="create-employee-title"
            className="text-lg font-semibold text-text"
          >
            Create employee account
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
          <span>
            New accounts start with the Employee role and can record or edit
            their own transactions.
          </span>
        </p>

        <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="emp-full-name"
              className="block text-xs font-medium text-muted"
            >
              Full name
            </label>
            <input
              ref={nameRef}
              id="emp-full-name"
              name="fullName"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={fullName}
              aria-invalid={Boolean(fieldErrors.fullName)}
              onChange={(e) => setFullName(e.target.value)}
              onBlur={(e) =>
                setFieldErrors((prev) => ({
                  ...prev,
                  fullName: validateField("fullName", e.target.value),
                }))
              }
              placeholder="e.g. Maria Santos"
              className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint md:h-9"
            />
            {fieldErrors.fullName ? (
              <p className="flex items-center gap-1.5 text-xs text-risk-high">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span>{fieldErrors.fullName}</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="emp-email"
              className="block text-xs font-medium text-muted"
            >
              Email
            </label>
            <input
              ref={emailRef}
              id="emp-email"
              name="email"
              type="email"
              required
              value={email}
              aria-invalid={Boolean(fieldErrors.email)}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={(e) =>
                setFieldErrors((prev) => ({
                  ...prev,
                  email: validateField("email", e.target.value),
                }))
              }
              placeholder="employee@company.com"
              className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint md:h-9"
            />
            {fieldErrors.email ? (
              <p className="flex items-center gap-1.5 text-xs text-risk-high">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span>{fieldErrors.email}</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="emp-password"
              className="block text-xs font-medium text-muted"
            >
              Temporary password
            </label>
            <input
              ref={passwordRef}
              id="emp-password"
              name="password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              value={password}
              aria-invalid={Boolean(fieldErrors.password)}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={(e) =>
                setFieldErrors((prev) => ({
                  ...prev,
                  password: validateField("password", e.target.value),
                }))
              }
              placeholder="Minimum 8 characters"
              className="h-11 w-full rounded-[6px] border border-border bg-input px-3 text-sm text-text placeholder:text-faint md:h-9"
            />
            {fieldErrors.password ? (
              <p className="flex items-center gap-1.5 text-xs text-risk-high">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span>{fieldErrors.password}</span>
              </p>
            ) : null}
          </div>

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
              {isPending ? "Creating..." : "Create employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
