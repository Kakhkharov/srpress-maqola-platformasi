import { getTranslations } from "next-intl/server";
import type { ArticleSummary } from "@/server/content";
import { ArticleCard } from "./article-card";

/** Grid of article cards: 4 columns of 261 px at 1440, 2 on tablets, 1 on phones. */
export async function ArticleGrid({
  articles,
  columns = 4,
}: {
  articles: ArticleSummary[];
  columns?: 3 | 4;
}) {
  const t = await getTranslations("Journal");
  if (articles.length === 0) {
    return <p className="text-text-muted">{t("noArticles")}</p>;
  }
  return (
    <ul
      className={`grid grid-cols-1 gap-8 sm:grid-cols-2 ${columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
    >
      {articles.map((article) => (
        <li key={article.articleNo}>
          <ArticleCard article={article} />
        </li>
      ))}
    </ul>
  );
}
