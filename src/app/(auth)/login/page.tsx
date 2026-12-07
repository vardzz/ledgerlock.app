import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-bg px-4 py-8">
      <section className="w-full max-w-[380px] rounded-[10px] border border-border bg-surface p-6">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-sunken text-text">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight text-text">
              Sign in to LedgerLock
            </h1>
          </div>
        </div>

        <LoginForm />
      </section>
    </main>
  );
}
