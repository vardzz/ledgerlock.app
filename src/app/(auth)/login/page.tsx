import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AuthBackdrop } from "@/components/auth-backdrop";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-svh flex-1 items-center overflow-hidden bg-bg px-5 py-12 md:px-12">
      <AuthBackdrop />

      {/* Left-aligned form column */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] md:pl-[6%]">
        <section className="w-full max-w-[400px]">
          <div className="relative h-9 w-[148px] overflow-hidden">
            <Image
              src="/ledgerlock-logo.png"
              alt="LedgerLock"
              width={168}
              height={168}
              priority
              className="pointer-events-none absolute -left-3 top-1/2 h-[168px] w-[168px] max-w-none -translate-y-[52%] select-none"
            />
          </div>

          <div className="mt-5 h-px w-4 bg-border-strong" />

          <div className="mt-5 space-y-1.5">
            <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-text md:text-[36px]">
              Sign in to LedgerLock
            </h1>
            <p className="text-sm text-muted">
              Secure access to your vault
            </p>
          </div>

          <div className="mt-7">
            <LoginForm />
          </div>

          <p className="mt-5 text-xs text-muted">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-medium text-text underline-offset-4 hover:underline"
            >
              Sign up
            </Link>
          </p>

          <div className="relative mt-9 flex items-center gap-2 text-xs text-muted">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 hidden h-px w-screen bg-border md:block"
            />
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.5} />
            <span>Your data is protected.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
