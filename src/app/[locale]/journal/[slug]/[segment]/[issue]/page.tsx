import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArticleGrid } from "@/components/article/article-grid";
import { JournalHeader } from "@/components/journal/journal-header";
import { PageLayout } from "@/components/layout/page-layout";
import { getActiveLocale } from "@/i18n/locale";
import { getIssue, getJournal, listIssueArticles, listIssueParams } from "@/server/content";

export async function generateStaticParams() {
  return listIssueParams();
}

type Props = PageProps<"/[locale]/journal/[slug]/[segment]/[issue]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, segment: volume, issue } = await params;
  const locale = await getActiveLocale();
  const [journal, ref] = await Promise.all([
    getJournal(locale, slug),
    getIssue(locale, slug, Number(volume), Number(issue)),
  ]);
  if (!journal || !ref) return {};
  const t = await getTranslations("Journal");
  return {
    title: `${t("issueFull", { volume: ref.volume, number: ref.number, label: ref.label })} · ${journal.title}`,
  };
}

export default async function IssuePage({ params }: Props) {
  const { slug, segment: volume, issue } = await params;
  const locale = await getActiveLocale();
  const [journal, ref] = await Promise.all([
    getJournal(locale, slug),
    getIssue(locale, slug, Number(volume), Number(issue)),
  ]);
  if (!journal || !ref) notFound();
  const t = await getTranslations("Journal");
  const articles = await listIssueArticles(locale, slug, ref.volume, ref.number);

  return (
    <>
      <JournalHeader journal={journal} />
      <PageLayout>
        <div>
          {ref.type === "special" && (
            <p className="text-tag font-bold text-accent-text uppercase">{t("special")}</p>
          )}
          <h2 className="text-section font-medium">
            {t("issueFull", { volume: ref.volume, number: ref.number, label: ref.label })}
          </h2>
          <p className="text-text-muted">{ref.year}</p>
        </div>
        <ArticleGrid articles={articles} columns={3} />
      </PageLayout>
    </>
  );
}
