import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { mailOutboxVisible } from "@/config/env";
import { listOutbox } from "@/server/mail/outbox";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DevMail");
  return { title: t("mailTitle"), robots: { index: false, follow: false } };
}

async function Outbox() {
  const t = await getTranslations("DevMail");
  const format = await getFormatter();
  const mails = await listOutbox();
  if (mails.length === 0) return <p>{t("mailEmpty")}</p>;
  return (
    <ol className="flex flex-col gap-4">
      {mails.map((mail) => (
        <li key={mail.id} className="flex flex-col gap-2 rounded-card bg-surface p-6">
          <h2 className="text-base font-medium">{mail.subject}</h2>
          <p className="text-meta text-text-muted">
            {t("mailTo")}: {mail.to} · {t("mailSent")}:{" "}
            {format.dateTime(new Date(mail.sentAt), { dateStyle: "short", timeStyle: "medium" })}
          </p>
          <pre className="font-sans whitespace-pre-wrap">{mail.text}</pre>
        </li>
      ))}
    </ol>
  );
}

/** Development outbox: mail that would have been sent while SMTP is not configured. */
export default async function DevMailPage() {
  if (!mailOutboxVisible) notFound();
  const t = await getTranslations("DevMail");
  return (
    <div className="container-page mx-auto flex flex-col gap-6 py-(--section-padding-y)">
      <h1 className="text-section font-medium">{t("mailTitle")}</h1>
      <Suspense>
        <Outbox />
      </Suspense>
    </div>
  );
}
