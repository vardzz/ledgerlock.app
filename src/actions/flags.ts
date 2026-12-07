"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { rescanAllAuditLogs } from "@/lib/run-detector";
import { createClient } from "@/lib/supabase/server";
import { reviewFlagSchema } from "@/lib/validators";
import type { FlagStatus } from "@/types/database";

export type FlagActionResult = {
  error?: string;
  success?: boolean;
};

export async function updateFlagStatus(input: {
  flagId: string;
  status: FlagStatus;
  reviewNote?: string;
}): Promise<FlagActionResult> {
  const admin = await requireRole("admin");

  const parsed = reviewFlagSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid flag review input.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("flags")
    .update({
      status: parsed.data.status,
      reviewed_by: admin.id,
      review_note: parsed.data.reviewNote,
    })
    .eq("id", parsed.data.flagId);

  if (error) {
    return { error: "Could not update flag. Please try again." };
  }

  revalidatePath("/flags");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function rescanFlags(): Promise<{
  scanned: number;
  createdFlags: number;
  error?: string;
}> {
  await requireRole("admin");

  try {
    const result = await rescanAllAuditLogs();
    revalidatePath("/flags");
    revalidatePath("/dashboard");
    return result;
  } catch {
    return {
      scanned: 0,
      createdFlags: 0,
      error: "Re-scan failed. Please try again.",
    };
  }
}
