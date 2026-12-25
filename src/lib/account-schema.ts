import { z } from "zod";

/**
 * Account form rules, shared by the server actions and the unit tests. Messages are error
 * keys in the `Account.errors` message namespace.
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
/** One-time codes: 6 digits, valid this many minutes, 3 wrong tries, stored hashed. */
export const CODE_MINUTES = 10;

const required = (max: number) => z.string().trim().min(1, "required").max(max, "tooLong");
const optional = (max: number) => z.string().trim().max(max, "tooLong").default("");

export const emailSchema = z
  .string()
  .trim()
  .min(1, "required")
  .max(320, "tooLong")
  .pipe(z.email("email"))
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(1, "required")
  .min(PASSWORD_MIN, "passwordShort")
  .max(PASSWORD_MAX, "tooLong")
  .refine((value) => /\p{L}/u.test(value) && /\d/.test(value), "passwordWeak");

export const codeSchema = z
  .string()
  .trim()
  .min(1, "required")
  .regex(/^\d{6}$/, "codeFormat");

export const profileSchema = z.object({
  title: optional(50),
  position: optional(200),
  firstName: required(100),
  lastName: required(100),
  institution: required(300),
  department: optional(300),
  address: optional(500),
  postalCode: optional(20),
  country: required(100),
});

/** Check the match even when other fields fail, so every error shows at once. */
const bothPasswordsGiven = ({ value }: { value: unknown }) => {
  const data = value as { password?: unknown; confirmPassword?: unknown } | null;
  return typeof data?.password === "string" && typeof data?.confirmPassword === "string";
};

const consent = z.literal("on", { error: "consent" });

export const registrationSchema = profileSchema
  .extend({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    terms: consent,
    privacy: consent,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "passwordMismatch",
    path: ["confirmPassword"],
    when: bothPasswordsGiven,
  });

export const newPasswordSchema = z
  .object({ password: passwordSchema, confirmPassword: z.string() })
  .refine((data) => data.password === data.confirmPassword, {
    message: "passwordMismatch",
    path: ["confirmPassword"],
    when: bothPasswordsGiven,
  });

export type FieldErrors = Record<string, string>;

/** First error key per field. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  }
  return errors;
}

/** Only same-site paths are allowed as the post-login destination. */
export function safeNext(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
