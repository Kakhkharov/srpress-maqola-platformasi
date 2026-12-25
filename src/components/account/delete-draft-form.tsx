"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { deleteManuscriptDraft, type DeleteDraftState } from "@/server/actions/manuscripts";

/** Deletes a draft with its files, after an explicit confirmation tick. */
export function DeleteDraftForm({ id }: { id: string }) {
  const t = useTranslations("Submission");
  const locale = useLocale();
  const [state, action, pending] = useActionState<DeleteDraftState, FormData>(
    deleteManuscriptDraft,
    { status: "idle" },
  );
  return (
    <details className="rounded-control border border-border-light p-4">
      <summary className="cursor-pointer font-medium">{t("deleteDraft")}</summary>
      <form action={action} className="mt-4 flex flex-col gap-3">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="id" value={id} />
        <div className="flex items-start gap-3">
          <input
            id={`delete-confirm-${id}`}
            name="confirm"
            type="checkbox"
            className="mt-1 size-4 shrink-0 accent-brand"
          />
          <label htmlFor={`delete-confirm-${id}`}>{t("deleteConfirm")}</label>
        </div>
        {state.error && (
          <p role="alert" className="text-danger">
            {t(`errors.${state.error}`)}
          </p>
        )}
        <div>
          <button type="submit" disabled={pending} className="btn min-w-40 font-medium">
            {t("deleteButton")}
          </button>
        </div>
      </form>
    </details>
  );
}
