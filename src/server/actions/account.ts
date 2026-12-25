"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { routes } from "@/config/navigation";
import { redirect } from "@/i18n/navigation";
import {
  codeSchema,
  emailSchema,
  fieldErrors,
  newPasswordSchema,
  profileSchema,
  registrationSchema,
  safeNext,
  type FieldErrors,
} from "@/lib/account-schema";
import { getAuth, LOCALE_HEADER } from "@/server/auth";
import { consumeAll, limits } from "@/server/auth/rate-limit";
import { getCurrentUser } from "@/server/auth/session";
import { toLocale } from "@/server/mail/templates";

/**
 * Account actions (Phase 7). Each one validates input, applies rate limits, then calls Better
 * Auth. Sign-in actions end with a redirect; the others return a state for the form.
 */
export type CodePurpose = "sign-in" | "email-verification" | "forget-password";

export interface AccountState {
  status: "idle" | "error" | "code" | "success";
  /** Field errors: field name -> key in Account.errors. */
  errors?: FieldErrors;
  /** Form-level message key in Account.errors (or Account.notices on success). */
  message?: string;
  /** The address a code was sent to (code step). */
  email?: string;
  purpose?: CodePurpose;
  values?: Record<string, string>;
}

const read = (formData: FormData, keys: string[]) =>
  Object.fromEntries(keys.map((key) => [key, String(formData.get(key) ?? "")]));

async function context(formData: FormData) {
  const locale = toLocale(String(formData.get("locale") ?? ""));
  const requestHeaders = new Headers(await headers());
  requestHeaders.set(LOCALE_HEADER, locale);
  // The first X-Forwarded-For entry. In production the reverse proxy must overwrite this header
  // (nginx: proxy_set_header X-Forwarded-For $remote_addr), otherwise clients can choose it.
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown";
  return { locale, headers: requestHeaders, ip };
}

function authCode(error: unknown): string | undefined {
  return error instanceof APIError ? (error.body?.code as string | undefined) : undefined;
}

const codeErrors: Record<string, string> = {
  INVALID_OTP: "codeInvalid",
  OTP_EXPIRED: "codeExpired",
  TOO_MANY_ATTEMPTS: "codeAttempts",
};

const issueKey = (error: { issues: { message: string }[] }) =>
  error.issues[0]?.message ?? "generic";

const tooMany: AccountState = { status: "error", message: "rateLimited" };

/* ---------- registration ---------- */

const registrationKeys = [
  "email",
  "password",
  "confirmPassword",
  "title",
  "position",
  "firstName",
  "lastName",
  "institution",
  "department",
  "address",
  "postalCode",
  "country",
  "terms",
  "privacy",
];

export async function register(_state: AccountState, formData: FormData): Promise<AccountState> {
  const values = read(formData, registrationKeys);
  const { password: _p, confirmPassword: _c, ...safeValues } = values;
  void _p;
  void _c;
  const parsed = registrationSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error), values: safeValues };
  }
  const { locale, headers: requestHeaders, ip } = await context(formData);
  if (!(await consumeAll([[`register:ip:${ip}`, limits.registerIp]]))) {
    return { ...tooMany, values: safeValues };
  }
  const { confirmPassword: _confirm, terms: _terms, privacy: _privacy, ...data } = parsed.data;
  void _confirm;
  void _terms;
  void _privacy;
  try {
    await getAuth().api.signUpEmail({
      body: { ...data, name: `${data.firstName} ${data.lastName}`, locale },
      headers: requestHeaders,
    });
  } catch (error) {
    const code = authCode(error);
    if (code?.startsWith("USER_ALREADY_EXISTS")) {
      return { status: "error", errors: { email: "emailTaken" }, values: safeValues };
    }
    return { status: "error", message: "generic", values: safeValues };
  }
  return { status: "code", email: parsed.data.email, purpose: "email-verification" };
}

/* ---------- one-time codes ---------- */

/** Sends (or re-sends) a code. Unknown addresses get the same answer, so accounts stay private. */
export async function sendCode(_state: AccountState, formData: FormData): Promise<AccountState> {
  const purpose = String(formData.get("purpose")) as CodePurpose;
  if (!["sign-in", "email-verification", "forget-password"].includes(purpose)) {
    return { status: "error", message: "generic" };
  }
  const email = emailSchema.safeParse(formData.get("email") ?? "");
  if (!email.success) {
    return { status: "error", errors: { email: issueKey(email.error) }, purpose };
  }
  const { headers: requestHeaders, ip } = await context(formData);
  const allowed = await consumeAll([
    [`code:email:${email.data}`, limits.codeEmail],
    [`code:ip:${ip}`, limits.codeIp],
  ]);
  if (!allowed) return { ...tooMany, email: email.data, purpose };
  try {
    if (purpose === "forget-password") {
      await getAuth().api.requestPasswordResetEmailOTP({
        body: { email: email.data },
        headers: requestHeaders,
      });
    } else {
      await getAuth().api.sendVerificationOTP({
        body: { email: email.data, type: purpose },
        headers: requestHeaders,
      });
    }
  } catch {
    // Unknown or already verified address: answer as if the code was sent.
  }
  return {
    status: "code",
    email: email.data,
    purpose,
    message: formData.get("resend") ? "codeResent" : undefined,
  };
}

