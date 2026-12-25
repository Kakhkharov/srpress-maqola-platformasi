import { useTranslations } from "next-intl";
import { statusTone, type SubmissionStatus } from "@/server/services/submission-status";

const toneClass = {
  neutral: "bg-panel text-text-muted",
  info: "bg-info-bg text-navy",
  warning: "border border-accent bg-surface text-text",
  success: "bg-success-bg text-brand",
  danger: "border border-danger bg-surface text-danger",
} as const;

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const t = useTranslations("Submission.status");
  return (
    <span
      className={`inline-flex rounded-pill px-3 py-1 text-meta whitespace-nowrap ${toneClass[statusTone(status)]}`}
    >
      {t(status)}
    </span>
  );
}
