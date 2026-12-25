import { getTranslations } from "next-intl/server";
import type { ArticleQuerySort, ArticleType, JournalSummary } from "@/server/content";
import { SelectField } from "./field";

export interface SearchFormValues {
  q: string;
  journal?: string;
  type?: ArticleType;
  year?: number;
  sort: ArticleQuerySort;
}

interface SearchFormProps {
  action: string;
  values: SearchFormValues;
  journals: Pick<JournalSummary, "slug" | "title">[];
  years: number[];
  error?: string;
}

const types: ArticleType[] = ["research", "review", "shortCommunication"];
const sorts: ArticleQuerySort[] = ["relevance", "recent", "views", "title"];

/** GET search form with filters (works without JavaScript; filters apply on submit). */
export async function SearchForm({ action, values, journals, years, error }: SearchFormProps) {
  const t = await getTranslations("Search");
  const cards = await getTranslations("Cards");
  return (
    <form action={action} method="get" role="search" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="query-q" className="text-title font-medium">
          {t("label")}
        </label>
        <div className="flex gap-2.5">
          <input
            id="query-q"
            name="q"
            type="search"
            required
            minLength={3}
            defaultValue={values.q}
            placeholder={t("placeholder")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "query-q-error" : undefined}
            className="input min-w-0 flex-1 inset-shadow-input aria-invalid:border-danger"
          />
          <button type="submit" className="btn shrink-0">
            {t("button")}
          </button>
        </div>
        {error && (
          <p id="query-q-error" role="alert" className="text-meta text-danger">
            {error}
          </p>
        )}
      </div>
      <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <legend className="sr-only">{t("filters")}</legend>
        <SelectField
          id="filter-journal"
          name="journal"
          label={t("journal")}
          defaultValue={values.journal ?? ""}
        >
          <option value="">{t("allJournals")}</option>
          {journals.map((journal) => (
            <option key={journal.slug} value={journal.slug}>
              {journal.title}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="filter-type"
          name="type"
          label={t("type")}
          defaultValue={values.type ?? ""}
        >
          <option value="">{t("allTypes")}</option>
          {types.map((type) => (
            <option key={type} value={type}>
              {cards(`articleTypes.${type}`)}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="filter-year"
          name="year"
          label={t("year")}
          defaultValue={values.year ? String(values.year) : ""}
        >
          <option value="">{t("allYears")}</option>
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </SelectField>
        <SelectField id="filter-sort" name="sort" label={t("sort")} defaultValue={values.sort}>
          {sorts.map((sort) => (
            <option key={sort} value={sort}>
              {t(`sortOptions.${sort}`)}
            </option>
          ))}
        </SelectField>
      </fieldset>
    </form>
  );
}
