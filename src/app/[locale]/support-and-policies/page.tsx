import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { LinkCard } from "@/components/ui/link-card";
import { pageBanners } from "@/config/banners";
import { footerColumns } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { getPage } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("policies"), description: p("policiesIntro") };
}

export default async function PoliciesPage() {
  const locale = await getActiveLocale();
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  const links = footerColumns.find((column) => column.title === "policies")?.links ?? [];
  const pages = await Promise.all(links.map((link) => getPage(locale, link.href.slice(1))));

  return (
    <>
      <PageBanner title={t("policies")} summary={p("policiesIntro")} image={pageBanners.policies} />
      <PageLayout>
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link, index) => (
            <li key={link.href}>
              <LinkCard
                href={link.href}
                title={t(link.label)}
                text={pages[index]?.summary ?? ""}
                headingLevel="h2"
              />
            </li>
          ))}
        </ul>
      </PageLayout>
    </>
  );
}
