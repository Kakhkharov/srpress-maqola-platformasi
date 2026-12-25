"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { LocaleInput } from "@/components/forms/account/shared";
import { withdrawSubmission, type WithdrawState } from "@/server/actions/submissions";

/** Withdraw with an explicit confirmation tick (the move cannot be undone). */
export function WithdrawForm({ id }: { id: string }) {
  const t = useTranslations("Submission");
  const [state, action, pending] = useActionState<WithdrawState, FormData>(withdrawSubmission, {
    status: "idle",
  });
  if (state.status === "success") {
    return (
      <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
        {t("withdrawn")}
      </p>
    );
  }
  return (
    <details className="rounded-control border border-border-light p-4">
      <summary className="cursor-pointer font-medium">{t("withdraw")}</summary>
      <form action={action} className="mt-4 flex flex-col gap-3">
        <LocaleInput />
        <input type="hidden" name="id" value={id} />
        <div className="flex items-start gap-3">
          <input
            id="withdraw-confirm"
            name="confirm"
            type="checkbox"
            className="mt-1 size-4 shrink-0 accent-brand"
          />
          <label htmlFor="withdraw-confirm">{t("withdrawConfirm")}</label>
        </div>
        {state.error && state.error !== "signedOut" && (
          <p role="alert" className="text-danger">
            {t(`errors.${state.error}`)}
          </p>
        )}
        <div>
          <button type="submit" disabled={pending} className="btn min-w-40 font-medium">
            {t("withdrawButton")}
          </button>
        </div>
      </form>
    </details>
  );
}
