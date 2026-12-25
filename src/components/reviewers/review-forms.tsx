"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { SelectField, TextAreaField, TextField } from "@/components/forms/field";
import { buttonClasses } from "@/components/ui/button";
import { MAX_DUE_DAYS, REVIEW_COMMENT_MIN } from "@/lib/review-schema";
import {
  applyReviewer,
  cancelInvitationAction,
  decideReviewerApplication,
  inviteReviewerAction,
  remindReviewerAction,
  respondInvitation,
  submitReviewAction,
  type ReviewActionState,
} from "@/server/actions/reviewers";

const recommendationKeys = ["ACCEPT", "MINOR_REVISION", "MAJOR_REVISION", "REJECT"] as const;

function Message({ state }: { state: ReviewActionState }) {
  const t = useTranslations("Reviews");
  if (!state.message) return null;
  return state.status === "error" ? (
    <p role="alert" className="text-danger">
      {t(`errors.${state.message}`)}
    </p>
  ) : (
    <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
      {t(`done.${state.message}`)}
    </p>
  );
}

function Locale() {
  return <input type="hidden" name="locale" value={useLocale()} />;
}

function useFieldError(state: ReviewActionState) {
  const t = useTranslations("Reviews.errors");
  return (key: string) => (state.errors?.[key] ? t(state.errors[key]) : undefined);
}

function Check({
  id,
  name,
  value,
  label,
  defaultChecked,
  disabled,
}: {
  id: string;
  name: string;
  value?: string;
  label: React.ReactNode;
  defaultChecked?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        name={name}
        value={value}
        type="checkbox"
        defaultChecked={defaultChecked}
        disabled={disabled}
        className="mt-1 size-4 shrink-0 accent-brand"
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

/* ---------- "Become a reviewer" ---------- */

export function ApplyForm({
  journals,
}: {
  journals: { slug: string; title: string; blocked: boolean }[];
}) {
  const t = useTranslations("Reviews.apply");
  const [state, action, pending] = useActionState<ReviewActionState, FormData>(applyReviewer, {
    status: "idle",
  });
  const error = useFieldError(state);
  const value = (key: string) => {
    const v = state.values?.[key];
    return typeof v === "string" ? v : "";
  };
  const chosen = (slug: string) => {
    const v = state.values?.journals;
    return Array.isArray(v) && v.includes(slug);
  };
  return (
    <form action={action} noValidate className="flex flex-col gap-4" key={state.version}>
      <Locale />
      <fieldset
        className="flex flex-col gap-2"
        aria-describedby={error("journals") ? "apply-journals-error" : undefined}
      >
        <legend className="mb-2 text-button text-control-text">
          {t("journals")}{" "}
          <span aria-hidden="true" className="text-danger">
            *
          </span>
        </legend>
        {journals.map((journal) => (
          <Check
            key={journal.slug}
            id={`apply-${journal.slug}`}
            name="journal"
            value={journal.slug}
            defaultChecked={chosen(journal.slug)}
            disabled={journal.blocked}
            label={journal.blocked ? `${journal.title} (${t("alreadyReviewer")})` : journal.title}
          />
        ))}
        {error("journals") && (
          <p id="apply-journals-error" role="alert" className="text-meta text-danger">
            {error("journals")}
          </p>
        )}
      </fieldset>
      <TextField
        id="apply-degree"
        name="degree"
        label={t("degree")}
        placeholder={t("degreePlaceholder")}
        required
        defaultValue={value("degree")}
        error={error("degree")}
      />
      <TextField
        id="apply-expertise"
        name="expertise"
        label={t("expertise")}
        hint={t("expertiseHint")}
        required
        defaultValue={value("expertise")}
        error={error("expertise")}
      />
      <TextAreaField
        id="apply-cv"
        name="cv"
        label={t("cv")}
        hint={t("cvHint")}
        required
        rows={6}
        maxLength={5000}
        defaultValue={value("cv")}
        error={error("cv")}
      />
      <TextAreaField
        id="apply-message"
        name="message"
        label={t("message")}
        rows={3}
        maxLength={2000}
        defaultValue={value("message")}
        error={error("message")}
      />
      <Check
        id="apply-consent"
        name="consent"
        label={t("consent")}
        defaultChecked={value("consent") === "on"}
      />
      {error("consent") && (
        <p role="alert" className="text-meta text-danger">
          {error("consent")}
        </p>
      )}
      <Message state={state} />
      <div>
        <button type="submit" disabled={pending} className={`${buttonClasses.pill} min-w-48`}>
          {t("submit")}
        </button>
      </div>
    </form>
  );
}

/** Approve or reject one application (chief editors). */
export function ApplicationDecision({ id }: { id: string }) {
  const t = useTranslations("Reviews.applications");
  const [state, action, pending] = useActionState<ReviewActionState, FormData>(
    decideReviewerApplication,
    { status: "idle" },
  );
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <Locale />
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        name="decision"
        value="approve"
        disabled={pending}
        className={`${buttonClasses.pill} min-w-32`}
      >
        {t("approve")}
      </button>
      <button
        type="submit"
        name="decision"
        value="reject"
        disabled={pending}
        className={`${buttonClasses.default} min-w-32`}
      >
        {t("reject")}
      </button>
      <Message state={state} />
    </form>
  );
}

/* ---------- editor: invitations ---------- */

export function InviteForm({
  id,
  reviewers,
  defaultDue,
  minDue,
}: {
  id: string;
  reviewers: {
    id: string;
    firstName: string;
    lastName: string;
    institution: string;
    email: string;
  }[];
  defaultDue: string;
  minDue: string;
}) {
  const t = useTranslations("Reviews.editor");
  const [state, action, pending] = useActionState<ReviewActionState, FormData>(
    inviteReviewerAction,
    { status: "idle" },
  );
  // After the last free reviewer is invited, keep the result visible next to the notice.
  if (reviewers.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-text-soft">{t("noReviewers")}</p>
        <Message state={state} />
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-4" key={state.version}>
      <Locale />
      <input type="hidden" name="id" value={id} />
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_max-content_max-content]">
        <SelectField id="invite-reviewer" name="reviewerId" label={t("reviewer")} defaultValue="">
          <option value="" disabled>
            {t("chooseReviewer")}
          </option>
          {reviewers.map((reviewer) => (
            <option key={reviewer.id} value={reviewer.id}>
              {reviewer.firstName} {reviewer.lastName} · {reviewer.institution} · {reviewer.email}
            </option>
          ))}
        </SelectField>
        <TextField
          id="invite-due"
          name="dueAt"
          type="date"
          label={t("dueAt")}
          defaultValue={defaultDue}
          min={minDue}
          data-max-days={MAX_DUE_DAYS}
        />
        <button type="submit" disabled={pending} className={`${buttonClasses.pill} min-w-32`}>
          {t("inviteButton")}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function CancelInvitation({ id, assignmentId }: { id: string; assignmentId: string }) {
  const t = useTranslations("Reviews.editor");
  const [state, action, pending] = useActionState<ReviewActionState, FormData>(
    cancelInvitationAction,
    { status: "idle" },
  );
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <Locale />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <button type="submit" disabled={pending} className={buttonClasses.default}>
        {t("cancel")}
      </button>
      <Message state={state} />
    </form>
  );
}

export function RemindForm({ id, assignmentId }: { id: string; assignmentId: string }) {
  const t = useTranslations("Reviews.editor");
  const [state, action, pending] = useActionState<ReviewActionState, FormData>(
    remindReviewerAction,
    { status: "idle" },
  );
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <Locale />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <button type="submit" disabled={pending} className={buttonClasses.default}>
        {t("remind")}
      </button>
      <Message state={state} />
    </form>
  );
}

