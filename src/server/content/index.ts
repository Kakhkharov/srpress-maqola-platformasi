/**
 * Content access layer. Pages and layouts call only these functions.
 * Phase 6: backed by PostgreSQL through Prisma (signatures unchanged from the fixture version).
 *
 * Every read is a `"use cache"` function tagged "content", so pages are prerendered at build
 * time and refreshed with `revalidateTag("content")` when editors change content (Phase 14).
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import type { Locale } from "@/i18n/routing";
import { getDb } from "@/server/db";
import {
  fromDbArticleType,
  fromDbEditorialRole,
  fromDbIssueType,
  toDbArticleType,
} from "./db-mapping";
import { queryTerms, searchWeights, snippetFor } from "./search-text";
import type {
  Article,
  ArticleAuthor,
  ArticleSummary,
  ArticleTextView,
  ArticleType,
  DepartmentView,
  EditorialMemberView,
  HeroSlideView,
  Issue,
  IssueRef,
  IssueType,
  Journal,
  JournalDetail,
  JournalSummary,
  Localized,
  PageSection,
  Rating,
  ReviewerView,
  StaticPageView,
  Volume,
} from "./types";

export type * from "./types";
export { queryTerms } from "./search-text";

/* ---------- caching ---------- */

/** Marks the calling "use cache" function as content (cache tag) with an hourly lifetime. */
function contentCache() {
  // Unit tests call these functions outside Next.js, where the cache APIs are unavailable.
  if (process.env.VITEST) return;
  cacheTag("content");
  cacheLife("hours");
}

/* ---------- row mapping ---------- */

const loc = <T = string>(value: Prisma.JsonValue | null | undefined) =>
  value as unknown as Localized<T>;
const isoDay = (date: Date) => date.toISOString().slice(0, 10);

export function issueHref(journalSlug: string, volume: number, number: number): string {
  return `/journal/${journalSlug}/${volume}/${number}`;
}

/** Seeded PDFs are public paths; published ones live in storage behind /api/article-files. */
function pdfHref(file: { id: string; storageKey: string } | undefined) {
  if (!file) return null;
  return file.storageKey.startsWith("/") ? file.storageKey : `/api/article-files/${file.id}`;
}

export function articleHref(journalSlug: string, articleNo: string): string {
  return `/journal/${journalSlug}/${articleNo}`;
}

interface Catalog {
  journals: (Journal & { id: string })[];
  volumes: (Volume & { id: string })[];
  issues: (Issue & { id: string; volumeId: string })[];
}

/** Journals, volumes and issues: small tables, loaded together. */
async function loadCatalog(): Promise<Catalog> {
  "use cache";
  contentCache();
  const db = getDb();
  const [journals, volumes, issues] = await Promise.all([
    db.journal.findMany({ orderBy: { sortOrder: "asc" } }),
    db.volume.findMany({ include: { journal: { select: { slug: true } } } }),
    db.issue.findMany({
      include: { volume: { select: { number: true, journal: { select: { slug: true } } } } },
    }),
  ]);
  return {
    journals: journals.map((row) => ({
      id: row.id,
      slug: row.slug,
      shortName: row.shortName,
      title: loc(row.title),
      shortDescription: loc(row.shortDescription),
      description: loc(row.description),
      aimsAndScope: loc(row.aimsAndScope),
      subjects: loc<string[]>(row.subjects),
      frequency: loc(row.frequency),
      indexing: row.indexing,
      cover: { src: row.coverSrc, width: row.coverWidth, height: row.coverHeight },
      banner: row.banner,
      isOpenAccess: row.isOpenAccess,
      chiefEditor: { name: row.chiefEditorName, affiliation: loc(row.chiefEditorAffiliation) },
      ratings: row.ratings as unknown as Rating[],
      printIssn: row.printIssn,
      onlineIssn: row.onlineIssn,
    })),
    volumes: volumes.map((row) => ({
      id: row.id,
      journalSlug: row.journal.slug,
      number: row.number,
      year: row.year,
    })),
    issues: issues.map((row) => ({
      id: row.id,
      volumeId: row.volumeId,
      journalSlug: row.volume.journal.slug,
      volume: row.volume.number,
      number: row.number,
      type: fromDbIssueType(row.type),
      label: loc(row.label),
      publishedAt: isoDay(row.publishedAt),
    })),
  };
}

