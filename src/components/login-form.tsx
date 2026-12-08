"use client";

import { useActionState, useRef, useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { signIn, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signIn, initialState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function validateField(name: "email" | "password", val: string) {
    if (name === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
        return "Enter a valid email address.";
      }
    }
    if (name === "password") {
      if (val.length < 6) {
        return "Password must be at least 6 characters.";
      }
    }
    return undefined;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const emailErr = validateField("email", email);
    const passwordErr = validateField("password", password);
    setFieldErrors({ email: emailErr, password: passwordErr });

    if (emailErr) {
      e.preventDefault();
      emailRef.current?.focus();
      return;
    }
    if (passwordErr) {
      e.preventDefault();
      passwordRef.current?.focus();
    }
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="email" className="block text-xs font-medium text-muted">
          Email
        </label>
        <div className="relative flex items-center">
          <Mail
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
            strokeWidth={1.5}
          />
          <input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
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
            placeholder="you@company.com"
            className="h-11 w-full rounded-[6px] border border-border bg-input pl-10 pr-3.5 text-sm text-text placeholder:text-faint transition-colors duration-150 focus:border-border-strong"
          />
        </div>
        {fieldErrors.email ? (
          <p className="flex items-center gap-1.5 text-xs text-risk-high">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>{fieldErrors.email}</span>
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-xs font-medium text-muted"
        >
          Password
        </label>
        <div className="relative flex items-center">
          <Lock
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
            strokeWidth={1.5}
          />
          <input
            ref={passwordRef}
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            aria-invalid={Boolean(fieldErrors.password)}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={(e) =>
              setFieldErrors((prev) => ({
                ...prev,
                password: validateField("password", e.target.value),
              }))
            }
            placeholder="••••••••"
            className="h-11 w-full rounded-[6px] border border-border bg-input pl-10 pr-11 text-sm text-text placeholder:text-faint transition-colors duration-150 focus:border-border-strong"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            title={showPassword ? "Hide password" : "Show password"}
            className="absolute right-1.5 flex h-9 w-9 items-center justify-center rounded-[6px] text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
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

      <div className="pt-1">
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-primary px-4 text-sm font-semibold text-primary-text transition-opacity duration-150 hover:opacity-90"
        >
          <span>{isPending ? "Signing in..." : "Sign in"}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.75}
          />
        </button>
      </div>
    </form>
  );
}
