import { getTranslations } from "next-intl/server";
import { Pagination } from "@/components/ui/pagination";
import { getActiveLocale } from "@/i18n/locale";
import { enumParam, pageParam, type RawParams } from "@/lib/search-params";
import { queryArticles, type ArticleQuery, type ArticleQuerySort } from "@/server/content";
import { ArticleGrid } from "./article-grid";
import { SortLinks } from "./sort-links";

const listSorts: ArticleQuerySort[] = ["recent", "views", "title"];

interface ArticleListingProps {
  searchParams: Promise<RawParams>;
  /** Fixed part of the query (journal, Online First). */
  scope?: Pick<ArticleQuery, "journal" | "onlineFirst">;
  /** Locale-free path of the page, for sort and page links. */
  path: string;
  /** Hidden h2 for pages whose list has no visible heading (keeps heading order). */
  heading?: string;
}

/** Sortable, paginated article card grid driven by `?sort=` and `?page=`. Render inside Suspense. */
export async function ArticleListing({
  searchParams,
  scope = {},
  path,
  heading,
}: ArticleListingProps) {
  const locale = await getActiveLocale();
  const t = await getTranslations("Search");
  const params = await searchParams;
  const sort = enumParam(params, "sort", listSorts) ?? "recent";
  const result = await queryArticles(locale, { ...scope, sort, page: pageParam(params) });

  return (
    <div>
      {heading && <h2 className="sr-only">{heading}</h2>}
      {result.total > 0 && (
        <SortLinks
          current={sort}
          options={listSorts}
          path={path}
          summary={t("showing", {
            from: (result.page - 1) * result.pageSize + 1,
            to: (result.page - 1) * result.pageSize + result.items.length,
            total: result.total,
          })}
        />
      )}
      <ArticleGrid articles={result.items} columns={3} />
      <Pagination page={result.page} pageCount={result.pageCount} path={path} params={{ sort }} />
    </div>
  );
}
