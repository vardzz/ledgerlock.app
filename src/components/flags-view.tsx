"use client";

import { useState, useTransition } from "react";
import { Flag as FlagIcon, RefreshCw } from "lucide-react";
import { rescanFlags } from "@/actions/flags";
import { FlagCard, type FlagCardData } from "@/components/flag-card";
import type { FlagStatus } from "@/types/database";

const TABS: Array<{ status: FlagStatus; label: string }> = [
  { status: "open", label: "Open" },
  { status: "reviewed", label: "Reviewed" },
  { status: "dismissed", label: "Dismissed" },
];

export function FlagsView({ flags }: { flags: FlagCardData[] }) {
  const [activeTab, setActiveTab] = useState<FlagStatus>("open");
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [isScanning, startTransition] = useTransition();

  const counts: Record<FlagStatus, number> = {
    open: flags.filter((f) => f.status === "open").length,
    reviewed: flags.filter((f) => f.status === "reviewed").length,
    dismissed: flags.filter((f) => f.status === "dismissed").length,
  };

  const visibleFlags = flags.filter((f) => f.status === activeTab);

  function handleRescan() {
    setScanMessage(null);
    startTransition(async () => {
      const res = await rescanFlags();
      if (res.error) {
        setScanMessage(res.error);
      } else {
        setScanMessage(
          `Scanned ${res.scanned} audit entries · ${res.createdFlags} new ${
            res.createdFlags === 1 ? "flag" : "flags"
          } created.`,
        );
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Flag status tabs"
          className="inline-flex rounded-[8px] border border-border bg-sunken p-1"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.status;
            return (
              <button
                key={tab.status}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.status)}
                className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] px-3 text-xs font-medium transition-colors duration-150 ${
                  selected
                    ? "bg-button text-text"
                    : "text-muted hover:text-text"
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono tabular-nums text-muted">
                  {counts[tab.status]}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleRescan}
          disabled={isScanning}
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-[6px] bg-button px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isScanning ? "animate-spin" : ""}`}
            strokeWidth={1.5}
          />
          <span>{isScanning ? "Scanning..." : "Re-scan"}</span>
        </button>
      </div>

      {scanMessage ? (
        <p
          role="status"
          aria-live="polite"
          className="rounded-[6px] border border-border bg-surface px-3 py-2 text-xs text-muted"
        >
          {scanMessage}
        </p>
      ) : null}

      {visibleFlags.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[10px] border border-border bg-surface px-6 py-12 text-center">
          <FlagIcon className="mb-3 h-6 w-6 text-muted" strokeWidth={1.5} />
          <p className="text-sm text-muted">
            No {activeTab} flags to display.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleFlags.map((flag) => (
            <FlagCard key={flag.id} flag={flag} />
          ))}
        </div>
      )}
    </div>
  );
}