function volumeYear(catalog: Catalog, journalSlug: string, volume: number): number {
  return (
    catalog.volumes.find((item) => item.journalSlug === journalSlug && item.number === volume)
      ?.year ?? 0
  );
}

function toIssueRef(catalog: Catalog, issue: Issue, locale: Locale): IssueRef {
  return {
    volume: issue.volume,
    number: issue.number,
    year: volumeYear(catalog, issue.journalSlug, issue.volume),
    label: issue.label[locale],
    type: issue.type,
    href: issueHref(issue.journalSlug, issue.volume, issue.number),
  };
}

function journalIssues(catalog: Catalog, slug: string, type?: IssueType) {
  return catalog.issues
    .filter((issue) => issue.journalSlug === slug && (!type || issue.type === type))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

function toJournalSummary(catalog: Catalog, journal: Journal, locale: Locale): JournalSummary {
  const current = journalIssues(catalog, journal.slug, "regular")[0];
  return {
    slug: journal.slug,
    shortName: journal.shortName,
    title: journal.title[locale],
    shortDescription: journal.shortDescription[locale],
    cover: journal.cover,
    isOpenAccess: journal.isOpenAccess,
    chiefEditor: {
      name: journal.chiefEditor.name,
      affiliation: journal.chiefEditor.affiliation[locale],
    },
    ratings: journal.ratings,
    printIssn: journal.printIssn,
    onlineIssn: journal.onlineIssn,
    frequency: journal.frequency[locale],
    currentIssueHref: current ? issueHref(journal.slug, current.volume, current.number) : null,
  };
}

/** Columns every article list needs. */
const articleListSelect = {
  id: true,
  articleNo: true,
  type: true,
  title: true,
  doi: true,
  pages: true,
  onlineAt: true,
  views: true,
  journal: { select: { slug: true } },
  issue: { select: { number: true, volume: { select: { number: true } } } },
  authors: { select: { name: true }, orderBy: { order: "asc" } },
} satisfies Prisma.ArticleSelect;

type ArticleListRow = Prisma.ArticleGetPayload<{ select: typeof articleListSelect }>;

function toArticle(row: ArticleListRow): Article {
  return {
    articleNo: row.articleNo,
    journalSlug: row.journal.slug,
    issue: row.issue ? { volume: row.issue.volume.number, number: row.issue.number } : undefined,
    type: fromDbArticleType(row.type),
    title: loc(row.title),
    authors: row.authors.map((author) => author.name),
    doi: row.doi,
    pages: row.pages ?? undefined,
    onlineAt: isoDay(row.onlineAt),
    views: row.views,
  };
}

function toArticleSummary(catalog: Catalog, article: Article, locale: Locale): ArticleSummary {
  const journal = catalog.journals.find((item) => item.slug === article.journalSlug);
  return {
    articleNo: article.articleNo,
    journalSlug: article.journalSlug,
    journalTitle: journal ? journal.title[locale] : article.journalSlug,
    type: article.type,
    title: article.title[locale],
    authors: article.authors,
    doi: article.doi,
    onlineAt: article.onlineAt,
    views: article.views,
    href: articleHref(article.journalSlug, article.articleNo),
  };
}

async function summaries(rows: ArticleListRow[], locale: Locale): Promise<ArticleSummary[]> {
  const catalog = await loadCatalog();
  return rows.map((row) => toArticleSummary(catalog, toArticle(row), locale));
}

/* ---------- journals, volumes, issues ---------- */

export async function listJournals(locale: Locale): Promise<JournalSummary[]> {
  "use cache";
  contentCache();
  const catalog = await loadCatalog();
  return catalog.journals.map((journal) => toJournalSummary(catalog, journal, locale));
}

export async function listJournalSlugs(): Promise<string[]> {
  "use cache";
  contentCache();
  return (await loadCatalog()).journals.map((journal) => journal.slug);
}

export async function getJournal(locale: Locale, slug: string): Promise<JournalDetail | null> {
  "use cache";
  contentCache();
  const catalog = await loadCatalog();
  const journal = catalog.journals.find((item) => item.slug === slug);
  if (!journal) return null;
  return {
    ...toJournalSummary(catalog, journal, locale),
    banner: journal.banner,
    description: journal.description[locale],
    aimsAndScope: journal.aimsAndScope[locale],
    subjects: journal.subjects[locale],
    indexing: journal.indexing,
  };
}

export interface VolumeView {
  number: number;
  year: number;
  href: string;
  issues: IssueRef[];
}

/** Volumes of a journal, newest first, each with its issues (newest first). */
export async function listVolumes(locale: Locale, slug: string): Promise<VolumeView[]> {
  "use cache";
  contentCache();
  const catalog = await loadCatalog();
  return catalog.volumes
    .filter((volume) => volume.journalSlug === slug)
    .sort((a, b) => b.number - a.number)
    .map((volume) => ({
      number: volume.number,
      year: volume.year,
      href: `/journal/${slug}/${volume.number}`,
      issues: journalIssues(catalog, slug)
        .filter((issue) => issue.volume === volume.number)
        .map((issue) => toIssueRef(catalog, issue, locale)),
    }));
}

export async function listIssueParams(): Promise<
  { slug: string; segment: string; issue: string }[]
> {
  "use cache";
  contentCache();
  return (await loadCatalog()).issues.map((issue) => ({
    slug: issue.journalSlug,
    segment: String(issue.volume),
    issue: String(issue.number),
  }));
}

export async function listIssues(
  locale: Locale,
  slug: string,
  type?: IssueType,
): Promise<IssueRef[]> {
  "use cache";
  contentCache();
  const catalog = await loadCatalog();
  return journalIssues(catalog, slug, type).map((issue) => toIssueRef(catalog, issue, locale));
}

export async function getCurrentIssue(
  locale: Locale,
  slug: string,
  type: IssueType = "regular",
): Promise<IssueRef | null> {
  "use cache";
  contentCache();
  const catalog = await loadCatalog();
  const issue = journalIssues(catalog, slug, type)[0];
  return issue ? toIssueRef(catalog, issue, locale) : null;
}

export async function getIssue(
  locale: Locale,
  slug: string,
  volume: number,
  number: number,
): Promise<IssueRef | null> {
  "use cache";
  contentCache();
  const catalog = await loadCatalog();
  const issue = catalog.issues.find(
    (item) => item.journalSlug === slug && item.volume === volume && item.number === number,
  );
  return issue ? toIssueRef(catalog, issue, locale) : null;
}

/* ---------- articles ---------- */

export async function listIssueArticles(
  locale: Locale,
  slug: string,
  volume: number,
  number: number,
): Promise<ArticleSummary[]> {
  "use cache";
  contentCache();
  const rows = await getDb().article.findMany({
    where: { journal: { slug }, issue: { number, volume: { number: volume } } },
    select: articleListSelect,
  });
  // Page ranges sort numerically ("9-12" before "101-110").
  rows.sort((a, b) => (a.pages ?? "").localeCompare(b.pages ?? "", undefined, { numeric: true }));
  return summaries(rows, locale);
}

export async function listOnlineFirst(locale: Locale, slug?: string): Promise<ArticleSummary[]> {
  "use cache";
  contentCache();
  const rows = await getDb().article.findMany({
    where: { issueId: null, ...(slug ? { journal: { slug } } : {}) },
    orderBy: [{ onlineAt: "desc" }, { articleNo: "asc" }],
    select: articleListSelect,
  });
  return summaries(rows, locale);
}

export type ArticleSort = "recent" | "views";

export async function listArticles(
  locale: Locale,
  options: { sort?: ArticleSort; limit?: number; journalSlug?: string } = {},
): Promise<ArticleSummary[]> {
  "use cache";
  contentCache();
  const { sort = "recent", limit, journalSlug } = options;
  const rows = await getDb().article.findMany({
    where: journalSlug ? { journal: { slug: journalSlug } } : {},
    orderBy:
      sort === "views"
        ? [{ views: "desc" }, { onlineAt: "desc" }]
        : [{ onlineAt: "desc" }, { articleNo: "asc" }],
    take: limit,
    select: articleListSelect,
  });
  return summaries(rows, locale);
}

/** Kept for the Phase 2 components page. */
export async function listRecentArticles(locale: Locale, limit = 4): Promise<ArticleSummary[]> {
  return listArticles(locale, { sort: "recent", limit });
}

export interface ArticleDetail extends ArticleSummary {
  pages: string | null;
  issue: IssueRef | null;
  journal: {
    title: string;
    shortName: string;
    printIssn: string;
    onlineIssn: string;
    cover: Journal["cover"];
  };
  text: ArticleTextView | null;
}

export async function listArticleParams(): Promise<{ slug: string; segment: string }[]> {
  "use cache";
  contentCache();
  const rows = await getDb().article.findMany({
    select: { articleNo: true, journal: { select: { slug: true } } },
  });
  return rows.map((row) => ({ slug: row.journal.slug, segment: row.articleNo }));
}

const articleDetailSelect = {
  ...articleListSelect,
  abstract: true,
  keywords: true,
  body: true,
  references: true,
  submittedAt: true,
  acceptedAt: true,
  authors: {
    orderBy: { order: "asc" },
    select: {
      name: true,
      email: true,
      isCorresponding: true,
      affiliations: { select: { order: true }, orderBy: { order: "asc" } },
    },
  },
  affiliations: { orderBy: { order: "asc" }, select: { text: true } },
  files: { where: { kind: "PDF" }, select: { id: true, storageKey: true }, take: 1 },
} satisfies Prisma.ArticleSelect;

type ArticleDetailRow = Prisma.ArticleGetPayload<{ select: typeof articleDetailSelect }>;

function toArticleDetail(catalog: Catalog, row: ArticleDetailRow, locale: Locale): ArticleDetail {
  const article = toArticle(row);
  const journal = catalog.journals.find((item) => item.slug === article.journalSlug)!;
  const issue = article.issue
    ? catalog.issues.find(
        (item) =>
          item.journalSlug === article.journalSlug &&
          item.volume === article.issue!.volume &&
          item.number === article.issue!.number,
      )
    : undefined;
  const authors: ArticleAuthor[] = row.authors.map((author) => ({
    name: author.name,
    affiliations: author.affiliations.map((affiliation) => affiliation.order),
    ...(author.isCorresponding ? { corresponding: true } : {}),
    ...(author.email ? { email: author.email } : {}),
  }));
  const sections = (row.body ?? []) as unknown as {
    id: string;
    heading: Localized;
    paragraphs: Localized<string[]>;
  }[];

  return {
    ...toArticleSummary(catalog, article, locale),
    pages: article.pages ?? null,
    issue: issue ? toIssueRef(catalog, issue, locale) : null,
    journal: {
      title: journal.title[locale],
      shortName: journal.shortName,
      printIssn: journal.printIssn,
      onlineIssn: journal.onlineIssn,
      cover: journal.cover,
    },
    text: row.abstract
      ? {
          submittedAt: row.submittedAt ? isoDay(row.submittedAt) : article.onlineAt,
          acceptedAt: row.acceptedAt ? isoDay(row.acceptedAt) : article.onlineAt,
          authors,
          affiliations: row.affiliations.map((affiliation) => loc(affiliation.text)[locale]),
          abstract: loc(row.abstract)[locale],
          keywords: row.keywords ? loc<string[]>(row.keywords)[locale] : [],
          sections: sections.map((section) => ({
            id: section.id,
            heading: section.heading[locale],
            paragraphs: section.paragraphs[locale],
          })),
          references: row.references,
          pdf: pdfHref(row.files[0]),
        }
      : null,
  };
}

export async function getArticle(
  locale: Locale,
  slug: string,
  articleNo: string,
): Promise<ArticleDetail | null> {
  "use cache";
  contentCache();
  const row = await getDb().article.findFirst({
    where: { articleNo, journal: { slug } },
    select: articleDetailSelect,
  });
  return row ? toArticleDetail(await loadCatalog(), row, locale) : null;
}

/**
 * Similar articles: same journal first, then shared keywords (English), then date. Candidates
 * are the 200 newest articles, which keeps the query small as the archive grows.
 */
export async function listSimilarArticles(
  locale: Locale,
  slug: string,
  articleNo: string,
  limit = 4,
): Promise<ArticleSummary[]> {
  "use cache";
  contentCache();
  const rows = await getDb().article.findMany({
    orderBy: [{ onlineAt: "desc" }, { articleNo: "asc" }],
    take: 200,
    select: { ...articleListSelect, keywords: true },
  });
  const keywordsOf = (row: (typeof rows)[number]) =>
    new Set(row.keywords ? loc<string[]>(row.keywords).en : []);
  const self = rows.find((row) => row.articleNo === articleNo);
  const own = self ? keywordsOf(self) : new Set<string>();
  const score = (row: (typeof rows)[number]) =>
    (row.journal.slug === slug ? 10 : 0) +
    [...keywordsOf(row)].filter((keyword) => own.has(keyword)).length;
  const ranked = rows
    .filter((row) => row.articleNo !== articleNo)
    .map((row, index) => ({ row, index, score: score(row) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((item) => item.row);
  return summaries(ranked, locale);
}

/* ---------- search and lists ---------- */

export type ArticleQuerySort = "relevance" | "recent" | "views" | "title";

export interface ArticleQuery {
  /** Free text. Every word must match the title, keywords, authors, abstract, DOI or number. */
  q?: string;
  journal?: string;
  type?: ArticleType;
  year?: number;
  onlineFirst?: boolean;
  sort?: ArticleQuerySort;
  /** 1-based; clamped to the last page. */
  page?: number;
  pageSize?: number;
}

export interface ArticleHit extends ArticleSummary {
  /** Part of the abstract around the first match (search only). */
  snippet: string | null;
}

export interface ArticlePage {
  items: ArticleHit[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
  /** Publication years present in the unfiltered set, newest first (filter options). */
  years: number[];
  /** Search words actually used, for highlighting. */
  terms: string[];
}

export const MIN_QUERY_LENGTH = 3;
export const DEFAULT_PAGE_SIZE = 9;

/**
 * One query for search and every article list: filters, relevance ranking, sorting and
 * pagination. Matching and scoring run in PostgreSQL on the lower-cased ArticleSearch columns;
 * the light (id, score, date, views, title) rows are then sorted with the visitor's collation
 * and only the requested page is loaded in full.
 */
export async function queryArticles(
  locale: Locale,
  query: ArticleQuery = {},
): Promise<ArticlePage> {
  "use cache";
  contentCache();
  const db = getDb();
  const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
  const terms = query.q && query.q.trim().length >= MIN_QUERY_LENGTH ? queryTerms(query.q) : [];

  const scope: Prisma.ArticleWhereInput = {
    ...(query.journal ? { journal: { slug: query.journal } } : {}),
    ...(query.onlineFirst === undefined
      ? {}
      : query.onlineFirst
        ? { issueId: null }
        : { issueId: { not: null } }),
  };
  const yearRows = await db.article.findMany({
    where: scope,
    select: { onlineAt: true },
    distinct: ["onlineAt"],
  });
  const years = [...new Set(yearRows.map((row) => row.onlineAt.getUTCFullYear()))].sort(
    (a, b) => b - a,
  );

  const where: Prisma.ArticleWhereInput = {
    ...scope,
    ...(query.type ? { type: toDbArticleType(query.type) } : {}),
    ...(query.year
      ? {
          onlineAt: {
            gte: new Date(Date.UTC(query.year, 0, 1)),
            lt: new Date(Date.UTC(query.year + 1, 0, 1)),
          },
        }
      : {}),
  };
  const candidates = await db.article.findMany({
    where,
    select: { id: true, onlineAt: true, views: true, title: true },
  });

  const scores = new Map<string, number>();
  if (terms.length > 0) {
    const fields = Object.keys(searchWeights) as (keyof typeof searchWeights)[];
    const searchRows = await db.articleSearch.findMany({
      where: {
        articleId: { in: candidates.map((row) => row.id) },
        AND: terms.map((term) => ({
          OR: fields.map((field) => ({ [field]: { contains: term } })),
        })),
      },
    });
    for (const row of searchRows) {
      const score = terms.reduce(
        (total, term) =>
          total +
          fields.reduce(
            (sum, field) => sum + (row[field].includes(term) ? searchWeights[field] : 0),
            0,
          ),
        0,
      );
      scores.set(row.articleId, score);
    }
  }

  const matched = terms.length > 0 ? candidates.filter((row) => scores.has(row.id)) : candidates;
  const sort = query.sort ?? (terms.length > 0 ? "relevance" : "recent");
  const collator = new Intl.Collator(locale);
  const newest = (a: (typeof matched)[number], b: (typeof matched)[number]) =>
    b.onlineAt.getTime() - a.onlineAt.getTime() || a.id.localeCompare(b.id);
  matched.sort((a, b) => {
    switch (sort) {
      case "relevance":
        return (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) || newest(a, b);
      case "views":
        return b.views - a.views || newest(a, b);
      case "title":
        return collator.compare(loc(a.title)[locale], loc(b.title)[locale]);
      default:
        return newest(a, b);
    }
  });

  const pageCount = Math.max(1, Math.ceil(matched.length / pageSize));
  const page = Math.min(Math.max(1, Math.trunc(query.page ?? 1) || 1), pageCount);
  const pageIds = matched.slice((page - 1) * pageSize, page * pageSize).map((row) => row.id);
  const rows = await db.article.findMany({
    where: { id: { in: pageIds } },
    select: { ...articleListSelect, abstract: true },
  });
  rows.sort((a, b) => pageIds.indexOf(a.id) - pageIds.indexOf(b.id));
  const catalog = await loadCatalog();
  const items = rows.map((row) => ({
    ...toArticleSummary(catalog, toArticle(row), locale),
    snippet:
      terms.length > 0 ? snippetFor(row.abstract ? loc(row.abstract)[locale] : null, terms) : null,
  }));
  return { items, total: matched.length, page, pageCount, pageSize, years, terms };
}

/* ---------- article status ---------- */

export type ArticleStatus = "published" | "onlineFirst";

export type StatusStage = "submitted" | "accepted" | "onlineFirst" | "published";

export interface ArticleStatusResult {
  article: ArticleDetail;
  status: ArticleStatus;
  /** Workflow steps in order; date null = step not reached or date not recorded. */
  timeline: { stage: StatusStage; date: string | null; done: boolean }[];
}

/** Article numbers look like "AT-1001": two to four letters, a hyphen, digits. */
export const ARTICLE_NO_PATTERN = /^[A-Za-z]{2,4}-\d{3,6}$/;

export async function findArticleStatus(
  locale: Locale,
  articleNo: string,
): Promise<ArticleStatusResult | null> {
  "use cache";
  contentCache();
  const row = await getDb().article.findFirst({
    where: { articleNo: { equals: articleNo.trim(), mode: "insensitive" } },
    select: articleDetailSelect,
  });
  if (!row) return null;
  const catalog = await loadCatalog();
  const detail = toArticleDetail(catalog, row, locale);
  const issue = row.issue
    ? catalog.issues.find(
        (item) =>
          item.journalSlug === row.journal.slug &&
          item.volume === row.issue!.volume.number &&
          item.number === row.issue!.number,
      )
    : undefined;
  return {
    article: detail,
    status: row.issue ? "published" : "onlineFirst",
    timeline: [
      { stage: "submitted", date: row.submittedAt ? isoDay(row.submittedAt) : null, done: true },
      { stage: "accepted", date: row.acceptedAt ? isoDay(row.acceptedAt) : null, done: true },
      { stage: "onlineFirst", date: isoDay(row.onlineAt), done: true },
      { stage: "published", date: issue?.publishedAt ?? null, done: Boolean(issue) },
    ],
  };
}

/* ---------- people ---------- */

export async function listEditorialBoard(
  locale: Locale,
  slug?: string,
): Promise<EditorialMemberView[]> {
  "use cache";
  contentCache();
  const rows = await getDb().editorialMember.findMany({
    where: slug ? { journal: { slug } } : {},
    // Enum order in the schema is CHIEF_EDITOR, ASSOCIATE_EDITOR, EDITOR.
    orderBy: [{ role: "asc" }, { sortOrder: "asc" }],
    include: { journal: { select: { slug: true, title: true } } },
  });
  return rows.map((row) => ({
    name: row.name,
    role: fromDbEditorialRole(row.role),
    position: loc(row.position)[locale],
    affiliation: loc(row.affiliation)[locale],
    journalSlug: row.journal.slug,
    journalTitle: loc(row.journal.title)[locale],
  }));
}

export async function listReviewers(locale: Locale): Promise<ReviewerView[]> {
  "use cache";
  contentCache();
  const rows = await getDb().reviewer.findMany();
  return rows
    .map((row) => ({
      name: row.name,
      affiliation: loc(row.affiliation)[locale],
      country: loc(row.country)[locale],
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

export async function listDepartments(locale: Locale): Promise<DepartmentView[]> {
  "use cache";
  contentCache();
  const rows = await getDb().department.findMany({ orderBy: { sortOrder: "asc" } });
  return rows.map((row) => ({
    id: row.key,
    name: loc(row.name)[locale],
    description: loc(row.description)[locale],
    email: row.email,
  }));
}

/* ---------- pages ---------- */

export async function listPageSlugs(): Promise<string[]> {
  "use cache";
  contentCache();
  const rows = await getDb().page.findMany({ select: { slug: true }, orderBy: { slug: "asc" } });
  return rows.map((row) => row.slug);
}

export async function getPage(locale: Locale, slug: string): Promise<StaticPageView | null> {
  "use cache";
  contentCache();
  const page = await getDb().page.findUnique({ where: { slug } });
  if (!page) return null;
  const sections = page.sections as unknown as PageSection[];
  return {
    slug: page.slug,
    title: loc(page.title)[locale],
    summary: loc(page.summary)[locale],
    banner: page.banner,
    sections: sections.map((section) => ({
      id: section.id,
      heading: section.heading[locale],
      paragraphs: section.paragraphs[locale],
      list: section.list?.[locale] ?? [],
      ...(section.action
        ? { action: { label: section.action.label[locale], href: section.action.href } }
        : {}),
    })),
  };
}

export async function listHeroSlides(locale: Locale): Promise<HeroSlideView[]> {
  "use cache";
  contentCache();
  const rows = await getDb().heroSlide.findMany({ orderBy: { sortOrder: "asc" } });
  return rows.map((row) => ({
    id: row.key,
    title: loc(row.title)[locale],
    text: loc(row.text)[locale],
    image: row.image,
    primary: { label: loc(row.primaryLabel)[locale], href: row.primaryHref },
    secondary:
      row.secondaryLabel && row.secondaryHref
        ? { label: loc(row.secondaryLabel)[locale], href: row.secondaryHref }
        : undefined,
  }));
}
