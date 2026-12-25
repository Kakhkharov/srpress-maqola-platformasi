"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { DoneKey } from "@/components/reviewers/done-notice";
import { routes } from "@/config/navigation";
import { applicationSchema, firstErrors, parseDueDate, reviewSchema } from "@/lib/review-schema";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { sendMail } from "@/server/mail";
import { noticeMail, toLocale } from "@/server/mail/templates";
import { remindReviewer } from "@/server/reviews/reminders";
import {
  applyAsReviewer,
  cancelInvitation,
  decideApplication,
  inviteReviewer,
  respondToInvitation,
  submitReview,
} from "@/server/services/reviewers";
import { localeHref } from "@/i18n/paths";

export interface ReviewActionState {
  status: "idle" | "error" | "success";
  /** Key in Reviews.errors or Reviews.done. */
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string | string[]>;
  version?: number;
}

/**
 * Actions whose form disappears once they succeed (the list item or the invitation is gone)
 * redirect back with ?done=<key>, and the page shows the result.
 */
function done(formData: FormData, path: string, key: DoneKey): never {
  redirect(localeHref(toLocale(str(formData, "locale")), `${path}?done=${key}`));
}

const str = (formData: FormData, key: string) => String(formData.get(key) ?? "");

async function trySend(build: () => Promise<Parameters<typeof sendMail>[0] | null>) {
  try {
    const message = await build();
    if (message) await sendMail(message);
  } catch (error) {
    console.error("Reviewer mail failed", error);
  }
}

export async function applyReviewer(
  state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const input = {
    journals: formData.getAll("journal").map(String),
    degree: str(formData, "degree"),
    expertise: str(formData, "expertise"),
    cv: str(formData, "cv"),
    message: str(formData, "message"),
    consent: formData.get("consent") === "on",
  };
  const values = { ...input, consent: input.consent ? "on" : "" };
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: "fixErrors",
      errors: firstErrors(parsed.error),
      values,
      version,
    };
  }
  const journals = await getDb().journal.findMany({
    where: { slug: { in: parsed.data.journals } },
    select: { id: true },
  });
  const created = await applyAsReviewer(user, {
    journalIds: journals.map((journal) => journal.id),
    degree: parsed.data.degree,
    expertise: parsed.data.expertise,
    cv: parsed.data.cv,
    message: parsed.data.message,
  });
  if (!created) return { status: "error", message: "alreadyApplied", values, version };
  done(formData, routes.becomeReviewer, "applied");
}

export async function decideReviewerApplication(
  state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const approve = str(formData, "decision") === "approve";
  const result = await decideApplication(user, str(formData, "id"), approve);
  if (!result.ok) return { status: "error", message: result.error, version };
  const mailLocale = toLocale(result.locale);
  await trySend(async () =>
    noticeMail(
      result.email,
      mailLocale,
      approve ? "reviewerApproved" : "reviewerRejected",
      { journal: (result.journalTitle as Record<string, string>)[mailLocale] },
      approve ? routes.reviewer : routes.becomeReviewer,
    ),
  );
  done(formData, routes.reviewerApplications, approve ? "approved" : "rejected");
}

export async function inviteReviewerAction(
  state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const locale = toLocale(str(formData, "locale"));
  const submissionId = str(formData, "id");
  const reviewerId = str(formData, "reviewerId");
  if (!reviewerId) return { status: "error", message: "chooseReviewer", version };
  const due = parseDueDate(str(formData, "dueAt"));
  if (!due) return { status: "error", message: "dueDate", version };
  const result = await inviteReviewer(user, submissionId, reviewerId, due);
  if (!result.ok) return { status: "error", message: result.error, version };
  await trySend(async () => {
    const reviewer = await getDb().user.findUnique({
      where: { id: reviewerId },
      select: { email: true, locale: true },
    });
    const submission = await getDb().submission.findUnique({
      where: { id: submissionId },
      select: { title: true, journal: { select: { title: true } } },
    });
    if (!reviewer || !submission) return null;
    const mailLocale = toLocale(reviewer.locale);
    return noticeMail(
      reviewer.email,
      mailLocale,
      "reviewInvited",
      {
        title: submission.title,
        journal: (submission.journal.title as Record<string, string>)[mailLocale],
        due: due.toISOString().slice(0, 10),
      },
      `${routes.reviewer}/${result.assignmentId}`,
    );
  });
  revalidatePath(`/${locale}${routes.editor}/${submissionId}`);
  return { status: "success", message: "invited", version };
}

export async function cancelInvitationAction(
  state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const ok = await cancelInvitation(user, str(formData, "assignmentId"));
  if (!ok) return { status: "error", message: "notFound", version };
  done(formData, `${routes.editor}/${str(formData, "id")}`, "cancelled");
}

export async function remindReviewerAction(
  state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const ok = await remindReviewer(user, str(formData, "assignmentId"));
  if (!ok) return { status: "error", message: "notFound", version };
  revalidatePath(`/${toLocale(str(formData, "locale"))}${routes.editor}/${str(formData, "id")}`);
  return { status: "success", message: "reminded", version };
}

export async function respondInvitation(
  state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const accept = str(formData, "decision") === "accept";
  const id = str(formData, "id");
  const result = await respondToInvitation(user.id, id, accept, str(formData, "reason"));
  if (!result.ok) return { status: "error", message: result.error, version };
  done(formData, `${routes.reviewer}/${id}`, accept ? "accepted" : "declined");
}

export async function submitReviewAction(
  state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const input = {
    recommendation: str(formData, "recommendation"),
    commentsToAuthor: str(formData, "commentsToAuthor"),
    commentsToEditor: str(formData, "commentsToEditor"),
  };
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: "fixErrors",
      errors: firstErrors(parsed.error),
      values: input,
      version,
    };
  }
  const id = str(formData, "id");
  const result = await submitReview(user.id, id, parsed.data);
  if (!result.ok) return { status: "error", message: result.error, values: input, version };
  done(formData, `${routes.reviewer}/${id}`, "submitted");
}
