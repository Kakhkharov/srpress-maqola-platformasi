"use client";

import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/button";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import {
  acceptAttribute,
  allowedExtensions,
  MAX_FILE_BYTES,
  MAX_FILE_MB,
  MAX_FILES,
  type FileKind,
} from "@/lib/submission-files";
import {
  ABSTRACT_MAX,
  ABSTRACT_MIN,
  articleTypes,
  issueTypes,
  MAX_AUTHORS,
  TITLE_MAX,
  TITLE_MIN,
  type AuthorInput,
  type SubmissionInput,
} from "@/lib/submission-schema";
import { saveManuscript, type ManuscriptState } from "@/server/actions/manuscripts";
import type { StoredFileView } from "@/server/services/manuscripts";
import { SelectField, TextAreaField, TextField } from "../field";

export interface JournalOption {
  slug: string;
  title: string;
}

interface ManuscriptFormProps {
  journals: JournalOption[];
  draft: { id: string; values: SubmissionInput; files: StoredFileView[] } | null;
  /** Prefills the first author block of a new manuscript. */
  me: AuthorInput;
  /** Preselected journal for a new manuscript (?journal=slug). */
  journal?: string;
  /** The author's earlier rejections (decision numbers), offered for "previous decision". */
  rejections?: { number: string; title: string }[];
}

