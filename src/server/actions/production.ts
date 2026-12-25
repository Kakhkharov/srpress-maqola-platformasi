"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { routes } from "@/config/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { checkPdf, splitKeywords } from "@/lib/publishing";
import { getCurrentUser } from "@/server/auth/session";
import { articleHref } from "@/server/content";
import { sendMail } from "@/server/mail";
import { noticeMail, statusChangedMail, toLocale } from "@/server/mail/templates";
import { getAuthorContact } from "@/server/services/editorial";
import { publishSubmission } from "@/server/services/production";
import { changeSubmissionStatus } from "@/server/services/submissions";
import { localeHref } from "@/i18n/paths";

export interface ProductionState {
  status: "idle" | "error";
  /** Key in Production.errors. */
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
  version?: number;
}

const TITLE_MAX = 500;
const ABSTRACT_MAX = 5000;
const str = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const back = (formData: FormData, id: string, done: string): never =>
  redirect(
    localeHref(toLocale(str(formData, "locale")), `${routes.production}/${id}?done=${done}`),
  );

/** Accepted -> in production; the author is told by mail. */
export async function startProduction(
  state: ProductionState,
  formData: FormData,
): Promise<ProductionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const id = str(formData, "id");
  const result = await changeSubmissionStatus(user, id, "PRODUCTION");
  if (!result.ok) return { status: "error", message: result.error, version };
  const contact = await getAuthorContact(id);
  if (contact) {
    try {
      await sendMail(
        statusChangedMail(contact.author.email, toLocale(contact.author.locale), {
          manuscriptNo: contact.manuscriptNo,
          title: contact.title,
          status: "PRODUCTION",
          submissionId: id,
        }),
      );
    } catch (error) {
      console.error("Production mail failed", error);
    }
  }
  return back(formData, id, "started");
}

/** Publishes the manuscript as an article with its final PDF and a DOI. */
export async function publishArticle(
  state: ProductionState,
  formData: FormData,
): Promise<ProductionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const id = str(formData, "id");
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  const field = (key: string, max: number, required = true) => {
    const value = str(formData, key);
    values[key] = value;
    if (required && !value) errors[key] = "required";
    else if (value.length > max) errors[key] = "tooLong";
    return value;
  };
  const title = {} as Record<Locale, string>;
  const abstract = {} as Record<Locale, string>;
  const keywords = {} as Record<Locale, string[]>;
  for (const locale of routing.locales) {
    title[locale] = field(`title.${locale}`, TITLE_MAX);
    abstract[locale] = field(`abstract.${locale}`, ABSTRACT_MAX);
    keywords[locale] = splitKeywords(field(`keywords.${locale}`, 1000, false));
  }
  const pages = field("pages", 20, false);
  if (pages && !/^\d+(\s*[-–]\s*\d+)?$/.test(pages)) errors.pages = "pages";
  const issueId = field("issue", 100, false) || null;
  values.issue = issueId ?? "";

  const file = formData.get("pdf");
  let pdf: Uint8Array | null = null;
  if (file instanceof File && file.size > 0) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const problem = checkPdf(file.name, file.size, bytes.subarray(0, 8));
    if (problem) errors.pdf = problem;
    else pdf = bytes;
  } else {
    errors.pdf = "pdfRequired";
  }
  if (Object.keys(errors).length || !pdf) {
    return { status: "error", message: "fixErrors", errors, values, version };
  }

  const result = await publishSubmission(user, id, {
    title,
    abstract,
    keywords,
    pages: pages || null,
    issueId,
    pdf,
  });
  if (!result.ok) return { status: "error", message: result.error, values, version };
  // New article: refresh the cached public pages (journal, issue, search, home).
  updateTag("content");

  const contact = await getAuthorContact(id);
  if (contact) {
    try {
      const locale = toLocale(contact.author.locale);
      await sendMail(
        noticeMail(
          contact.author.email,
          locale,
          "articlePublished",
          { title: title[locale], doi: result.doi },
          articleHref(result.journalSlug, result.articleNo),
        ),
      );
    } catch (error) {
      console.error("Publication mail failed", error);
    }
  }
  return back(formData, id, "published");
}
