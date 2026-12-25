"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { LocaleInput } from "@/components/forms/account/shared";
import { SelectField, TextAreaField, TextField } from "@/components/forms/field";
import { buttonClasses } from "@/components/ui/button";
import { routing } from "@/i18n/routing";
import { publishArticle, startProduction, type ProductionState } from "@/server/actions/production";

function ErrorMessage({ state }: { state: ProductionState }) {
  const t = useTranslations("Production.errors");
  if (state.status !== "error" || !state.message) return null;
  return (
    <p role="alert" className="text-danger">
      {t(state.message as "notFound")}
    </p>
  );
}

export function StartProductionForm({ id }: { id: string }) {
  const t = useTranslations("Production");
  const [state, action, pending] = useActionState<ProductionState, FormData>(startProduction, {
    status: "idle",
  });
  return (
    <form action={action} className="flex flex-col gap-3">
      <LocaleInput />
      <input type="hidden" name="id" value={id} />
      <p className="text-text-soft">{t("startHint")}</p>
      <ErrorMessage state={state} />
      <div>
        <button type="submit" disabled={pending} className={`${buttonClasses.pill} min-w-48`}>
          {t("start")}
        </button>
      </div>
    </form>
  );
}

export interface PublishDefaults {
  title: string;
  abstract: string;
}

export function PublishForm({
  id,
  defaults,
  issues,
}: {
  id: string;
  defaults: PublishDefaults;
  issues: { id: string; label: string }[];
}) {
  const t = useTranslations("Production");
  const e = useTranslations("Production.errors");
  const [state, action, pending] = useActionState<ProductionState, FormData>(publishArticle, {
    status: "idle",
  });
  const value = (key: string, fallback = "") => state.values?.[key] ?? fallback;
  const error = (key: string) =>
    state.errors?.[key] ? e(state.errors[key] as "required") : undefined;
  return (
    <form action={action} noValidate className="flex flex-col gap-5" key={state.version}>
      <LocaleInput />
      <input type="hidden" name="id" value={id} />
      <p className="text-text-soft">{t("publishHint")}</p>
      {routing.locales.map((locale) => {
        const lang = t(`languages.${locale}`);
        return (
          <fieldset key={locale} className="flex flex-col gap-4 border-t border-divider pt-4">
            <legend className="sr-only">{lang}</legend>
            <TextField
              id={`pub-title-${locale}`}
              name={`title.${locale}`}
              label={t("titleIn", { lang })}
              required
              maxLength={500}
              defaultValue={value(`title.${locale}`, defaults.title)}
              error={error(`title.${locale}`)}
            />
            <TextAreaField
              id={`pub-abstract-${locale}`}
              name={`abstract.${locale}`}
              label={t("abstractIn", { lang })}
              required
              rows={6}
              maxLength={5000}
              defaultValue={value(`abstract.${locale}`, defaults.abstract)}
              error={error(`abstract.${locale}`)}
            />
            <TextField
              id={`pub-keywords-${locale}`}
              name={`keywords.${locale}`}
              label={t("keywordsIn", { lang })}
              hint={t("keywordsHint")}
              maxLength={1000}
              defaultValue={value(`keywords.${locale}`)}
              error={error(`keywords.${locale}`)}
            />
          </fieldset>
        );
      })}
      <div className="grid gap-4 border-t border-divider pt-4 sm:grid-cols-2">
        <SelectField
          id="pub-issue"
          name="issue"
          label={t("issue")}
          defaultValue={value("issue")}
          error={error("issue")}
        >
          <option value="">{t("onlineFirst")}</option>
          {issues.map((issue) => (
            <option key={issue.id} value={issue.id}>
              {issue.label}
            </option>
          ))}
        </SelectField>
        <TextField
          id="pub-pages"
          name="pages"
          label={t("pages")}
          hint={t("pagesHint")}
          maxLength={20}
          defaultValue={value("pages")}
          error={error("pages")}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="pub-pdf" className="text-button text-control-text">
          {t("pdf")}{" "}
          <span aria-hidden="true" className="text-danger">
            *
          </span>
        </label>
        <input
          id="pub-pdf"
          name="pdf"
          type="file"
          accept="application/pdf,.pdf"
          aria-required="true"
          aria-invalid={error("pdf") ? true : undefined}
          aria-describedby={error("pdf") ? "pub-pdf-error" : "pub-pdf-hint"}
          className="text-meta file:mr-3 file:btn file:cursor-pointer"
        />
        <p id="pub-pdf-hint" className="text-meta text-text-muted">
          {t("pdfHint")}
        </p>
        {error("pdf") && (
          <p id="pub-pdf-error" role="alert" className="text-meta text-danger">
            {error("pdf")}
          </p>
        )}
      </div>
      <ErrorMessage state={state} />
      <div>
        <button type="submit" disabled={pending} className={`${buttonClasses.pill} min-w-48`}>
          {t("publish")}
        </button>
      </div>
    </form>
  );
}
