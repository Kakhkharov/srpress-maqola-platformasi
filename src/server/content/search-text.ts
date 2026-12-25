import type { Localized } from "./types";

/**
 * Lower-cased search text for one article (all three languages). Stored in ArticleSearch and
 * matched with `strpos`, so lower-casing must happen here, not in the database: PostgreSQL's
 * lower() depends on the server locale and may leave Cyrillic unchanged.
 */
export interface SearchText {
  idText: string;
  title: string;
  keywords: string;
  authors: string;
  abstract: string;
}

const lower = (value: string) => value.toLocaleLowerCase("und");
const join = (values: Iterable<string>) => lower([...values].join(" \n "));

export function buildSearchText(input: {
  articleNo: string;
  doi: string;
  title: Localized;
  keywords?: Localized<string[]> | null;
  authors: string[];
  abstract?: Localized | null;
}): SearchText {
  return {
    idText: lower(`${input.articleNo} ${input.doi}`),
    title: join(Object.values(input.title)),
    keywords: join(input.keywords ? Object.values(input.keywords).flat() : []),
    authors: join(input.authors),
    abstract: join(input.abstract ? Object.values(input.abstract) : []),
  };
}

/** Splits a query into lower-case words; drops 1-character words unless nothing else is left. */
export function queryTerms(query: string): string[] {
  const words = lower(query.trim()).split(/\s+/).filter(Boolean);
  const long = words.filter((word) => word.length > 1);
  return [...new Set(long.length > 0 ? long : words)];
}

export const searchWeights = {
  idText: 12,
  title: 10,
  keywords: 6,
  authors: 5,
  abstract: 2,
} as const;

/** Part of the abstract around the first matched word (≈220 characters). */
export function snippetFor(abstract: string | null | undefined, terms: string[]): string | null {
  if (!abstract) return null;
  const text = lower(abstract);
  const hits = terms.map((term) => text.indexOf(term)).filter((index) => index >= 0);
  const at = hits.length > 0 ? Math.min(...hits) : -1;
  if (at < 80) return abstract.length > 220 ? `${abstract.slice(0, 220).trimEnd()}…` : abstract;
  const from = abstract.lastIndexOf(" ", at - 60) + 1;
  const piece = abstract.slice(from, from + 220).trimEnd();
  return `…${piece}${from + 220 < abstract.length ? "…" : ""}`;
}
