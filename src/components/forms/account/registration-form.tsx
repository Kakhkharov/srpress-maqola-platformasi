"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { register, type AccountState } from "@/server/actions/account";
import { TextField } from "../field";
import { ProfileFields } from "./profile-fields";
import {
  CodeStep,
  FormMessage,
  LocaleInput,
  PasswordFields,
  SubmitButton,
  useErrorText,
} from "./shared";

function Consent({
  name,
  label,
  error,
  defaultChecked,
}: {
  name: string;
  label: React.ReactNode;
  error?: string;
  defaultChecked?: boolean;
}) {
  const id = `register-${name}`;
  return (
    <div className="flex flex-col gap-1 sm:col-span-2">
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          required
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 size-4 shrink-0 accent-brand"
        />
        <label htmlFor={id} className="text-button text-control-text">
          {label}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-meta text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Registration fields follow the reference form (docs/WEBSITE_ANALYSIS.md section 6). */
export function RegistrationForm({ devOutbox }: { devOutbox: boolean }) {
  const t = useTranslations("Account");
  const errorText = useErrorText();
  const [state, action, pending] = useActionState<AccountState, FormData>(register, {
    status: "idle",
  });
  const [dismissed, setDismissed] = useState<AccountState | null>(null);

  if (state.status === "code" && state.email && state !== dismissed) {
    return (
      <div className="flex flex-col gap-4">
        <h3 className="text-base font-medium">{t("register.verifyTitle")}</h3>
        <CodeStep
          email={state.email}
          purpose="email-verification"
          submitLabel={t("register.verify")}
          onChangeEmail={() => setDismissed(state)}
          devOutbox={devOutbox}
        />
      </div>
    );
  }

  const values = state.values;
  return (
    <form action={action} noValidate className="grid gap-x-7.5 gap-y-4 sm:grid-cols-2">
      <LocaleInput />
      <p className="text-page text-text-soft sm:col-span-2">{t("register.intro")}</p>
      <h3 className="text-base font-medium sm:col-span-2">{t("register.account")}</h3>
      <div className="sm:col-span-2">
        <TextField
          id="register-email"
          name="email"
          type="email"
          label={t("email")}
          placeholder={t("emailPlaceholder")}
          autoComplete="email"
          required
          requiredLabel={t("required")}
          defaultValue={values?.email}
          error={errorText(state.errors?.email)}
        />
      </div>
      <PasswordFields errors={state.errors} />
      <ProfileFields
        values={values}
        errors={state.errors}
        headings={{ profile: t("register.profile"), affiliation: t("register.affiliation") }}
      />
      <h3 className="text-base font-medium sm:col-span-2">{t("register.consents")}</h3>
      <Consent
        name="terms"
        label={t.rich("terms", {
          link: (chunks) => (
            <Link href={routes.publicationEthics} className="underline">
              {chunks}
            </Link>
          ),
        })}
        defaultChecked={values?.terms === "on"}
        error={errorText(state.errors?.terms)}
      />
      <Consent
        name="privacy"
        label={t("privacy")}
        defaultChecked={values?.privacy === "on"}
        error={errorText(state.errors?.privacy)}
      />
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
        <SubmitButton pending={pending} label={t("register.submit")} busy={t("register.sending")} />
        <span>
          {t("register.haveAccount")}{" "}
          <Link href={routes.login} className="underline">
            {t("register.login")}
          </Link>
        </span>
      </div>
    </form>
  );
}
