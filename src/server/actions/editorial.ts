"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/navigation";
import { getCurrentUser } from "@/server/auth/session";
import { sendMail } from "@/server/mail";
import { statusChangedMail, toLocale } from "@/server/mail/templates";
import {
  addEditorNote,
  assignHandlingEditor,
  getAuthorContact,
  NOTE_MAX,
} from "@/server/services/editorial";
import { roundComments } from "@/server/services/revisions";
import {
  decisionStatuses,
  formatDecisionNo,
  noteRequired,
  submissionStatuses,
  type SubmissionStatus,
} from "@/server/services/submission-status";
import { changeSubmissionStatus } from "@/server/services/submissions";

export interface EditorActionState {
  status: "idle" | "error" | "success";
  /** Key in Editor.errors or Editor.done. */
  message?: string;
  version?: number;
}

function refresh(locale: string, id: string) {
  revalidatePath(`/${locale}${routes.editor}`);
  revalidatePath(`/${locale}${routes.editor}/${id}`);
}

export async function changeStatusAsEditor(
  state: EditorActionState,
  formData: FormData,
): Promise<EditorActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const locale = toLocale(String(formData.get("locale") ?? ""));
  const id = String(formData.get("id") ?? "");
  const to = String(formData.get("to") ?? "") as SubmissionStatus;
  const note = String(formData.get("note") ?? "").trim();
  if (!submissionStatuses.includes(to))
    return { status: "error", message: "chooseStatus", version };
  if (note.length > NOTE_MAX) return { status: "error", message: "tooLong", version };
  if (noteRequired.includes(to) && !note)
    return { status: "error", message: "noteRequired", version };

  const before = await getAuthorContact(id);
  const result = await changeSubmissionStatus(user, id, to, note);
  if (!result.ok) return { status: "error", message: result.error, version };

  const contact = before;
  // A decision sends the round's reviewer comments to the author with the editor's message.
  const reviews =
    contact && contact.status === "DECISION" && decisionStatuses.includes(to)
      ? await roundComments(id, contact.round)
      : [];
  if (contact) {
    try {
      const mailLocale = toLocale(contact.author.locale);
      await sendMail(
        statusChangedMail(contact.author.email, mailLocale, {
          manuscriptNo: contact.manuscriptNo,
          title: contact.title,
          status: to,
          note,
          submissionId: id,
          reviews,
          decisionNo:
            to === "REJECTED" && contact.manuscriptNo
              ? formatDecisionNo(contact.manuscriptNo, contact.round)
              : null,
        }),
      );
    } catch (error) {
      // The status has changed; the author still sees it in their account.
      console.error("Status mail failed", error);
    }
  }
  refresh(locale, id);
  return { status: "success", message: "statusChanged", version };
}

export async function assignEditor(
  state: EditorActionState,
  formData: FormData,
): Promise<EditorActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const locale = toLocale(String(formData.get("locale") ?? ""));
  const id = String(formData.get("id") ?? "");
  const editorId = String(formData.get("editorId") ?? "") || null;
  const result = await assignHandlingEditor(user, id, editorId);
  if (!result.ok) return { status: "error", message: result.error, version };
  refresh(locale, id);
  return { status: "success", message: editorId ? "assigned" : "unassigned", version };
}

export async function addNote(
  state: EditorActionState,
  formData: FormData,
): Promise<EditorActionState> {
  const version = (state.version ?? 0) + 1;
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "signedOut", version };
  const locale = toLocale(String(formData.get("locale") ?? ""));
  const id = String(formData.get("id") ?? "");
  const result = await addEditorNote(user, id, String(formData.get("body") ?? ""));
  if (!result.ok) return { status: "error", message: result.error, version };
  refresh(locale, id);
  return { status: "success", message: "noteAdded", version };
}
