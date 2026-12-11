import { z } from "zod";
import { TX_TYPES } from "@/lib/tx-types";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const signupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name is too long."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .refine(
      (val) => val.endsWith("@gmail.com"),
      "Email must be a valid @gmail.com address.",
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long."),
});

export const createEmployeeSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name is too long."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long."),
});

export const transactionSchema = z.object({
  type: z.enum(TX_TYPES, {
    message: "Select a valid entry type.",
  }),
  description: z
    .string()
    .trim()
    .min(2, "Description must be at least 2 characters.")
    .max(200, "Description must be 200 characters or less."),
  amountPesos: z
    .string()
    .trim()
    .regex(
      /^\d+(\.\d{1,2})?$/,
      "Enter a valid amount with up to 2 decimal places.",
    )
    .refine((val) => Number(val) > 0, "Amount must be greater than zero.")
    .refine(
      (val) => Number(val) <= 100_000_000,
      "Amount exceeds maximum allowed limit.",
    ),
  category: z
    .string()
    .trim()
    .max(60, "Category must be 60 characters or less.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  txDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date (YYYY-MM-DD)."),
});

export const transactionIdSchema = z.string().uuid("Invalid transaction ID.");

export const reviewFlagSchema = z.object({
  flagId: z.string().uuid("Invalid flag ID."),
  status: z.enum(["open", "reviewed", "dismissed"]),
  reviewNote: z
    .string()
    .trim()
    .max(500, "Review note must be 500 characters or less.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
export type ReviewFlagInput = z.infer<typeof reviewFlagSchema>;
