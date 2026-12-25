import type { Metadata } from "next";
import { navRoles } from "@/server/services/reviewers";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { notificationHref, notificationText } from "@/components/account/notification-text";
import { StatusBadge } from "@/components/account/status-badge";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { ButtonLink } from "@/components/ui/button";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import { statusGroups, type StatusGroup } from "@/server/services/submission-status";
import {
  countMySubmissions,
  countUnreadNotifications,
  listMySubmissions,
  listNotifications,
} from "@/server/services/submissions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("dashboard"), robots: { index: false, follow: false } };
}

async function DashboardBody() {
  const locale = await getActiveLocale();
  const user = await requireUser(locale, routes.account);
  const t = await getTranslations("Dashboard");
  const account = await getTranslations("Account");
  const notices = await getTranslations("Notifications");
  const statusT = await getTranslations("Submission.status");
  const format = await getFormatter();
  const [counts, recent, unread, unreadCount] = await Promise.all([
    countMySubmissions(user.id),
    listMySubmissions(user.id, { pageSize: 5 }),
    listNotifications(user.id, { unreadOnly: true, take: 5 }),
    countUnreadNotifications(user.id),
  ]);

  return (
    <>
      <AccountNav unread={unreadCount} current="dashboard" {...navRoles(user)} />
      <Card title={account("profile.greeting", { name: user.firstName })}>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {(Object.keys(statusGroups) as StatusGroup[]).map((group) => (
            <li key={group}>
              <Link
                href={`${routes.submissions}?group=${group}`}
                className="flex h-full flex-col gap-1 rounded-control border border-border-light p-4 hover:border-brand hover:no-underline"
              >
                <span className="text-section font-medium text-text">{counts[group]}</span>
                <span className="text-meta text-text-muted">{t(`groups.${group}`)}</span>
              </Link>
            </li>
          ))}
        </ul>
        {counts.actionNeeded > 0 && (
          <p role="status" className="rounded-control border border-accent p-4">
            {t("actionNeededHint")}
          </p>
        )}
        <div>
          <ButtonLink href={routes.submitManuscript} variant="pill">
            {t("submitFirst")}
          </ButtonLink>
        </div>
      </Card>

      <Card title={t("recent")}>
        {recent.items.length === 0 ? (
          <p className="text-text-soft">{t("noSubmissions")}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border-light">
            {recent.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="flex min-w-0 flex-col">
                  <Link href={`${routes.submissions}/${item.id}`} className="font-medium">
                    {item.title}
                  </Link>
                  <span className="text-meta text-text-muted">
                    {item.manuscriptNo ?? item.journalShortName} ·{" "}
                    {format.dateTime(item.updatedAt, { dateStyle: "medium" })}
                  </span>
                </span>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        )}
        <Link href={routes.submissions} className="self-start">
          {t("allSubmissions")}
        </Link>
      </Card>

      <Card title={t("latestNotifications")}>
        {unread.length === 0 ? (
          <p className="text-text-soft">{t("noUnread")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {unread.map((notification) => (
              <li key={notification.id}>
                {notificationHref(notification) ? (
                  <Link href={notificationHref(notification)!}>
                    {notificationText(notices, statusT, notification.type, notification.data)}
                  </Link>
                ) : (
                  notificationText(notices, statusT, notification.type, notification.data)
                )}
              </li>
            ))}
          </ul>
        )}
        <Link href={routes.notifications} className="self-start">
          {t("allNotifications")}
        </Link>
      </Card>
    </>
  );
}

/** Author dashboard: manuscripts by status, recent manuscripts and new notifications. */
export default async function AccountPage() {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("account")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <DashboardBody />
        </Suspense>
      </PageLayout>
    </>
  );
}
