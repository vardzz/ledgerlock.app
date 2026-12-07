import { describe, expect, it } from "vitest";
import { describeAuditEntry, extractAuditFieldDiffs } from "@/lib/audit";

describe("audit helpers", () => {
  it("extracts changed fields between old and new transaction snapshots", () => {
    const diffs = extractAuditFieldDiffs(
      {
        type: "expense",
        description: "Office Supplies",
        amount: 500000,
        category: "Operations",
        tx_date: "2026-12-04",
        is_deleted: false,
      },
      {
        type: "expense",
        description: "Office Supplies",
        amount: 800000,
        category: "Operations",
        tx_date: "2026-12-04",
        is_deleted: false,
      },
    );

    const amountDiff = diffs.find((d) => d.key === "amount");
    const descDiff = diffs.find((d) => d.key === "description");

    expect(amountDiff?.changed).toBe(true);
    expect(amountDiff?.oldDisplay).toBe("₱5,000.00");
    expect(amountDiff?.newDisplay).toBe("₱8,000.00");
    expect(descDiff?.changed).toBe(false);
  });

  it("formats plain-language sentences for create, update, and delete", () => {
    expect(
      describeAuditEntry("create", "Employee A", null, {
        description: "Office Supplies",
        amount: 500000,
      }),
    ).toBe('Employee A created "Office Supplies" (₱5,000.00).');

    expect(
      describeAuditEntry(
        "update",
        "Employee B",
        { description: "Office Supplies", amount: 500000 },
        { description: "Office Supplies", amount: 800000 },
      ),
    ).toBe(
      'Employee B changed amount from ₱5,000.00 to ₱8,000.00 on "Office Supplies".',
    );

    expect(
      describeAuditEntry(
        "delete",
        "Employee A",
        { description: "Office Supplies" },
        { description: "Office Supplies", is_deleted: true },
      ),
    ).toBe('Employee A soft-deleted "Office Supplies".');
  });
});
