"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";

export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this data right now. Please try again.",
}: {
  title?: string;
  message?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <section
      role="alert"
      className="flex flex-col items-center justify-center rounded-[10px] border border-border bg-surface px-6 py-12 text-center"
    >
      <div className="tint-risk-high-12 mb-3 flex h-10 w-10 items-center justify-center rounded-full border text-risk-high">
        <AlertCircle className="h-5 w-5" strokeWidth={1.5} />
      </div>
      <h2 className="text-base font-semibold text-text">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-muted">{message}</p>
      <button
        type="button"
        onClick={() => startTransition(() => router.refresh())}
        disabled={isPending}
        aria-busy={isPending}
        className="mt-4 flex h-11 items-center gap-1.5 rounded-[6px] bg-button px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-raised md:h-9"
      >
        <RefreshCw
          className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`}
          strokeWidth={1.5}
        />
        <span>{isPending ? "Retrying..." : "Try again"}</span>
      </button>
    </section>
  );
}
