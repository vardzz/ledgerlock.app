"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createEmployeeSchema } from "@/lib/validators";

export type CreateEmployeeState = {
  error?: string;
  success?: boolean;
};

export async function createEmployeeAccount(
  _prevState: CreateEmployeeState,
  formData: FormData,
): Promise<CreateEmployeeState> {
  await requireRole("admin");

  const parsed = createEmployeeSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid employee details.",
    };
  }

  const adminClient = createAdminClient();
  const { data, error } = await adminClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      full_name: parsed.data.fullName,
    },
  });

  if (error || !data.user) {
    return {
      error: error?.message ?? "Could not create employee account.",
    };
  }

  const { error: profileError } = await adminClient.from("profiles").upsert({
    id: data.user.id,
    full_name: parsed.data.fullName,
    role: "employee",
  });

  if (profileError) {
    return {
      error: "Account created, but failed to save profile details.",
    };
  }

  revalidatePath("/users");
  return { success: true };
}
