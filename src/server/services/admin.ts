import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { routing, type Locale } from "@/i18n/routing";
import type { Localized, PageSection } from "@/server/content/types";
import { getDb } from "@/server/db";
import { isAdmin, journalRoles, type JournalRole, type Viewer } from "./permissions";

/**
 * Admin panel (Phase 14). Every function checks the viewer itself and every change writes an
 * AuditLog row ("admin.*") in the same transaction.
 */

export type AdminResult<T = object> = ({ ok: true } & T) | { ok: false; error: AdminError };
export type AdminError =
  "forbidden" | "notFound" | "self" | "exists" | "volumeYear" | "issueExists";

export const PAGE_SIZE = 50;

type Tx = Prisma.TransactionClient;

function audit(
  tx: Tx,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
  data: Prisma.InputJsonValue = {},
) {
  return tx.auditLog.create({ data: { actorId, action, entityType, entityId, data } });
}

const deny = { ok: false, error: "forbidden" } as const;
const missing = { ok: false, error: "notFound" } as const;

/* ---------- overview ---------- */

export async function adminOverview(viewer: Viewer) {
  if (!isAdmin(viewer)) return null;
  const db = getDb();
  const [users, admins, blocked, submissions, open, articles, messages] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: "ADMIN" } }),
    db.user.count({ where: { blockedAt: { not: null } } }),
    db.submission.count({ where: { status: { not: "DRAFT" } } }),
    db.submission.count({
      where: { status: { notIn: ["DRAFT", "PUBLISHED", "REJECTED", "WITHDRAWN"] } },
    }),
    db.article.count(),
    db.contactMessage.count(),
  ]);
  return { users, admins, blocked, submissions, open, articles, messages };
}

/* ---------- users ---------- */

export async function listUsers(viewer: Viewer, query: string, page: number) {
  if (!isAdmin(viewer)) return null;
  const q = query.trim();
  const where: Prisma.UserWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { institution: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};
  const [total, rows] = await Promise.all([
    getDb().user.count({ where }),
    getDb().user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { memberships: { include: { journal: { select: { shortName: true } } } } },
    }),
  ]);
  return { total, rows, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getUserForAdmin(viewer: Viewer, id: string) {
  if (!isAdmin(viewer)) return null;
  const user = await getDb().user.findUnique({
    where: { id },
    include: {
      memberships: {
        include: { journal: { select: { shortName: true, title: true } } },
        orderBy: { createdAt: "asc" },
      },
      _count: { select: { submissions: true, reviewAssignments: true } },
    },
  });
  if (!user) return null;
  const history = await getDb().auditLog.findMany({
    where: { OR: [{ entityType: "user", entityId: id }, { actorId: id }] },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { actor: { select: { name: true } } },
  });
  return { user, history };
}

export async function setSiteRole(
  viewer: Viewer,
  userId: string,
  role: "USER" | "ADMIN",
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  if (userId === viewer.id) return { ok: false, error: "self" };
  return getDb().$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId }, select: { role: true } });
    if (!user) return missing;
    if (user.role === role) return { ok: true };
    await tx.user.update({ where: { id: userId }, data: { role } });
    await audit(tx, viewer.id, "admin.user.role", "user", userId, { from: user.role, to: role });
    return { ok: true };
  });
}

export async function addJournalRole(
  viewer: Viewer,
  userId: string,
  journalId: string,
  role: JournalRole,
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  if (!journalRoles.includes(role)) return missing;
  return getDb().$transaction(async (tx) => {
    const [user, journal] = await Promise.all([
      tx.user.findUnique({ where: { id: userId }, select: { id: true } }),
      tx.journal.findUnique({ where: { id: journalId }, select: { slug: true } }),
    ]);
    if (!user || !journal) return missing;
    const key = { userId, journalId, role };
    const existing = await tx.journalMembership.findUnique({
      where: { userId_journalId_role: key },
    });
    if (existing) return { ok: false, error: "exists" };
    await tx.journalMembership.create({ data: key });
    await audit(tx, viewer.id, "admin.membership.add", "user", userId, {
      journal: journal.slug,
      role,
    });
    return { ok: true };
  });
}

export async function removeJournalRole(
  viewer: Viewer,
  membershipId: string,
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  return getDb().$transaction(async (tx) => {
    const membership = await tx.journalMembership.findUnique({
      where: { id: membershipId },
      include: { journal: { select: { slug: true } } },
    });
    if (!membership) return missing;
    await tx.journalMembership.delete({ where: { id: membershipId } });
    await audit(tx, viewer.id, "admin.membership.remove", "user", membership.userId, {
      journal: membership.journal.slug,
      role: membership.role,
    });
    return { ok: true };
  });
}

