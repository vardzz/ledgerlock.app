import { describe, expect, it } from "vitest";
import { formatPeso, toCentavos } from "@/lib/money";
import { formatTxAmount, TX_TYPES } from "@/lib/tx-types";
import { transactionSchema } from "@/lib/validators";

describe("money utilities", () => {
  it("converts peso amounts to integer centavos without floating-point drift", () => {
    expect(toCentavos(5000)).toBe(500000);
    expect(toCentavos("19.99")).toBe(1999);
    expect(toCentavos("0.01")).toBe(1);
    expect(toCentavos(1234.56)).toBe(123456);
  });

  it("formats centavos as Philippine Pesos", () => {
    expect(formatPeso(500000)).toBe("₱5,000.00");
    expect(formatPeso(1999)).toBe("₱19.99");
    expect(formatPeso(-25000)).toBe("-₱250.00");
  });
});

describe("transactionSchema", () => {
  it("accepts a valid transaction and normalizes blank category to null", () => {
    const parsed = transactionSchema.safeParse({
      type: "expense",
      description: "Office Supplies",
      amountPesos: "5000.00",
      category: "   ",
      txDate: "2026-12-04",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.category).toBeNull();
      expect(toCentavos(parsed.data.amountPesos)).toBe(500000);
    }
  });

  it("rejects zero, negative, or malformed amounts", () => {
    expect(
      transactionSchema.safeParse({
        type: "income",
        description: "Client payment",
        amountPesos: "0",
        txDate: "2026-12-04",
      }).success,
    ).toBe(false);

    expect(
      transactionSchema.safeParse({
        type: "income",
        description: "Client payment",
        amountPesos: "-100",
        txDate: "2026-12-04",
      }).success,
    ).toBe(false);

    expect(
      transactionSchema.safeParse({
        type: "income",
        description: "Client payment",
        amountPesos: "12.345",
        txDate: "2026-12-04",
      }).success,
    ).toBe(false);
  });

  it("accepts all 5 accounting types and formats signs properly", () => {
    for (const type of TX_TYPES) {
      expect(
        transactionSchema.safeParse({
          type,
          description: `Sample ${type}`,
          amountPesos: "1500.00",
          txDate: "2026-12-08",
        }).success,
      ).toBe(true);
    }

    expect(formatTxAmount("income", 500000)).toBe("+₱5,000.00");
    expect(formatTxAmount("expense", 500000)).toBe("−₱5,000.00");
    expect(formatTxAmount("asset", 500000)).toBe("₱5,000.00");
    expect(formatTxAmount("liability", 500000)).toBe("₱5,000.00");
    expect(formatTxAmount("equity", 500000)).toBe("₱5,000.00");
  });
});
