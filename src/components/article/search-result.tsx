import { getFormatter, getTranslations } from "next-intl/server";
import { Highlight } from "@/components/ui/highlight";
import { Link } from "@/i18n/navigation";
import type { ArticleHit } from "@/server/content";

/** One search hit: title and abstract snippet with the search words marked. */
export async function SearchResult({ hit, terms }: { hit: ArticleHit; terms: string[] }) {
  const t = await getTranslations("Cards");
  const format = await getFormatter();
  return (
    <article className="flex flex-col gap-2 rounded-card bg-surface p-(--card-padding)">
      <p className="text-tag text-text-muted">
        <span className="font-bold text-text uppercase">{t(`articleTypes.${hit.type}`)}</span>
        {" · "}
        {format.dateTime(new Date(hit.onlineAt), { dateStyle: "medium" })}
        {" · "}
        {hit.journalTitle}
      </p>
      <h3 className="text-title font-medium">
        <Link href={hit.href} className="text-text hover:text-brand">
          <Highlight text={hit.title} terms={terms} />
        </Link>
      </h3>
      <p className="text-meta text-text-muted">
        <span className="sr-only">{t("authors")}: </span>
        <Highlight text={hit.authors.join(", ")} terms={terms} />
      </p>
      {hit.snippet && (
        <p className="text-meta text-text-soft">
          <Highlight text={hit.snippet} terms={terms} />
        </p>
      )}
      <p className="text-tag text-text-muted">
        {t("doi")} <Highlight text={hit.doi} terms={terms} />
      </p>
    </article>
  );
}
