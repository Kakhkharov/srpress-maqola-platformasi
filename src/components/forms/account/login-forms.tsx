"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Tabs } from "@/components/ui/tabs";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { sendCode, signInWithPassword, type AccountState } from "@/server/actions/account";
import { TextField } from "../field";
import { CodeStep, FormMessage, LocaleInput, SubmitButton, useErrorText } from "./shared";

interface LoginFormsProps {
  next?: string;
  devOutbox: boolean;
}

function EmailField({ state, id }: { state: AccountState; id: string }) {
  const t = useTranslations("Account");
  const errorText = useErrorText();
  return (
    <TextField
      id={id}
      name="email"
      type="email"
      label={t("email")}
      placeholder={t("emailPlaceholder")}
      autoComplete="email"
      required
      requiredLabel={t("required")}
      defaultValue={state.values?.email ?? state.email}
      error={errorText(state.errors?.email)}
    />
  );
}

/** Sign in with a one-time code (the reference's "Get OTP"), or with a password. */
export function LoginForms({ next, devOutbox }: LoginFormsProps) {
  const t = useTranslations("Account");
  const errorText = useErrorText();
  const [codeState, requestCode, codePending] = useActionState<AccountState, FormData>(sendCode, {
    status: "idle",
  });
  const [passwordState, signIn, signInPending] = useActionState<AccountState, FormData>(
    signInWithPassword,
    { status: "idle" },
  );
  const [dismissed, setDismissed] = useState<AccountState | null>(null);

  const step = [passwordState, codeState].find(
    (state) => state.status === "code" && state !== dismissed,
  );
  if (step?.email && step.purpose) {
    return (
      <CodeStep
        email={step.email}
        purpose={step.purpose}
        next={next}
        notice={step.message ? { ...step, status: "success" } : undefined}
        submitLabel={t("login.submit")}
        onChangeEmail={() => setDismissed(step)}
        devOutbox={devOutbox}
      />
    );
  }

  const codeForm = (
    <form action={requestCode} noValidate className="flex flex-col gap-4">
      <LocaleInput />
      <input type="hidden" name="purpose" value="sign-in" />
      <EmailField state={codeState} id="login-code-email" />
      <p className="text-meta text-text-muted">{t("login.codeHint")}</p>
      <FormMessage state={codeState} />
      <div>
        <SubmitButton pending={codePending} label={t("login.getCode")} busy={t("login.sending")} />
      </div>
    </form>
  );

  const passwordForm = (
    <form action={signIn} noValidate className="flex flex-col gap-4">
      <LocaleInput />
      {next && <input type="hidden" name="next" value={next} />}
      <EmailField state={passwordState} id="login-password-email" />
      <TextField
        id="login-password"
        name="password"
        type="password"
        label={t("password")}
        placeholder={t("passwordPlaceholder")}
        autoComplete="current-password"
        required
        requiredLabel={t("required")}
        error={errorText(passwordState.errors?.password)}
      />
      <FormMessage state={passwordState} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <SubmitButton
          pending={signInPending}
          label={t("login.submit")}
          busy={t("login.checking")}
        />
        <Link href={routes.forgotPassword}>{t("login.forgot")}</Link>
      </div>
    </form>
  );

  return (
    <div className="flex flex-col gap-6">
      <p className="text-page text-text-soft">{t("login.intro")}</p>
      <Tabs
        label={t("login.methods")}
        tabs={[
          { id: "code", label: t("login.byCode"), panel: codeForm },
          { id: "password", label: t("login.byPassword"), panel: passwordForm },
        ]}
      />
      <p className="text-page">
        {t("login.noAccount")}{" "}
        <Link href={routes.registration} className="underline">
          {t("login.register")}
        </Link>
      </p>
    </div>
  );
}