const extraKinds = ["OTHER", "TABLE", "FIGURE"] as const satisfies readonly FileKind[];
const authorKeys = ["firstName", "lastName", "email", "institution", "country"] as const;
const autoCompleteFor: Record<(typeof authorKeys)[number], string | undefined> = {
  firstName: "given-name",
  lastName: "family-name",
  email: "email",
  institution: "organization",
  country: "country-name",
};

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-h`}
      className="flex flex-col gap-5 rounded-card bg-surface p-8 max-sm:p-5"
    >
      <h2 id={`${id}-h`} className="text-article-h font-medium text-accent-text">
        {title}
      </h2>
      {children}
    </section>
  );
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

let nextKey = 0;
const withKeys = (authors: AuthorInput[]) => authors.map((author) => ({ key: ++nextKey, author }));

/**
 * The one-page manuscript form (reference "/submit-manuscript"). "Save draft" stores what is
 * there; "Submit" saves too and then checks every required field before submitting.
 */
export function ManuscriptForm({
  journals,
  draft,
  me,
  journal,
  rejections = [],
}: ManuscriptFormProps) {
  const [state, action, pending] = useActionState<ManuscriptState, FormData>(saveManuscript, {
    status: "idle",
    id: draft?.id,
    values: draft?.values,
    files: draft?.files ?? [],
    version: 0,
  });
  return (
    <FormBody
      key={state.version}
      state={state}
      action={action}
      pending={pending}
      {...{ journals, me, journal, rejections }}
    />
  );
}

function FormBody({
  state,
  action,
  pending,
  journals,
  me,
  journal,
  rejections,
}: {
  state: ManuscriptState;
  action: (formData: FormData) => void;
  pending: boolean;
  journals: JournalOption[];
  me: AuthorInput;
  journal?: string;
  rejections: { number: string; title: string }[];
}) {
  const t = useTranslations("SubmitForm");
  const kinds = useTranslations("Submission");
  const locale = useLocale();
  const formRef = useRef<HTMLFormElement>(null);
  const values = state.values;
  const errors = state.errors ?? {};
  const error = (key: string) => (errors[key] ? t(`errors.${errors[key]}`) : undefined);
  const [authors, setAuthors] = useState(() =>
    withKeys(values?.authors?.length ? values.authors : [me]),
  );
  const [abstractLength, setAbstractLength] = useState(values?.abstract?.length ?? 0);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const files = state.files ?? [];
  const manuscript = files.find((file) => file.kind === "MANUSCRIPT");

  // Keep the address on the saved draft, so a reload or a bookmark opens it again.
  useEffect(() => {
    if (!state.id) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("draft") === state.id) return;
    url.searchParams.set("draft", state.id);
    url.searchParams.delete("journal");
    window.history.replaceState(window.history.state, "", url);
  }, [state.id]);

  // After a failed save, move focus to the first field that needs attention.
  useEffect(() => {
    if (state.status !== "error") return;
    const invalid = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
    (invalid ?? formRef.current?.querySelector<HTMLElement>("[data-form-message]"))?.focus();
  }, [state.status]);

  function checkFiles(kind: FileKind) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const picked = [...(event.target.files ?? [])];
      const problem = picked.some(
        (file) => !allowedExtensions.some((ext) => file.name.toLowerCase().endsWith(ext)),
      )
        ? "fileType"
        : picked.some((file) => file.size > MAX_FILE_BYTES)
          ? "fileSize"
          : undefined;
      if (problem) event.target.value = "";
      setFileErrors((current) => ({ ...current, [kind]: problem ?? "" }));
    };
  }
  const fileError = (kind: FileKind) => {
    const key = fileErrors[kind] || errors[`files.${kind}`];
    return key ? t(`errors.${key}`) : undefined;
  };

  const text = (
    name: "title" | "researchArea" | "researchYear" | "researchDuration" | "country",
    options: {
      required?: boolean;
      placeholder?: string;
      hint?: string;
      inputMode?: "numeric";
      maxLength?: number;
    } = {},
  ) => (
    <TextField
      id={`ms-${name}`}
      name={name}
      label={t(name)}
      required={options.required}
      requiredLabel={t("required")}
      placeholder={options.placeholder}
      hint={options.hint}
      inputMode={options.inputMode}
      maxLength={options.maxLength}
      defaultValue={values?.[name] ?? ""}
      error={error(name)}
    />
  );

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-6">
      <input type="hidden" name="locale" value={locale} />
      {state.id && <input type="hidden" name="id" value={state.id} />}
      <p className="text-page text-text-soft">
        {state.id ? `${t("editingDraft")} ` : ""}
        {t("intro")}
      </p>

      <Section id="ms-manuscript" title={t("sections.manuscript")}>
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            id="ms-journal"
            name="journal"
            label={t("journal")}
            required
            requiredLabel={t("required")}
            defaultValue={values?.journal ?? journal ?? ""}
            error={error("journal")}
            className="sm:col-span-2"
          >
            <option value="">{t("journalChoose")}</option>
            {journals.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.title}
              </option>
            ))}
          </SelectField>
          <SelectField
            id="ms-issueType"
            name="issueType"
            label={t("issueType")}
            required
            requiredLabel={t("required")}
            defaultValue={values?.issueType ?? "REGULAR"}
          >
            {issueTypes.map((type) => (
              <option key={type} value={type}>
                {t(`issueTypes.${type}`)}
              </option>
            ))}
          </SelectField>
          <SelectField
            id="ms-articleType"
            name="articleType"
            label={t("articleType")}
            required
            requiredLabel={t("required")}
            defaultValue={values?.articleType ?? "RESEARCH"}
          >
            {articleTypes.map((type) => (
              <option key={type} value={type}>
                {kinds(`articleType.${type}`)}
              </option>
            ))}
          </SelectField>
          <div className="sm:col-span-2">
            {text("title", {
              required: true,
              hint: t("titleHint", { min: TITLE_MIN, max: TITLE_MAX }),
              maxLength: TITLE_MAX,
            })}
          </div>
          {text("researchArea", { required: true, placeholder: t("researchAreaPlaceholder") })}
          {text("researchYear", {
            required: true,
            placeholder: t("researchYearPlaceholder"),
            inputMode: "numeric",
            maxLength: 4,
          })}
          {text("researchDuration", { placeholder: t("researchDurationPlaceholder") })}
          {text("country", { required: true })}
        </div>
      </Section>

      <Section id="ms-abstract" title={t("sections.abstract")}>
        <div className="flex flex-col gap-1">
          <TextAreaField
            id="ms-abstract-text"
            name="abstract"
            label={t("abstract")}
            required
            requiredLabel={t("required")}
            hint={t("abstractHint", { min: ABSTRACT_MIN, max: ABSTRACT_MAX })}
            maxLength={ABSTRACT_MAX}
            rows={10}
            defaultValue={values?.abstract ?? ""}
            onInput={(event) => setAbstractLength(event.currentTarget.value.length)}
            error={error("abstract")}
          />
          <p className="self-end text-meta text-text-muted" aria-live="polite">
            {t("characters", { count: abstractLength })}
          </p>
        </div>
        <TextAreaField
          id="ms-messageToEditor"
          name="messageToEditor"
          label={t("messageToEditor")}
          hint={t("messageHint")}
          maxLength={2000}
          rows={4}
          defaultValue={values?.messageToEditor ?? ""}
          error={error("messageToEditor")}
        />
        <TextField
          id="ms-previousDecision"
          name="previousDecision"
          label={t("previousDecision")}
          hint={t("previousDecisionHint")}
          maxLength={40}
          autoComplete="off"
          list={rejections.length ? "ms-previousDecision-list" : undefined}
          defaultValue={values?.previousDecision ?? ""}
          error={error("previousDecision")}
        />
        {rejections.length > 0 && (
          <datalist id="ms-previousDecision-list">
            {rejections.map((item) => (
              <option key={item.number} value={item.number}>
                {item.title}
              </option>
            ))}
          </datalist>
        )}
      </Section>

      <Section id="ms-authors" title={t("sections.authors")}>
        <p className="text-page text-text-soft">{t("authorsHint")}</p>
        {error("authors") && (
          <p role="alert" className="text-meta text-danger">
            {error("authors")}
          </p>
        )}
        {authors.map(({ key, author }, index) => (
          <fieldset key={key} className="rounded-control border border-border-light p-5 max-sm:p-4">
            <legend className="px-2 font-medium">{t("authorN", { n: index + 1 })}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {authorKeys.map((field) => (
                <TextField
                  key={field}
                  id={`author-${key}-${field}`}
                  name={`authors.${index}.${field}`}
                  type={field === "email" ? "email" : "text"}
                  label={t(field === "country" ? "authorCountry" : field)}
                  required
                  requiredLabel={t("required")}
                  autoComplete={index === 0 ? autoCompleteFor[field] : "off"}
                  defaultValue={author[field] ?? ""}
                  error={error(`authors.${index}.${field}`)}
                />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <input
                  id={`author-${key}-corresponding`}
                  type="radio"
                  name="corresponding"
                  value={index}
                  defaultChecked={index === Number(values?.corresponding ?? 0)}
                  className="size-4 accent-brand"
                />
                <label htmlFor={`author-${key}-corresponding`}>{t("corresponding")}</label>
              </div>
              {authors.length > 1 && (
                <button
                  type="button"
                  className={buttonClasses.default}
                  onClick={() => setAuthors((list) => list.filter((item) => item.key !== key))}
                >
                  {t("removeAuthor", { n: index + 1 })}
                </button>
              )}
            </div>
          </fieldset>
        ))}
        {error("corresponding") && (
          <p role="alert" className="text-meta text-danger">
            {error("corresponding")}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            className={buttonClasses.default}
            disabled={authors.length >= MAX_AUTHORS}
            onClick={() => setAuthors((list) => [...list, ...withKeys([{}])])}
          >
            {t("addAuthor")}
          </button>
          <span className="text-meta text-text-muted">
            {t("authorLimit", { max: MAX_AUTHORS })}
          </span>
        </div>
      </Section>

      <Section id="ms-files" title={t("sections.files")}>
        <p className="text-page text-text-soft">
          {t("fileHint", { mb: MAX_FILE_MB, max: MAX_FILES })}
        </p>
        {error("files") && (
          <p role="alert" className="text-meta text-danger">
            {error("files")}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <h3 className="text-base font-medium">{t("currentFiles")}</h3>
          {files.length === 0 ? (
            <p className="text-meta text-text-muted">{t("noFilesYet")}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {files.map((file) => (
                <li key={file.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>
                    <span className="font-medium">{kinds(`fileKind.${file.kind}`)}:</span>{" "}
                    {file.fileName}{" "}
                    <span className="text-meta text-text-muted">({formatSize(file.size)})</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <input
                      id={`remove-${file.id}`}
                      type="checkbox"
                      name="removeFile"
                      value={file.id}
                      className="size-4 accent-brand"
                    />
                    <label htmlFor={`remove-${file.id}`} className="text-meta">
                      {t("removeFile", { name: file.fileName })}
                    </label>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <FileInput
          id="ms-file-MANUSCRIPT"
          name="files.MANUSCRIPT"
          label={manuscript ? t("replaceManuscript") : t("manuscriptFile")}
          required={!manuscript}
          requiredLabel={t("required")}
          error={fileError("MANUSCRIPT")}
          onChange={checkFiles("MANUSCRIPT")}
        />
        <div className="grid gap-5 sm:grid-cols-3">
          {extraKinds.map((kind) => (
            <FileInput
              key={kind}
              id={`ms-file-${kind}`}
              name={`files.${kind}`}
              label={t("extraFiles", { kind: kinds(`fileKind.${kind}`) })}
              multiple
              error={fileError(kind)}
              onChange={checkFiles(kind)}
            />
          ))}
        </div>
      </Section>

      <Section id="ms-confirm" title={t("sections.confirm")}>
        <div className="flex flex-col gap-1">
          <div className="flex items-start gap-3">
            <input
              id="ms-declaration"
              name="declaration"
              type="checkbox"
              defaultChecked={Boolean(values?.declaration)}
              aria-invalid={errors.declaration ? true : undefined}
              aria-describedby={errors.declaration ? "ms-declaration-error" : undefined}
              className="mt-1 size-4 shrink-0 accent-brand"
            />
            <label htmlFor="ms-declaration" className="text-button text-control-text">
              {t.rich("declaration", {
                guidelines: (chunks) => (
                  <Link href={routes.authorGuidelines} target="_blank" className="underline">
                    {chunks}
                  </Link>
                ),
                ethics: (chunks) => (
                  <Link href={routes.publicationEthics} target="_blank" className="underline">
                    {chunks}
                  </Link>
                ),
              })}
            </label>
          </div>
          {errors.declaration && (
            <p id="ms-declaration-error" role="alert" className="text-meta text-danger">
              {t(`errors.${errors.declaration}`)}
            </p>
          )}
        </div>
        {state.message && (
          <p
            data-form-message
            tabIndex={-1}
            role={state.status === "error" ? "alert" : "status"}
            className={
              state.status === "error"
                ? "rounded-control border border-danger p-4 text-danger"
                : "rounded-control bg-success-bg p-4 text-brand"
            }
          >
            {state.status === "error"
              ? t(`errors.${state.message}`)
              : t(`notices.${state.message}`)}
          </p>
        )}
        <div className="flex flex-wrap gap-4">
          <button
            type="submit"
            name="intent"
            value="submit"
            disabled={pending}
            className={`${buttonClasses.pill} min-w-48 disabled:opacity-60`}
          >
            {pending ? t("saving") : t("submit")}
          </button>
          <button
            type="submit"
            name="intent"
            value="draft"
            disabled={pending}
            className={`${buttonClasses.default} min-w-40 font-medium`}
          >
            {t("saveDraft")}
          </button>
        </div>
      </Section>
    </form>
  );
}

export function FileInput({
  id,
  name,
  label,
  required,
  requiredLabel,
  multiple,
  error,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  requiredLabel?: string;
  multiple?: boolean;
  error?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-button text-control-text">
        {label}
        {required && (
          <>
            {" "}
            <span aria-hidden="true" className="text-danger">
              *
            </span>
            <span className="sr-only">({requiredLabel})</span>
          </>
        )}
      </label>
      <input
        id={id}
        name={name}
        type="file"
        accept={acceptAttribute}
        multiple={multiple}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={onChange}
        className="text-meta file:mr-3 file:btn file:cursor-pointer"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-meta text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
