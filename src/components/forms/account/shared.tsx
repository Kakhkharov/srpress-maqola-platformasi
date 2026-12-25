"use client";

import { useActionState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/navigation";
import { CODE_MINUTES } from "@/lib/account-schema";
import {
  confirmCode,
  resetPassword,
  sendCode,
  type AccountState,
  type CodePurpose,
} from "@/server/actions/account";
import { TextField } from "../field";

/** Translates an error key from Account.errors. */
export function useErrorText() {
  const t = useTranslations("Account.errors");
  return (key: string | undefined) => (key ? t(key) : undefined);
}

export function FormMessage({ state }: { state: AccountState }) {
  const errors = useTranslations("Account.errors");
  const notices = useTranslations("Account.notices");
  if (!state.message) return null;
  if (state.status === "error" || state.message === "rateLimited") {
    return (
      <p role="alert" className="text-danger">
        {errors(state.message)}
      </p>
    );
  }
  return (
    <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
      {notices(state.message)}
    </p>
  );
}

export function LocaleInput() {
  return <input type="hidden" name="locale" value={useLocale()} />;
}

export function SubmitButton({
  pending,
  label,
  busy,
}: {
  pending: boolean;
  label: string;
  busy: string;
}) {
  return (
    <button type="submit" disabled={pending} className="btn min-w-40 font-medium">
      {pending ? busy : label}
    </button>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-card bg-surface p-8 max-sm:p-5">
      <h2 className="text-article-h font-medium text-accent-text">{title}</h2>
      {children}
    </section>
  );
}

export function DevOutboxNotice({ show }: { show: boolean }) {
  const t = useTranslations("Account");
  if (!show) return null;
  return (
    <p className="rounded-control bg-info-bg p-4 text-meta">
      {t.rich("devOutbox", {
        link: (chunks) => <Link href="/dev/mail">{chunks}</Link>,
      })}
    </p>
  );
}

function PasswordFields({
  errors,
  newLabel,
}: {
  errors: Record<string, string> | undefined;
  newLabel?: boolean;
}) {
  const t = useTranslations("Account");
  const errorText = useErrorText();
  return (
    <>
      <TextField
        id="account-password"
        name="password"
        type="password"
        label={newLabel ? t("newPassword") : t("password")}
        placeholder={t("passwordPlaceholder")}
        autoComplete="new-password"
        required
        requiredLabel={t("required")}
        hint={t("passwordHint")}
        error={errorText(errors?.password)}
      />
      <TextField
        id="account-confirm-password"
        name="confirmPassword"
        type="password"
        label={t("confirmPassword")}
        placeholder={t("confirmPlaceholder")}
        autoComplete="new-password"
        required
        requiredLabel={t("required")}
        error={errorText(errors?.confirmPassword)}
      />
    </>
  );
}

export { PasswordFields };

interface CodeStepProps {
  email: string;
  purpose: CodePurpose;
  next?: string;
  /** Notice from the step before (for example "verify your email first"). */
  notice?: AccountState;
  submitLabel: string;
  onChangeEmail: () => void;
  devOutbox: boolean;
  /** Shown after a successful password reset. */
  onDone?: ReactNode;
}

/**
 * Second step of every code flow: the code (plus a new password when resetting), a resend
 * button and a way back to change the address.
 */
export function CodeStep({
  email,
  purpose,
  next,
  notice,
  submitLabel,
  onChangeEmail,
  devOutbox,
  onDone,
}: CodeStepProps) {
  const t = useTranslations("Account");
  const errorText = useErrorText();
  const isReset = purpose === "forget-password";
  const [state, action, pending] = useActionState<AccountState, FormData>(
    isReset ? resetPassword : confirmCode,
    { status: "code", email, purpose },
  );
  const [resent, resend, resending] = useActionState<AccountState, FormData>(sendCode, {
    status: "idle",
  });

  if (isReset && state.status === "success") {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
          {t("forgot.done")}
        </p>
        {onDone}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="text-page text-text-soft">
        {t("codeSentTo", { email, minutes: CODE_MINUTES })}
      </p>
      {notice?.message && <FormMessage state={notice} />}
      <DevOutboxNotice show={devOutbox} />
      <form action={action} noValidate className="flex flex-col gap-4">
        <LocaleInput />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="purpose" value={purpose} />
        {next && <input type="hidden" name="next" value={next} />}
        <TextField
          id="account-code"
          name="code"
          label={t("code")}
          placeholder={t("codePlaceholder")}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          requiredLabel={t("required")}
          error={errorText(state.errors?.code)}
          className="max-w-60"
        />
        {isReset && <PasswordFields errors={state.errors} newLabel />}
        {state.message && <FormMessage state={{ ...state, status: "error" }} />}
        <div>
          <SubmitButton pending={pending} label={submitLabel} busy={t("login.checking")} />
        </div>
      </form>
      <form action={resend} className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <LocaleInput />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="purpose" value={purpose} />
        <input type="hidden" name="resend" value="1" />
        <button
          type="submit"
          disabled={resending}
          className="text-brand underline-offset-2 hover:underline disabled:opacity-60"
        >
          {t("resend")}
        </button>
        <button
          type="button"
          onClick={onChangeEmail}
          className="text-brand underline-offset-2 hover:underline"
        >
          {t("changeEmail")}
        </button>
      </form>
      {resent.message && <FormMessage state={resent} />}
    </div>
  );
}

export function LoginLink() {
  const t = useTranslations("Account");
  return (
    <Link href={routes.login} className="self-start">
      {t("forgot.toLogin")}
    </Link>
  );
}
