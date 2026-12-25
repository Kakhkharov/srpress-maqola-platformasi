import { z } from "zod";

/** Validation for reviewer applications, invitations and reviews. Messages are Reviews.errors keys. */
export const REVIEW_COMMENT_MIN = 50;
export const REVIEW_COMMENT_MAX = 10000;
export const MAX_DUE_DAYS = 90;

const text = (max: number) => z.string().trim().max(max, "tooLong");
const required = (max: number) => text(max).min(1, "required");

export const applicationSchema = z.object({
  journals: z.array(z.string()).min(1, "chooseJournal"),
  degree: required(200),
  expertise: required(1000),
  cv: required(5000),
  message: text(2000).default(""),
  consent: z.literal(true, "consent"),
});

export const reviewSchema = z.object({
  recommendation: z.enum(["ACCEPT", "MINOR_REVISION", "MAJOR_REVISION", "REJECT"], "required"),
  commentsToAuthor: required(REVIEW_COMMENT_MAX).min(REVIEW_COMMENT_MIN, "commentsShort"),
  commentsToEditor: text(5000).default(""),
});

/** A due date (yyyy-mm-dd) from tomorrow up to MAX_DUE_DAYS ahead; returns the end of that day. */
export function parseDueDate(value: string, now = new Date()): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const due = new Date(`${value}T23:59:59`);
  if (Number.isNaN(due.getTime())) return null;
  const days = (due.getTime() - now.getTime()) / 86_400_000;
  return days > 1 && days <= MAX_DUE_DAYS + 1 ? due : null;
}

/** yyyy-mm-dd of `now` plus `days`, for the date input's default value. */
export function dateInputValue(days: number, now = new Date()) {
  const date = new Date(now.getTime() + days * 86_400_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function firstErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
  return errors;
}
