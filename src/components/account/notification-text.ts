import { routes } from "@/config/navigation";
import type { StatusNotificationData } from "@/server/services/submissions";

type Translate = (key: string, values?: Record<string, string>) => string;

/** The sentence for one notification, in the reader's language. */
export function notificationText(
  t: Translate,
  status: Translate,
  type: string,
  data: unknown,
): string {
  if (type === "status-changed") {
    const value = data as StatusNotificationData;
    return t("statusChanged", {
      title: value.title,
      no: value.manuscriptNo ?? t("noNumber"),
      status: status(value.toStatus),
    });
  }
  if (type === "editor-assigned") {
    const value = data as { title: string; manuscriptNo: string | null };
    return t("editorAssigned", { title: value.title, no: value.manuscriptNo ?? t("noNumber") });
  }
  const keys = {
    "review-invited": "reviewInvited",
    "review-submitted": "reviewSubmitted",
    "revision-submitted": "revisionSubmitted",
    "review-overdue": "reviewOverdue",
  } as const;
  if (type in keys) {
    const value = data as { title: string; manuscriptNo: string | null };
    return t(keys[type as keyof typeof keys], {
      title: value.title,
      no: value.manuscriptNo ?? t("noNumber"),
    });
  }
  return type;
}

/** Where a notification leads (editors to the editorial page, reviewers to the review). */
export function notificationHref(item: {
  type: string;
  submissionId: string | null;
  data: unknown;
}): string | null {
  if (item.type === "review-invited") {
    const id = (item.data as { assignmentId?: string }).assignmentId;
    return id ? `${routes.reviewer}/${id}` : routes.reviewer;
  }
  if (!item.submissionId) return null;
  const editorTypes = [
    "editor-assigned",
    "review-submitted",
    "revision-submitted",
    "review-overdue",
  ];
  if (editorTypes.includes(item.type)) {
    return `${routes.editor}/${item.submissionId}`;
  }
  return `${routes.submissions}/${item.submissionId}`;
}
