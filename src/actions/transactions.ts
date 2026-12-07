"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { toCentavos } from "@/lib/money";
import { runDetectorForTransaction } from "@/lib/run-detector";
import { createClient } from "@/lib/supabase/server";
import { transactionIdSchema, transactionSchema } from "@/lib/validators";

export type TransactionActionState = {
  error?: string;
  success?: boolean;
};

export async function createTransaction(
  _prevState: TransactionActionState,
  formData: FormData,
): Promise<TransactionActionState> {
  const profile = await requireUser();

  const parsed = transactionSchema.safeParse({
    type: formData.get("type"),
    description: formData.get("description"),
    amountPesos: formData.get("amountPesos"),
    category: formData.get("category"),
    txDate: formData.get("txDate"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid transaction input.",
    };
  }

  const supabase = await createClient();
  const { data: created, error } = await supabase
    .from("transactions")
    .insert({
      type: parsed.data.type,
      description: parsed.data.description,
      amount: toCentavos(parsed.data.amountPesos),
      category: parsed.data.category,
      tx_date: parsed.data.txDate,
      created_by: profile.id,
    })
    .select("id")
    .single();

  if (error || !created) {
    return { error: "Could not save transaction. Please try again." };
  }

  await runDetectorForTransaction(created.id);

  revalidatePath("/transactions");
  revalidatePath("/flags");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateTransaction(
  _prevState: TransactionActionState,
  formData: FormData,
): Promise<TransactionActionState> {
  const profile = await requireUser();

  const idResult = transactionIdSchema.safeParse(formData.get("id"));
  if (!idResult.success) {
    return { error: "Invalid transaction ID." };
  }

  const parsed = transactionSchema.safeParse({
    type: formData.get("type"),
    description: formData.get("description"),
    amountPesos: formData.get("amountPesos"),
    category: formData.get("category"),
    txDate: formData.get("txDate"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid transaction input.",
    };
  }

  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase
    .from("transactions")
    .select("id, created_by, is_deleted, version")
    .eq("id", idResult.data)
    .single();

  if (fetchError || !existing) {
    return { error: "Transaction not found." };
  }

  if (existing.is_deleted) {
    return { error: "Deleted transactions cannot be edited." };
  }

  if (profile.role !== "admin" && existing.created_by !== profile.id) {
    return { error: "You can only edit transactions you created." };
  }

  const { error: updateError } = await supabase
    .from("transactions")
    .update({
      type: parsed.data.type,
      description: parsed.data.description,
      amount: toCentavos(parsed.data.amountPesos),
      category: parsed.data.category,
      tx_date: parsed.data.txDate,
      updated_by: profile.id,
      updated_at: new Date().toISOString(),
      version: existing.version + 1,
    })
    .eq("id", existing.id);

  if (updateError) {
    return { error: "Could not update transaction. Please try again." };
  }

  await runDetectorForTransaction(existing.id);

  revalidatePath("/transactions");
  revalidatePath(`/transactions/${existing.id}`);
  revalidatePath("/flags");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function softDeleteTransaction(
  transactionId: string,
): Promise<TransactionActionState> {
  const profile = await requireUser();

  const idResult = transactionIdSchema.safeParse(transactionId);
  if (!idResult.success) {
    return { error: "Invalid transaction ID." };
  }

  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase
    .from("transactions")
    .select("id, created_by, is_deleted, version")
    .eq("id", idResult.data)
    .single();

  if (fetchError || !existing) {
    return { error: "Transaction not found." };
  }

  if (existing.is_deleted) {
    return { error: "Transaction is already deleted." };
  }

  if (profile.role !== "admin" && existing.created_by !== profile.id) {
    return { error: "You can only delete transactions you created." };
  }

  const { error: deleteError } = await supabase
    .from("transactions")
    .update({
      is_deleted: true,
      updated_by: profile.id,
      updated_at: new Date().toISOString(),
      version: existing.version + 1,
    })
    .eq("id", existing.id);

  if (deleteError) {
    return { error: "Could not delete transaction. Please try again." };
  }

  await runDetectorForTransaction(existing.id);

  revalidatePath("/transactions");
  revalidatePath(`/transactions/${existing.id}`);
  revalidatePath("/flags");
  revalidatePath("/dashboard");
  return { success: true };
}
