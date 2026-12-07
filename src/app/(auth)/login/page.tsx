import { ShieldPlus } from "lucide-react";
import { LoginForm } from "@/components/login-form";

function ShieldLockMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 34"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 2L4 6.8V15.5C4 23.1 9.1 29.9 16 32C22.9 29.9 28 23.1 28 15.5V6.8L16 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="11"
        y="15"
        width="10"
        height="8"
        rx="1.5"
        fill="currentColor"
      />
      <path
        d="M13 15V12.5C13 10.84 14.34 9.5 16 9.5C17.66 9.5 19 10.84 19 12.5V15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16" cy="18.7" r="1.1" className="fill-bg" />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-1 items-center overflow-hidden bg-bg px-6 py-12 md:px-12">
      {/* Diagonal geometric background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Top-left diagonal stripes */}
        <div className="absolute -left-24 -top-24 h-[420px] w-16 rotate-45 bg-surface/55" />
        <div className="absolute -left-8 -top-32 h-[460px] w-7 rotate-45 bg-surface/45" />
        <div className="absolute left-8 -top-40 h-[480px] w-5 rotate-45 bg-surface/35" />

        {/* Right-side diagonal dark facets */}
        <div className="absolute -right-24 top-0 h-[140%] w-[480px] rotate-[36deg] bg-sunken/80" />
        <div className="absolute -right-10 bottom-[-20%] h-[520px] w-24 rotate-[36deg] bg-surface/40" />
        <div className="absolute right-24 bottom-[-25%] h-[520px] w-7 rotate-[36deg] bg-surface/55" />
        <div className="absolute right-40 bottom-[-28%] h-[520px] w-4 rotate-[36deg] bg-surface/40" />

        {/* Right-side watermark shield emblem */}
        <ShieldLockMark className="absolute right-[10%] top-1/2 hidden h-64 w-64 -translate-y-1/2 text-text/[0.045] lg:block" />
      </div>

      {/* Left-aligned login column */}
      <div className="relative z-10 mx-auto w-full max-w-[1040px]">
        <section className="w-full max-w-[380px] space-y-6">
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 text-text">
              <ShieldLockMark className="h-6 w-6 shrink-0 text-text" />
              <span className="text-sm font-semibold tracking-tight">
                LedgerLock
              </span>
            </div>

            <div className="h-px w-4 bg-border-strong" />

            <div className="space-y-1">
              <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-text">
                Sign in to LedgerLock
              </h1>
              <p className="text-sm text-muted">
                Secure access to your vault
              </p>
            </div>
          </div>

          <LoginForm />

          <div className="flex items-center gap-2 pt-2 text-xs text-faint">
            <ShieldPlus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>Your data is protected and never stored.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
