/**
 * Content types used by pages and components. Shapes follow docs/DATABASE_SCHEMA.md so that
 * Phase 6 can swap fixtures for PostgreSQL without touching pages.
 */
import type { Locale } from "@/i18n/routing";

export type Localized<T = string> = Record<Locale, T>;

export interface Rating {
  label: string;
  value: string;
}

export interface Journal {
  slug: string;
  shortName: string;
  title: Localized;
  shortDescription: Localized;
  description: Localized;
  aimsAndScope: Localized;
  subjects: Localized<string[]>;
  frequency: Localized;
  indexing: string[];
  cover: { src: string; width: number; height: number };
  banner: string;
  isOpenAccess: boolean;
  chiefEditor: { name: string; affiliation: Localized };
  ratings: Rating[];
  printIssn: string;
  onlineIssn: string;
}

export interface Volume {
  journalSlug: string;
  number: number;
  year: number;
}

export type IssueType = "regular" | "special";

export interface Issue {
  journalSlug: string;
  volume: number;
  number: number;
  type: IssueType;
  /** Month or theme label. */
  label: Localized;
  publishedAt: string; // ISO date
}

export type ArticleType = "research" | "review" | "shortCommunication";

export interface Article {
  articleNo: string;
  journalSlug: string;
  /** Empty for Online First articles that are not yet assigned to an issue. */
  issue?: { volume: number; number: number };
  type: ArticleType;
  title: Localized;
  authors: string[];
  doi: string;
  pages?: string;
  onlineAt: string; // ISO date
  views: number;
}

export interface ArticleAuthor {
  name: string;
  /** 1-based indexes into ArticleText.affiliations. */
  affiliations: number[];
  corresponding?: boolean;
  email?: string;
}

/** Full text of an article (schema: Article.abstract / bodyHtml, ArticleAuthor, Affiliation). */
export interface ArticleText {
  articleNo: string;
  submittedAt: string;
  acceptedAt: string;
  authors: ArticleAuthor[];
  affiliations: Localized<string[]>;
  abstract: Localized;
  keywords: Localized<string[]>;
  sections: { id: string; heading: Localized; paragraphs: Localized<string[]> }[];
  references: string[];
  /** Public path of the PDF. */
  pdf?: string;
}

export interface ArticleTextView {
  submittedAt: string;
  acceptedAt: string;
  authors: ArticleAuthor[];
  affiliations: string[];
  abstract: string;
  keywords: string[];
  sections: { id: string; heading: string; paragraphs: string[] }[];
  references: string[];
  pdf: string | null;
}

export type EditorialRole = "chiefEditor" | "associateEditor" | "editor";

export interface EditorialMember {
  journalSlug: string;
  name: string;
  role: EditorialRole;
  position: Localized;
  affiliation: Localized;
}

export interface Reviewer {
  name: string;
  affiliation: Localized;
  country: Localized;
}

export interface PageSection {
  id: string;
  heading: Localized;
  paragraphs: Localized<string[]>;
  list?: Localized<string[]>;
  /** Optional button under the section, e.g. "Submit a manuscript". */
  action?: { label: Localized; href: string };
}

export interface StaticPage {
  slug: string;
  title: Localized;
  summary: Localized;
  banner: string;
  sections: PageSection[];
}

export interface HeroSlide {
  id: string;
  title: Localized;
  text: Localized;
  image: string;
  primary: { label: Localized; href: string };
  secondary?: { label: Localized; href: string };
}

export interface Department {
  id: string;
  name: Localized;
  description: Localized;
  email: string;
}

/* ---------- Locale-resolved views passed to components ---------- */

export interface IssueRef {
  volume: number;
  number: number;
  year: number;
  label: string;
  type: IssueType;
  href: string;
}

export interface JournalSummary {
  slug: string;
  shortName: string;
  title: string;
  shortDescription: string;
  cover: Journal["cover"];
  isOpenAccess: boolean;
  chiefEditor: { name: string; affiliation: string };
  ratings: Rating[];
  printIssn: string;
  onlineIssn: string;
  frequency: string;
  currentIssueHref: string | null;
}

export interface JournalDetail extends JournalSummary {
  banner: string;
  description: string;
  aimsAndScope: string;
  subjects: string[];
  indexing: string[];
}

export interface ArticleSummary {
  articleNo: string;
  journalSlug: string;
  journalTitle: string;
  type: ArticleType;
  title: string;
  authors: string[];
  doi: string;
  onlineAt: string;
  views: number;
  href: string;
}

export interface EditorialMemberView {
  name: string;
  role: EditorialRole;
  position: string;
  affiliation: string;
  journalSlug: string;
  journalTitle: string;
}

export interface ReviewerView {
  name: string;
  affiliation: string;
  country: string;
}

export interface StaticPageView {
  slug: string;
  title: string;
  summary: string;
  banner: string;
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    list: string[];
    action?: { label: string; href: string };
  }[];
}

export interface HeroSlideView {
  id: string;
  title: string;
  text: string;
  image: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}

export interface DepartmentView {
  id: string;
  name: string;
  description: string;
  email: string;
}
