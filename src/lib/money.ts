/**
 * Convert a peso amount (e.g. 5000.25 or "5000.25") into integer centavos.
 */
export function toCentavos(pesos: number | string): number {
  const numeric = typeof pesos === "string" ? Number(pesos) : pesos;
  if (!Number.isFinite(numeric)) {
    throw new Error("Invalid peso amount");
  }
  return Math.round(numeric * 100);
}

/**
 * Format integer centavos as Philippine Pesos, e.g. 500000 -> "₱5,000.00".
 */
export function formatPeso(centavos: number): string {
  const pesos = centavos / 100;
  const formatted = new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(pesos));

  return centavos < 0 ? `-₱${formatted}` : `₱${formatted}`;
}