/** Second step of sign-in by code and of email verification: both sign the user in. */
export async function confirmCode(_state: AccountState, formData: FormData): Promise<AccountState> {
  const purpose = String(formData.get("purpose")) as CodePurpose;
  const email = emailSchema.safeParse(formData.get("email") ?? "");
  const code = codeSchema.safeParse(formData.get("code") ?? "");
  if (!email.success || (purpose !== "sign-in" && purpose !== "email-verification")) {
    return { status: "error", message: "generic" };
  }
  const base = { email: email.data, purpose };
  if (!code.success) return { status: "code", ...base, errors: { code: issueKey(code.error) } };

  const { locale, headers: requestHeaders } = await context(formData);
  if (!(await consumeAll([[`verify:email:${email.data}`, limits.verifyEmail]]))) {
    return { status: "code", ...base, message: "rateLimited" };
  }
  try {
    if (purpose === "sign-in") {
      await getAuth().api.signInEmailOTP({
        body: { email: email.data, otp: code.data },
        headers: requestHeaders,
      });
    } else {
      await getAuth().api.verifyEmailOTP({
        body: { email: email.data, otp: code.data },
        headers: requestHeaders,
      });
    }
  } catch (error) {
    if (authCode(error) === "ACCOUNT_BLOCKED") return { status: "error", message: "blocked" };
    const key = codeErrors[authCode(error) ?? ""] ?? "codeInvalid";
    return { status: "code", ...base, errors: { code: key } };
  }
  redirect({ href: safeNext(formData.get("next"), routes.account), locale });
  return { status: "success" };
}

/* ---------- sign in with password ---------- */

export async function signInWithPassword(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const email = emailSchema.safeParse(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const values = { email: String(formData.get("email") ?? "") };
  const errors: FieldErrors = {};
  if (!email.success) errors.email = issueKey(email.error);
  if (!password) errors.password = "required";
  if (!email.success || Object.keys(errors).length) return { status: "error", errors, values };

  const { locale, headers: requestHeaders, ip } = await context(formData);
  const allowed = await consumeAll([
    [`signin:email:${email.data}`, limits.signInEmail],
    [`signin:ip:${ip}`, limits.signInIp],
  ]);
  if (!allowed) return { ...tooMany, values };
  try {
    await getAuth().api.signInEmail({
      body: { email: email.data, password },
      headers: requestHeaders,
    });
  } catch (error) {
    if (authCode(error) === "ACCOUNT_BLOCKED")
      return { status: "error", message: "blocked", values };
    if (authCode(error) === "EMAIL_NOT_VERIFIED") {
      // Better Auth has just sent a verification code (sendOnSignIn).
      return {
        status: "code",
        email: email.data,
        purpose: "email-verification",
        message: "verifyFirst",
      };
    }
    return { status: "error", message: "invalidCredentials", values };
  }
  redirect({ href: safeNext(formData.get("next"), routes.account), locale });
  return { status: "success" };
}

/* ---------- password reset ---------- */

export async function resetPassword(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const email = emailSchema.safeParse(formData.get("email") ?? "");
  if (!email.success) return { status: "error", message: "generic" };
  const base = { email: email.data, purpose: "forget-password" as const };
  const code = codeSchema.safeParse(formData.get("code") ?? "");
  const passwords = newPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  const errors: FieldErrors = {
    ...(code.success ? {} : { code: issueKey(code.error) }),
    ...(passwords.success ? {} : fieldErrors(passwords.error)),
  };
  if (!code.success || !passwords.success) return { status: "code", ...base, errors };

  const { headers: requestHeaders } = await context(formData);
  if (!(await consumeAll([[`verify:email:${email.data}`, limits.verifyEmail]]))) {
    return { status: "code", ...base, message: "rateLimited" };
  }
  try {
    await getAuth().api.resetPasswordEmailOTP({
      body: { email: email.data, otp: code.data, password: passwords.data.password },
      headers: requestHeaders,
    });
  } catch (error) {
    const key = codeErrors[authCode(error) ?? ""] ?? "codeInvalid";
    return { status: "code", ...base, errors: { code: key } };
  }
  return { status: "success", message: "passwordReset" };
}

/* ---------- signed-in user ---------- */

export async function updateProfile(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const values = read(formData, Object.keys(profileSchema.shape));
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", values };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };
  const { headers: requestHeaders } = await context(formData);
  try {
    await getAuth().api.updateUser({
      body: {
        ...parsed.data,
        name: `${parsed.data.firstName} ${parsed.data.lastName}`,
      },
      headers: requestHeaders,
    });
  } catch {
    return { status: "error", message: "generic", values };
  }
  return { status: "success", message: "profileSaved", values: parsed.data };
}

export async function changePassword(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut" };
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const passwords = newPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  const errors: FieldErrors = passwords.success ? {} : fieldErrors(passwords.error);
  if (!currentPassword) errors.currentPassword = "required";
  if (!passwords.success || !currentPassword) return { status: "error", errors };

  const { headers: requestHeaders } = await context(formData);
  if (!(await consumeAll([[`signin:email:${user.email}`, limits.signInEmail]]))) return tooMany;
  try {
    await getAuth().api.changePassword({
      body: { currentPassword, newPassword: passwords.data.password },
      headers: requestHeaders,
    });
    // Revoked separately: the flag on changePassword re-issues the cookie, which reloads the page.
    await getAuth().api.revokeOtherSessions({ headers: requestHeaders });
  } catch (error) {
    if (authCode(error) === "INVALID_PASSWORD") {
      return { status: "error", errors: { currentPassword: "passwordWrong" } };
    }
    return { status: "error", message: "generic" };
  }
  return { status: "success", message: "passwordChanged" };
}

export async function signOut(formData: FormData): Promise<void> {
  const { locale, headers: requestHeaders } = await context(formData);
  try {
    await getAuth().api.signOut({ headers: requestHeaders });
  } catch {
    // Already signed out.
  }
  redirect({ href: routes.home, locale });
}
