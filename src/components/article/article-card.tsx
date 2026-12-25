import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { EyeIcon } from "@/components/ui/icons";
import type { ArticleSummary } from "@/server/content";

/**
 * Article card (reference "CardArticle"): 261 px column, white, 8 px radius, whole card is a
 * link. Type tag, date, title, authors, DOI, journal name, views.
 */
export async function ArticleCard({ article }: { article: ArticleSummary }) {
  const t = await getTranslations("Cards");
  const format = await getFormatter();
  const date = format.dateTime(new Date(article.onlineAt), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <article className="h-full">
      <Link
        href={article.href}
        className="group flex h-full flex-col rounded-card bg-surface text-text hover:no-underline focus-visible:outline-offset-4"
      >
        <div className="flex flex-1 flex-col px-(--card-padding) pt-(--card-padding)">
          <p className="mb-1 text-tag font-bold text-text uppercase">
            {t(`articleTypes.${article.type}`)}
          </p>
          <p className="text-tag text-text">{t("publishedOn", { date })}</p>
          <h3 className="mt-6 mb-5 text-title font-medium text-text group-hover:text-brand">
            {article.title}
          </h3>
          <p className="text-meta text-text-muted">
            <span className="sr-only">{t("authors")}: </span>
            {article.authors.join(", ")}
          </p>
          <span className="min-h-6 flex-1" />
          <p className="text-tag text-text-muted">
            {t("doi")}&nbsp; <span>{article.doi}</span>
          </p>
          <p className="text-meta font-medium text-text-muted">{article.journalTitle}</p>
        </div>
        <p className="flex items-center gap-1.5 px-(--card-padding) py-4 text-meta text-text-muted">
          <EyeIcon />
          {t("views", { count: article.views })}
        </p>
      </Link>
    </article>
  );
}
