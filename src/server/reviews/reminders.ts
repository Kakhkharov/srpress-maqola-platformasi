import "server-only";
import { routes } from "@/config/navigation";
import { getDb } from "@/server/db";
import { sendMail } from "@/server/mail";
import { noticeMail, toLocale } from "@/server/mail/templates";
import { canEditJournal, type Viewer } from "@/server/services/permissions";
import { reminderDue, type ReminderKind } from "@/lib/reminder-rules";

/**
 * Review reminders (Phase 12). `sendReviewReminders` runs from `npm run reviews:remind`
 * (for example hourly from Windows Task Scheduler) and editors can send one by hand.
 *
 * - an invitation unanswered for ANSWER_DAYS: one reminder to answer;
 * - an accepted review due within DUE_SOON_DAYS: one reminder of the due date;
 * - a review past its due date: one overdue notice to the reviewer and a notification to the
 *   handling editor (or the inviting editor).
 * Only the current round of manuscripts under review counts.
 */

const openAssignment = {
  id: true,
  status: true,
  round: true,
  dueAt: true,
  createdAt: true,
  remindedAt: true,
  overdueAt: true,
  invitedById: true,
  reviewer: { select: { email: true, locale: true } },
  submission: {
    select: {
      id: true,
      title: true,
      manuscriptNo: true,
      status: true,
      round: true,
      journalId: true,
      handlingEditorId: true,
      journal: { select: { title: true } },
    },
  },
} as const;

type OpenAssignment = Awaited<ReturnType<typeof loadOpen>>[number];

async function loadOpen(where: object = {}) {
  return getDb().reviewAssignment.findMany({
    where: {
      status: { in: ["INVITED", "ACCEPTED"] },
      submission: { status: "IN_REVIEW" },
      ...where,
    },
    select: openAssignment,
  });
}

async function mailReviewer(item: OpenAssignment, kind: ReminderKind) {
  const locale = toLocale(item.reviewer.locale);
  await sendMail(
    noticeMail(
      item.reviewer.email,
      locale,
      kind,
      {
        title: item.submission.title,
        journal: (item.submission.journal.title as Record<string, string>)[locale],
        due: item.dueAt.toISOString().slice(0, 10),
      },
      `${routes.reviewer}/${item.id}`,
    ),
  );
}

/** Sends every reminder that is due; returns how many of each kind went out. */
export async function sendReviewReminders(now = new Date()) {
  const db = getDb();
  const counts = { reviewReminder: 0, reviewDueSoon: 0, reviewOverdue: 0 };
  for (const item of await loadOpen()) {
    if (item.round !== item.submission.round) continue;
    const kind = reminderDue(item, now);
    if (!kind) continue;
    try {
      await mailReviewer(item, kind);
    } catch (error) {
      console.error("Reminder mail failed", item.id, error);
      continue;
    }
    if (kind === "reviewOverdue") {
      const editors = new Set(
        [item.submission.handlingEditorId ?? item.invitedById].filter((id): id is string =>
          Boolean(id),
        ),
      );
      await db.$transaction([
        db.reviewAssignment.update({ where: { id: item.id }, data: { overdueAt: now } }),
        ...[...editors].map((userId) =>
          db.notification.create({
            data: {
              userId,
              type: "review-overdue",
              submissionId: item.submission.id,
              data: { title: item.submission.title, manuscriptNo: item.submission.manuscriptNo },
            },
          }),
        ),
      ]);
    } else {
      await db.reviewAssignment.update({ where: { id: item.id }, data: { remindedAt: now } });
    }
    counts[kind]++;
  }
  return counts;
}

/** An editor reminds one reviewer now (answer the invitation or send the review). */
export async function remindReviewer(viewer: Viewer, assignmentId: string): Promise<boolean> {
  const [item] = await loadOpen({ id: assignmentId });
  if (!item || !canEditJournal(viewer, item.submission.journalId)) return false;
  if (item.round !== item.submission.round) return false;
  const late = item.dueAt.getTime() < Date.now();
  await mailReviewer(
    item,
    late ? "reviewOverdue" : item.status === "INVITED" ? "reviewReminder" : "reviewDueSoon",
  );
  const now = new Date();
  await getDb().$transaction([
    getDb().reviewAssignment.update({ where: { id: item.id }, data: { remindedAt: now } }),
    getDb().auditLog.create({
      data: {
        actorId: viewer.id,
        action: "review.remind",
        entityType: "Submission",
        entityId: item.submission.id,
        data: { assignmentId },
      },
    }),
  ]);
  return true;
}
