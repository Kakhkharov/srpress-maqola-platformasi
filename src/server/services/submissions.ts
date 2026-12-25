import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/server/db";
import { canEditJournal, canProduceForJournal, isAdmin, type Viewer } from "./permissions";
import {
  formatManuscriptNo,
  statusGroups,
  decisionStatuses,
  formatDecisionNo,
  transitionActor,
  type StatusGroup,
  type SubmissionStatus,
} from "./submission-status";

/**
 * Manuscripts as their author sees them, and the one place where a status changes.
 * Every author query filters by authorId, so an author never reads another author's records.
 */
export interface SubmissionSummary {
  id: string;
  manuscriptNo: string | null;
  title: string;
  status: SubmissionStatus;
  journalSlug: string;
  journalShortName: string;
  articleType: string;
  submittedAt: Date | null;
  updatedAt: Date;
}

const summarySelect = {
  id: true,
  manuscriptNo: true,
  title: true,
  status: true,
  articleType: true,
  submittedAt: true,
  updatedAt: true,
  journal: { select: { slug: true, shortName: true } },
} satisfies Prisma.SubmissionSelect;

type SummaryRow = Prisma.SubmissionGetPayload<{ select: typeof summarySelect }>;

function toSummary(row: SummaryRow): SubmissionSummary {
  return {
    id: row.id,
    manuscriptNo: row.manuscriptNo,
    title: row.title,
    status: row.status,
    journalSlug: row.journal.slug,
    journalShortName: row.journal.shortName,
    articleType: row.articleType,
    submittedAt: row.submittedAt,
    updatedAt: row.updatedAt,
  };
}

export const HISTORY_PAGE_SIZE = 10;

export async function listMySubmissions(
  authorId: string,
  options: { group?: StatusGroup; page?: number; pageSize?: number } = {},
) {
  const pageSize = options.pageSize ?? HISTORY_PAGE_SIZE;
  const where: Prisma.SubmissionWhereInput = {
    authorId,
    ...(options.group ? { status: { in: [...statusGroups[options.group]] } } : {}),
  };
  const db = getDb();
  const total = await db.submission.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, options.page ?? 1), pageCount);
  const rows = await db.submission.findMany({
    where,
    select: summarySelect,
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  });
  return { items: rows.map(toSummary), total, page, pageCount };
}

/** Number of manuscripts per dashboard group. */
export async function countMySubmissions(authorId: string): Promise<Record<StatusGroup, number>> {
  const rows = await getDb().submission.groupBy({
    by: ["status"],
    where: { authorId },
    _count: { _all: true },
  });
  const counts = Object.fromEntries(Object.keys(statusGroups).map((key) => [key, 0])) as Record<
    StatusGroup,
    number
  >;
  for (const row of rows) {
    for (const [group, statuses] of Object.entries(statusGroups) as [
      StatusGroup,
      readonly SubmissionStatus[],
    ][]) {
      if (statuses.includes(row.status)) counts[group] += row._count._all;
    }
  }
  return counts;
}

/** One manuscript with authors, files and history, or null when it is not the author's. */
export async function getMySubmission(authorId: string, id: string) {
  const row = await getDb().submission.findFirst({
    where: { id, authorId },
    include: {
      journal: { select: { slug: true, shortName: true, title: true } },
      authors: { orderBy: { order: "asc" } },
      files: { orderBy: [{ kind: "asc" }, { version: "desc" }] },
      events: { orderBy: { createdAt: "asc" } },
      article: { select: { articleNo: true, journal: { select: { slug: true } } } },
    },
  });
  return row;
}

export type SubmissionDetail = NonNullable<Awaited<ReturnType<typeof getMySubmission>>>;

/* ---------- notifications ---------- */

export interface StatusNotificationData {
  manuscriptNo: string | null;
  title: string;
  toStatus: SubmissionStatus;
  note?: string;
}

export async function listNotifications(
  userId: string,
  options: { unreadOnly?: boolean; take?: number } = {},
) {
  return getDb().notification.findMany({
    where: { userId, ...(options.unreadOnly ? { readAt: null } : {}) },
    orderBy: { createdAt: "desc" },
    take: options.take ?? 50,
  });
}

export async function countUnreadNotifications(userId: string) {
  return getDb().notification.count({ where: { userId, readAt: null } });
}

