import { describe, expect, it } from "vitest";
import { buildAuditReportCsv, escapeCsvCell } from "@/lib/csv";

describe("CSV export helper", () => {
  it("escapes quotes, commas, and newlines per RFC 4180", () => {
    expect(escapeCsvCell("Office Supplies")).toBe("Office Supplies");
    expect(escapeCsvCell('Paper, "A4"')).toBe('"Paper, ""A4"""');
    expect(escapeCsvCell("Line 1\nLine 2")).toBe('"Line 1\nLine 2"');
  });

  it("builds a complete CSV with headers and rows", () => {
    const csv = buildAuditReportCsv([
      {
        seq: 12,
        createdAt: "Dec 4, 2026, 9:42 PM",
        action: "update",
        actorName: "Employee B",
        transactionId: "tx-1",
        description: "Office Supplies",
        type: "expense",
        amountPesos: "8000.00",
        summary: 'Employee B changed amount from ₱5,000.00 to ₱8,000.00 on "Office Supplies".',
      },
    ]);

    const lines = csv.split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("Audit Seq,Timestamp (Asia/Manila)");
    expect(lines[1]).toContain('12,"Dec 4, 2026, 9:42 PM",update,Employee B');
  });
});
