import type { Metadata } from "next";
import { navRoles } from "@/server/services/reviewers";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { notificationHref, notificationText } from "@/components/account/notification-text";
import { Card, LocaleInput } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { markAllNotificationsRead } from "@/server/actions/submissions";
import { requireUser } from "@/server/auth/session";
import type { StatusNotificationData } from "@/server/services/submissions";
import { countUnreadNotifications, listNotifications } from "@/server/services/submissions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("notifications"), robots: { index: false, follow: false } };
}

async function NotificationsBody() {
  const locale = await getActiveLocale();
  const user = await requireUser(locale, routes.notifications);
  const t = await getTranslations("Notifications");
  const submission = await getTranslations("Submission");
  const statusT = await getTranslations("Submission.status");
  const format = await getFormatter();
  const [items, unread] = await Promise.all([
    listNotifications(user.id),
    countUnreadNotifications(user.id),
  ]);

  return (
    <>
      <AccountNav unread={unread} current="notifications" {...navRoles(user)} />
      <Card title={t("title")}>
        {unread > 0 && (
          <form action={markAllNotificationsRead}>
            <LocaleInput />
            <button type="submit" className="btn font-medium">
              {t("markAll")}
            </button>
          </form>
        )}
        {items.length === 0 ? (
          <p className="text-text-soft">{t("empty")}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border-light">
            {items.map((item) => {
              const text = notificationText(t, statusT, item.type, item.data);
              const note = (item.data as Partial<StatusNotificationData>).note;
              return (
                <li key={item.id} className="flex flex-col gap-1 py-3">
                  <p className="flex flex-wrap items-center gap-2">
                    {!item.readAt && (
                      <span className="rounded-pill bg-accent px-2 text-meta text-surface">
                        {t("unread")}
                      </span>
                    )}
                    {notificationHref(item) ? (
                      <Link href={notificationHref(item)!}>{text}</Link>
                    ) : (
                      text
                    )}
                  </p>
                  {note && (
                    <p className="text-text-soft">
                      {submission("noteLabel")}: {note}
                    </p>
                  )}
                  <p className="text-meta text-text-muted">
                    {format.dateTime(item.createdAt, { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}

export default async function NotificationsPage() {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("account")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <NotificationsBody />
        </Suspense>
      </PageLayout>
    </>
  );
}