/** Blocks or unblocks an account. Blocking signs the person out everywhere. */
export async function setBlocked(
  viewer: Viewer,
  userId: string,
  blocked: boolean,
  reason?: string,
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  if (userId === viewer.id) return { ok: false, error: "self" };
  return getDb().$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) return missing;
    await tx.user.update({
      where: { id: userId },
      data: blocked
        ? { blockedAt: new Date(), blockedReason: reason || null }
        : { blockedAt: null, blockedReason: null },
    });
    if (blocked) await tx.session.deleteMany({ where: { userId } });
    await audit(
      tx,
      viewer.id,
      blocked ? "admin.user.block" : "admin.user.unblock",
      "user",
      userId,
      blocked && reason ? { reason } : {},
    );
    return { ok: true };
  });
}

/* ---------- journals and issues ---------- */

export async function listJournalsForAdmin(viewer: Viewer) {
  if (!isAdmin(viewer)) return null;
  return getDb().journal.findMany({
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
    include: { _count: { select: { articles: true, submissions: true, members: true } } },
  });
}

export async function getJournalForAdmin(viewer: Viewer, slug: string) {
  if (!isAdmin(viewer)) return null;
  return getDb().journal.findUnique({
    where: { slug },
    include: {
      volumes: {
        orderBy: { number: "desc" },
        include: {
          issues: {
            orderBy: { number: "desc" },
            include: { _count: { select: { articles: true } } },
          },
        },
      },
      articles: {
        where: { issueId: null },
        orderBy: { onlineAt: "desc" },
        select: { id: true, articleNo: true, title: true },
      },
    },
  });
}

export interface JournalInput {
  title: Localized;
  shortDescription: Localized;
  chiefEditorName: string;
  printIssn: string;
  onlineIssn: string;
  sortOrder: number;
}

export async function updateJournal(
  viewer: Viewer,
  id: string,
  input: JournalInput,
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  return getDb().$transaction(async (tx) => {
    const journal = await tx.journal.findUnique({ where: { id }, select: { slug: true } });
    if (!journal) return missing;
    await tx.journal.update({ where: { id }, data: { ...input } });
    await audit(tx, viewer.id, "admin.journal.update", "journal", id, { slug: journal.slug });
    return { ok: true };
  });
}

export interface IssueInput {
  volume: number;
  year: number;
  number: number;
  special: boolean;
  label: Localized;
  publishedAt: Date;
}

/** Adds an issue, creating its volume when it is new. */
export async function createIssue(
  viewer: Viewer,
  journalId: string,
  input: IssueInput,
): Promise<AdminResult<{ issueId: string }>> {
  if (!isAdmin(viewer)) return deny;
  return getDb().$transaction(async (tx) => {
    const journal = await tx.journal.findUnique({
      where: { id: journalId },
      select: { slug: true },
    });
    if (!journal) return missing;
    let volume = await tx.volume.findUnique({
      where: { journalId_number: { journalId, number: input.volume } },
    });
    if (volume && volume.year !== input.year) return { ok: false, error: "volumeYear" };
    volume ??= await tx.volume.create({
      data: { journalId, number: input.volume, year: input.year },
    });
    const clash = await tx.issue.findUnique({
      where: { volumeId_number: { volumeId: volume.id, number: input.number } },
    });
    if (clash) return { ok: false, error: "issueExists" };
    const issue = await tx.issue.create({
      data: {
        volumeId: volume.id,
        number: input.number,
        type: input.special ? "SPECIAL" : "REGULAR",
        label: input.label,
        publishedAt: input.publishedAt,
      },
    });
    await audit(tx, viewer.id, "admin.issue.create", "issue", issue.id, {
      journal: journal.slug,
      volume: input.volume,
      number: input.number,
    });
    return { ok: true, issueId: issue.id };
  });
}

/** Moves an Online First article into an issue of its journal. */
export async function assignArticleToIssue(
  viewer: Viewer,
  articleId: string,
  issueId: string,
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  return getDb().$transaction(async (tx) => {
    const article = await tx.article.findUnique({
      where: { id: articleId },
      select: { journalId: true, issueId: true, articleNo: true },
    });
    const issue = await tx.issue.findUnique({
      where: { id: issueId },
      select: { volume: { select: { journalId: true } } },
    });
    if (!article || !issue || article.issueId || issue.volume.journalId !== article.journalId) {
      return missing;
    }
    await tx.article.update({
      where: { id: articleId },
      data: { issueId, status: "PUBLISHED" },
    });
    await audit(tx, viewer.id, "admin.article.assignIssue", "article", articleId, {
      articleNo: article.articleNo,
      issueId,
    });
    return { ok: true };
  });
}

