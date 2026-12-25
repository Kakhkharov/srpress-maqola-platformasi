import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { ArticleListing } from "@/components/article/article-listing";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("articles"), description: p("articlesIntro") };
}

export default async function ArticlesPage({ searchParams }: PageProps<"/[locale]/articles">) {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return (
    <>
      <PageBanner title={t("articles")} summary={p("articlesIntro")} image={pageBanners.articles} />
      <PageLayout>
        <Suspense>
          <ArticleListing
            searchParams={searchParams}
            path={routes.articles}
            heading={t("articles")}
          />
        </Suspense>
      </PageLayout>
    </>
  );
}
