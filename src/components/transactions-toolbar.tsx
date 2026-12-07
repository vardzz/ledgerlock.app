"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search, X } from "lucide-react";

export function TransactionsToolbar({
  initialQuery,
  initialType,
  initialDate,
  onAddClick,
}: {
  initialQuery: string;
  initialType: string;
  initialDate: string;
  onAddClick: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    const qs = params.toString();
    router.push(qs ? `/transactions?${qs}` : "/transactions");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ q: query.trim() });
  }

  const hasFilters = Boolean(initialQuery || initialType || initialDate);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <form onSubmit={handleSearchSubmit} className="relative min-w-[200px] flex-1 sm:max-w-[260px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search description or category"
            aria-label="Search transactions"
            className="h-9 w-full rounded-[6px] border border-border bg-input pl-9 pr-3 text-sm text-text placeholder:text-faint focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
          />
        </form>

        <select
          aria-label="Filter by type"
          value={initialType}
          onChange={(e) => updateParams({ type: e.target.value })}
          className="h-9 rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
        >
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <input
          type="date"
          aria-label="Filter by date"
          value={initialDate}
          onChange={(e) => updateParams({ date: e.target.value })}
          className="h-9 rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
        />

        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              router.push("/transactions");
            }}
            className="flex h-9 cursor-pointer items-center gap-1 rounded-[6px] px-2.5 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Clear</span>
          </button>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onAddClick}
        className="flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong"
      >
        <Plus className="h-4 w-4" strokeWidth={1.5} />
        <span>Add transaction</span>
      </button>
    </div>
  );
}
