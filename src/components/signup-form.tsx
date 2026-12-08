"use client";

import { useActionState, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { signUp, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signUp, initialState);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function validateField(
    name: "fullName" | "email" | "password",
    val: string,
  ) {
    if (name === "fullName") {
      if (val.trim().length < 2) {
        return "Full name must be at least 2 characters.";
      }
    }
    if (name === "email") {
      const normalized = val.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return "Enter a valid email address.";
      }
      if (!normalized.endsWith("@gmail.com")) {
        return "Email must be a valid @gmail.com address.";
      }
    }
    if (name === "password") {
      if (val.length < 8) {
        return "Password must be at least 8 characters.";
      }
    }
    return undefined;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const nameErr = validateField("fullName", fullName);
    const emailErr = validateField("email", email);
    const passwordErr = validateField("password", password);
    setFieldErrors({
      fullName: nameErr,
      email: emailErr,
      password: passwordErr,
    });

    if (nameErr) {
      e.preventDefault();
      nameRef.current?.focus();
      return;
    }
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
        <label
          htmlFor="fullName"
          className="block text-xs font-medium text-muted"
        >
          Full name
        </label>
        <div className="relative flex items-center">
          <User
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
            strokeWidth={1.5}
          />
          <input
            ref={nameRef}
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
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
            placeholder="Maria Santos"
            className="h-11 w-full rounded-[6px] border border-border bg-input pl-10 pr-3.5 text-sm text-text placeholder:text-faint transition-colors duration-150 focus:border-border-strong"
          />
        </div>
        {fieldErrors.fullName ? (
          <p className="flex items-center gap-1.5 text-xs text-risk-high">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>{fieldErrors.fullName}</span>
          </p>
        ) : null}
      </div>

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
            placeholder="you@gmail.com"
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
            autoComplete="new-password"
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

        {state.successMessage ? (
          <p className="tint-success-12 flex items-center gap-2 rounded-[6px] border px-3 py-2 text-xs text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>{state.successMessage}</span>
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
          <span>{isPending ? "Creating account..." : "Create account"}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.75}
          />
        </button>
      </div>
    </form>
  );
}
