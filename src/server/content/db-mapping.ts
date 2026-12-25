/**
 * Mapping between content-layer string unions (fixtures, components) and database enums.
 * Kept free of Prisma runtime imports so the seed script and tests can use it.
 */
import type { ArticleType, EditorialRole, IssueType } from "./types";

type DbIssueType = "REGULAR" | "SPECIAL";
type DbArticleType = "RESEARCH" | "REVIEW" | "SHORT_COMMUNICATION";
type DbEditorialRole = "CHIEF_EDITOR" | "ASSOCIATE_EDITOR" | "EDITOR";

const issueTypes: Record<IssueType, DbIssueType> = { regular: "REGULAR", special: "SPECIAL" };
const articleTypes: Record<ArticleType, DbArticleType> = {
  research: "RESEARCH",
  review: "REVIEW",
  shortCommunication: "SHORT_COMMUNICATION",
};
const editorialRoles: Record<EditorialRole, DbEditorialRole> = {
  chiefEditor: "CHIEF_EDITOR",
  associateEditor: "ASSOCIATE_EDITOR",
  editor: "EDITOR",
};

const invert = <K extends string, V extends string>(map: Record<K, V>) =>
  Object.fromEntries(Object.entries(map).map(([key, value]) => [value, key])) as Record<V, K>;

export const toDbIssueType = (value: IssueType) => issueTypes[value];
export const toDbArticleType = (value: ArticleType) => articleTypes[value];
export const toDbEditorialRole = (value: EditorialRole) => editorialRoles[value];
export const fromDbIssueType = (value: DbIssueType) => invert(issueTypes)[value];
export const fromDbArticleType = (value: DbArticleType) => invert(articleTypes)[value];
export const fromDbEditorialRole = (value: DbEditorialRole) => invert(editorialRoles)[value];
