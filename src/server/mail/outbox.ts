import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { env } from "@/config/env";
import type { MailMessage } from "./index";

export interface OutboxMail extends MailMessage {
  id: string;
  from: string;
  sentAt: string;
}

/** Newest first. Development only: the outbox exists when SMTP is not configured. */
export async function listOutbox(limit = 50): Promise<OutboxMail[]> {
  const dir = join(process.cwd(), env.MAIL_OUTBOX_DIR);
  const files = await readdir(dir).catch(() => [] as string[]);
  const newest = files
    .filter((file) => file.endsWith(".json"))
    .sort()
    .reverse()
    .slice(0, limit);
  return Promise.all(
    newest.map(async (file) => ({
      id: file,
      ...(JSON.parse(await readFile(join(dir, file), "utf8")) as Omit<OutboxMail, "id">),
    })),
  );
}
