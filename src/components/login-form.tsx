"use client";

import { useActionState } from "react";
import { AlertCircle, ArrowRight, Lock, Mail } from "lucide-react";
import { signIn, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="email"
          className="block text-xs font-medium text-muted"
        >
          Email
        </label>
        <div className="relative flex items-center">
          <Mail
            className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
            strokeWidth={1.5}
          />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            className="h-10 w-full rounded-[6px] border border-border bg-sunken pl-9.5 pr-3 text-sm text-text placeholder:text-faint transition-colors duration-150 focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block text-xs font-medium text-muted"
        >
          Password
        </label>
        <div className="relative flex items-center">
          <Lock
            className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
            strokeWidth={1.5}
          />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            className="h-10 w-full rounded-[6px] border border-border bg-sunken pl-9.5 pr-3 text-sm text-text placeholder:text-faint transition-colors duration-150 focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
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

      <button
        type="submit"
        disabled={isPending}
        className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span>{isPending ? "Signing in..." : "Sign in"}</span>
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </form>
  );
}
