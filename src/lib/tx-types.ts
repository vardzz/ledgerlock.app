import { formatPeso } from "@/lib/money";
import type { TxType } from "@/types/database";

export const TX_TYPES = [
  "income",
  "expense",
  "asset",
  "liability",
  "equity",
] as const;

export const TX_TYPE_META: Record<
  TxType,
  { label: string; optionLabel: string; sign: "+" | "−" | "" }
> = {
  income: {
    label: "Income",
    optionLabel: "Income (money in)",
    sign: "+",
  },
  expense: {
    label: "Expense",
    optionLabel: "Expense (money out)",
    sign: "−",
  },
  asset: {
    label: "Asset",
    optionLabel: "Asset (what the business owns)",
    sign: "",
  },
  liability: {
    label: "Liability",
    optionLabel: "Liability (what the business owes)",
    sign: "",
  },
  equity: {
    label: "Equity",
    optionLabel: "Equity (owner's share)",
    sign: "",
  },
};

export function isTxType(value: string | undefined | null): value is TxType {
  return Boolean(value && (TX_TYPES as readonly string[]).includes(value));
}

export function formatTxAmount(type: TxType | string, centavos: number): string {
  const sign = isTxType(type) ? TX_TYPE_META[type].sign : "";
  return `${sign}${formatPeso(centavos)}`;
}
