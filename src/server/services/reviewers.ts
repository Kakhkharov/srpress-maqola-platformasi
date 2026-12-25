import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/server/db";
import { canAssignOthers, isEditor } from "./editorial";
import { isProducer } from "./production";
import { canEditJournal, hasJournalRole, isAdmin, type Viewer } from "./permissions";

/**
 * Reviewers: applications ("Become a reviewer"), invitations to review a manuscript and the
 * reviews themselves. A reviewer never sees who wrote the manuscript: every reviewer query
 * selects only anonymous fields.
 */
export const REVIEW_DAYS = 21;
export const recommendations = ["ACCEPT", "MINOR_REVISION", "MAJOR_REVISION", "REJECT"] as const;
export type Recommendation = (typeof recommendations)[number];

export function isReviewer(viewer: Viewer) {
  return viewer.memberships.some((m) => m.role === "REVIEWER");
}

/** Which extra account tabs the viewer gets. */
export function navRoles(viewer: Viewer) {
  return {
    editor: isEditor(viewer),
    reviewer: isReviewer(viewer),
    production: isProducer(viewer),
    admin: isAdmin(viewer),
  };
}

/* ---------- applications ---------- */

export interface ApplicationInput {
  journalIds: string[];
  degree: string;
  expertise: string;
  cv: string;
  message: string;
}

/** Journals for the application form; blocked where the user already reviews or has a pending application. */
export async function listApplyJournals(viewer: Viewer, locale: string) {
  const [journals, applications] = await Promise.all([
    getDb().journal.findMany({
      select: { id: true, slug: true, title: true },
      orderBy: { sortOrder: "asc" },
    }),
    getDb().reviewerApplication.findMany({
      where: { userId: viewer.id, status: "PENDING" },
      select: { journalId: true },
    }),
  ]);
  const pending = new Set(applications.map((a) => a.journalId));
  return journals.map((journal) => ({
    slug: journal.slug,
    title: (journal.title as Record<string, string>)[locale],
    blocked:
      pending.has(journal.id) ||
      viewer.memberships.some((m) => m.journalId === journal.id && m.role === "REVIEWER"),
  }));
}

