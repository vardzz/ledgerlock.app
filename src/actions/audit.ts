"use server";

import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ChainVerificationResult = {
  intact: boolean;
  totalEntries: number;
  brokenSeq: number | null;
  reason: string | null;
  error?: string;
};

export async function verifyAuditChain(): Promise<ChainVerificationResult> {
  await requireRole("admin");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_audit_chain");

  if (error || !data || data.length === 0) {
    return {
      intact: false,
      totalEntries: 0,
      brokenSeq: null,
      reason: null,
      error: error?.message ?? "Failed to verify audit chain.",
    };
  }

  const row = data[0];
  return {
    intact: row.intact,
    totalEntries: Number(row.total_entries),
    brokenSeq: row.broken_seq !== null ? Number(row.broken_seq) : null,
    reason: row.reason,
  };
}
