import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { RegistrationForm } from "@/components/forms/account/registration-form";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { mailOutboxVisible } from "@/config/env";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/server/auth/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("registration"), robots: { index: false, follow: true } };
}

async function RegistrationBody() {
  const locale = await getActiveLocale();
  if (await getCurrentUser()) redirect({ href: routes.account, locale });
  return <RegistrationForm devOutbox={mailOutboxVisible} />;
}

export default async function RegistrationPage() {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("registration")} image={pageBanners.login} />
      <PageLayout>
        <Card title={nav("registration")}>
          <Suspense>
            <RegistrationBody />
          </Suspense>
        </Card>
      </PageLayout>
    </>
  );
}
