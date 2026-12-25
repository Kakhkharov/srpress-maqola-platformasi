import type { Metadata } from "next";
import { env } from "@/config/env";
import type { Locale } from "@/i18n/routing";
import type { ArticleDetail } from "@/server/content";
import type { CitationData } from "./citation";

/** Absolute URL on this site. */
export function absoluteUrl(path: string): string {
  return new URL(path, env.NEXT_PUBLIC_SITE_URL).toString();
}

const slashDate = (iso: string) => iso.replaceAll("-", "/");

export function articleUrl(locale: Locale, article: ArticleDetail): string {
  return absoluteUrl(`/${locale}${article.href}`);
}

export function citationData(locale: Locale, article: ArticleDetail): CitationData {
  return {
    title: article.title,
    authors: article.authors,
    year: Number(article.onlineAt.slice(0, 4)),
    journal: article.journal.title,
    volume: article.issue?.volume,
    issue: article.issue?.number,
    pages: article.pages ?? undefined,
    doi: article.doi,
    url: articleUrl(locale, article),
    issn: article.journal.onlineIssn,
    articleNo: article.articleNo,
  };
}

/**
 * Google Scholar / Highwire `citation_*` tags (https://scholar.google.com/intl/en/scholar/inclusion.html)
 * plus Open Graph. Next renders an array value as repeated meta tags. `citation_author` and
 * `citation_author_institution` must alternate, so `ArticleAuthorMeta` renders them in order.
 */
export function articleMetadata(locale: Locale, article: ArticleDetail): Metadata {
  const [firstPage, lastPage] = article.pages?.split("-") ?? [];
  const url = articleUrl(locale, article);
  const tags: Record<string, string | string[]> = {
    citation_title: article.title,
    citation_publication_date: slashDate(article.onlineAt),
    citation_online_date: slashDate(article.onlineAt),
    citation_journal_title: article.journal.title,
    citation_journal_abbrev: article.journal.shortName,
    citation_issn: [article.journal.printIssn, article.journal.onlineIssn],
    citation_doi: article.doi,
    citation_language: locale,
    citation_abstract_html_url: url,
    citation_fulltext_html_url: url,
  };
  if (article.issue) {
    tags.citation_volume = String(article.issue.volume);
    tags.citation_issue = String(article.issue.number);
  }
  if (firstPage) tags.citation_firstpage = firstPage;
  if (lastPage) tags.citation_lastpage = lastPage;
  if (article.text?.pdf) tags.citation_pdf_url = absoluteUrl(article.text.pdf);
  if (article.text?.keywords.length) tags.citation_keywords = article.text.keywords.join("; ");
  return {
    title: article.title,
    description: article.text?.abstract.slice(0, 300) ?? article.authors.join(", "),
    alternates: {
      canonical: url,
      languages: Object.fromEntries(
        (["uz", "en", "ru"] as const).map((code) => [code, absoluteUrl(`/${code}${article.href}`)]),
      ),
    },
    openGraph: {
      type: "article",
      title: article.title,
      url,
      publishedTime: article.onlineAt,
      authors: article.authors,
    },
    other: tags,
  };
}

/** schema.org ScholarlyArticle JSON-LD. */
export function articleJsonLd(locale: Locale, article: ArticleDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: article.title,
    name: article.title,
    inLanguage: locale,
    url: articleUrl(locale, article),
    identifier: { "@type": "PropertyValue", propertyID: "DOI", value: article.doi },
    sameAs: `https://doi.org/${article.doi}`,
    datePublished: article.onlineAt,
    author: article.authors.map((name) => ({ "@type": "Person", name })),
    keywords: article.text?.keywords.join(", "),
    abstract: article.text?.abstract,
    pagination: article.pages ?? undefined,
    isAccessibleForFree: true,
    isPartOf: article.issue
      ? {
          "@type": "PublicationIssue",
          issueNumber: article.issue.number,
          isPartOf: {
            "@type": "PublicationVolume",
            volumeNumber: article.issue.volume,
            isPartOf: {
              "@type": "Periodical",
              name: article.journal.title,
              issn: [article.journal.printIssn, article.journal.onlineIssn],
            },
          },
        }
      : {
          "@type": "Periodical",
          name: article.journal.title,
          issn: [article.journal.printIssn, article.journal.onlineIssn],
        },
  };
}

/** citation_author, each followed by its citation_author_institution tags. */
export function authorMetaPairs(article: ArticleDetail): { name: string; content: string }[] {
  const text = article.text;
  if (!text) return article.authors.map((content) => ({ name: "citation_author", content }));
  return text.authors.flatMap((author) => [
    { name: "citation_author", content: author.name },
    ...author.affiliations.map((index) => ({
      name: "citation_author_institution",
      content: text.affiliations[index - 1] ?? "",
    })),
  ]);
}
