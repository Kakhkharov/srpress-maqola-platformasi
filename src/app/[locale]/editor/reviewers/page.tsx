import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { DoneNotice } from "@/components/reviewers/done-notice";
import { ApplicationDecision } from "@/components/reviewers/review-forms";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import {
  canDecideApplications,
  listPendingApplications,
  navRoles,
} from "@/server/services/reviewers";
import { countUnreadNotifications } from "@/server/services/submissions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("reviewerApplications"), robots: { index: false, follow: false } };
}

type Props = PageProps<"/[locale]/editor/reviewers">;

async function ApplicationsBody({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { done } = await searchParams;
  const locale = await getActiveLocale();
  const user = await requireUser(locale, routes.reviewerApplications);
  if (!canDecideApplications(user)) notFound();
  const t = await getTranslations("Reviews.applications");
  const e = await getTranslations("Editor");
  const format = await getFormatter();
  const [items, unread] = await Promise.all([
    listPendingApplications(user),
    countUnreadNotifications(user.id),
  ]);

  return (
    <>
      <AccountNav unread={unread} current="editor" {...navRoles(user)} />
      <Link href={routes.editor} className="self-start">
        {e("back")}
      </Link>
      <Card title={t("title")}>
        <DoneNotice value={done} />
        <p className="text-text-soft">{t("intro")}</p>
        {items.length === 0 ? (
          <p className="text-text-soft">{t("empty")}</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {items.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 rounded-control bg-panel p-4">
                <h3 className="font-medium">
                  {item.user.firstName} {item.user.lastName}{" "}
                  <span className="font-normal text-text-muted">
                    ·{" "}
                    {t("received", {
                      date: format.dateTime(item.createdAt, { dateStyle: "medium" }),
                    })}
                  </span>
                </h3>
                <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
                  <dt className="text-text-muted">{t("journal")}</dt>
                  <dd>{(item.journal.title as Record<string, string>)[locale]}</dd>
                  <dt className="text-text-muted">{t("applicant")}</dt>
                  <dd>
                    {item.user.institution}, {item.user.country} ·{" "}
                    <a href={`mailto:${item.user.email}`} className="underline">
                      {item.user.email}
                    </a>
                  </dd>
                  <dt className="text-text-muted">{t("degree")}</dt>
                  <dd>{item.degree}</dd>
                  <dt className="text-text-muted">{t("expertise")}</dt>
                  <dd>{item.expertise}</dd>
                  <dt className="text-text-muted">{t("cv")}</dt>
                  <dd className="whitespace-pre-line">{item.cv}</dd>
                  {item.message && (
                    <>
                      <dt className="text-text-muted">{t("message")}</dt>
                      <dd className="whitespace-pre-line">{item.message}</dd>
                    </>
                  )}
                </dl>
                <ApplicationDecision id={item.id} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

export default async function ReviewerApplicationsPage({ searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("reviewerApplications")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <ApplicationsBody searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
