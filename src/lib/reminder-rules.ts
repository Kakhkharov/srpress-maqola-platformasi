/** When review reminders are due (Phase 12); pure, shared by the reminder job and the tests. */
export const ANSWER_DAYS = 3;
export const DUE_SOON_DAYS = 3;
const DAY = 86_400_000;

export type ReminderKind = "reviewReminder" | "reviewDueSoon" | "reviewOverdue";

/** What is due now for one assignment, or null. */
export function reminderDue(
  item: {
    status: "INVITED" | "ACCEPTED" | string;
    dueAt: Date;
    createdAt: Date;
    remindedAt: Date | null;
    overdueAt: Date | null;
  },
  now: Date,
): ReminderKind | null {
  const time = now.getTime();
  if (item.dueAt.getTime() < time) return item.overdueAt ? null : "reviewOverdue";
  if (item.status === "INVITED") {
    return !item.remindedAt && time - item.createdAt.getTime() >= ANSWER_DAYS * DAY
      ? "reviewReminder"
      : null;
  }
  const soon = item.dueAt.getTime() - time <= DUE_SOON_DAYS * DAY;
  const remindedForDue =
    item.remindedAt && item.remindedAt.getTime() >= item.dueAt.getTime() - DUE_SOON_DAYS * DAY;
  return soon && !remindedForDue ? "reviewDueSoon" : null;
}
