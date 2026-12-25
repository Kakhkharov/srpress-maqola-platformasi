import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/config/env";

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

let transport: Transporter | undefined;

/**
 * Sends one email through SMTP. Without SMTP_HOST (development, tests) the message is saved as
 * JSON in MAIL_OUTBOX_DIR instead, where /[locale]/dev/mail and the e2e tests read it.
 */
export async function sendMail(message: MailMessage): Promise<void> {
  if (env.SMTP_HOST) {
    transport ??= nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    });
    await transport.sendMail({ from: env.MAIL_FROM, ...message });
    return;
  }
  const dir = join(process.cwd(), env.MAIL_OUTBOX_DIR);
  await mkdir(dir, { recursive: true });
  const sentAt = new Date().toISOString();
  const file = `${sentAt.replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}.json`;
  await writeFile(
    join(dir, file),
    JSON.stringify({ ...message, from: env.MAIL_FROM, sentAt }, null, 2),
  );
}
