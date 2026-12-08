import Link from "next/link";
import { ScrollText } from "lucide-react";
import { formatManilaDateTime } from "@/lib/dates";
import type { AuditAction } from "@/types/database";

export type RecentActivityItem = {
  seq: number;
  transaction_id: string;
  action: AuditAction;
  summary: string;
  created_at: string;
};

export function RecentActivityFeed({
  items,
}: {
  items: RecentActivityItem[];
}) {
  return (
    <section className="rounded-[10px] border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold leading-tight text-text">
          Recent activity
        </h2>
        <Link
          href="/audit"
          className="text-xs text-muted underline-offset-4 hover:text-text hover:underline"
        >
          View audit trail
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <ScrollText className="mb-2 h-5 w-5 text-muted" strokeWidth={1.5} />
          <p className="text-sm text-muted">No recent activity yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li
              key={item.seq}
              className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0 space-y-0.5">
                <Link
                  href={`/transactions/${item.transaction_id}`}
                  className="block truncate text-sm text-text hover:underline"
                >
                  {item.summary}
                </Link>
                <p className="text-xs text-muted">
                  #{item.seq} · {formatManilaDateTime(item.created_at)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
