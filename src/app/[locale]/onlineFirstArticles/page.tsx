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
  return { title: t("onlineFirst"), description: p("onlineFirstIntro") };
}

export default async function OnlineFirstPage({
  searchParams,
}: PageProps<"/[locale]/onlineFirstArticles">) {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");

  return (
    <>
      <PageBanner
        title={t("onlineFirst")}
        summary={p("onlineFirstIntro")}
        image={pageBanners.onlineFirst}
      />
      <PageLayout>
        <Suspense>
          <ArticleListing
            searchParams={searchParams}
            scope={{ onlineFirst: true }}
            path={routes.onlineFirst}
            heading={t("onlineFirst")}
          />
        </Suspense>
      </PageLayout>
    </>
  );
}
