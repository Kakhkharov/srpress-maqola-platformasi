import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArchiveCard } from "@/components/journal/archive-card";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { getActiveLocale } from "@/i18n/locale";
import { listJournals, listVolumes } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("archive"), description: p("archiveIntro") };
}

export default async function ArchivePage() {
  const locale = await getActiveLocale();
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  const journals = await listJournals(locale);
  const entries = await Promise.all(
    journals.map(async (journal) => ({
      journal,
      volumes: await listVolumes(locale, journal.slug),
    })),
  );

  return (
    <>
      <PageBanner title={t("archive")} summary={p("archiveIntro")} image={pageBanners.archive} />
      <PageLayout>
        {entries.map(({ journal, volumes }) => (
          <ArchiveCard key={journal.slug} journal={journal} volumes={volumes} />
        ))}
      </PageLayout>
    </>
  );
}
