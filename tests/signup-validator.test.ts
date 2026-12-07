import { describe, expect, it } from "vitest";
import { signupSchema } from "@/lib/validators";

describe("signupSchema", () => {
  it("accepts valid signup details", () => {
    const result = signupSchema.safeParse({
      fullName: "Maria Santos",
      email: "maria@company.com",
      password: "Password123!",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short names, invalid emails, and weak passwords", () => {
    expect(
      signupSchema.safeParse({
        fullName: "A",
        email: "maria@company.com",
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
        email: "maria@company.com",
        password: "short",
      }).success,
    ).toBe(false);
  });
});
