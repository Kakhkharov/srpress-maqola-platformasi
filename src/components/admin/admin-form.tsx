"use client";

import { createContext, useActionState, useContext, useId, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { LocaleInput } from "@/components/forms/account/shared";
import { SelectField, TextAreaField, TextField } from "@/components/forms/field";
import { buttonClasses } from "@/components/ui/button";
import { routing } from "@/i18n/routing";
import type { AdminState } from "@/server/actions/admin";

type Action = (state: AdminState, formData: FormData) => Promise<AdminState>;

const FormState = createContext<{ state: AdminState; prefix: string }>({
  state: { status: "idle" },
  prefix: "admin",
});

/**
 * Form for an admin action: hidden fields, a status line ("Saved." or the error) and the
 * submit button. Fields inside read their error and last value from the action state.
 */
export function AdminForm({
  action,
  hidden = {},
  submit,
  children,
  variant = "pill",
  inline = false,
}: {
  action: Action;
  hidden?: Record<string, string>;
  submit: string;
  children?: ReactNode;
  variant?: "pill" | "default";
  inline?: boolean;
}) {
  const t = useTranslations("Admin");
  const [state, formAction, pending] = useActionState(action, { status: "idle" });
  // Several forms on one page share field names: ids get a per-form prefix.
  const prefix = `admin${useId().replace(/[^\w-]/g, "")}`;
  const message =
    state.message &&
    (state.status === "success"
      ? t(`done.${state.message}` as "done.saved")
      : t(`errors.${state.message}` as "errors.forbidden"));
  return (
    <FormState.Provider value={{ state, prefix }}>
      <form
        action={formAction}
        noValidate
        key={state.version}
        className={inline ? "flex flex-wrap items-end gap-3" : "flex flex-col gap-4"}
      >
        <LocaleInput />
        {Object.entries(hidden).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        {children}
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={pending}
            className={`${variant === "pill" ? buttonClasses.pill : buttonClasses.default} min-w-32`}
          >
            {submit}
          </button>
          {message && (
            <p
              role={state.status === "success" ? "status" : "alert"}
              className={state.status === "success" ? "text-brand" : "text-danger"}
            >
              {message}
            </p>
          )}
        </div>
      </form>
    </FormState.Provider>
  );
}

function useField(name: string, fallback: string) {
  const { state, prefix } = useContext(FormState);
  const e = useTranslations("Admin.errors");
  const code = state.errors?.[name];
  return {
    id: `${prefix}-${name.replace(/[^\w-]/g, "-")}`,
    defaultValue: state.values?.[name] ?? fallback,
    error: code ? e(code as "required") : undefined,
  };
}

export function AdminInput({
  name,
  label,
  value = "",
  required = false,
  hint,
  type = "text",
  maxLength,
}: {
  name: string;
  label: string;
  value?: string;
  required?: boolean;
  hint?: string;
  type?: string;
  maxLength?: number;
}) {
  const field = useField(name, value);
  return (
    <TextField
      id={field.id}
      name={name}
      label={label}
      type={type}
      required={required}
      hint={hint}
      maxLength={maxLength}
      defaultValue={field.defaultValue}
      error={field.error}
    />
  );
}

export function AdminTextArea({
  name,
  label,
  value = "",
  required = false,
  hint,
  rows = 4,
}: {
  name: string;
  label: string;
  value?: string;
  required?: boolean;
  hint?: string;
  rows?: number;
}) {
  const field = useField(name, value);
  return (
    <TextAreaField
      id={field.id}
      name={name}
      label={label}
      required={required}
      hint={hint}
      rows={rows}
      defaultValue={field.defaultValue}
      error={field.error}
    />
  );
}

export function AdminSelect({
  name,
  label,
  value = "",
  options,
  required = false,
}: {
  name: string;
  label: string;
  value?: string;
  options: { value: string; label: string }[];
  required?: boolean;
}) {
  const field = useField(name, value);
  return (
    <SelectField
      id={field.id}
      name={name}
      label={label}
      required={required}
      defaultValue={field.defaultValue}
      error={field.error}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </SelectField>
  );
}

/** One input (or text area) per language, labelled "Title (English)" and so on. */
export function LocalizedFields({
  name,
  label,
  values,
  required = true,
  rows,
  hint,
}: {
  name: string;
  label: string;
  values: Record<string, string>;
  required?: boolean;
  /** Text areas with this many rows instead of single-line inputs. */
  rows?: number;
  hint?: string;
}) {
  const t = useTranslations("Admin.languages");
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {routing.locales.map((locale) => {
        const props = {
          name: `${name}.${locale}`,
          label: `${label} (${t(locale)})`,
          value: values[locale] ?? "",
          required,
          hint,
        };
        return rows ? (
          <AdminTextArea key={locale} {...props} rows={rows} />
        ) : (
          <AdminInput key={locale} {...props} />
        );
      })}
    </div>
  );
}

export function AdminCheckbox({ name, label }: { name: string; label: string }) {
  const { id } = useField(name, "");
  return (
    <div className="flex items-center gap-2">
      <input id={id} name={name} type="checkbox" className="size-4 accent-brand" />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}
