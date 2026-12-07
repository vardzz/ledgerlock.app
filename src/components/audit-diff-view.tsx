import { extractAuditFieldDiffs } from "@/lib/audit";
import { formatManilaDateTime } from "@/lib/dates";
import type { Json } from "@/types/database";

export function AuditDiffView({
  oldValue,
  newValue,
  actorName,
  createdAt,
}: {
  oldValue: Json | null;
  newValue: Json | null;
  actorName: string;
  createdAt: string;
}) {
  const diffs = extractAuditFieldDiffs(oldValue, newValue);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-[6px] border border-border bg-surface p-3">
          <p className="mb-2 text-xs font-medium text-muted">Original</p>
          {oldValue === null ? (
            <p className="text-xs text-faint">No prior record (new entry)</p>
          ) : (
            <dl className="space-y-1.5 text-xs">
              {diffs.map((field) => (
                <div
                  key={field.key}
                  className={`flex items-baseline justify-between gap-2 rounded-[4px] px-2 py-1 ${
                    field.changed ? "bg-risk-high/12 text-risk-high" : "text-text"
                  }`}
                >
                  <dt className="text-muted">{field.label}</dt>
                  <dd
                    className={`${field.isMono ? "font-mono tabular-nums" : ""} ${
                      field.changed ? "line-through" : ""
                    }`}
                  >
                    {field.oldDisplay}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="rounded-[6px] border border-border bg-surface p-3">
          <p className="mb-2 text-xs font-medium text-muted">Modified</p>
          {newValue === null ? (
            <p className="text-xs text-faint">No modified record</p>
          ) : (
            <dl className="space-y-1.5 text-xs">
              {diffs.map((field) => (
                <div
                  key={field.key}
                  className={`flex items-baseline justify-between gap-2 rounded-[4px] px-2 py-1 ${
                    field.changed ? "bg-success/12 text-success" : "text-text"
                  }`}
                >
                  <dt className="text-muted">{field.label}</dt>
                  <dd className={field.isMono ? "font-mono tabular-nums" : ""}>
                    {field.newDisplay}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <p className="text-xs text-muted">
        Changed by {actorName} on {formatManilaDateTime(createdAt)}
      </p>
    </div>
  );
}
