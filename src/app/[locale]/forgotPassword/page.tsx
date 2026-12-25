import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ForgotPasswordForm } from "@/components/forms/account/forgot-password-form";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { mailOutboxVisible } from "@/config/env";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("forgotPassword"), robots: { index: false, follow: true } };
}

export default async function ForgotPasswordPage() {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("forgotPassword")} image={pageBanners.login} />
      <PageLayout>
        <Card title={nav("forgotPassword")}>
          <ForgotPasswordForm devOutbox={mailOutboxVisible} />
        </Card>
      </PageLayout>
    </>
  );
}
