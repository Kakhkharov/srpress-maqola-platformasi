"use server";

import { redirect } from "next/navigation";
import { routes } from "@/config/navigation";
import { getCurrentUser } from "@/server/auth/session";
import { toLocale } from "@/server/mail/templates";
import { RESPONSE_MAX, submitRevision } from "@/server/services/revisions";
import { readUploads } from "@/server/uploads";
import { localeHref } from "@/i18n/paths";

export interface RevisionState {
  status: "idle" | "error";
  /** Key in Submission.errors. */
  message?: string;
  /** Field -> key in SubmitForm.errors. */
  errors?: Record<string, string>;
  response?: string;
  version?: number;
}

/** The author sends the revised manuscript; on success the page reopens with ?revised=<round>. */
export async function sendRevision(
  state: RevisionState,
  formData: FormData,
): Promise<RevisionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const id = String(formData.get("id") ?? "");
  const response = String(formData.get("response") ?? "").trim();
  const { uploads, errors } = await readUploads(formData);
  if (!response) errors.response = "required";
  else if (response.length > RESPONSE_MAX) errors.response = "tooLong";
  if (!errors["files.MANUSCRIPT"] && !uploads.some((upload) => upload.kind === "MANUSCRIPT")) {
    errors["files.MANUSCRIPT"] = "manuscriptRequired";
  }
  if (Object.keys(errors).length) {
    return { status: "error", message: "fixRevision", errors, response, version };
  }
  const result = await submitRevision(user, id, response, uploads);
  if (!result.ok) {
    return {
      status: "error",
      message: result.error === "manuscriptRequired" ? "fixRevision" : result.error,
      response,
      version,
    };
  }
  const locale = toLocale(String(formData.get("locale") ?? ""));
  redirect(localeHref(locale, `${routes.submissions}/${id}?revised=${result.round}`));
}
