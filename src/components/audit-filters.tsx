"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

export type UserFilterOption = {
  id: string;
  full_name: string;
};

export function AuditFilters({
  users,
  initialUserId,
  initialAction,
  initialFrom,
  initialTo,
}: {
  users: UserFilterOption[];
  initialUserId: string;
  initialAction: string;
  initialFrom: string;
  initialTo: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    const qs = params.toString();
    router.push(qs ? `/audit?${qs}` : "/audit");
  }

  const hasFilters = Boolean(
    initialUserId || initialAction || initialFrom || initialTo,
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Filter by user"
        value={initialUserId}
        onChange={(e) => updateParams({ user: e.target.value })}
        className="h-9 rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
      >
        <option value="">All users</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.full_name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by action"
        value={initialAction}
        onChange={(e) => updateParams({ action: e.target.value })}
        className="h-9 rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
      >
        <option value="">All actions</option>
        <option value="create">Created</option>
        <option value="update">Edited</option>
        <option value="delete">Deleted</option>
      </select>

      <input
        type="date"
        aria-label="From date"
        value={initialFrom}
        onChange={(e) => updateParams({ from: e.target.value })}
        className="h-9 rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
      />

      <input
        type="date"
        aria-label="To date"
        value={initialTo}
        onChange={(e) => updateParams({ to: e.target.value })}
        className="h-9 rounded-[6px] border border-border bg-input px-3 text-sm text-text focus:border-border-strong focus:outline-2 focus:outline-offset-2 focus:outline-border-strong"
      />

      {hasFilters ? (
        <button
          type="button"
          onClick={() => router.push("/audit")}
          className="flex h-9 cursor-pointer items-center gap-1 rounded-[6px] px-2.5 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-text"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Clear</span>
        </button>
      ) : null}
    </div>
  );
}
