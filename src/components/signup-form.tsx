"use client";

import { useActionState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Lock, Mail, User } from "lucide-react";
import { signUp, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signUp, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="fullName"
          className="block text-[11px] font-medium text-[#9a9a9a]"
        >
          Full name
        </label>
        <div className="relative flex items-center">
          <User
            className="pointer-events-none absolute left-3.5 h-[15px] w-[15px] text-[#7a7a7a]"
            strokeWidth={1.5}
          />
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            placeholder="Maria Santos"
            className="h-10 w-full rounded-[6px] border border-[#262626] bg-[#141414] pl-10 pr-3.5 text-[13px] text-[#ededed] placeholder:text-[#5c5c5c] transition-colors duration-150 focus:border-[#3b3b3b] focus:outline-2 focus:outline-offset-2 focus:outline-[#3b3b3b]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="email"
          className="block text-[11px] font-medium text-[#9a9a9a]"
        >
          Email
        </label>
        <div className="relative flex items-center">
          <Mail
            className="pointer-events-none absolute left-3.5 h-[15px] w-[15px] text-[#7a7a7a]"
            strokeWidth={1.5}
          />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            className="h-10 w-full rounded-[6px] border border-[#262626] bg-[#141414] pl-10 pr-3.5 text-[13px] text-[#ededed] placeholder:text-[#5c5c5c] transition-colors duration-150 focus:border-[#3b3b3b] focus:outline-2 focus:outline-offset-2 focus:outline-[#3b3b3b]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block text-[11px] font-medium text-[#9a9a9a]"
        >
          Password
        </label>
        <div className="relative flex items-center">
          <Lock
            className="pointer-events-none absolute left-3.5 h-[15px] w-[15px] text-[#7a7a7a]"
            strokeWidth={1.5}
          />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            placeholder="••••••••"
            className="h-10 w-full rounded-[6px] border border-[#262626] bg-[#141414] pl-10 pr-3.5 text-[13px] text-[#ededed] placeholder:text-[#7a7a7a] transition-colors duration-150 focus:border-[#3b3b3b] focus:outline-2 focus:outline-offset-2 focus:outline-[#3b3b3b]"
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

        {state.successMessage ? (
          <p className="flex items-center gap-2 rounded-[6px] border border-success/30 bg-success/12 px-3 py-2 text-xs text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>{state.successMessage}</span>
          </p>
        ) : null}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-4 text-[13px] font-semibold text-[#141414] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b3b3b] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>{isPending ? "Creating account..." : "Create account"}</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>
    </form>
  );
}
