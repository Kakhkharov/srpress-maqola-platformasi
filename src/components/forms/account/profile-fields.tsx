"use client";

import { useTranslations } from "next-intl";
import { SelectField, TextField } from "../field";
import { useErrorText } from "./shared";

export const titleOptions = ["dr", "prof", "assocProf", "mr", "ms"] as const;

interface ProfileFieldsProps {
  values?: Record<string, string | null | undefined>;
  errors?: Record<string, string>;
  /** Group headings ("Personal details", "Affiliation") for the registration form. */
  headings?: { profile: string; affiliation: string };
}

/** Profile fields shared by registration and the profile page. */
export function ProfileFields({ values, errors, headings }: ProfileFieldsProps) {
  const t = useTranslations("Account");
  const errorText = useErrorText();
  const value = (key: string) => values?.[key] ?? undefined;
  const text = (
    key: string,
    options: { required?: boolean; autoComplete?: string; placeholder?: string } = {},
  ) => (
    <TextField
      id={`profile-${key}`}
      name={key}
      label={t(key)}
      placeholder={options.placeholder}
      autoComplete={options.autoComplete}
      required={options.required}
      requiredLabel={t("required")}
      defaultValue={value(key)}
      error={errorText(errors?.[key])}
    />
  );

  return (
    <>
      {headings && <h3 className="text-base font-medium sm:col-span-2">{headings.profile}</h3>}
      <SelectField
        id="profile-title"
        name="title"
        label={t("title")}
        defaultValue={value("title") ?? ""}
        autoComplete="honorific-prefix"
      >
        <option value="">{t("titleNone")}</option>
        {titleOptions.map((option) => (
          <option key={option} value={t(`titles.${option}`)}>
            {t(`titles.${option}`)}
          </option>
        ))}
      </SelectField>
      {text("position", {
        autoComplete: "organization-title",
        placeholder: t("positionPlaceholder"),
      })}
      {text("firstName", { required: true, autoComplete: "given-name" })}
      {text("lastName", { required: true, autoComplete: "family-name" })}
      {headings && <h3 className="text-base font-medium sm:col-span-2">{headings.affiliation}</h3>}
      {text("institution", {
        required: true,
        autoComplete: "organization",
        placeholder: t("institutionPlaceholder"),
      })}
      {text("department")}
      {text("address", { autoComplete: "street-address" })}
      {text("postalCode", { autoComplete: "postal-code" })}
      {text("country", {
        required: true,
        autoComplete: "country-name",
        placeholder: t("countryPlaceholder"),
      })}
    </>
  );
}
