import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArticleGrid } from "@/components/article/article-grid";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { Link } from "@/i18n/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { getCurrentIssue, listIssueArticles, listJournals } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("currentIssues"), description: p("currentIssuesIntro") };
}

export default async function CurrentIssuesPage() {
  const locale = await getActiveLocale();
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  const j = await getTranslations("Journal");
  const journals = await listJournals(locale);
  const entries = await Promise.all(
    journals.map(async (journal) => {
      const issue = await getCurrentIssue(locale, journal.slug);
      const articles = issue
        ? await listIssueArticles(locale, journal.slug, issue.volume, issue.number)
        : [];
      return { journal, issue, articles };
    }),
  );

  return (
    <>
      <PageBanner
        title={t("currentIssues")}
        summary={p("currentIssuesIntro")}
        image={pageBanners.currentIssues}
      />
      <PageLayout>
        {entries.map(({ journal, issue, articles }) => (
          <section
            key={journal.slug}
            aria-labelledby={`ci-${journal.slug}`}
            className="flex flex-col gap-4"
          >
            <h2 id={`ci-${journal.slug}`} className="text-title font-medium">
              <Link href={`/journal/${journal.slug}`} className="text-text hover:text-brand">
                {journal.title}
              </Link>
            </h2>
            {issue ? (
              <>
                <p>
                  <Link href={issue.href} className="text-action font-bold text-brand">
                    {j("issueFull", {
                      volume: issue.volume,
                      number: issue.number,
                      label: issue.label,
                    })}
                  </Link>
                </p>
                <ArticleGrid articles={articles} columns={3} />
              </>
            ) : (
              <p className="text-text-muted">{j("noIssue")}</p>
            )}
          </section>
        ))}
      </PageLayout>
    </>
  );
}
