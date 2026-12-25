import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { IssueBlock } from "@/components/journal/issue-block";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { getActiveLocale } from "@/i18n/locale";
import { getCurrentIssue, listIssueArticles, listJournals } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("specialIssues"), description: p("specialIssuesIntro") };
}

export default async function SpecialIssuesPage() {
  const locale = await getActiveLocale();
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  const journals = await listJournals(locale);
  const entries = (
    await Promise.all(
      journals.map(async (journal) => {
        const issue = await getCurrentIssue(locale, journal.slug, "special");
        if (!issue) return null;
        const articles = await listIssueArticles(locale, journal.slug, issue.volume, issue.number);
        return { journal, issue, articles };
      }),
    )
  ).filter((entry) => entry !== null);

  return (
    <>
      <PageBanner
        title={t("specialIssues")}
        summary={p("specialIssuesIntro")}
        image={pageBanners.specialIssues}
      />
      <PageLayout>
        {entries.length === 0 && <p className="text-text-muted">{p("empty")}</p>}
        {entries.map(({ journal, issue, articles }) => (
          <IssueBlock
            key={journal.slug}
            id={`si-${journal.slug}`}
            title={journal.title}
            titleHref={`/special-issue/${journal.slug}`}
            issue={issue}
            articles={articles}
          />
        ))}
      </PageLayout>
    </>
  );
}
