import { describe, expect, it } from "vitest";
import { signupSchema } from "@/lib/validators";

describe("signupSchema", () => {
  it("accepts valid @gmail.com signup details and normalizes email case", () => {
    const result = signupSchema.safeParse({
      fullName: "Maria Santos",
      email: "Vardz@Gmail.com",
      password: "Password123!",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("vardz@gmail.com");
    }
  });

  it("rejects non-@gmail.com emails, short names, and weak passwords", () => {
    expect(
      signupSchema.safeParse({
        fullName: "Maria Santos",
        email: "maria@company.com",
        password: "Password123!",
      }).success,
    ).toBe(false);

    expect(
      signupSchema.safeParse({
        fullName: "A",
        email: "vardz@gmail.com",
        password: "Password123!",
      }).success,
    ).toBe(false);

    expect(
      signupSchema.safeParse({
        fullName: "Maria Santos",
        email: "not-an-email",
        password: "Password123!",
      }).success,
    ).toBe(false);

    expect(
      signupSchema.safeParse({
        fullName: "Maria Santos",
        email: "vardz@gmail.com",
        password: "short",
      }).success,
    ).toBe(false);
  });
});
