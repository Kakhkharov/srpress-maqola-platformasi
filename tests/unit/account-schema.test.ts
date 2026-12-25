import { describe, expect, it } from "vitest";
import {
  codeSchema,
  emailSchema,
  fieldErrors,
  passwordSchema,
  registrationSchema,
  safeNext,
} from "@/lib/account-schema";

const valid = {
  email: " Author@Example.COM ",
  password: "Parol-2026",
  confirmPassword: "Parol-2026",
  title: "",
  position: "",
  firstName: "Dilnoza",
  lastName: "Karimova",
  institution: "Sample University",
  department: "",
  address: "",
  postalCode: "",
  country: "Uzbekistan",
  terms: "on",
  privacy: "on",
};

describe("account validation", () => {
  it("normalises email", () => {
    expect(emailSchema.parse(" A@B.UZ ")).toBe("a@b.uz");
    expect(emailSchema.safeParse("nope").success).toBe(false);
  });

  it("requires 8+ characters with letters and digits, any script", () => {
    expect(passwordSchema.safeParse("short1").error?.issues[0]?.message).toBe("passwordShort");
    expect(passwordSchema.safeParse("onlyletters").error?.issues[0]?.message).toBe("passwordWeak");
    expect(passwordSchema.safeParse("Пароль-2026").success).toBe(true);
  });

  it("codes are exactly six digits", () => {
    expect(codeSchema.safeParse(" 123456 ").success).toBe(true);
    expect(codeSchema.safeParse("12345a").success).toBe(false);
  });

  it("registration reports each problem on its field", () => {
    expect(registrationSchema.parse(valid).email).toBe("author@example.com");
    const result = registrationSchema.safeParse({
      ...valid,
      confirmPassword: "different-1",
      firstName: " ",
      privacy: "",
    });
    expect(fieldErrors(result.error!)).toMatchObject({
      confirmPassword: "passwordMismatch",
      firstName: "required",
      privacy: "consent",
    });
  });

  it("only same-site paths are accepted after sign-in", () => {
    expect(safeNext("/admin", "/account")).toBe("/admin");
    expect(safeNext("//evil.example", "/account")).toBe("/account");
    expect(safeNext("https://evil.example", "/account")).toBe("/account");
    expect(safeNext("/\\evil.example", "/account")).toBe("/account");
    expect(safeNext(undefined, "/account")).toBe("/account");
  });
});
