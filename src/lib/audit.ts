import { formatTxDate } from "@/lib/dates";
import { formatPeso } from "@/lib/money";
import type { AuditAction, Json } from "@/types/database";

export type AuditFieldDiff = {
  key: string;
  label: string;
  oldDisplay: string;
  newDisplay: string;
  changed: boolean;
  isMono?: boolean;
};

type SnapshotRecord = Record<string, unknown>;

const TRACKED_FIELDS: Array<{
  key: string;
  label: string;
  isMono?: boolean;
}> = [
  { key: "type", label: "Type" },
  { key: "description", label: "Description" },
  { key: "amount", label: "Amount", isMono: true },
  { key: "category", label: "Category" },
  { key: "tx_date", label: "Date" },
  { key: "is_deleted", label: "Deleted" },
];

function asRecord(value: Json | null): SnapshotRecord {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as SnapshotRecord;
  }
  return {};
}

function formatSnapshotField(key: string, raw: unknown): string {
  if (raw === null || raw === undefined || raw === "") {
    return "—";
  }
  if (key === "amount" && typeof raw === "number") {
    return formatPeso(raw);
  }
  if (key === "tx_date" && typeof raw === "string") {
    return formatTxDate(raw);
  }
  if (key === "is_deleted" && typeof raw === "boolean") {
    return raw ? "Yes" : "No";
  }
  return String(raw);
}

export function extractAuditFieldDiffs(
  oldValue: Json | null,
  newValue: Json | null,
): AuditFieldDiff[] {
  const oldRec = asRecord(oldValue);
  const newRec = asRecord(newValue);

  return TRACKED_FIELDS.map(({ key, label, isMono }) => {
    const oldDisplay = formatSnapshotField(key, oldRec[key]);
    const newDisplay = formatSnapshotField(key, newRec[key]);
    return {
      key,
      label,
      oldDisplay,
      newDisplay,
      changed: oldValue !== null && oldDisplay !== newDisplay,
      isMono,
    };
  });
}

export function describeAuditEntry(
  action: AuditAction,
  actorName: string,
  oldValue: Json | null,
  newValue: Json | null,
): string {
  const oldRec = asRecord(oldValue);
  const newRec = asRecord(newValue);
  const description = String(
    newRec.description ?? oldRec.description ?? "transaction",
  );

  if (action === "create") {
    const amount =
      typeof newRec.amount === "number" ? formatPeso(newRec.amount) : "";
    return amount
      ? `${actorName} created "${description}" (${amount}).`
      : `${actorName} created "${description}".`;
  }

  if (action === "delete") {
    return `${actorName} soft-deleted "${description}".`;
  }

  const changedLabels = extractAuditFieldDiffs(oldValue, newValue)
    .filter((d) => d.changed)
    .map((d) => {
      if (d.key === "amount") {
        return `amount from ${d.oldDisplay} to ${d.newDisplay}`;
      }
      return d.label.toLowerCase();
    });

  if (changedLabels.length === 0) {
    return `${actorName} updated "${description}".`;
  }

  return `${actorName} changed ${changedLabels.join(", ")} on "${description}".`;
}
