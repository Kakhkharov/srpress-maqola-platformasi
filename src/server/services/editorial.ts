import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/server/db";
import { canEditJournal, isAdmin, type Viewer } from "./permissions";
import type { SubmissionStatus } from "./submission-status";

/**
 * The editorial office: the queue of submitted manuscripts in the journals a viewer edits,
 * one manuscript in full, handling-editor assignment and internal notes. Every function checks
 * the journal role; drafts are never visible here.
 */
export const editorStages = {
  new: ["SUBMITTED"],
  screening: ["SCREENING"],
  review: ["IN_REVIEW"],
  decision: ["DECISION"],
  revision: ["REVISION_REQUESTED"],
  accepted: ["ACCEPTED", "PRODUCTION"],
  closed: ["PUBLISHED", "REJECTED", "WITHDRAWN"],
} as const satisfies Record<string, readonly SubmissionStatus[]>;

export type EditorStage = keyof typeof editorStages;
export const editorStageKeys = Object.keys(editorStages) as EditorStage[];
const activeStatuses = editorStageKeys
  .filter((stage) => stage !== "closed")
  .flatMap((stage) => editorStages[stage]);

export const queueSorts = ["newest", "oldest", "updated"] as const;
export type QueueSort = (typeof queueSorts)[number];

export const QUEUE_PAGE_SIZE = 20;

/** Journals whose manuscripts the viewer handles (all journals for administrators). */
export async function editableJournals(viewer: Viewer) {
  const journals = await getDb().journal.findMany({
    select: { id: true, slug: true, shortName: true, title: true },
    orderBy: { sortOrder: "asc" },
  });
  return journals.filter((journal) => canEditJournal(viewer, journal.id));
}

export function isEditor(viewer: Viewer) {
  return (
    isAdmin(viewer) ||
    viewer.memberships.some((m) => m.role === "EDITOR" || m.role === "CHIEF_EDITOR")
  );
}

/** Chief editors and administrators assign any journal editor; editors only themselves. */
export function canAssignOthers(viewer: Viewer, journalId: string) {
  return (
    isAdmin(viewer) ||
    viewer.memberships.some((m) => m.journalId === journalId && m.role === "CHIEF_EDITOR")
  );
}

export interface QueueOptions {
  journal?: string;
  stage?: EditorStage;
  mine?: boolean;
  q?: string;
  sort?: QueueSort;
  page?: number;
}

async function queueWhere(viewer: Viewer, options: QueueOptions) {
  const journals = await editableJournals(viewer);
  const ids = journals
    .filter((journal) => !options.journal || journal.slug === options.journal)
    .map((journal) => journal.id);
  const q = options.q?.trim();
  const where: Prisma.SubmissionWhereInput = {
    journalId: { in: ids },
    // Conflict of interest: nobody handles their own manuscript.
    authorId: { not: viewer.id },
    status: { in: [...(options.stage ? editorStages[options.stage] : activeStatuses)] },
    ...(options.mine ? { handlingEditorId: viewer.id } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { manuscriptNo: { contains: q, mode: "insensitive" } },
            { authors: { some: { lastName: { contains: q, mode: "insensitive" } } } },
          ],
        }
      : {}),
  };
  return { where, journals };
}

export async function listQueue(viewer: Viewer, options: QueueOptions = {}) {
  const { where, journals } = await queueWhere(viewer, options);
  const db = getDb();
  const total = await db.submission.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / QUEUE_PAGE_SIZE));
  const page = Math.min(Math.max(1, options.page ?? 1), pageCount);
  const orderBy: Prisma.SubmissionOrderByWithRelationInput[] =
    options.sort === "oldest"
      ? [{ submittedAt: "asc" }, { id: "asc" }]
      : options.sort === "updated"
        ? [{ updatedAt: "desc" }, { id: "desc" }]
        : [{ submittedAt: "desc" }, { id: "desc" }];
  const items = await db.submission.findMany({
    where,
    orderBy,
    skip: (page - 1) * QUEUE_PAGE_SIZE,
    take: QUEUE_PAGE_SIZE,
    select: {
      id: true,
      manuscriptNo: true,
      title: true,
      status: true,
      submittedAt: true,
      updatedAt: true,
      journal: { select: { shortName: true } },
      handlingEditor: { select: { firstName: true, lastName: true } },
      authors: { where: { order: 0 }, select: { firstName: true, lastName: true } },
    },
  });
  return { items, total, page, pageCount, journals };
}

/** Manuscripts per stage, for the queue tabs (same journal / mine / search filters). */
export async function countQueue(viewer: Viewer, options: Omit<QueueOptions, "stage">) {
  const { where } = await queueWhere(viewer, options);
  const rows = await getDb().submission.groupBy({
    by: ["status"],
    where: { ...where, status: { not: "DRAFT" } },
    _count: { _all: true },
  });
  const counts = Object.fromEntries(editorStageKeys.map((stage) => [stage, 0])) as Record<
    EditorStage,
    number
  >;
  for (const row of rows) {
    const stage = editorStageKeys.find((key) =>
      (editorStages[key] as readonly string[]).includes(row.status),
    );
    if (stage) counts[stage] += row._count._all;
  }
  return counts;
}

const person = { select: { id: true, firstName: true, lastName: true, email: true } } as const;

