export type ReportCsvRow = {
  seq: number;
  createdAt: string;
  action: string;
  actorName: string;
  transactionId: string;
  description: string;
  type: string;
  amountPesos: string;
  summary: string;
  flagRisk?: "low" | "medium" | "high" | null;
};

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildAuditReportCsv(rows: ReportCsvRow[]): string {
  const headers = [
    "Audit Seq",
    "Timestamp (Asia/Manila)",
    "Action",
    "User",
    "Transaction ID",
    "Description",
    "Type",
    "Amount (PHP)",
    "Summary",
  ];

  const lines = [headers.map(escapeCsvCell).join(",")];

  for (const row of rows) {
    lines.push(
      [
        row.seq,
        row.createdAt,
        row.action,
        row.actorName,
        row.transactionId,
        row.description,
        row.type,
        row.amountPesos,
        row.summary,
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }

  return lines.join("\r\n");
}
