import { describe, expect, it } from "vitest";
import { applicationSchema, dateInputValue, parseDueDate, reviewSchema } from "@/lib/review-schema";

const now = new Date("2026-12-15T10:00:00");

describe("review due dates", () => {
  it("accepts tomorrow up to 90 days ahead, as the end of that day", () => {
    expect(parseDueDate("2026-12-16", now)?.getHours()).toBe(23);
    expect(parseDueDate(dateInputValue(90, now), now)).not.toBeNull();
  });

  it("rejects today, the past, too far ahead and malformed values", () => {
    expect(parseDueDate("2026-12-15", now)).toBeNull();
    expect(parseDueDate("2026-12-01", now)).toBeNull();
    expect(parseDueDate(dateInputValue(120, now), now)).toBeNull();
    expect(parseDueDate("16.12.2026", now)).toBeNull();
    expect(parseDueDate("2026-13-40", now)).toBeNull();
  });

  it("formats the default date for the date input", () => {
    expect(dateInputValue(21, now)).toBe("2027-01-05");
  });
});

describe("reviewer application", () => {
  const valid = {
    journals: ["agrar-tadqiqotlar"],
    degree: "PhD",
    expertise: "irrigation",
    cv: "Researcher",
    message: "",
    consent: true,
  };

  it("needs a journal, the required fields and the consent", () => {
    expect(applicationSchema.safeParse(valid).success).toBe(true);
    const result = applicationSchema.safeParse({ ...valid, journals: [], cv: " ", consent: false });
    expect(result.success).toBe(false);
    const paths = result.error!.issues.map((issue) => issue.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["journals", "cv", "consent"]));
  });
});

describe("review", () => {
  it("needs a recommendation and at least 50 characters for the author", () => {
    const comments = "x".repeat(50);
    expect(
      reviewSchema.safeParse({ recommendation: "ACCEPT", commentsToAuthor: comments }).success,
    ).toBe(true);
    expect(
      reviewSchema.safeParse({ recommendation: "MAYBE", commentsToAuthor: comments }).success,
    ).toBe(false);
    const short = reviewSchema.safeParse({
      recommendation: "REJECT",
      commentsToAuthor: "Too short",
    });
    expect(short.error?.issues[0].message).toBe("commentsShort");
  });
});
