import type { MetadataRoute } from "next";
import { env } from "@/config/env";
import { routes } from "@/config/navigation";
import { routing } from "@/i18n/routing";
import {
  articleHref,
  issueHref,
  listArticleParams,
  listIssueParams,
  listJournalSlugs,
  listPageSlugs,
} from "@/server/content";

/** Every public page in every language, each entry listing its language alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const [journals, issues, articles, pages] = await Promise.all([
    listJournalSlugs(),
    listIssueParams(),
    listArticleParams(),
    listPageSlugs(),
  ]);
  const paths = new Set<string>([
    "",
    routes.journals,
    routes.currentIssues,
    routes.specialIssues,
    routes.archive,
    routes.onlineFirst,
    routes.articles,
    routes.editorialBoard,
    routes.reviewers,
    routes.search,
    routes.articleStatus,
    routes.contact,
    routes.submit,
    routes.becomeReviewer,
    ...pages.map((slug) => `/${slug}`),
    ...journals.map((slug) => `/journal/${slug}`),
    ...issues.map((issue) => issueHref(issue.slug, Number(issue.segment), Number(issue.issue))),
    ...articles.map((article) => articleHref(article.slug, article.segment)),
  ]);
  const url = (locale: string, path: string) => `${site}/${locale}${path}`;
  return [...paths].flatMap((path) =>
    routing.locales.map((locale) => ({
      url: url(locale, path),
      alternates: {
        languages: Object.fromEntries(routing.locales.map((other) => [other, url(other, path)])),
      },
    })),
  );
}
