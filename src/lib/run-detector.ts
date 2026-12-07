import { evaluateAuditEntry } from "@/lib/detector";
import { createAdminClient } from "@/lib/supabase/admin";

export async function runDetectorForTransaction(transactionId: string) {
  const admin = createAdminClient();

  const [{ data: logs }, { data: tx }] = await Promise.all([
    admin
      .from("audit_logs")
      .select("*")
      .eq("transaction_id", transactionId)
      .order("seq", { ascending: true }),
    admin
      .from("transactions")
      .select("created_by")
      .eq("id", transactionId)
      .single(),
  ]);

  if (!logs || logs.length === 0 || !tx) {
    return null;
  }

  const latest = logs[logs.length - 1];
  const editCountForTransaction = logs.filter(
    (entry) => entry.action === "update",
  ).length;

  const result = evaluateAuditEntry({
    action: latest.action,
    actorId: latest.user_id,
    originalCreatorId: tx.created_by,
    oldValue: latest.old_value,
    newValue: latest.new_value,
    createdAt: latest.created_at,
    editCountForTransaction,
  });

  if (!result) {
    return null;
  }

  await admin.from("flags").upsert(
    {
      audit_seq: latest.seq,
      transaction_id: transactionId,
      risk: result.risk,
      score: result.score,
      reasons: result.reasons,
    },
    { onConflict: "audit_seq", ignoreDuplicates: true },
  );

  return result;
}

export async function rescanAllAuditLogs(): Promise<{
  scanned: number;
  createdFlags: number;
}> {
  const admin = createAdminClient();

  const [{ data: logs }, { data: txs }, { data: existingFlags }] =
    await Promise.all([
      admin.from("audit_logs").select("*").order("seq", { ascending: true }),
      admin.from("transactions").select("id, created_by"),
      admin.from("flags").select("audit_seq"),
    ]);

  if (!logs || logs.length === 0) {
    return { scanned: 0, createdFlags: 0 };
  }

  const creatorByTx = new Map<string, string>();
  for (const tx of txs ?? []) {
    creatorByTx.set(tx.id, tx.created_by);
  }

  const existingSeqs = new Set<number>(
    (existingFlags ?? []).map((f) => f.audit_seq),
  );
  const editCountByTx = new Map<string, number>();

  const toInsert: Array<{
    audit_seq: number;
    transaction_id: string;
    risk: "low" | "medium" | "high";
    score: number;
    reasons: string[];
  }> = [];

  for (const entry of logs) {
    if (entry.action === "update") {
      editCountByTx.set(
        entry.transaction_id,
        (editCountByTx.get(entry.transaction_id) ?? 0) + 1,
      );
    }

    if (existingSeqs.has(entry.seq)) {
      continue;
    }

    const originalCreatorId =
      creatorByTx.get(entry.transaction_id) ?? entry.user_id;

    const result = evaluateAuditEntry({
      action: entry.action,
      actorId: entry.user_id,
      originalCreatorId,
      oldValue: entry.old_value,
      newValue: entry.new_value,
      createdAt: entry.created_at,
      editCountForTransaction: editCountByTx.get(entry.transaction_id) ?? 0,
    });

    if (result) {
      toInsert.push({
        audit_seq: entry.seq,
        transaction_id: entry.transaction_id,
        risk: result.risk,
        score: result.score,
        reasons: result.reasons,
      });
    }
  }

  if (toInsert.length > 0) {
    await admin.from("flags").upsert(toInsert, {
      onConflict: "audit_seq",
      ignoreDuplicates: true,
    });
  }

  return {
    scanned: logs.length,
    createdFlags: toInsert.length,
  };
}
