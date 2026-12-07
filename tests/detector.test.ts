import { describe, expect, it } from "vitest";
import { evaluateAuditEntry, mapScoreToRisk } from "@/lib/detector";

const BUSINESS_HOURS_MANILA = "2026-12-04T02:00:00Z"; // 10:00 AM Asia/Manila
const OFF_HOURS_MANILA = "2026-12-04T13:42:00Z"; // 9:42 PM Asia/Manila

describe("mapScoreToRisk", () => {
  it("maps scores to risk tiers accurately", () => {
    expect(mapScoreToRisk(0)).toBeNull();
    expect(mapScoreToRisk(24)).toBeNull();
    expect(mapScoreToRisk(25)).toBe("low");
    expect(mapScoreToRisk(49)).toBe("low");
    expect(mapScoreToRisk(50)).toBe("medium");
    expect(mapScoreToRisk(79)).toBe("medium");
    expect(mapScoreToRisk(80)).toBe("high");
  });
});

describe("evaluateAuditEntry", () => {
  it("returns null for a normal create within business hours and threshold", () => {
    const result = evaluateAuditEntry({
      action: "create",
      actorId: "emp-a",
      originalCreatorId: "emp-a",
      oldValue: null,
      newValue: { amount: 500_000 },
      createdAt: BUSINESS_HOURS_MANILA,
      editCountForTransaction: 0,
    });

    expect(result).toBeNull();
  });

  it("flags large amount change (>50%) + off-hours + different user (demo scenario)", () => {
    const result = evaluateAuditEntry({
      action: "update",
      actorId: "emp-b",
      originalCreatorId: "emp-a",
      oldValue: { amount: 500_000 }, // ₱5,000
      newValue: { amount: 800_000 }, // ₱8,000 (+60%)
      createdAt: OFF_HOURS_MANILA,
      editCountForTransaction: 1,
    });

    expect(result).not.toBeNull();
    expect(result?.score).toBe(60); // 30 + 20 + 10
    expect(result?.risk).toBe("medium");
    expect(result?.reasons).toHaveLength(3);
  });

  it("flags very large amount change (>200%) with 50 points", () => {
    const result = evaluateAuditEntry({
      action: "update",
      actorId: "emp-a",
      originalCreatorId: "emp-a",
      oldValue: { amount: 150_000 }, // ₱1,500
      newValue: { amount: 550_000 }, // ₱5,500 (+267%, non-round)
      createdAt: BUSINESS_HOURS_MANILA,
      editCountForTransaction: 1,
    });

    expect(result?.score).toBe(50);
    expect(result?.risk).toBe("medium");
    expect(result?.reasons[0]).toContain("over 200%");
  });

  it("flags deleted transactions with 40 points (low risk)", () => {
    const result = evaluateAuditEntry({
      action: "delete",
      actorId: "emp-a",
      originalCreatorId: "emp-a",
      oldValue: { amount: 100_000, is_deleted: false },
      newValue: { amount: 100_000, is_deleted: true },
      createdAt: BUSINESS_HOURS_MANILA,
      editCountForTransaction: 0,
    });

    expect(result?.score).toBe(40);
    expect(result?.risk).toBe("low");
    expect(result?.reasons).toContain("transaction was soft-deleted");
  });

  it("flags repeated edits (3 or more times) with 30 points", () => {
    const result = evaluateAuditEntry({
      action: "update",
      actorId: "emp-a",
      originalCreatorId: "emp-a",
      oldValue: { amount: 100_000 },
      newValue: { amount: 110_000 },
      createdAt: BUSINESS_HOURS_MANILA,
      editCountForTransaction: 3,
    });

    expect(result?.score).toBe(30);
    expect(result?.risk).toBe("low");
    expect(result?.reasons).toContain("edited 3 times");
  });

  it("flags unusually large entry (>₱20,000) with 25 points", () => {
    const result = evaluateAuditEntry({
      action: "create",
      actorId: "emp-a",
      originalCreatorId: "emp-a",
      oldValue: null,
      newValue: { amount: 2_500_000 }, // ₱25,000
      createdAt: BUSINESS_HOURS_MANILA,
      editCountForTransaction: 0,
    });

    expect(result?.score).toBe(25);
    expect(result?.risk).toBe("low");
  });

  it("flags round-number inflation (e.g. ₱4,870 -> ₱10,000) and combines to high risk when paired with large change", () => {
    const result = evaluateAuditEntry({
      action: "update",
      actorId: "emp-b",
      originalCreatorId: "emp-a",
      oldValue: { amount: 487_000 }, // ₱4,870
      newValue: { amount: 1_000_000 }, // ₱10,000 (+105%, round, diff user, off-hours)
      createdAt: OFF_HOURS_MANILA,
      editCountForTransaction: 3,
    });

    // 30 (large >50%) + 30 (repeated edits) + 20 (off-hours) + 15 (round inflation) + 10 (diff user) = 105
    expect(result?.score).toBe(105);
    expect(result?.risk).toBe("high");
    expect(result?.reasons.join(" ").toLowerCase()).not.toContain("fraud");
  });
});
