import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { JournalRow } from "@/components/journal/journal-row";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { getActiveLocale } from "@/i18n/locale";
import { listJournals } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("journals"), description: p("journalsIntro") };
}

export default async function JournalsPage() {
  const locale = await getActiveLocale();
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  const journals = await listJournals(locale);

  return (
    <>
      <PageBanner title={t("journals")} summary={p("journalsIntro")} image={pageBanners.journals} />
      <PageLayout>
        <ul className="flex flex-col gap-12">
          {journals.map((journal) => (
            <li key={journal.slug}>
              <JournalRow journal={journal} />
            </li>
          ))}
        </ul>
      </PageLayout>
    </>
  );
}