/* ---------- content: pages, departments, hero slides ---------- */

export async function listContentForAdmin(viewer: Viewer) {
  if (!isAdmin(viewer)) return null;
  const db = getDb();
  const [pages, departments, slides] = await Promise.all([
    db.page.findMany({
      orderBy: { slug: "asc" },
      select: { slug: true, title: true, updatedAt: true },
    }),
    db.department.findMany({ orderBy: { sortOrder: "asc" } }),
    db.heroSlide.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return { pages, departments, slides };
}

export async function getPageForAdmin(viewer: Viewer, slug: string) {
  if (!isAdmin(viewer)) return null;
  const page = await getDb().page.findUnique({ where: { slug } });
  if (!page) return null;
  return {
    slug: page.slug,
    title: page.title as unknown as Localized,
    summary: page.summary as unknown as Localized,
    sections: page.sections as unknown as PageSection[],
  };
}

export interface PageInput {
  title: Localized;
  summary: Localized;
  /** Per section id: heading, paragraphs and list per locale. */
  sections: Record<
    string,
    { heading: Localized; paragraphs: Localized<string[]>; list: Localized<string[]> }
  >;
}

/** Updates the texts of a page; section ids, order and buttons stay as they are. */
export async function updatePage(
  viewer: Viewer,
  slug: string,
  input: PageInput,
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  return getDb().$transaction(async (tx) => {
    const page = await tx.page.findUnique({ where: { slug } });
    if (!page) return missing;
    const sections = (page.sections as unknown as PageSection[]).map((section) => {
      const next = input.sections[section.id];
      if (!next) return section;
      const hasList = routing.locales.some((locale) => next.list[locale].length > 0);
      return {
        ...section,
        heading: next.heading,
        paragraphs: next.paragraphs,
        ...(hasList ? { list: next.list } : { list: undefined }),
      };
    });
    await tx.page.update({
      where: { slug },
      data: {
        title: input.title,
        summary: input.summary,
        sections: sections as unknown as Prisma.InputJsonValue,
      },
    });
    await audit(tx, viewer.id, "admin.page.update", "page", page.id, { slug });
    return { ok: true };
  });
}

export interface DepartmentInput {
  name: Localized;
  description: Localized;
  email: string;
}

export async function updateDepartment(
  viewer: Viewer,
  id: string,
  input: DepartmentInput,
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  return getDb().$transaction(async (tx) => {
    const department = await tx.department.findUnique({ where: { id }, select: { key: true } });
    if (!department) return missing;
    await tx.department.update({ where: { id }, data: { ...input } });
    await audit(tx, viewer.id, "admin.department.update", "department", id, {
      key: department.key,
    });
    return { ok: true };
  });
}

export interface SlideInput {
  title: Localized;
  text: Localized;
}

export async function updateHeroSlide(
  viewer: Viewer,
  id: string,
  input: SlideInput,
): Promise<AdminResult> {
  if (!isAdmin(viewer)) return deny;
  return getDb().$transaction(async (tx) => {
    const slide = await tx.heroSlide.findUnique({ where: { id }, select: { key: true } });
    if (!slide) return missing;
    await tx.heroSlide.update({ where: { id }, data: { ...input } });
    await audit(tx, viewer.id, "admin.slide.update", "heroSlide", id, { key: slide.key });
    return { ok: true };
  });
}

/* ---------- contact messages and audit log ---------- */

export async function listContactMessages(viewer: Viewer, page: number) {
  if (!isAdmin(viewer)) return null;
  const [total, rows] = await Promise.all([
    getDb().contactMessage.count(),
    getDb().contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return { total, rows, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function listAuditLog(
  viewer: Viewer,
  filter: { action: string; actor: string },
  page: number,
) {
  if (!isAdmin(viewer)) return null;
  const where: Prisma.AuditLogWhereInput = {
    ...(filter.action ? { action: { startsWith: filter.action } } : {}),
    ...(filter.actor
      ? { actor: { email: { contains: filter.actor.trim(), mode: "insensitive" } } }
      : {}),
  };
  const [total, rows, actions] = await Promise.all([
    getDb().auditLog.count({ where }),
    getDb().auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { actor: { select: { name: true, email: true } } },
    }),
    getDb().auditLog.findMany({ distinct: ["action"], select: { action: true } }),
  ]);
  return {
    total,
    rows,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    actions: actions.map((row) => row.action).sort(),
  };
}

/** Writes a settings change to the audit log (the settings service has no viewer). */
export async function auditSettings(viewer: Viewer, key: string) {
  await getDb().$transaction((tx) => audit(tx, viewer.id, "admin.settings.update", "setting", key));
}

export const localeList = routing.locales as readonly Locale[];
