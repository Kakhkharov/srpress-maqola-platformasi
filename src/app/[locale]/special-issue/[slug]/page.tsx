import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { IssueBlock } from "@/components/journal/issue-block";
import { JournalHeader } from "@/components/journal/journal-header";
import { PageLayout } from "@/components/layout/page-layout";
import { getActiveLocale } from "@/i18n/locale";
import { getJournal, listIssueArticles, listIssues, listJournalSlugs } from "@/server/content";

export async function generateStaticParams() {
  return (await listJournalSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/special-issue/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const journal = await getJournal(await getActiveLocale(), slug);
  const t = await getTranslations("Journal");
  return { title: journal ? `${t("specialIssue")}: ${journal.title}` : t("specialIssue") };
}

export default async function JournalSpecialIssuesPage({
  params,
}: PageProps<"/[locale]/special-issue/[slug]">) {
  const { slug } = await params;
  const locale = await getActiveLocale();
  const journal = await getJournal(locale, slug);
  if (!journal) notFound();
  const t = await getTranslations("Journal");
  const p = await getTranslations("Pages");
  const issues = await listIssues(locale, slug, "special");
  const blocks = await Promise.all(
    issues.map(async (issue) => ({
      issue,
      articles: await listIssueArticles(locale, slug, issue.volume, issue.number),
    })),
  );

  return (
    <>
      <JournalHeader journal={journal} />
      <PageLayout>
        <h2 className="text-section font-medium">{t("specialIssue")}</h2>
        {blocks.length === 0 && <p className="text-text-muted">{p("empty")}</p>}
        {blocks.map(({ issue, articles }) => (
          <IssueBlock
            key={issue.href}
            id={`issue-${issue.volume}-${issue.number}`}
            title={issue.label}
            issue={issue}
            articles={articles}
          />
        ))}
      </PageLayout>
    </>
  );
}
