import Image from "next/image";
import Link from "next/link";
import { ShieldPlus } from "lucide-react";
import { AuthBackdrop } from "@/components/auth-backdrop";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-1 items-center overflow-hidden bg-[#0d0d0d] px-6 py-12 md:px-12">
      <AuthBackdrop />

      {/* Left-aligned form column */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] md:pl-[6%]">
        <section className="w-full max-w-[368px]">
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

          <div className="mt-5 h-px w-4 bg-[#3a3a3a]" />

          <div className="mt-5 space-y-1.5">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#f2f2f2]">
              Sign in to LedgerLock
            </h1>
            <p className="text-[13px] text-[#7a7a7a]">
              Secure access to your vault
            </p>
          </div>

          <div className="mt-7">
            <LoginForm />
          </div>

          <p className="mt-5 text-[12px] text-[#7a7a7a]">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="text-[#ededed] underline-offset-4 hover:underline"
            >
              Sign up
            </Link>
          </p>

          <div className="relative mt-9 flex items-center gap-2 text-[11px] text-[#666666]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 hidden h-px w-screen bg-[#1f1f1f] md:block"
            />
            <ShieldPlus className="h-3.5 w-3.5 shrink-0 text-[#7a7a7a]" strokeWidth={1.5} />
            <span>Your data is protected and never stored.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