/** Marks the user's notifications as read (all, or the given ids). */
export async function markNotificationsRead(userId: string, ids?: string[]) {
  await getDb().notification.updateMany({
    where: { userId, readAt: null, ...(ids ? { id: { in: ids } } : {}) },
    data: { readAt: new Date() },
  });
}

/* ---------- status changes ---------- */

export type ChangeStatusError = "notFound" | "notAllowed" | "forbidden";

function actorAllowed(
  viewer: Viewer,
  submission: { authorId: string; journalId: string },
  required: "author" | "editor" | "production",
) {
  if (required === "author") return viewer.id === submission.authorId || isAdmin(viewer);
  // Conflict of interest: an editor never decides on their own manuscript.
  if (required === "editor") {
    return viewer.id !== submission.authorId && canEditJournal(viewer, submission.journalId);
  }
  // The same rule for production: nobody publishes their own manuscript.
  return viewer.id !== submission.authorId && canProduceForJournal(viewer, submission.journalId);
}

/**
 * Moves a manuscript to `to` if the workflow allows it and the viewer may make that move.
 * Writes the history entry and notifies the author when someone else made the change.
 */
export async function changeSubmissionStatus(
  viewer: Viewer,
  submissionId: string,
  to: SubmissionStatus,
  note?: string,
  /** Extra writes in the same transaction (for example the files of a revision). */
  extra?: (
    tx: Prisma.TransactionClient,
    submission: { id: string; round: number },
  ) => Promise<void>,
): Promise<{ ok: true } | { ok: false; error: ChangeStatusError }> {
  const db = getDb();
  return db.$transaction(async (tx) => {
    const submission = await tx.submission.findUnique({
      where: { id: submissionId },
      include: { journal: { select: { shortName: true } } },
    });
    if (!submission) return { ok: false, error: "notFound" } as const;
    const required = transitionActor(submission.status, to);
    if (!required) return { ok: false, error: "notAllowed" } as const;
    if (!actorAllowed(viewer, submission, required)) {
      // Do not reveal other authors' manuscripts.
      return {
        ok: false,
        error: viewer.id === submission.authorId ? "forbidden" : "notFound",
      } as const;
    }

    const now = new Date();
    const data: Prisma.SubmissionUpdateInput = { status: to };
    let manuscriptNo = submission.manuscriptNo;
    if (to === "SUBMITTED" && !manuscriptNo) {
      // Atomic increment: two submissions at the same moment never share a number.
      const { manuscriptSeq: sequence } = await tx.journal.update({
        where: { id: submission.journalId },
        data: { manuscriptSeq: { increment: 1 } },
        select: { manuscriptSeq: true },
      });
      manuscriptNo = formatManuscriptNo(submission.journal.shortName, now.getFullYear(), sequence);
      data.manuscriptNo = manuscriptNo;
      data.submittedAt = now;
    }
    if ((submission.status === "DECISION" && decisionStatuses.includes(to)) || to === "REJECTED") {
      // The decision closes the round; its letter and the round's reviews reach the author.
      // Rejections before review (desk rejections) are decisions too, so they get a number.
      await tx.decision.create({
        data: {
          number: manuscriptNo ? formatDecisionNo(manuscriptNo, submission.round) : null,
          submissionId: submission.id,
          round: submission.round,
          decision: to,
          letter: note?.trim() ?? "",
          editorId: viewer.id,
        },
      });
    }
    await tx.submission.update({ where: { id: submission.id }, data });
    if (extra) await extra(tx, submission);
    await tx.auditLog.create({
      data: {
        actorId: viewer.id,
        action: "submission.status",
        entityType: "Submission",
        entityId: submission.id,
        data: { from: submission.status, to },
      },
    });
    await tx.submissionEvent.create({
      data: {
        submissionId: submission.id,
        fromStatus: submission.status,
        toStatus: to,
        actorId: viewer.id,
        note: note?.trim() || null,
      },
    });
    const payload: StatusNotificationData = {
      manuscriptNo,
      title: submission.title,
      toStatus: to,
      ...(note?.trim() ? { note: note.trim() } : {}),
    };
    await tx.notification.create({
      data: {
        userId: submission.authorId,
        type: "status-changed",
        submissionId: submission.id,
        data: payload as unknown as Prisma.InputJsonValue,
        // The author's own moves are recorded but need no attention.
        readAt: viewer.id === submission.authorId ? now : null,
      },
    });
    return { ok: true } as const;
  });
}
