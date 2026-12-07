import { DETECTOR_CONFIG } from "@/lib/detector.config";
import { formatPeso } from "@/lib/money";
import type { AuditAction, Json, RiskLevel } from "@/types/database";

export type DetectorInput = {
  action: AuditAction;
  actorId: string;
  originalCreatorId: string;
  oldValue: Json | null;
  newValue: Json | null;
  createdAt: string;
  editCountForTransaction: number;
};

export type DetectorResult = {
  score: number;
  risk: RiskLevel;
  reasons: string[];
};

function asSnapshot(value: Json | null): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function getManilaHour(isoString: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    hour12: false,
  }).formatToParts(new Date(isoString));

  const hourPart = parts.find((p) => p.type === "hour")?.value ?? "0";
  const parsed = Number.parseInt(hourPart, 10);
  return parsed === 24 ? 0 : parsed;
}

export function mapScoreToRisk(score: number): RiskLevel | null {
  const { minFlagScore, mediumRiskScore, highRiskScore } =
    DETECTOR_CONFIG.thresholds;

  if (score < minFlagScore) return null;
  if (score >= highRiskScore) return "high";
  if (score >= mediumRiskScore) return "medium";
  return "low";
}

export function evaluateAuditEntry(
  input: DetectorInput,
): DetectorResult | null {
  const { points, thresholds } = DETECTOR_CONFIG;
  const oldSnap = asSnapshot(input.oldValue);
  const newSnap = asSnapshot(input.newValue);

  const oldAmount =
    typeof oldSnap.amount === "number" ? oldSnap.amount : null;
  const newAmount =
    typeof newSnap.amount === "number" ? newSnap.amount : null;

  let score = 0;
  const reasons: string[] = [];

  // 1 & 2. Large / Very large amount change (mutually exclusive tiers)
  if (
    input.action === "update" &&
    oldAmount !== null &&
    newAmount !== null &&
    oldAmount > 0 &&
    newAmount !== oldAmount
  ) {
    const ratio = Math.abs(newAmount - oldAmount) / oldAmount;
    const pct = Math.round(ratio * 100);
    const direction = newAmount > oldAmount ? "up" : "down";

    if (ratio > thresholds.veryLargeChangeRatio) {
      score += points.veryLargeAmountChange;
      reasons.push(`amount ${direction} ${pct}% (over 200%)`);
    } else if (ratio > thresholds.largeChangeRatio) {
      score += points.largeAmountChange;
      reasons.push(`amount ${direction} ${pct}% (over 50%)`);
    }
  }

  // 3. Deleted transaction
  if (input.action === "delete") {
    score += points.deletedTransaction;
    reasons.push("transaction was soft-deleted");
  }

  // 4. Repeated edits
  if (
    input.action === "update" &&
    input.editCountForTransaction >= thresholds.repeatedEditsMinCount
  ) {
    score += points.repeatedEdits;
    reasons.push(
      `edited ${input.editCountForTransaction} times`,
    );
  }

  // 5. Off-hours activity (outside 8 AM to 6 PM Asia/Manila)
  const manilaHour = getManilaHour(input.createdAt);
  if (
    manilaHour < thresholds.businessHourStartManila ||
    manilaHour >= thresholds.businessHourEndManila
  ) {
    score += points.offHoursActivity;
    reasons.push("changed outside business hours (8 AM–6 PM Asia/Manila)");
  }

  // 6. Unusually large entry
  if (
    newAmount !== null &&
    newAmount > thresholds.unusuallyLargeCentavos
  ) {
    score += points.unusuallyLargeEntry;
    reasons.push(
      `amount (${formatPeso(newAmount)}) exceeds ${formatPeso(
        thresholds.unusuallyLargeCentavos,
      )} threshold`,
    );
  }

  // 7. Round-number inflation (edited to a higher round ₱1,000 multiple from a non-round amount)
  if (
    input.action === "update" &&
    oldAmount !== null &&
    newAmount !== null &&
    newAmount > oldAmount &&
    newAmount >= thresholds.roundInflationUnitCentavos &&
    newAmount % thresholds.roundInflationUnitCentavos === 0 &&
    oldAmount % thresholds.roundInflationUnitCentavos !== 0
  ) {
    score += points.roundNumberInflation;
    reasons.push(
      `rounded up from ${formatPeso(oldAmount)} to ${formatPeso(newAmount)}`,
    );
  }

  // 8. Edited by a different user
  if (
    (input.action === "update" || input.action === "delete") &&
    input.actorId !== input.originalCreatorId
  ) {
    score += points.editedByDifferentUser;
    reasons.push("changed by a user other than the original creator");
  }

  const risk = mapScoreToRisk(score);
  if (!risk) {
    return null;
  }

  return {
    score,
    risk,
    reasons,
  };
}
