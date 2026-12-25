import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { ArticleListing } from "@/components/article/article-listing";
import { JournalHeader } from "@/components/journal/journal-header";
import { PageLayout } from "@/components/layout/page-layout";
import { getActiveLocale } from "@/i18n/locale";
import { routes } from "@/config/navigation";
import { getJournal, listJournalSlugs } from "@/server/content";

export async function generateStaticParams() {
  return (await listJournalSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/onlineFirstArticles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const journal = await getJournal(await getActiveLocale(), slug);
  const t = await getTranslations("Journal");
  return { title: journal ? `${t("onlineFirst")}: ${journal.title}` : t("onlineFirst") };
}

export default async function JournalOnlineFirstPage({
  params,
  searchParams,
}: PageProps<"/[locale]/onlineFirstArticles/[slug]">) {
  const { slug } = await params;
  const locale = await getActiveLocale();
  const journal = await getJournal(locale, slug);
  if (!journal) notFound();
  const t = await getTranslations("Journal");

  return (
    <>
      <JournalHeader journal={journal} />
      <PageLayout>
        <h2 className="text-section font-medium">{t("onlineFirst")}</h2>
        <Suspense>
          <ArticleListing
            searchParams={searchParams}
            scope={{ journal: slug, onlineFirst: true }}
            path={`${routes.onlineFirst}/${slug}`}
          />
        </Suspense>
      </PageLayout>
    </>
  );
}
