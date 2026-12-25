import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { JournalHeader } from "@/components/journal/journal-header";
import { PageLayout } from "@/components/layout/page-layout";
import { MemberGrid } from "@/components/people/member-grid";
import { getActiveLocale } from "@/i18n/locale";
import { getJournal, listEditorialBoard, listJournalSlugs } from "@/server/content";

export async function generateStaticParams() {
  return (await listJournalSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/editorialBoard/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const journal = await getJournal(await getActiveLocale(), slug);
  const t = await getTranslations("Journal");
  return { title: journal ? `${t("editorialBoard")}: ${journal.title}` : t("editorialBoard") };
}

export default async function JournalEditorialBoardPage({
  params,
}: PageProps<"/[locale]/editorialBoard/[slug]">) {
  const { slug } = await params;
  const locale = await getActiveLocale();
  const journal = await getJournal(locale, slug);
  if (!journal) notFound();
  const t = await getTranslations("Journal");
  const members = await listEditorialBoard(locale, slug);

  return (
    <>
      <JournalHeader journal={journal} />
      <PageLayout>
        <h2 className="text-section font-medium">{t("editorialBoard")}</h2>
        <MemberGrid members={members} columns={3} />
      </PageLayout>
    </>
  );
}
