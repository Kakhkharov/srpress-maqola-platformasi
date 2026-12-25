"use server";

import { revalidatePath, updateTag } from "next/cache";
import { routes } from "@/config/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { toLocale } from "@/server/mail/templates";
import { getCurrentUser } from "@/server/auth/session";
import type { Localized } from "@/server/content/types";
import {
  addJournalRole,
  assignArticleToIssue,
  auditSettings,
  createIssue,
  removeJournalRole,
  setBlocked,
  setSiteRole,
  updateDepartment,
  updateHeroSlide,
  updateJournal,
  updatePage,
  type AdminResult,
  type PageInput,
} from "@/server/services/admin";
import { journalRoles, type JournalRole } from "@/server/services/permissions";
import { saveSeoSettings } from "@/server/services/settings";

export interface AdminState {
  status: "idle" | "error" | "success";
  /** Key in Admin.errors or Admin.done. */
  message?: string;
  /** Field name -> key in Admin.errors. */
  errors?: Record<string, string>;
  values?: Record<string, string>;
  version?: number;
}

const str = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Collects form fields and their errors. */
class Fields {
  values: Record<string, string> = {};
  errors: Record<string, string> = {};
  constructor(private formData: FormData) {}

  text(key: string, max: number, required = true) {
    const value = str(this.formData, key);
    this.values[key] = value;
    if (required && !value) this.errors[key] = "required";
    else if (value.length > max) this.errors[key] = "tooLong";
    return value;
  }

  localized(prefix: string, max: number, required = true): Localized {
    return Object.fromEntries(
      routing.locales.map((locale) => [locale, this.text(`${prefix}.${locale}`, max, required)]),
    ) as Localized;
  }

  int(key: string, min: number, max: number) {
    const raw = this.text(key, 10);
    const value = Number(raw);
    if (raw && (!Number.isInteger(value) || value < min || value > max)) {
      this.errors[key] = "number";
    }
    return value;
  }

  get ok() {
    return Object.keys(this.errors).length === 0;
  }
}

async function start(state: AdminState) {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  return { version, user };
}

function finish(
  formData: FormData,
  result: AdminResult<object>,
  version: number,
  tags: string[] = [],
  values?: Record<string, string>,
): AdminState {
  if (!result.ok) return { status: "error", message: result.error, values, version };
  for (const tag of tags) updateTag(tag);
  revalidatePath(`/${toLocale(str(formData, "locale"))}${routes.admin}`, "layout");
  return { status: "success", message: "saved", values, version };
}

const signedOut = (version: number): AdminState => ({
  status: "error",
  message: "signedOut",
  version,
});
const invalid = (fields: Fields, version: number): AdminState => ({
  status: "error",
  message: "fixErrors",
  errors: fields.errors,
  values: fields.values,
  version,
});

/* ---------- users ---------- */

export async function changeSiteRole(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const role = str(formData, "role") === "ADMIN" ? "ADMIN" : "USER";
  return finish(formData, await setSiteRole(user, str(formData, "userId"), role), version);
}

export async function grantJournalRole(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const role = journalRoles.find((value) => value === str(formData, "role")) as
    JournalRole | undefined;
  const journalId = str(formData, "journalId");
  if (!role || !journalId) {
    return { status: "error", message: "fixErrors", errors: { role: "required" }, version };
  }
  const result = await addJournalRole(user, str(formData, "userId"), journalId, role);
  return finish(formData, result, version);
}

export async function revokeJournalRole(
  state: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  return finish(formData, await removeJournalRole(user, str(formData, "membershipId")), version);
}

export async function changeBlocked(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const fields = new Fields(formData);
  const block = str(formData, "block") === "1";
  const reason = block ? fields.text("reason", 500, false) : "";
  if (!fields.ok) return invalid(fields, version);
  const result = await setBlocked(user, str(formData, "userId"), block, reason);
  return finish(formData, result, version);
}

/* ---------- journals ---------- */

const ISSN = /^\d{4}-\d{3}[\dX]$/;

export async function saveJournal(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const fields = new Fields(formData);
  const title = fields.localized("title", 300);
  const shortDescription = fields.localized("shortDescription", 1000);
  const chiefEditorName = fields.text("chiefEditorName", 200);
  const printIssn = fields.text("printIssn", 9, false);
  const onlineIssn = fields.text("onlineIssn", 9, false);
  for (const [key, value] of [
    ["printIssn", printIssn],
    ["onlineIssn", onlineIssn],
  ] as const) {
    if (value && !ISSN.test(value)) fields.errors[key] = "issn";
  }
  const sortOrder = fields.int("sortOrder", 0, 1000);
  if (!fields.ok) return invalid(fields, version);
  const result = await updateJournal(user, str(formData, "journalId"), {
    title,
    shortDescription,
    chiefEditorName,
    printIssn,
    onlineIssn,
    sortOrder,
  });
  return finish(formData, result, version, ["content"], fields.values);
}

