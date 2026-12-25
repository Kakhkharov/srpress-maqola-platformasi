import { getTranslations } from "next-intl/server";
import { ArticleGrid } from "@/components/article/article-grid";
import { Link } from "@/i18n/navigation";
import type { ArticleSummary, IssueRef } from "@/server/content";

interface IssueBlockProps {
  id: string;
  title: string;
  titleHref?: string;
  issue: IssueRef;
  articles: ArticleSummary[];
}

/** A titled block with one issue's label (linked) and its article cards in 3 columns. */
export async function IssueBlock({ id, title, titleHref, issue, articles }: IssueBlockProps) {
  const t = await getTranslations("Journal");
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="text-title font-medium">
        {titleHref ? (
          <Link href={titleHref} className="text-text hover:text-brand">
            {title}
          </Link>
        ) : (
          title
        )}
      </h2>
      <p>
        <Link href={issue.href} className="text-action font-bold text-brand">
          {t("issueFull", { volume: issue.volume, number: issue.number, label: issue.label })}
        </Link>
      </p>
      <ArticleGrid articles={articles} columns={3} />
    </section>
  );
}
