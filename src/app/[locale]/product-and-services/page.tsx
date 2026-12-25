import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { LinkCard } from "@/components/ui/link-card";
import { pageBanners } from "@/config/banners";
import { routes, type RouteKey } from "@/config/navigation";

const serviceKeys = [
  "journals",
  "currentIssues",
  "specialIssues",
  "archive",
  "onlineFirst",
  "articles",
  "editorialBoard",
  "reviewers",
  "search",
  "articleStatus",
] as const satisfies readonly RouteKey[];

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("services"), description: p("servicesIntro") };
}

export default async function ServicesPage() {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  const s = await getTranslations("Services");

  return (
    <>
      <PageBanner title={t("services")} summary={p("servicesIntro")} image={pageBanners.services} />
      <PageLayout>
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {serviceKeys.map((key) => (
            <li key={key}>
              <LinkCard
                href={routes[key]}
                title={t(key)}
                text={s(`descriptions.${key}`)}
                headingLevel="h2"
              />
            </li>
          ))}
        </ul>
      </PageLayout>
    </>
  );
}
