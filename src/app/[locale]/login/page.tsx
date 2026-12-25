import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { LoginForms } from "@/components/forms/account/login-forms";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { mailOutboxVisible } from "@/config/env";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { redirect } from "@/i18n/navigation";
import { safeNext } from "@/lib/account-schema";
import { firstParam } from "@/lib/search-params";
import { getCurrentUser } from "@/server/auth/session";

type Props = PageProps<"/[locale]/login">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("login"), robots: { index: false, follow: true } };
}

async function LoginBody({ searchParams }: { searchParams: Props["searchParams"] }) {
  const locale = await getActiveLocale();
  const next = safeNext(firstParam(await searchParams, "next") || undefined, routes.account);
  if (await getCurrentUser()) redirect({ href: next, locale });
  return <LoginForms next={next} devOutbox={mailOutboxVisible} />;
}

/** Sign in by one-time code or password (reference "/login"). */
export default async function LoginPage({ searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("login")} image={pageBanners.login} />
      <PageLayout>
        <Card title={nav("login")}>
          <Suspense>
            <LoginBody searchParams={searchParams} />
          </Suspense>
        </Card>
      </PageLayout>
    </>
  );
}
