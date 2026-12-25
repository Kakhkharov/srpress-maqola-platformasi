import { createTranslator } from "next-intl";
import { env } from "@/config/env";
import { routes } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { routing, type Locale } from "@/i18n/routing";
import en from "../../../messages/en.json";
import ru from "../../../messages/ru.json";
import uz from "../../../messages/uz.json";
import type { MailMessage } from "./index";
import { localeHref } from "@/i18n/paths";

const messages = { uz, en, ru } as const;

export type CodePurpose = "sign-in" | "email-verification" | "forget-password";

export function toLocale(value: string | null | undefined): Locale {
  return routing.locales.find((locale) => locale === value) ?? routing.defaultLocale;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

/** The one-time code email, in the reader's language. Plain text plus simple HTML. */
export function codeMail(
  to: string,
  code: string,
  purpose: CodePurpose,
  locale: Locale,
  minutes: number,
): MailMessage {
  const t = createTranslator({ locale, messages: messages[locale], namespace: "Mail" });
  const lines = {
    intro: t(`${purpose}.intro`),
    expires: t("expires", { minutes }),
    ignore: t("ignore"),
    signature: t("signature", { site: siteConfig.name }),
  };
  const text = [lines.intro, "", code, "", lines.expires, lines.ignore, "", lines.signature].join(
    "\n",
  );
  const html = [
    `<p>${escapeHtml(lines.intro)}</p>`,
    `<p style="font-size:24px;font-weight:700;letter-spacing:4px">${code}</p>`,
    `<p>${escapeHtml(lines.expires)}<br>${escapeHtml(lines.ignore)}</p>`,
    `<p>${escapeHtml(lines.signature)}</p>`,
  ].join("\n");
  return { to, subject: t(`${purpose}.subject`, { code }), text, html };
}

/** Sent instead of a code when someone registers with an address that already has an account. */
export function accountExistsMail(to: string, locale: Locale): MailMessage {
  const t = createTranslator({ locale, messages: messages[locale], namespace: "Mail" });
  const url = `${env.NEXT_PUBLIC_SITE_URL}${localeHref(locale, routes.login)}`;
  const signature = t("signature", { site: siteConfig.name });
  const body = t("accountExists.body");
  return {
    to,
    subject: t("accountExists.subject"),
    text: [body, url, "", t("ignore"), "", signature].join("\n"),
    html: [
      `<p>${escapeHtml(body)}<br><a href="${url}">${url}</a></p>`,
      `<p>${escapeHtml(t("ignore"))}</p>`,
      `<p>${escapeHtml(signature)}</p>`,
    ].join("\n"),
  };
}

/** Confirmation sent to the author when a manuscript is submitted. */
export function submissionReceivedMail(
  to: string,
  locale: Locale,
  data: { manuscriptNo: string; title: string; journal: string; submissionId: string },
): MailMessage {
  const t = createTranslator({ locale, messages: messages[locale], namespace: "Mail" });
  const url = `${env.NEXT_PUBLIC_SITE_URL}${localeHref(locale, `${routes.submissions}/${data.submissionId}`)}`;
  const signature = t("signature", { site: siteConfig.name });
  const intro = t("submissionReceived.body", { journal: data.journal });
  const number = t("submissionReceived.number", { number: data.manuscriptNo });
  const follow = t("submissionReceived.follow");
  return {
    to,
    subject: t("submissionReceived.subject", { number: data.manuscriptNo }),
    text: [intro, "", data.title, number, "", follow, url, "", signature].join("\n"),
    html: [
      `<p>${escapeHtml(intro)}</p>`,
      `<p><strong>${escapeHtml(data.title)}</strong><br>${escapeHtml(number)}</p>`,
      `<p>${escapeHtml(follow)}<br><a href="${url}">${url}</a></p>`,
      `<p>${escapeHtml(signature)}</p>`,
    ].join("\n"),
  };
}

/** Sent to the author when the editorial office moves the manuscript to a new status. */
export function statusChangedMail(
  to: string,
  locale: Locale,
  data: {
    manuscriptNo: string | null;
    title: string;
    status: string;
    note?: string | null;
    submissionId: string;
    /** Reviewers' comments to the author, sent with a decision (anonymous, numbered). */
    reviews?: string[];
    /** Number of a rejection decision, to quote in a later submission. */
    decisionNo?: string | null;
  },
): MailMessage {
  const t = createTranslator({ locale, messages: messages[locale], namespace: "Mail" });
  const statusLabel = createTranslator({
    locale,
    messages: messages[locale],
    namespace: "Submission.status",
  });
  const url = `${env.NEXT_PUBLIC_SITE_URL}${localeHref(locale, `${routes.submissions}/${data.submissionId}`)}`;
  const signature = t("signature", { site: siteConfig.name });
  const status = statusLabel(data.status as Parameters<typeof statusLabel>[0]);
  const number = data.manuscriptNo ?? "";
  const intro = t("statusChanged.body", { status });
  const noteLabel = t("statusChanged.note");
  const follow = t("submissionReceived.follow");
  const reviews = data.reviews ?? [];
  const reviewsLabel = t("statusChanged.reviews");
  const reviewText = reviews.flatMap((comments, index) => [
    "",
    t("statusChanged.reviewer", { n: index + 1 }),
    comments,
  ]);
  return {
    to,
    subject: t("statusChanged.subject", { number, status }),
    text: [
      intro,
      "",
      data.title,
      number,
      ...(data.note ? ["", noteLabel, data.note] : []),
      ...(reviews.length ? ["", reviewsLabel, ...reviewText] : []),
      ...(data.decisionNo ? ["", t("statusChanged.decisionNo", { number: data.decisionNo })] : []),
      "",
      follow,
      url,
      "",
      signature,
    ].join("\n"),
    html: [
      `<p>${escapeHtml(intro)}</p>`,
      `<p><strong>${escapeHtml(data.title)}</strong><br>${escapeHtml(number)}</p>`,
      ...(data.note
        ? [
            `<p><strong>${escapeHtml(noteLabel)}</strong><br>${escapeHtml(data.note).replace(/\n/g, "<br>")}</p>`,
          ]
        : []),
      ...(reviews.length
        ? [
            `<p><strong>${escapeHtml(reviewsLabel)}</strong></p>`,
            ...reviews.map(
              (comments, index) =>
                `<p><strong>${escapeHtml(t("statusChanged.reviewer", { n: index + 1 }))}</strong><br>${escapeHtml(comments).replace(/\n/g, "<br>")}</p>`,
            ),
          ]
        : []),
      `<p>${escapeHtml(follow)}<br><a href="${url}">${url}</a></p>`,
      `<p>${escapeHtml(signature)}</p>`,
    ].join("\n"),
  };
}

/**
 * A short notice: Mail.<key>.subject and Mail.<key>.body with values, a link and the signature.
 * Used for reviewer mail (Phase 11) and later notices.
 */
export function noticeMail(
  to: string,
  locale: Locale,
  key:
    | "reviewInvited"
    | "reviewerApproved"
    | "reviewerRejected"
    | "reviewReminder"
    | "reviewDueSoon"
    | "reviewOverdue"
    | "articlePublished",
  values: Record<string, string>,
  path: string,
): MailMessage {
  const t = createTranslator({ locale, messages: messages[locale], namespace: "Mail" });
  const url = `${env.NEXT_PUBLIC_SITE_URL}${localeHref(locale, path)}`;
  const subject = t(`${key}.subject`, values);
  const body = t(`${key}.body`, values);
  const signature = t("signature", { site: siteConfig.name });
  return {
    to,
    subject,
    text: [body, "", url, "", signature].join("\n"),
    html: [
      `<p>${escapeHtml(body).replace(/\n/g, "<br>")}</p>`,
      `<p><a href="${url}">${url}</a></p>`,
      `<p>${escapeHtml(signature)}</p>`,
    ].join("\n"),
  };
}
