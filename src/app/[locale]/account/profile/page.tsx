import type { Metadata } from "next";
import { navRoles } from "@/server/services/reviewers";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { ChangePasswordForm, ProfileForm } from "@/components/forms/account/profile-forms";
import { Card, LocaleInput } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { signOut } from "@/server/actions/account";
import { requireUser } from "@/server/auth/session";
import { canManageUsers } from "@/server/services/permissions";
import { countUnreadNotifications } from "@/server/services/submissions";
import { AccountNav } from "@/components/account/account-nav";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("accountProfile"), robots: { index: false, follow: false } };
}

async function AccountBody() {
  const locale = await getActiveLocale();
  const user = await requireUser(locale, routes.accountProfile);
  const unread = await countUnreadNotifications(user.id);
  const t = await getTranslations("Account");

  return (
    <>
      <AccountNav unread={unread} current="accountProfile" {...navRoles(user)} />
      <Card title={t("profile.greeting", { name: user.firstName })}>
        <p className="text-page text-text-soft">{user.email}</p>
        <div className="flex flex-col gap-2">
          <h3 className="text-base font-medium">{t("profile.roles")}</h3>
          <ul className="flex flex-wrap gap-2">
            <li className="rounded-pill bg-info-bg px-3 py-1 text-meta">
              {user.role === "ADMIN" ? t("profile.roleAdmin") : t("profile.roleUser")}
            </li>
            {user.memberships.map((membership) => (
              <li
                key={`${membership.journalId}-${membership.role}`}
                className="rounded-pill bg-info-bg px-3 py-1 text-meta"
              >
                {t(`profile.journalRoles.${membership.role}`)} · {membership.journalSlug}
              </li>
            ))}
          </ul>
          {user.memberships.length === 0 && (
            <p className="text-meta text-text-muted">{t("profile.noJournalRoles")}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <form action={signOut}>
            <LocaleInput />
            <button type="submit" className="btn min-w-40 font-medium">
              {t("profile.signOut")}
            </button>
          </form>
          {canManageUsers(user) && <Link href={routes.admin}>{t("profile.admin")}</Link>}
        </div>
      </Card>
      <Card title={t("profile.details")}>
        <ProfileForm
          initial={{
            title: user.title,
            position: user.position,
            firstName: user.firstName,
            lastName: user.lastName,
            institution: user.institution,
            department: user.department,
            address: user.address,
            postalCode: user.postalCode,
            country: user.country,
          }}
        />
      </Card>
      <Card title={t("profile.security")}>
        <ChangePasswordForm />
      </Card>
    </>
  );
}

export default async function ProfilePage() {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("account")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <AccountBody />
        </Suspense>
      </PageLayout>
    </>
  );
}
