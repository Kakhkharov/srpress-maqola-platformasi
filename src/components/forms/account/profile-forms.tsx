"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { changePassword, updateProfile, type AccountState } from "@/server/actions/account";
import { TextField } from "../field";
import { ProfileFields } from "./profile-fields";
import { FormMessage, LocaleInput, PasswordFields, SubmitButton, useErrorText } from "./shared";

export function ProfileForm({ initial }: { initial: Record<string, string | null> }) {
  const t = useTranslations("Account");
  const [state, action, pending] = useActionState<AccountState, FormData>(updateProfile, {
    status: "idle",
  });
  return (
    <form action={action} noValidate className="grid gap-x-7.5 gap-y-4 sm:grid-cols-2">
      <LocaleInput />
      <ProfileFields values={state.values ?? initial} errors={state.errors} />
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
      <div className="sm:col-span-2">
        <SubmitButton pending={pending} label={t("profile.save")} busy={t("profile.saving")} />
      </div>
    </form>
  );
}

export function ChangePasswordForm() {
  const t = useTranslations("Account");
  const errorText = useErrorText();
  const [state, action, pending] = useActionState<AccountState, FormData>(changePassword, {
    status: "idle",
  });
  return (
    <form
      key={state.status === "success" ? "done" : "form"}
      action={action}
      noValidate
      className="flex flex-col gap-4"
    >
      <LocaleInput />
      <p className="text-meta text-text-muted">{t("profile.otherSessions")}</p>
      <TextField
        id="account-current-password"
        name="currentPassword"
        type="password"
        label={t("currentPassword")}
        autoComplete="current-password"
        required
        requiredLabel={t("required")}
        error={errorText(state.errors?.currentPassword)}
      />
      <PasswordFields errors={state.errors} newLabel />
      <FormMessage state={state} />
      <div>
        <SubmitButton
          pending={pending}
          label={t("profile.changePassword")}
          busy={t("profile.saving")}
        />
      </div>
    </form>
  );
}
