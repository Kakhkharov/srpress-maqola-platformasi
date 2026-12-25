import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { OpenAccessIcon } from "@/components/ui/icons";
import { JournalLinksBar } from "./journal-links-bar";
import type { JournalSummary } from "@/server/content";

/**
 * Home-page journal card (reference "JournalCard"): 160 x 250 cover, title with open-access
 * mark, short description + "View more", chief editor, ratings, and a green link bar.
 */
export async function JournalCard({ journal }: { journal: JournalSummary }) {
  const t = await getTranslations("Cards");
  const href = `/journal/${journal.slug}`;

  return (
    <article className="flex gap-5 max-sm:flex-col">
      <Link href={href} className="shrink-0 self-start" tabIndex={-1} aria-hidden="true">
        <Image
          src={journal.cover.src}
          alt=""
          width={journal.cover.width}
          height={journal.cover.height}
          className="h-(--journal-cover-height) w-(--journal-cover-width) object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-col">
        <h3 className="flex items-start gap-2 text-title font-medium text-text">
          <Link href={href} className="text-text hover:text-brand hover:no-underline">
            {journal.title}
          </Link>
          {journal.isOpenAccess && (
            <span className="text-accent-text" title={t("openAccess")}>
              <OpenAccessIcon size={25} />
              <span className="sr-only">{t("openAccess")}</span>
            </span>
          )}
        </h3>
        <p className="mt-2 text-button text-text-soft">
          {journal.shortDescription}{" "}
          <Link href={href} className="ml-1 text-action font-medium text-accent-text">
            {t("viewMore")}
            <span className="sr-only">: {journal.title}</span>
          </Link>
        </p>
        <div className="mt-6">
          <p className="mb-0.5 text-meta font-medium text-text">{t("chiefEditor")}</p>
          <p className="text-meta text-text-muted">
            <span className="font-bold">{journal.chiefEditor.name}</span>,{" "}
            {journal.chiefEditor.affiliation}
          </p>
        </div>
        <ul className="mt-1 flex flex-wrap items-center text-xs text-text">
          {journal.ratings.map((rating, index) => (
            <li key={rating.label} className="flex items-center">
              {index > 0 && (
                <span aria-hidden="true" className="mx-2.5 font-bold">
                  |
                </span>
              )}
              <strong className="mr-1.5 font-bold">{rating.label}:</strong>
              <span>{rating.value}</span>
            </li>
          ))}
        </ul>
        <JournalLinksBar journal={journal} />
      </div>
    </article>
  );
}
