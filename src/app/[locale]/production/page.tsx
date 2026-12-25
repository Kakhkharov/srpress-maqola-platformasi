import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { StatusBadge } from "@/components/account/status-badge";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import { isProducer, listProductionQueue } from "@/server/services/production";
import { navRoles } from "@/server/services/reviewers";
import { countUnreadNotifications } from "@/server/services/submissions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("production"), robots: { index: false, follow: false } };
}

type Row = Awaited<ReturnType<typeof listProductionQueue>>["open"][number];

async function QueueTable({ rows, caption }: { rows: Row[]; caption: string }) {
  const t = await getTranslations("Production.columns");
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-button">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border-light">
            <th scope="col" className="px-3 py-3 font-medium">
              {t("title")}
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              {t("number")}
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              {t("journal")}
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              {t("status")}
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              {t("article")}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-border-light last:border-b-0">
              <th scope="row" className="px-3 py-3 font-normal">
                <Link href={`${routes.production}/${row.id}`}>{row.title}</Link>
              </th>
              <td className="px-3 py-3 whitespace-nowrap">{row.manuscriptNo}</td>
              <td className="px-3 py-3">{row.journal.shortName}</td>
              <td className="px-3 py-3">
                <StatusBadge status={row.status} />
              </td>
              <td className="px-3 py-3 whitespace-nowrap">{row.article?.articleNo ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function ProductionBody() {
  const locale = await getActiveLocale();
  const user = await requireUser(locale, routes.production);
  if (!isProducer(user)) notFound();
  const t = await getTranslations("Production");
  const [queue, unread] = await Promise.all([
    listProductionQueue(user),
    countUnreadNotifications(user.id),
  ]);
  return (
    <>
      <AccountNav unread={unread} current="production" {...navRoles(user)} />
      <Card title={t("open")}>
        <p className="text-text-soft">{t("intro")}</p>
        {queue.open.length === 0 ? (
          <p className="text-text-soft">{t("empty")}</p>
        ) : (
          <QueueTable rows={queue.open} caption={t("open")} />
        )}
      </Card>
      <Card title={t("published")}>
        {queue.published.length === 0 ? (
          <p className="text-text-soft">{t("noPublished")}</p>
        ) : (
          <QueueTable rows={queue.published} caption={t("published")} />
        )}
      </Card>
    </>
  );
}

export default async function ProductionPage() {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("production")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <ProductionBody />
        </Suspense>
      </PageLayout>
    </>
  );
}
