import { z } from "zod";

/**
 * Environment validation. Import `env` instead of reading `process.env` directly.
 * Fails fast at startup when a variable is missing or malformed.
 */
const booleanString = z.enum(["true", "false"]).transform((value) => value === "true");

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  /** Enables private developer pages such as /[locale]/dev/tokens in production builds. */
  ENABLE_DEV_PAGES: booleanString.default(false),
  /** PostgreSQL connection string (Phase 6). Optional until the content layer reads from the database. */
  DATABASE_URL: z
    .string()
    .regex(/^postgres(ql)?:\/\//, "must start with postgresql://")
    .optional(),
  /** Connections per server process (build workers each open their own pool). */
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
  /** Signs session cookies and tokens (Phase 7). At least 32 random characters. */
  BETTER_AUTH_SECRET: z.string().min(32).optional(),
  /** Outgoing mail. Without SMTP_HOST, mail is written to MAIL_OUTBOX_DIR (development). */
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_SECURE: booleanString.default(false),
  MAIL_FROM: z.string().default("Maqola Platforma <no-reply@localhost>"),
  MAIL_OUTBOX_DIR: z.string().default(".data/mail"),
  /** Private manuscript storage (Phase 9). Never inside public/; files are served after a permission check. */
  UPLOAD_DIR: z.string().default(".data/uploads"),
  /** DOI prefix of the publisher (Phase 13). The default is a placeholder until Crossref membership. */
  DOI_PREFIX: z
    .string()
    .regex(/^10\.\d{4,9}$/, "must look like 10.12345")
    .default("10.00000"),
  /** Depositor contact written into Crossref deposit files. */
  CROSSREF_DEPOSITOR_NAME: z.string().optional(),
  CROSSREF_DEPOSITOR_EMAIL: z.email().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const env = parseEnv({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  ENABLE_DEV_PAGES: process.env.ENABLE_DEV_PAGES,
  DATABASE_URL: process.env.DATABASE_URL || undefined,
  DATABASE_POOL_MAX: process.env.DATABASE_POOL_MAX || undefined,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || undefined,
  SMTP_HOST: process.env.SMTP_HOST || undefined,
  SMTP_PORT: process.env.SMTP_PORT || undefined,
  SMTP_USER: process.env.SMTP_USER || undefined,
  SMTP_PASSWORD: process.env.SMTP_PASSWORD || undefined,
  SMTP_SECURE: process.env.SMTP_SECURE || undefined,
  MAIL_FROM: process.env.MAIL_FROM || undefined,
  MAIL_OUTBOX_DIR: process.env.MAIL_OUTBOX_DIR || undefined,
  UPLOAD_DIR: process.env.UPLOAD_DIR || undefined,
  DOI_PREFIX: process.env.DOI_PREFIX || undefined,
  CROSSREF_DEPOSITOR_NAME: process.env.CROSSREF_DEPOSITOR_NAME || undefined,
  CROSSREF_DEPOSITOR_EMAIL: process.env.CROSSREF_DEPOSITOR_EMAIL || undefined,
});

/** Developer pages are always available in development, and opt-in elsewhere. */
export const devPagesEnabled = env.NODE_ENV === "development" || env.ENABLE_DEV_PAGES;
export const mailOutboxVisible = devPagesEnabled && !env.SMTP_HOST;
