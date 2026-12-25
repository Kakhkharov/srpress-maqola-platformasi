import { describe, expect, it } from "vitest";
import { reminderDue } from "@/lib/reminder-rules";

const now = new Date("2026-12-15T12:00:00Z");
const days = (n: number) => new Date(now.getTime() + n * 86_400_000);
const base = { remindedAt: null, overdueAt: null };

describe("review reminders", () => {
  it("reminds an unanswered invitation once, after three days", () => {
    const invited = { ...base, status: "INVITED", createdAt: days(-1), dueAt: days(20) };
    expect(reminderDue(invited, now)).toBeNull();
    expect(reminderDue({ ...invited, createdAt: days(-3) }, now)).toBe("reviewReminder");
    expect(reminderDue({ ...invited, createdAt: days(-5), remindedAt: days(-1) }, now)).toBeNull();
  });

  it("reminds an accepted review three days before it is due, once", () => {
    const accepted = { ...base, status: "ACCEPTED", createdAt: days(-10), dueAt: days(5) };
    expect(reminderDue(accepted, now)).toBeNull();
    expect(reminderDue({ ...accepted, dueAt: days(2) }, now)).toBe("reviewDueSoon");
    // A reminder to answer the invitation earlier does not count as the due-date reminder.
    expect(reminderDue({ ...accepted, dueAt: days(2), remindedAt: days(-7) }, now)).toBe(
      "reviewDueSoon",
    );
    expect(reminderDue({ ...accepted, dueAt: days(2), remindedAt: days(-0.5) }, now)).toBeNull();
  });

  it("sends the overdue notice once", () => {
    const late = { ...base, status: "ACCEPTED", createdAt: days(-30), dueAt: days(-1) };
    expect(reminderDue(late, now)).toBe("reviewOverdue");
    expect(reminderDue({ ...late, overdueAt: days(-0.5) }, now)).toBeNull();
  });
});
