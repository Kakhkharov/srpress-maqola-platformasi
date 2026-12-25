import type { Metadata } from "next";
import { navRoles } from "@/server/services/reviewers";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { StatusBadge } from "@/components/account/status-badge";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { Pagination } from "@/components/ui/pagination";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { buildQuery, enumParam, firstParam, pageParam } from "@/lib/search-params";
import { requireUser } from "@/server/auth/session";
import { statusGroups, type StatusGroup } from "@/server/services/submission-status";
import { countUnreadNotifications, listMySubmissions } from "@/server/services/submissions";

type Props = PageProps<"/[locale]/onlineSubmission/history">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("submissions"), robots: { index: false, follow: false } };
}

const groups = Object.keys(statusGroups) as StatusGroup[];

async function HistoryBody({ searchParams }: { searchParams: Props["searchParams"] }) {
  const locale = await getActiveLocale();
  const params = await searchParams;
  const group = enumParam(params, "group", groups);
  const page = pageParam(params);
  const user = await requireUser(locale, `${routes.submissions}${buildQuery({ group, page })}`);
  const t = await getTranslations("Submission");
  const dashboard = await getTranslations("Dashboard");
  const format = await getFormatter();
  const [result, unread] = await Promise.all([
    listMySubmissions(user.id, { group, page }),
    countUnreadNotifications(user.id),
  ]);

  const filterLink = (value: StatusGroup | undefined, label: string) => {
    const current = value === group;
    return (
      <li key={value ?? "all"}>
        <Link
          href={value ? `${routes.submissions}?group=${value}` : routes.submissions}
          aria-current={current ? "page" : undefined}
          className={`inline-flex rounded-pill border px-4 py-1.5 text-button hover:no-underline ${current ? "border-brand bg-success-bg text-brand" : "border-border text-text-muted hover:border-brand"}`}
        >
          {label}
        </Link>
      </li>
    );
  };

  return (
    <>
      <AccountNav unread={unread} current="submissions" {...navRoles(user)} />
      {firstParam(params, "deleted") === "1" && (
        <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
          {t("deletedNotice")}
        </p>
      )}
      <Card title={t("historyTitle")}>
        <nav aria-label={t("filter")}>
          <ul className="flex flex-wrap gap-2">
            {filterLink(undefined, t("all"))}
            {groups.map((value) => filterLink(value, dashboard(`groups.${value}`)))}
          </ul>
        </nav>
        {result.items.length === 0 ? (
          <p className="text-text-soft">{t("empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-button">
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
                    {t("updated")}
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    {t("statusLabel")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((item) => (
                  <tr key={item.id} className="border-b border-border-light last:border-b-0">
                    <th scope="row" className="px-3 py-3 font-normal">
                      <Link href={`${routes.submissions}/${item.id}`}>{item.title}</Link>
                    </th>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {item.manuscriptNo ?? <span className="text-text-muted">—</span>}
                    </td>
                    <td className="px-3 py-3">{item.journalShortName}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {format.dateTime(item.updatedAt, { dateStyle: "medium" })}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          path={routes.submissions}
          params={{ group }}
        />
      </Card>
    </>
  );
}

/** The author's manuscripts (reference "/onlineSubmission/history"), filtered by status group. */
export default async function HistoryPage({ searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("account")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <HistoryBody searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
