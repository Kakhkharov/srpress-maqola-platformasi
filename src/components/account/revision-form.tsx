"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { LocaleInput } from "@/components/forms/account/shared";
import { TextAreaField } from "@/components/forms/field";
import { FileInput } from "@/components/forms/manuscript/manuscript-form";
import { buttonClasses } from "@/components/ui/button";
import { sendRevision, type RevisionState } from "@/server/actions/revisions";

/** Revised manuscript, optional other files and the response to the reviewers. */
export function RevisionForm({ id }: { id: string }) {
  const t = useTranslations("Submission");
  const f = useTranslations("SubmitForm");
  const [state, action, pending] = useActionState<RevisionState, FormData>(sendRevision, {
    status: "idle",
  });
  const error = (key: string) =>
    state.errors?.[key] ? f(`errors.${state.errors[key]}` as "errors.required") : undefined;
  return (
    <form action={action} noValidate className="flex flex-col gap-4" key={state.version}>
      <LocaleInput />
      <input type="hidden" name="id" value={id} />
      <p className="text-text-soft">{t("revision.intro")}</p>
      <TextAreaField
        id="revision-response"
        name="response"
        label={t("revision.response")}
        hint={t("revision.responseHint")}
        required
        rows={8}
        maxLength={10000}
        defaultValue={state.response}
        error={error("response")}
      />
      <FileInput
        id="revision-manuscript"
        name="files.MANUSCRIPT"
        label={t("revision.manuscript")}
        required
        requiredLabel={f("required")}
        error={error("files.MANUSCRIPT")}
      />
      <FileInput
        id="revision-other"
        name="files.OTHER"
        label={t("revision.other")}
        multiple
        error={error("files.OTHER")}
      />
      {state.message && (
        <p role="alert" className="text-danger">
          {t(`errors.${state.message}` as "errors.notFound")}
        </p>
      )}
      <div>
        <button type="submit" disabled={pending} className={`${buttonClasses.pill} min-w-48`}>
          {t("revision.submit")}
        </button>
      </div>
    </form>
  );
}
