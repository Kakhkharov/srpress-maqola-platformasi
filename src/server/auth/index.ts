import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins";
import { env } from "@/config/env";
import { CODE_MINUTES, PASSWORD_MAX, PASSWORD_MIN } from "@/lib/account-schema";
import { getDb } from "@/server/db";
import { sendMail } from "@/server/mail";
import { accountExistsMail, codeMail, toLocale } from "@/server/mail/templates";

/** Header the account actions set so emails go out in the page's language. */
export const LOCALE_HEADER = "x-maqola-locale";

const profileField = (required: boolean) => ({ type: "string" as const, required, input: true });

function createAuth() {
  if (!env.BETTER_AUTH_SECRET) {
    throw new Error("BETTER_AUTH_SECRET is not set. See .env.example.");
  }
  return betterAuth({
    appName: "Maqola Platforma",
    baseURL: env.NEXT_PUBLIC_SITE_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: prismaAdapter(getDb(), { provider: "postgresql" }),
    user: {
      additionalFields: {
        title: profileField(false),
        position: profileField(false),
        firstName: profileField(true),
        lastName: profileField(true),
        institution: profileField(true),
        department: profileField(false),
        address: profileField(false),
        postalCode: profileField(false),
        country: profileField(true),
        locale: { type: "string", required: false, input: true, defaultValue: "uz" },
        role: { type: "string", required: false, input: false, defaultValue: "USER" },
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: PASSWORD_MIN,
      maxPasswordLength: PASSWORD_MAX,
      revokeSessionsOnPasswordReset: true,
      // Sign-up answers the same for new and existing addresses; the owner gets a notice.
      async onExistingUserSignUp({ user }) {
        const locale = toLocale((user as { locale?: string }).locale);
        await sendMail(accountExistsMail(user.email, locale));
      },
    },
    emailVerification: {
      autoSignInAfterVerification: true,
      sendOnSignIn: true,
    },
    databaseHooks: {
      session: {
        create: {
          // Blocked accounts (admin panel) get no new session, whatever the sign-in method.
          async before(session) {
            const user = await getDb().user.findUnique({
              where: { id: session.userId },
              select: { blockedAt: true },
            });
            if (user?.blockedAt) throw new APIError("FORBIDDEN", { code: "ACCOUNT_BLOCKED" });
            return { data: session };
          },
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    advanced: {
      useSecureCookies: env.NEXT_PUBLIC_SITE_URL.startsWith("https://"),
    },
    // Account actions run as server actions and apply their own limits (rate-limit.ts);
    // these cover direct calls to /api/auth.
    rateLimit: { enabled: true, window: 60, max: 30 },
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: CODE_MINUTES * 60,
        allowedAttempts: 3,
        storeOTP: "hashed",
        disableSignUp: true,
        sendVerificationOnSignUp: true,
        overrideDefaultEmailVerification: true,
        async sendVerificationOTP({ email, otp, type }, ctx) {
          if (type === "change-email") return;
          const locale = toLocale(
            ctx?.headers?.get(LOCALE_HEADER) ??
              (await getDb().user.findUnique({ where: { email }, select: { locale: true } }))
                ?.locale,
          );
          await sendMail(codeMail(email, otp, type, locale, CODE_MINUTES));
        },
      }),
      // Must stay last: lets auth.api calls in server actions set cookies.
      nextCookies(),
    ],
  });
}

type Auth = ReturnType<typeof createAuth>;
const globalForAuth = globalThis as unknown as { auth?: Auth };

export function getAuth(): Auth {
  globalForAuth.auth ??= createAuth();
  return globalForAuth.auth;
}
