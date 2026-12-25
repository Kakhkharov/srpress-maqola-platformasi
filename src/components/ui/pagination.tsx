import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildQuery, pageWindow } from "@/lib/search-params";
import { ChevronRightIcon } from "./icons";

interface PaginationProps {
  page: number;
  pageCount: number;
  /** Locale-free path, e.g. "/articles". */
  path: string;
  /** Other query values to keep (sort, filters). */
  params?: Record<string, string | number | undefined>;
}

const itemClass =
  "flex size-10 items-center justify-center rounded-control border border-border bg-surface text-button text-text hover:border-brand hover:text-brand hover:no-underline";

/** GET-link pagination (works without JavaScript). Hidden when there is one page. */
export async function Pagination({ page, pageCount, path, params = {} }: PaginationProps) {
  if (pageCount <= 1) return null;
  const t = await getTranslations("Pagination");
  const href = (n: number) => `${path}${buildQuery({ ...params, page: n })}`;

  return (
    <nav aria-label={t("label")} className="mt-8 flex justify-center">
      <ul className="flex flex-wrap items-center gap-2">
        {page > 1 && (
          <li>
            <Link href={href(page - 1)} rel="prev" className={itemClass}>
              <ChevronRightIcon size={16} className="rotate-180" />
              <span className="sr-only">{t("previous")}</span>
            </Link>
          </li>
        )}
        {pageWindow(page, pageCount).map((item, index) =>
          item === "gap" ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-text-muted">
              …
            </li>
          ) : (
            <li key={item}>
              {item === page ? (
                <span
                  aria-current="page"
                  className={`${itemClass} border-brand bg-brand text-surface hover:text-surface`}
                >
                  <span className="sr-only">{t("page")} </span>
                  {item}
                </span>
              ) : (
                <Link href={href(item)} className={itemClass}>
                  <span className="sr-only">{t("page")} </span>
                  {item}
                </Link>
              )}
            </li>
          ),
        )}
        {page < pageCount && (
          <li>
            <Link href={href(page + 1)} rel="next" className={itemClass}>
              <ChevronRightIcon size={16} />
              <span className="sr-only">{t("next")}</span>
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