/* ---------- reviewer ---------- */

export function RespondForm({ id }: { id: string }) {
  const t = useTranslations("Reviews.reviewer");
  const [state, action, pending] = useActionState<ReviewActionState, FormData>(respondInvitation, {
    status: "idle",
  });
  return (
    <form action={action} className="flex flex-col gap-4">
      <Locale />
      <input type="hidden" name="id" value={id} />
      <TextAreaField
        id="respond-reason"
        name="reason"
        label={t("declineReason")}
        rows={2}
        maxLength={1000}
      />
      <div className="flex flex-wrap gap-4">
        <button
          type="submit"
          name="decision"
          value="accept"
          disabled={pending}
          className={`${buttonClasses.pill} min-w-32`}
        >
          {t("accept")}
        </button>
        <button
          type="submit"
          name="decision"
          value="decline"
          disabled={pending}
          className={`${buttonClasses.default} min-w-32`}
        >
          {t("decline")}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function ReviewForm({ id }: { id: string }) {
  const t = useTranslations("Reviews");
  const [state, action, pending] = useActionState<ReviewActionState, FormData>(submitReviewAction, {
    status: "idle",
  });
  const error = useFieldError(state);
  const value = (key: string) => {
    const v = state.values?.[key];
    return typeof v === "string" ? v : "";
  };
  return (
    <form action={action} noValidate className="flex flex-col gap-4" key={state.version}>
      <Locale />
      <input type="hidden" name="id" value={id} />
      <SelectField
        id="review-recommendation"
        name="recommendation"
        label={t("editor.recommendation")}
        required
        defaultValue={value("recommendation")}
        error={error("recommendation")}
      >
        <option value="" disabled>
          {t("editor.recommendation")}
        </option>
        {recommendationKeys.map((key) => (
          <option key={key} value={key}>
            {t(`recommendations.${key}`)}
          </option>
        ))}
      </SelectField>
      <TextAreaField
        id="review-author"
        name="commentsToAuthor"
        label={t("editor.toAuthor")}
        hint={t("reviewer.commentsToAuthorHint", { min: REVIEW_COMMENT_MIN })}
        required
        rows={10}
        maxLength={10000}
        defaultValue={value("commentsToAuthor")}
        error={error("commentsToAuthor")}
      />
      <TextAreaField
        id="review-editor"
        name="commentsToEditor"
        label={t("editor.toEditor")}
        hint={t("reviewer.commentsToEditorHint")}
        rows={4}
        maxLength={5000}
        defaultValue={value("commentsToEditor")}
        error={error("commentsToEditor")}
      />
      <Message state={state} />
      <div>
        <button type="submit" disabled={pending} className={`${buttonClasses.pill} min-w-48`}>
          {t("reviewer.submit")}
        </button>
      </div>
    </form>
  );
}