/** One manuscript with everything the editor needs, or null when the viewer may not see it. */
export async function getEditorSubmission(viewer: Viewer, id: string) {
  const row = await getDb().submission.findFirst({
    where: { id, status: { not: "DRAFT" } },
    include: {
      journal: { select: { id: true, slug: true, shortName: true, title: true } },
      author: { select: { id: true, firstName: true, lastName: true, email: true, locale: true } },
      handlingEditor: person,
      authors: { orderBy: { order: "asc" } },
      files: { orderBy: [{ kind: "asc" }, { version: "desc" }] },
      events: { orderBy: { createdAt: "asc" }, include: { actor: person } },
      notes: { orderBy: { createdAt: "asc" }, include: { author: person } },
      // The earlier rejection the author quoted (possibly in another journal of the platform).
      previousDecision: {
        select: {
          number: true,
          letter: true,
          createdAt: true,
          submission: {
            select: {
              manuscriptNo: true,
              title: true,
              journal: { select: { shortName: true, title: true } },
            },
          },
        },
      },
    },
  });
  if (!row || row.authorId === viewer.id || !canEditJournal(viewer, row.journalId)) return null;
  return row;
}

export type EditorSubmission = NonNullable<Awaited<ReturnType<typeof getEditorSubmission>>>;

/** People who may handle manuscripts of a journal (its editors and chief editors). */
export async function listJournalEditors(journalId: string, excludeId?: string) {
  const rows = await getDb().journalMembership.findMany({
    where: { journalId, role: { in: ["EDITOR", "CHIEF_EDITOR"] } },
    select: { user: person },
    orderBy: [{ user: { lastName: "asc" } }, { user: { firstName: "asc" } }],
  });
  const seen = new Set<string>();
  return rows
    .map((row) => row.user)
    .filter((user) => user.id !== excludeId && !seen.has(user.id) && seen.add(user.id));
}

export type EditorialError = "notFound" | "forbidden" | "notEditor" | "empty";

/** Sets or clears the handling editor; logs it and notifies the newly assigned editor. */
export async function assignHandlingEditor(
  viewer: Viewer,
  submissionId: string,
  editorId: string | null,
): Promise<{ ok: true } | { ok: false; error: EditorialError }> {
  const db = getDb();
  const submission = await db.submission.findFirst({
    where: { id: submissionId, status: { not: "DRAFT" } },
    select: {
      id: true,
      authorId: true,
      journalId: true,
      handlingEditorId: true,
      title: true,
      manuscriptNo: true,
    },
  });
  if (
    !submission ||
    submission.authorId === viewer.id ||
    !canEditJournal(viewer, submission.journalId)
  ) {
    return { ok: false, error: "notFound" };
  }
  if (!canAssignOthers(viewer, submission.journalId)) {
    // An editor may take an unassigned manuscript, or hand back their own.
    const takes = editorId === viewer.id && !submission.handlingEditorId;
    const releases = editorId === null && submission.handlingEditorId === viewer.id;
    if (!takes && !releases) return { ok: false, error: "forbidden" };
  }
  if (editorId === submission.authorId) return { ok: false, error: "notEditor" };
  if (editorId) {
    const eligible = await db.journalMembership.findFirst({
      where: {
        userId: editorId,
        journalId: submission.journalId,
        role: { in: ["EDITOR", "CHIEF_EDITOR"] },
      },
      select: { id: true },
    });
    if (!eligible) return { ok: false, error: "notEditor" };
  }
  if (editorId === submission.handlingEditorId) return { ok: true };

  await db.$transaction(async (tx) => {
    await tx.submission.update({
      where: { id: submission.id },
      data: { handlingEditorId: editorId },
    });
    await tx.auditLog.create({
      data: {
        actorId: viewer.id,
        action: "submission.assign-editor",
        entityType: "Submission",
        entityId: submission.id,
        data: { from: submission.handlingEditorId, to: editorId },
      },
    });
    if (editorId && editorId !== viewer.id) {
      await tx.notification.create({
        data: {
          userId: editorId,
          type: "editor-assigned",
          submissionId: submission.id,
          data: { title: submission.title, manuscriptNo: submission.manuscriptNo },
        },
      });
    }
  });
  return { ok: true };
}

export const NOTE_MAX = 4000;

/** Adds an internal note (editors only; the author never sees notes). */
export async function addEditorNote(
  viewer: Viewer,
  submissionId: string,
  body: string,
): Promise<{ ok: true } | { ok: false; error: EditorialError }> {
  const text = body.trim().slice(0, NOTE_MAX);
  if (!text) return { ok: false, error: "empty" };
  const db = getDb();
  const submission = await db.submission.findFirst({
    where: { id: submissionId, status: { not: "DRAFT" } },
    select: { id: true, authorId: true, journalId: true },
  });
  if (
    !submission ||
    submission.authorId === viewer.id ||
    !canEditJournal(viewer, submission.journalId)
  ) {
    return { ok: false, error: "notFound" };
  }
  await db.submissionNote.create({
    data: { submissionId: submission.id, authorId: viewer.id, body: text },
  });
  return { ok: true };
}

/** Address and language for mail to the manuscript's submitting author. */
export async function getAuthorContact(submissionId: string) {
  return getDb().submission.findUnique({
    where: { id: submissionId },
    select: {
      title: true,
      manuscriptNo: true,
      status: true,
      round: true,
      author: { select: { email: true, locale: true } },
    },
  });
}
