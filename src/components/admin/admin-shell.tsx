import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { adminSections } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import type { SessionUser } from "@/server/auth/session";
import { navRoles } from "@/server/services/reviewers";
import { countUnreadNotifications } from "@/server/services/submissions";

export type AdminSection = (typeof adminSections)[number]["label"];

/** Account tabs, then the admin sections with the current one marked. */
export async function AdminShell({
  user,
  current,
  children,
}: {
  user: SessionUser;
  current: AdminSection;
  children: ReactNode;
}) {
  const t = await getTranslations("Admin.nav");
  const unread = await countUnreadNotifications(user.id);
  return (
    <>
      <AccountNav unread={unread} current="admin" {...navRoles(user)} />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <nav aria-label={t("label")} className="rounded-card bg-surface p-4 lg:w-56 lg:shrink-0">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {adminSections.map((section) => (
              <li key={section.href}>
                <Link
                  href={section.href}
                  aria-current={section.label === current ? "page" : undefined}
                  className={`block rounded-control px-3 py-2 text-base hover:no-underline ${section.label === current ? "bg-success-bg font-medium text-brand" : "text-text hover:bg-success-bg"}`}
                >
                  {t(section.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
      </div>
    </>
  );
}

/** Banner and page layout of every admin page; the body renders at request time. */
export async function AdminFrame({ children }: { children: ReactNode }) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("admin")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>{children}</Suspense>
      </PageLayout>
    </>
  );
}

export async function adminMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("admin"), robots: { index: false, follow: false } };
}
