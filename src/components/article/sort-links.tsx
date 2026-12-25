import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildQuery } from "@/lib/search-params";
import type { ArticleQuerySort } from "@/server/content";

interface SortLinksProps {
  current: ArticleQuerySort;
  options: ArticleQuerySort[];
  path: string;
  params?: Record<string, string | number | undefined>;
  /** "Showing 1–9 of 16". */
  summary: string;
}

/** Result count and sort choice as plain links (page resets to 1). */
export async function SortLinks({ current, options, path, params = {}, summary }: SortLinksProps) {
  const t = await getTranslations("Search");
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <p className="text-meta text-text-muted" aria-live="polite">
        {summary}
      </p>
      <nav aria-label={t("sort")} className="flex flex-wrap items-center gap-2 text-meta">
        <span aria-hidden="true" className="text-text-muted">
          {t("sort")}:
        </span>
        <ul className="flex flex-wrap gap-2">
          {options.map((option) => (
            <li key={option}>
              <Link
                href={`${path}${buildQuery({ ...params, sort: option })}`}
                aria-current={option === current ? "true" : undefined}
                className="inline-flex rounded-pill border border-border px-3 py-1 text-text hover:border-brand hover:text-brand hover:no-underline aria-[current]:border-brand aria-[current]:bg-brand aria-[current]:text-surface"
              >
                {t(`sortOptions.${option}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
