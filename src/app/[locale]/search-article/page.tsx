import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { SearchResult } from "@/components/article/search-result";
import { SortLinks } from "@/components/article/sort-links";
import { SearchForm } from "@/components/forms/search-form";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { Pagination } from "@/components/ui/pagination";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { enumParam, firstParam, pageParam } from "@/lib/search-params";
import {
  listJournals,
  MIN_QUERY_LENGTH,
  queryArticles,
  type ArticleQuerySort,
  type ArticleType,
} from "@/server/content";

type Props = PageProps<"/[locale]/search-article">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("search"), robots: { index: false, follow: true } };
}

const sorts: ArticleQuerySort[] = ["relevance", "recent", "views", "title"];
const types: ArticleType[] = ["research", "review", "shortCommunication"];

async function SearchResults({ searchParams }: { searchParams: Props["searchParams"] }) {
  const locale = await getActiveLocale();
  const t = await getTranslations("Search");
  const params = await searchParams;
  const journals = await listJournals(locale);
  const q = firstParam(params, "q");
  const journal = enumParam(
    params,
    "journal",
    journals.map((item) => item.slug),
  );
  const type = enumParam(params, "type", types);
  const yearValue = Number.parseInt(firstParam(params, "year"), 10);
  const year = Number.isFinite(yearValue) ? yearValue : undefined;
  const sort = enumParam(params, "sort", sorts) ?? "relevance";
  const tooShort = q.length > 0 && q.length < MIN_QUERY_LENGTH;
  const { years } = await queryArticles(locale);
  const result =
    q.length >= MIN_QUERY_LENGTH
      ? await queryArticles(locale, { q, journal, type, year, sort, page: pageParam(params) })
      : null;
  const kept = { q, journal, type, year, sort };

  return (
    <>
      <SearchForm
        action={`/${locale}${routes.search}`}
        values={{ q, journal, type, year, sort }}
        journals={journals}
        years={years}
        error={tooShort ? t("minChars") : undefined}
      />
      {result ? (
        <section aria-labelledby="search-results" className="mt-8">
          <h2 id="search-results" className="mb-2 text-title font-medium">
            {t("results", { count: result.total, query: q })}
          </h2>
          {result.total > 0 ? (
            <>
              <SortLinks
                current={sort}
                options={sorts}
                path={routes.search}
                params={{ q, journal, type, year }}
                summary={t("showing", {
                  from: (result.page - 1) * result.pageSize + 1,
                  to: (result.page - 1) * result.pageSize + result.items.length,
                  total: result.total,
                })}
              />
              <ol className="flex flex-col gap-4">
                {result.items.map((hit) => (
                  <li key={hit.articleNo}>
                    <SearchResult hit={hit} terms={result.terms} />
                  </li>
                ))}
              </ol>
              <Pagination
                page={result.page}
                pageCount={result.pageCount}
                path={routes.search}
                params={kept}
              />
            </>
          ) : (
            <p className="text-text-muted">{t("noResultsHint")}</p>
          )}
        </section>
      ) : (
        <p className="mt-4 text-meta text-text-muted">{t("hint")}</p>
      )}
    </>
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("search")} image={pageBanners.search} />
      <PageLayout>
        <Suspense>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
