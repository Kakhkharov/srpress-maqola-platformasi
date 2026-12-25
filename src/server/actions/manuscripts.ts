"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { routes } from "@/config/navigation";
import {
  draftSchema,
  readSubmissionForm,
  submissionErrors,
  submitSchema,
  type SubmissionInput,
} from "@/lib/submission-schema";
import { getCurrentUser } from "@/server/auth/session";
import { readUploads } from "@/server/uploads";
import { getJournal } from "@/server/content";
import { sendMail } from "@/server/mail";
import { submissionReceivedMail, toLocale } from "@/server/mail/templates";
import {
  deleteDraft,
  saveDraft,
  submitDraft,
  type StoredFileView,
} from "@/server/services/manuscripts";
import { localeHref } from "@/i18n/paths";

export interface ManuscriptState {
  status: "idle" | "error" | "saved";
  /** Set once the draft exists, so the next save updates it. */
  id?: string;
  values?: SubmissionInput;
  files?: StoredFileView[];
  errors?: Record<string, string>;
  /** Key in SubmitForm.errors or SubmitForm.notices for the message above the buttons. */
  message?: string;
  /** Changes on every answer, so the form re-renders with the returned values. */
  version?: number;
}

/**
 * Saves the form as a draft and, when the author pressed "Submit", submits it. The draft is
 * saved even when submission fails validation, so uploaded files are never lost.
 */
export async function saveManuscript(
  state: ManuscriptState,
  formData: FormData,
): Promise<ManuscriptState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { ...state, status: "error", message: "signedOut", version };
  const locale = toLocale(String(formData.get("locale") ?? ""));
  const intent = formData.get("intent") === "submit" ? "submit" : "draft";
  const input = readSubmissionForm(formData);
  const id = String(formData.get("id") ?? "") || state.id || undefined;
  const removeFileIds = formData.getAll("removeFile").map(String);

  const draft = draftSchema.safeParse(input);
  const uploaded = await readUploads(formData);
  if (!draft.success || Object.keys(uploaded.errors).length) {
    return {
      ...state,
      status: "error",
      values: input,
      errors: { ...(draft.success ? {} : submissionErrors(draft.error)), ...uploaded.errors },
      message: "fixErrors",
      version,
    };
  }

  const saved = await saveDraft(user, {
    id,
    values: draft.data,
    uploads: uploaded.uploads,
    removeFileIds,
  });
  if (!saved.ok) {
    const errors: Record<string, string> =
      saved.error === "journal"
        ? { journal: "required" }
        : saved.error === "tooManyFiles"
          ? { files: "tooManyFiles" }
          : saved.error === "previousDecision"
            ? { previousDecision: "previousDecision" }
            : {};
    return {
      ...state,
      status: "error",
      values: input,
      errors,
      message: saved.error === "notFound" ? "notFound" : "fixErrors",
      version,
    };
  }
  const next: ManuscriptState = {
    id: saved.id,
    values: input,
    files: saved.files,
    version,
    status: "saved",
  };
  revalidatePath(`/${locale}${routes.submissions}`);

  if (intent === "draft") return { ...next, message: "draftSaved" };

  const complete = submitSchema.safeParse(input);
  const errors = complete.success ? {} : submissionErrors(complete.error);
  if (!saved.files.some((file) => file.kind === "MANUSCRIPT")) {
    errors["files.MANUSCRIPT"] = "manuscriptRequired";
  }
  if (Object.keys(errors).length) {
    return { ...next, status: "error", errors, message: "savedNotSubmitted" };
  }

  const submitted = await submitDraft(user, saved.id);
  if (!submitted.ok) {
    return {
      ...next,
      status: "error",
      errors:
        submitted.error === "manuscriptRequired"
          ? { "files.MANUSCRIPT": "manuscriptRequired" }
          : {},
      message: submitted.error === "manuscriptRequired" ? "savedNotSubmitted" : "notFound",
    };
  }

  const journal = await getJournal(locale, submitted.journalSlug);
  try {
    await sendMail(
      submissionReceivedMail(user.email, locale, {
        manuscriptNo: submitted.manuscriptNo,
        title: submitted.title,
        journal: journal?.title ?? submitted.journalSlug,
        submissionId: saved.id,
      }),
    );
  } catch (error) {
    // The manuscript is submitted; a mail outage must not undo that or hide the result.
    console.error("Submission confirmation mail failed", error);
  }
  redirect(localeHref(locale, `${routes.submissions}/${saved.id}?submitted=1`));
}

export interface DeleteDraftState {
  status: "idle" | "error";
  error?: "confirm" | "notFound";
}

export async function deleteManuscriptDraft(
  _state: DeleteDraftState,
  formData: FormData,
): Promise<DeleteDraftState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", error: "notFound" };
  if (formData.get("confirm") !== "on") return { status: "error", error: "confirm" };
  const locale = toLocale(String(formData.get("locale") ?? ""));
  const deleted = await deleteDraft(user, String(formData.get("id") ?? ""));
  if (!deleted) return { status: "error", error: "notFound" };
  revalidatePath(`/${locale}${routes.submissions}`);
  redirect(localeHref(locale, `${routes.submissions}?group=drafts&deleted=1`));
}
