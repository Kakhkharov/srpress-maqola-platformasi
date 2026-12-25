import "server-only";
import { getDb } from "@/server/db";

export interface LimitRule {
  /** Requests allowed per window. */
  max: number;
  /** Window length in seconds. */
  window: number;
}

/** Limits for account actions. Keys combine the action with the email or the client IP. */
export const limits = {
  signInEmail: { max: 5, window: 15 * 60 },
  signInIp: { max: 60, window: 15 * 60 },
  codeEmail: { max: 3, window: 10 * 60 },
  codeIp: { max: 30, window: 10 * 60 },
  registerIp: { max: 30, window: 60 * 60 },
  verifyEmail: { max: 10, window: 15 * 60 },
  contactIp: { max: 10, window: 60 * 60 },
} satisfies Record<string, LimitRule>;

/**
 * Fixed-window counter stored in PostgreSQL, so limits hold across server processes.
 * Returns true when the request is allowed (and counts it).
 */
export async function consume(key: string, rule: LimitRule, now = new Date()): Promise<boolean> {
  const db = getDb();
  const windowStart = new Date(now.getTime() - rule.window * 1000);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "windowStart") VALUES (${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."windowStart" < ${windowStart} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "windowStart" = CASE WHEN "RateLimit"."windowStart" < ${windowStart} THEN ${now} ELSE "RateLimit"."windowStart" END
    RETURNING "count"`;
  return (rows[0]?.count ?? 0) <= rule.max;
}

/** True when every key is still within its limit. All keys are counted. */
export async function consumeAll(entries: [string, LimitRule][]): Promise<boolean> {
  const results = await Promise.all(entries.map(([key, rule]) => consume(key, rule)));
  return results.every(Boolean);
}