/** Applications of the user, newest first (to show what is pending). */
export async function listMyApplications(userId: string) {
  return getDb().reviewerApplication.findMany({
    where: { userId },
    select: {
      id: true,
      status: true,
      createdAt: true,
      journal: { select: { id: true, slug: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Creates one pending application per chosen journal. Journals where the user already is a
 * reviewer or already has a pending application are skipped. Returns how many were created.
 */
export async function applyAsReviewer(viewer: Viewer, input: ApplicationInput) {
  const db = getDb();
  const journals = await db.journal.findMany({
    where: { id: { in: input.journalIds } },
    select: { id: true },
  });
  let created = 0;
  for (const { id: journalId } of journals) {
    if (hasJournalRole({ ...viewer, role: "USER" }, journalId, ["REVIEWER"])) continue;
    const existing = await db.reviewerApplication.findUnique({
      where: { userId_journalId: { userId: viewer.id, journalId } },
      select: { status: true },
    });
    if (existing?.status === "PENDING") continue;
    const data = {
      degree: input.degree,
      expertise: input.expertise,
      cv: input.cv,
      message: input.message || null,
      status: "PENDING" as const,
      decidedById: null,
      decidedAt: null,
    };
    await db.reviewerApplication.upsert({
      where: { userId_journalId: { userId: viewer.id, journalId } },
      create: { ...data, userId: viewer.id, journalId },
      update: data,
    });
    created++;
  }
  return created;
}

/** Chief editors (of any journal) and admins decide on reviewer applications. */
export function canDecideApplications(viewer: Viewer) {
  return isAdmin(viewer) || viewer.memberships.some((m) => m.role === "CHIEF_EDITOR");
}

/** Pending applications for the journals the viewer may decide on (chief editors, admins). */
export async function listPendingApplications(viewer: Viewer) {
  const rows = await getDb().reviewerApplication.findMany({
    where: { status: "PENDING" },
    include: {
      user: {
        select: { firstName: true, lastName: true, email: true, institution: true, country: true },
      },
      journal: { select: { id: true, slug: true, title: true, shortName: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return rows.filter((row) => canAssignOthers(viewer, row.journalId));
}

/** Approves (adds the REVIEWER role) or rejects an application. */
export async function decideApplication(
  viewer: Viewer,
  applicationId: string,
  approve: boolean,
): Promise<
  | { ok: true; email: string; locale: string | null; journalTitle: unknown }
  | { ok: false; error: "notFound" }
> {
  const db = getDb();
  const application = await db.reviewerApplication.findUnique({
    where: { id: applicationId },
    include: {
      user: { select: { id: true, email: true, locale: true } },
      journal: { select: { title: true } },
    },
  });
  if (!application || application.status !== "PENDING") return { ok: false, error: "notFound" };
  if (!canAssignOthers(viewer, application.journalId)) return { ok: false, error: "notFound" };
  await db.$transaction(async (tx) => {
    await tx.reviewerApplication.update({
      where: { id: application.id },
      data: {
        status: approve ? "APPROVED" : "REJECTED",
        decidedById: viewer.id,
        decidedAt: new Date(),
      },
    });
    if (approve) {
      await tx.journalMembership.upsert({
        where: {
          userId_journalId_role: {
            userId: application.userId,
            journalId: application.journalId,
            role: "REVIEWER",
          },
        },
        create: { userId: application.userId, journalId: application.journalId, role: "REVIEWER" },
        update: {},
      });
    }
    await tx.auditLog.create({
      data: {
        actorId: viewer.id,
        action: approve ? "reviewer.approve" : "reviewer.reject",
        entityType: "ReviewerApplication",
        entityId: application.id,
        data: { userId: application.userId, journalId: application.journalId },
      },
    });
  });
  return {
    ok: true,
    email: application.user.email,
    locale: application.user.locale,
    journalTitle: application.journal.title,
  };
}

/* ---------- invitations (editor side) ---------- */

/**
 * Reviewers of the manuscript's journal who may be invited: not the submitting author, not a
 * listed co-author (by email), not the viewer, not already invited in this round.
 */
export async function listInvitableReviewers(viewer: Viewer, submissionId: string) {
  const db = getDb();
  const submission = await db.submission.findUnique({
    where: { id: submissionId },
    select: {
      journalId: true,
      authorId: true,
      round: true,
      authors: { select: { email: true } },
      reviewAssignments: { select: { reviewerId: true, status: true, round: true } },
    },
  });
  if (!submission || !canEditJournal(viewer, submission.journalId)) return [];
  const coAuthors = new Set(submission.authors.map((author) => author.email.toLowerCase()));
  const taken = new Set(
    submission.reviewAssignments
      .filter((r) => r.round === submission.round && r.status !== "CANCELLED")
      .map((r) => r.reviewerId),
  );
  const rows = await db.journalMembership.findMany({
    where: { journalId: submission.journalId, role: "REVIEWER" },
    select: {
      user: {
        select: { id: true, firstName: true, lastName: true, email: true, institution: true },
      },
    },
    orderBy: [{ user: { lastName: "asc" } }],
  });
  return rows
    .map((row) => row.user)
    .filter(
      (user) =>
        user.id !== submission.authorId &&
        user.id !== viewer.id &&
        !coAuthors.has(user.email.toLowerCase()) &&
        !taken.has(user.id),
    );
}

export type ReviewError =
  | "notFound"
  | "notReviewer"
  | "notInReview"
  | "already"
  | "notInvited"
  | "notAccepted"
  | "conflict";

/** Invites a journal reviewer; the manuscript must be in review. */
export async function inviteReviewer(
  viewer: Viewer,
  submissionId: string,
  reviewerId: string,
  dueAt: Date,
): Promise<{ ok: true; assignmentId: string } | { ok: false; error: ReviewError }> {
  const db = getDb();
  const submission = await db.submission.findUnique({
    where: { id: submissionId },
    select: {
      id: true,
      journalId: true,
      authorId: true,
      status: true,
      title: true,
      manuscriptNo: true,
      round: true,
    },
  });
  if (
    !submission ||
    submission.authorId === viewer.id ||
    !canEditJournal(viewer, submission.journalId)
  ) {
    return { ok: false, error: "notFound" };
  }
  if (submission.status !== "IN_REVIEW") return { ok: false, error: "notInReview" };
  const allowed = await listInvitableReviewers(viewer, submissionId);
  if (!allowed.some((user) => user.id === reviewerId)) {
    const existing = await db.reviewAssignment.findFirst({
      where: { submissionId, reviewerId, round: submission.round, status: { not: "CANCELLED" } },
      select: { id: true },
    });
    return { ok: false, error: existing ? "already" : "notReviewer" };
  }
  const round = submission.round;
  const assignment = await db.$transaction(async (tx) => {
    // A cancelled invitation of the same round is reopened instead of duplicated.
    const row = await tx.reviewAssignment.upsert({
      where: { submissionId_reviewerId_round: { submissionId, reviewerId, round } },
      create: { submissionId, reviewerId, invitedById: viewer.id, dueAt, round },
      update: {
        status: "INVITED",
        invitedById: viewer.id,
        dueAt,
        respondedAt: null,
        declineReason: null,
        remindedAt: null,
        overdueAt: null,
      },
      select: { id: true },
    });
    await tx.notification.create({
      data: {
        userId: reviewerId,
        type: "review-invited",
        data: {
          title: submission.title,
          manuscriptNo: submission.manuscriptNo,
          assignmentId: row.id,
        },
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: viewer.id,
        action: "review.invite",
        entityType: "Submission",
        entityId: submissionId,
        data: { reviewerId, assignmentId: row.id },
      },
    });
    return row;
  });
  return { ok: true, assignmentId: assignment.id };
}

/** Withdraws an invitation that has not been answered or completed yet. */
export async function cancelInvitation(viewer: Viewer, assignmentId: string) {
  const db = getDb();
  const assignment = await db.reviewAssignment.findUnique({
    where: { id: assignmentId },
    select: { id: true, status: true, submission: { select: { id: true, journalId: true } } },
  });
  if (!assignment || !canEditJournal(viewer, assignment.submission.journalId)) return false;
  if (assignment.status !== "INVITED" && assignment.status !== "ACCEPTED") return false;
  await db.$transaction([
    db.reviewAssignment.update({ where: { id: assignment.id }, data: { status: "CANCELLED" } }),
    db.auditLog.create({
      data: {
        actorId: viewer.id,
        action: "review.cancel",
        entityType: "Submission",
        entityId: assignment.submission.id,
        data: { assignmentId },
      },
    }),
  ]);
  return true;
}

/** Assignments of a manuscript with the reviews, for its editors. */
export async function listAssignmentsForEditor(
  viewer: Viewer,
  submissionId: string,
  journalId: string,
) {
  if (!canEditJournal(viewer, journalId)) return [];
  return getDb().reviewAssignment.findMany({
    where: { submissionId },
    include: { reviewer: { select: { firstName: true, lastName: true, email: true } } },
    orderBy: [{ round: "desc" }, { createdAt: "asc" }],
  });
}

/* ---------- the reviewer's side ---------- */

/** Only anonymous fields of the manuscript: no author, institution or email. */
const anonymousSubmission = {
  select: {
    id: true,
    manuscriptNo: true,
    title: true,
    abstract: true,
    articleType: true,
    researchArea: true,
    status: true,
    round: true,
    journal: { select: { title: true, shortName: true } },
    versions: {
      select: { round: true, response: true },
      orderBy: { round: "asc" },
    },
    files: {
      select: { id: true, kind: true, size: true, version: true },
      orderBy: [{ version: "desc" }, { kind: "asc" }],
    },
  },
} satisfies Prisma.SubmissionDefaultArgs;

export async function listMyReviews(reviewerId: string) {
  return getDb().reviewAssignment.findMany({
    where: { reviewerId, status: { not: "CANCELLED" } },
    select: {
      id: true,
      status: true,
      dueAt: true,
      submittedAt: true,
      createdAt: true,
      submission: {
        select: { manuscriptNo: true, title: true, journal: { select: { shortName: true } } },
      },
    },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getMyReview(reviewerId: string, assignmentId: string) {
  const row = await getDb().reviewAssignment.findFirst({
    where: { id: assignmentId, reviewerId, status: { not: "CANCELLED" } },
    select: {
      id: true,
      status: true,
      dueAt: true,
      round: true,
      respondedAt: true,
      recommendation: true,
      commentsToAuthor: true,
      commentsToEditor: true,
      submittedAt: true,
      submission: anonymousSubmission,
    },
  });
  if (!row) return null;
  // Files are visible once the invitation is accepted.
  const showFiles = row.status === "ACCEPTED" || row.status === "SUBMITTED";
  return {
    ...row,
    submission: { ...row.submission, files: showFiles ? row.submission.files : [] },
  };
}

export type MyReview = NonNullable<Awaited<ReturnType<typeof getMyReview>>>;

/** Accept or decline an invitation. */
export async function respondToInvitation(
  reviewerId: string,
  assignmentId: string,
  accept: boolean,
  reason?: string,
): Promise<{ ok: true } | { ok: false; error: ReviewError }> {
  const db = getDb();
  const row = await db.reviewAssignment.findFirst({
    where: { id: assignmentId, reviewerId },
    select: { id: true, status: true, submissionId: true },
  });
  if (!row) return { ok: false, error: "notFound" };
  if (row.status !== "INVITED") return { ok: false, error: "notInvited" };
  await db.$transaction([
    db.reviewAssignment.update({
      where: { id: row.id },
      data: {
        status: accept ? "ACCEPTED" : "DECLINED",
        respondedAt: new Date(),
        declineReason: accept ? null : reason?.trim().slice(0, 1000) || null,
      },
    }),
    db.auditLog.create({
      data: {
        actorId: reviewerId,
        action: accept ? "review.accept" : "review.decline",
        entityType: "Submission",
        entityId: row.submissionId,
        data: { assignmentId },
      },
    }),
  ]);
  return { ok: true };
}

/** Submits the review; the inviting editor (or the handling editor) is notified. */
export async function submitReview(
  reviewerId: string,
  assignmentId: string,
  review: { recommendation: Recommendation; commentsToAuthor: string; commentsToEditor: string },
): Promise<{ ok: true } | { ok: false; error: ReviewError }> {
  const db = getDb();
  const row = await db.reviewAssignment.findFirst({
    where: { id: assignmentId, reviewerId },
    select: {
      id: true,
      status: true,
      invitedById: true,
      round: true,
      submission: {
        select: {
          id: true,
          title: true,
          manuscriptNo: true,
          handlingEditorId: true,
          status: true,
          round: true,
        },
      },
    },
  });
  if (!row) return { ok: false, error: "notFound" };
  if (row.status !== "ACCEPTED") return { ok: false, error: "notAccepted" };
  // A review of an earlier round can no longer be sent once that round has been decided.
  if (row.submission.status !== "IN_REVIEW" || row.round !== row.submission.round) {
    return { ok: false, error: "notInReview" };
  }
  const notify = new Set(
    [row.submission.handlingEditorId, row.invitedById].filter((id): id is string => Boolean(id)),
  );
  await db.$transaction(async (tx) => {
    await tx.reviewAssignment.update({
      where: { id: row.id },
      data: {
        status: "SUBMITTED",
        recommendation: review.recommendation,
        commentsToAuthor: review.commentsToAuthor,
        commentsToEditor: review.commentsToEditor || null,
        submittedAt: new Date(),
      },
    });
    for (const userId of notify) {
      await tx.notification.create({
        data: {
          userId,
          type: "review-submitted",
          submissionId: row.submission.id,
          data: { title: row.submission.title, manuscriptNo: row.submission.manuscriptNo },
        },
      });
    }
    await tx.auditLog.create({
      data: {
        actorId: reviewerId,
        action: "review.submit",
        entityType: "Submission",
        entityId: row.submission.id,
        data: { assignmentId, recommendation: review.recommendation },
      },
    });
  });
  return { ok: true };
}

/** Whether the viewer reviews this manuscript and has accepted (file access for reviewers). */
export async function reviewsSubmission(viewer: Viewer, submissionId: string) {
  if (isAdmin(viewer)) return true;
  const row = await getDb().reviewAssignment.findFirst({
    where: { submissionId, reviewerId: viewer.id, status: { in: ["ACCEPTED", "SUBMITTED"] } },
    select: { id: true },
  });
  return Boolean(row);
}
