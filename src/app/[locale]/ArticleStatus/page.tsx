import type { Metadata } from "next";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { QueryForm } from "@/components/forms/query-form";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { ButtonLink } from "@/components/ui/button";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { firstParam } from "@/lib/search-params";
import { ARTICLE_NO_PATTERN, findArticleStatus } from "@/server/content";

type Props = PageProps<"/[locale]/ArticleStatus">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("articleStatus"), robots: { index: false, follow: true } };
}

async function StatusResult({ searchParams }: { searchParams: Props["searchParams"] }) {
  const locale = await getActiveLocale();
  const t = await getTranslations("Status");
  const format = await getFormatter();
  const number = firstParam(await searchParams, "no");
  const error =
    number.length === 0
      ? undefined
      : number.length < 3
        ? t("minChars")
        : !ARTICLE_NO_PATTERN.test(number)
          ? t("invalidFormat")
          : undefined;
  const found = number && !error ? await findArticleStatus(locale, number) : undefined;

  return (
    <>
      <QueryForm
        action={`/${locale}${routes.articleStatus}`}
        name="no"
        label={t("label")}
        placeholder={t("placeholder")}
        button={t("button")}
        defaultValue={number}
        error={error}
      />
      <div aria-live="polite">
        {found === null && <p className="text-danger">{t("notFound", { number })}</p>}
        {found && (
          <article className="flex flex-col gap-3 rounded-card bg-surface p-(--card-padding)">
            <p className="text-meta text-text-muted">{found.article.articleNo}</p>
            <h2 className="text-title font-medium">{found.article.title}</h2>
            <p>
              <span className="font-bold">{t("status")}: </span>
              <span className="text-brand">{t(found.status)}</span>
            </p>
            <ol aria-label={t("timeline")} className="my-2 flex flex-col gap-0">
              {found.timeline.map((step) => (
                <li key={step.stage} className="relative flex gap-3 pb-4 pl-1 last:pb-0">
                  <span
                    aria-hidden="true"
                    className={`mt-1 size-3 shrink-0 rounded-pill border-2 ${step.done ? "border-brand bg-brand" : "border-border bg-surface"}`}
                  />
                  <span className="flex flex-col">
                    <span className={step.done ? "font-medium" : "text-text-muted"}>
                      {t(`stages.${step.stage}`)}
                      {step.done && <span className="sr-only"> ({t("done")})</span>}
                    </span>
                    <span className="text-meta text-text-muted">
                      {step.date
                        ? format.dateTime(new Date(step.date), { dateStyle: "medium" })
                        : step.done
                          ? t("notRecorded")
                          : t("pending")}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <ButtonLink href={found.article.href} variant="pill" className="self-start">
              {t("open")}
            </ButtonLink>
          </article>
        )}
        {found === undefined && <p className="text-meta text-text-muted">{t("hint")}</p>}
      </div>
    </>
  );
}

export default async function ArticleStatusPage({ searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("articleStatus")} image={pageBanners.articleStatus} />
      <PageLayout>
        <Suspense>
          <StatusResult searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
