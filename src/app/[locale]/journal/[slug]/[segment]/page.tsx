import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArticleView } from "@/components/article/article-view";
import { articleMetadata } from "@/lib/article-meta";
import { ArticleGrid } from "@/components/article/article-grid";
import { JournalHeader } from "@/components/journal/journal-header";
import { PageLayout } from "@/components/layout/page-layout";
import { Link, redirect } from "@/i18n/navigation";
import { getActiveLocale } from "@/i18n/locale";
import {
  getArticle,
  getCurrentIssue,
  getJournal,
  listArticleParams,
  listArticles,
  listJournalSlugs,
  listSimilarArticles,
  listVolumes,
} from "@/server/content";

/**
 * `/journal/{slug}/{segment}` serves four kinds of page (docs/SITE_MAP.md):
 * `current-issue` (redirect), `most-viewed`, a volume number, or an article number.
 */
const isVolume = (segment: string) => /^\d+$/.test(segment);

export async function generateStaticParams() {
  const slugs = await listJournalSlugs();
  const fixed = slugs.flatMap((slug) => [
    { slug, segment: "current-issue" },
    { slug, segment: "most-viewed" },
  ]);
  const volumes = (
    await Promise.all(
      slugs.map(async (slug) =>
        (await listVolumes("uz", slug)).map((volume) => ({ slug, segment: String(volume.number) })),
      ),
    )
  ).flat();
  return [...fixed, ...volumes, ...(await listArticleParams())];
}

type Props = PageProps<"/[locale]/journal/[slug]/[segment]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, segment } = await params;
  const locale = await getActiveLocale();
  const journal = await getJournal(locale, slug);
  if (!journal) return {};
  const t = await getTranslations("Journal");
  if (segment === "most-viewed") return { title: `${t("mostViewed")} · ${journal.title}` };
  if (isVolume(segment))
    return { title: `${t("volumeShort", { volume: segment })} · ${journal.title}` };
  const article = await getArticle(locale, slug, segment);
  return article ? articleMetadata(locale, article) : {};
}

export default async function JournalSegmentPage({ params }: Props) {
  const { slug, segment } = await params;
  const locale = await getActiveLocale();
  const journal = await getJournal(locale, slug);
  if (!journal) notFound();
  const t = await getTranslations("Journal");

  if (segment === "current-issue") {
    const current = await getCurrentIssue(locale, slug);
    redirect({ href: current ? current.href : `/singleArchive/${slug}`, locale });
  }

  if (segment === "most-viewed") {
    const articles = await listArticles(locale, { sort: "views", journalSlug: slug, limit: 9 });
    return (
      <>
        <JournalHeader journal={journal} />
        <PageLayout>
          <h2 className="text-section font-medium">{t("mostViewed")}</h2>
          <ArticleGrid articles={articles} columns={3} />
        </PageLayout>
      </>
    );
  }

  if (isVolume(segment)) {
    const volume = (await listVolumes(locale, slug)).find(
      (item) => item.number === Number(segment),
    );
    if (!volume) notFound();
    return (
      <>
        <JournalHeader journal={journal} />
        <PageLayout>
          <h2 className="text-section font-medium">
            {t("volume", { volume: volume.number, year: volume.year })}
          </h2>
          <section aria-labelledby="volume-issues" className="flex flex-col gap-4">
            <h3 id="volume-issues" className="text-title font-medium">
              {t("issuesInVolume")}
            </h3>
            <ul className="flex flex-col gap-3">
              {volume.issues.map((issue) => (
                <li key={issue.href} className="rounded-card bg-surface p-(--card-padding)">
                  <Link href={issue.href} className="text-action font-bold text-brand">
                    {t("issueFull", {
                      volume: issue.volume,
                      number: issue.number,
                      label: issue.label,
                    })}
                  </Link>
                  {issue.type === "special" && (
                    <span className="ml-3 text-tag font-bold text-accent-text uppercase">
                      {t("special")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </PageLayout>
      </>
    );
  }

  const article = await getArticle(locale, slug, segment);
  if (!article) notFound();
  const similar = await listSimilarArticles(locale, slug, article.articleNo);

  return (
    <>
      <JournalHeader journal={journal} barOnly />
      <ArticleView locale={locale} article={article} similar={similar} />
    </>
  );
}