export async function addIssue(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const fields = new Fields(formData);
  const volume = fields.int("volume", 1, 1000);
  const year = fields.int("year", 1900, 2200);
  const number = fields.int("number", 1, 100);
  const label = fields.localized("label", 100);
  const date = fields.text("publishedAt", 10);
  const publishedAt = new Date(`${date}T00:00:00Z`);
  if (date && Number.isNaN(publishedAt.getTime())) fields.errors.publishedAt = "date";
  if (!fields.ok) return invalid(fields, version);
  const result = await createIssue(user, str(formData, "journalId"), {
    volume,
    year,
    number,
    special: formData.get("special") === "on",
    label,
    publishedAt,
  });
  if (!result.ok) {
    return { status: "error", message: result.error, values: fields.values, version };
  }
  return finish(formData, result, version, ["content"]);
}

export async function moveToIssue(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const issueId = str(formData, "issueId");
  if (!issueId) {
    return { status: "error", message: "fixErrors", errors: { issueId: "required" }, version };
  }
  const result = await assignArticleToIssue(user, str(formData, "articleId"), issueId);
  return finish(formData, result, version, ["content"]);
}

/* ---------- content ---------- */

const lines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
const paragraphs = (value: string) =>
  value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);

export async function savePage(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const fields = new Fields(formData);
  const title = fields.localized("title", 200);
  const summary = fields.localized("summary", 1000);
  const sections: PageInput["sections"] = {};
  for (const id of formData.getAll("section").map(String)) {
    const heading = fields.localized(`${id}.heading`, 200);
    const body = fields.localized(`${id}.paragraphs`, 20_000);
    const list = fields.localized(`${id}.list`, 10_000, false);
    const byLocale = <T>(fn: (locale: Locale) => T) =>
      Object.fromEntries(routing.locales.map((locale) => [locale, fn(locale)])) as Record<
        Locale,
        T
      >;
    sections[id] = {
      heading,
      paragraphs: byLocale((locale) => paragraphs(body[locale])),
      list: byLocale((locale) => lines(list[locale])),
    };
  }
  if (!fields.ok) return invalid(fields, version);
  const result = await updatePage(user, str(formData, "slug"), { title, summary, sections });
  return finish(formData, result, version, ["content"], fields.values);
}

export async function saveDepartment(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const fields = new Fields(formData);
  const name = fields.localized("name", 200);
  const description = fields.localized("description", 1000);
  const email = fields.text("email", 200).toLowerCase();
  if (email && !EMAIL.test(email)) fields.errors.email = "email";
  if (!fields.ok) return invalid(fields, version);
  const result = await updateDepartment(user, str(formData, "id"), { name, description, email });
  return finish(formData, result, version, ["content"], fields.values);
}

export async function saveSlide(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  const fields = new Fields(formData);
  const title = fields.localized("title", 200);
  const text = fields.localized("text", 1000);
  if (!fields.ok) return invalid(fields, version);
  const result = await updateHeroSlide(user, str(formData, "id"), { title, text });
  return finish(formData, result, version, ["content"], fields.values);
}

/* ---------- settings ---------- */

const VERIFICATION = /^[\w-]*$/;

export async function saveSeo(state: AdminState, formData: FormData): Promise<AdminState> {
  const { version, user } = await start(state);
  if (!user) return signedOut(version);
  if (user.role !== "ADMIN") return { status: "error", message: "forbidden", version };
  const fields = new Fields(formData);
  const description = fields.localized("description", 300, false);
  const keywords = fields.localized("keywords", 500, false);
  const googleVerification = fields.text("googleVerification", 100, false);
  const yandexVerification = fields.text("yandexVerification", 100, false);
  for (const key of ["googleVerification", "yandexVerification"]) {
    if (!VERIFICATION.test(fields.values[key])) fields.errors[key] = "verification";
  }
  if (!fields.ok) return invalid(fields, version);
  await saveSeoSettings({ description, keywords, googleVerification, yandexVerification });
  await auditSettings(user, "seo");
  return finish(formData, { ok: true }, version, ["settings"], fields.values);
}
