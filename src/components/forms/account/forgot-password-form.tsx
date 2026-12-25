"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { sendCode, type AccountState } from "@/server/actions/account";
import { TextField } from "../field";
import {
  CodeStep,
  FormMessage,
  LocaleInput,
  LoginLink,
  SubmitButton,
  useErrorText,
} from "./shared";

/** Email -> code + new password. The answer is the same whether or not the account exists. */
export function ForgotPasswordForm({ devOutbox }: { devOutbox: boolean }) {
  const t = useTranslations("Account");
  const errorText = useErrorText();
  const [state, action, pending] = useActionState<AccountState, FormData>(sendCode, {
    status: "idle",
  });
  const [dismissed, setDismissed] = useState<AccountState | null>(null);

  if (state.status === "code" && state.email && state !== dismissed) {
    return (
      <CodeStep
        email={state.email}
        purpose="forget-password"
        submitLabel={t("forgot.submit")}
        onChangeEmail={() => setDismissed(state)}
        devOutbox={devOutbox}
        onDone={<LoginLink />}
      />
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <LocaleInput />
      <input type="hidden" name="purpose" value="forget-password" />
      <p className="text-page text-text-soft">{t("forgot.intro")}</p>
      <TextField
        id="forgot-email"
        name="email"
        type="email"
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        autoComplete="email"
        required
        requiredLabel={t("required")}
        defaultValue={state.email}
        error={errorText(state.errors?.email)}
      />
      <FormMessage state={state} />
      <div>
        <SubmitButton pending={pending} label={t("forgot.getCode")} busy={t("login.sending")} />
      </div>
    </form>
  );
}
