import { execFileSync } from "node:child_process";
import { expect, type Page } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { Client } from "pg";

/** Must match playwright.config.ts. */
export const outbox = join(process.cwd(), ".data/mail-e2e");
export const databaseUrl = "postgresql://postgres:postgres@127.0.0.1:5544/postgres?sslmode=disable";
export const PASSWORD = "Sinov-parol-2026";

export const uniqueEmail = (label: string) =>
  `${label}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;

export interface Mail {
  to: string;
  subject: string;
  text: string;
  sentAt: string;
}

/** The newest mail to `email` sent after `since` (the app writes mail to the outbox in tests). */
const parsed = new Map<string, Mail>();

export async function readMail(email: string, since: number, attempts = 50): Promise<Mail> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const files = (await readdir(outbox).catch(() => [] as string[])).sort().reverse();
    for (const file of files) {
      let mail = parsed.get(file);
      if (!mail) {
        mail = JSON.parse(await readFile(join(outbox, file), "utf8")) as Mail;
        parsed.set(file, mail);
      }
      if (mail.to === email && Date.parse(mail.sentAt) >= since) return mail;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`No mail to ${email}`);
}

export async function readCode(email: string, since: number): Promise<string> {
  return (await readMail(email, since)).text.match(/\b\d{6}\b/)![0];
}

export async function sql(query: string, params: unknown[]) {
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    return await client.query(query, params);
  } finally {
    await client.end();
  }
}

export async function fillRegistration(page: Page, email: string, password = PASSWORD) {
  await page.goto("/en/registration");
  await page.getByLabel("Email").fill(email);
  await page.locator("#account-password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByLabel("Title").selectOption("Dr.");
  await page.getByLabel("First name").fill("Dilnoza");
  await page.getByLabel("Last name").fill("Karimova");
  await page.getByLabel("Institution").fill("Sample State University");
  await page.getByLabel("Country").fill("Uzbekistan");
  await page.getByLabel(/terms of use/).check();
  await page.getByLabel(/personal data/).check();
}

/** Registers and confirms the email; ends signed in on /en/account. */
export async function registerUser(page: Page, email = uniqueEmail("author")) {
  await fillRegistration(page, email);
  const since = Date.now() - 1000;
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText(`We sent a 6-digit code to ${email}`)).toBeVisible();
  await page.getByLabel("Verification code").fill(await readCode(email, since));
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page).toHaveURL(/\/en\/account$/);
  await expect(page.getByRole("heading", { name: "Welcome, Dilnoza!" })).toBeVisible();
  return email;
}

export async function signOut(page: Page) {
  if (!page.url().endsWith("/account/profile")) await page.goto("/en/account/profile");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/en$/);
}

export async function signInWithPassword(page: Page, email: string, password = PASSWORD) {
  await page.goto("/en/login");
  await page.getByRole("tab", { name: "With a password" }).click();
  await page.locator("#login-password-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

/** Per-IP limits key on X-Forwarded-For: give every test its own address. */
export async function withOwnIp(page: Page) {
  const part = () => Math.floor(Math.random() * 250) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${part()}.${part()}.${part()}` });
}

/* ---------- manuscripts ---------- */

/** A minimal .docx: only the ZIP signature matters to the server's check. */
export const docx = (name: string) => ({
  name,
  mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  buffer: Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(2048, 1)]),
});
const ABSTRACT =
  "Field trials over two seasons compared three irrigation schedules for winter wheat. " +
  "Water use efficiency rose by a fifth under deficit irrigation without a loss of grain yield.";

export async function fillManuscript(
  page: Page,
  title = "Deficit irrigation of winter wheat in arid zones",
) {
  await page.locator("#ms-journal").selectOption({ index: 1 });
  await page.getByLabel(/^Manuscript title/).fill(title);
  await page.getByLabel(/^Research area/).fill("Irrigation");
  await page.getByLabel(/^Research year/).fill("2025");
  await page.getByLabel(/^Research duration/).fill("2 years");
  await page.getByLabel(/^Country of research/).fill("Uzbekistan");
  await page.locator("#ms-abstract-text").fill(ABSTRACT);
}

/** Fills, attaches and submits a complete manuscript; returns its id and number. */
export async function submitManuscript(page: Page, title: string, journalIndex = 1) {
  await page.goto("/en/submit-manuscript");
  await fillManuscript(page, title);
  await page.locator("#ms-journal").selectOption({ index: journalIndex });
  await page.getByLabel(/^Manuscript file/).setInputFiles(docx("manuscript.docx"));
  await page.getByLabel(/I confirm that the manuscript is original/).check();
  await page.getByRole("button", { name: "Submit manuscript" }).click();
  await page.waitForURL(/\/history\/[^/?]+\?submitted=1$/);
  const id = page.url().match(/history\/([^/?]+)/)![1];
  const notice = await page.getByText(/Its number is/).innerText();
  return { id, number: notice.match(/[A-Z]+-M-\d{2}-\d{4}/)![0] };
}

/** Grants a journal role with the role script, against the e2e database. */
export function grantRole(email: string, journalSlug: string, role: string) {
  execFileSync(
    process.execPath,
    ["node_modules/tsx/dist/cli.mjs", "scripts/user-role.mts", email, journalSlug, role],
    { env: { ...process.env, DATABASE_URL: databaseUrl }, stdio: "pipe" },
  );
}
