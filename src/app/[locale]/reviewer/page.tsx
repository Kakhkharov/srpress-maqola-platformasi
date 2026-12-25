import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import { isReviewer, listMyReviews, navRoles } from "@/server/services/reviewers";
import { countUnreadNotifications } from "@/server/services/submissions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("reviewer"), robots: { index: false, follow: false } };
}

async function ReviewerBody() {
  const locale = await getActiveLocale();
  const user = await requireUser(locale, routes.reviewer);
  if (!isReviewer(user)) notFound();
  const t = await getTranslations("Reviews");
  const format = await getFormatter();
  const [items, unread] = await Promise.all([
    listMyReviews(user.id),
    countUnreadNotifications(user.id),
  ]);
  const day = (value: Date) => format.dateTime(value, { dateStyle: "medium" });

  return (
    <>
      <AccountNav unread={unread} current="reviewer" {...navRoles(user)} />
      <Card title={t("reviewer.title")}>
        {items.length === 0 ? (
          <p className="text-text-soft">{t("reviewer.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-button">
              <thead>
                <tr className="border-b border-border-light">
                  <th scope="col" className="px-3 py-3 font-medium">
                    {t("reviewer.columns.title")}
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    {t("reviewer.columns.number")}
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    {t("reviewer.columns.journal")}
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    {t("reviewer.columns.due")}
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    {t("reviewer.columns.status")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-border-light last:border-b-0">
                    <th scope="row" className="px-3 py-3 font-normal">
                      <Link href={`${routes.reviewer}/${item.id}`}>{item.submission.title}</Link>
                    </th>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {item.submission.manuscriptNo ?? "—"}
                    </td>
                    <td className="px-3 py-3">{item.submission.journal.shortName}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {item.submittedAt ? "—" : day(item.dueAt)}
                    </td>
                    <td className="px-3 py-3">{t(`status.${item.status}`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

export default async function ReviewerPage() {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("reviewer")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <ReviewerBody />
        </Suspense>
      </PageLayout>
    </>
  );
}
