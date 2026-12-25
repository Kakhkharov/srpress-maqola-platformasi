import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { OpenAccessIcon } from "@/components/ui/icons";
import type { JournalSummary } from "@/server/content";
import { JournalLinksBar } from "./journal-links-bar";

/**
 * Journal row of the "All journals" and "Current issues" pages: cover, title with open-access
 * mark, short description, a facts grid (short name, ISSN, ratings), frequency and link bar.
 */
export async function JournalRow({ journal }: { journal: JournalSummary }) {
  const t = await getTranslations("Journal");
  const cards = await getTranslations("Cards");
  const href = `/journal/${journal.slug}`;
  const facts = [
    { label: t("shortName"), value: journal.shortName },
    { label: t("printIssn"), value: journal.printIssn },
    { label: t("onlineIssn"), value: journal.onlineIssn },
    ...journal.ratings.filter((rating) => rating.label !== "ISSN"),
  ];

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
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="flex items-start gap-2 text-title font-medium text-text">
          <Link href={href} className="text-text hover:text-brand hover:no-underline">
            {journal.title}
          </Link>
          {journal.isOpenAccess && (
            <span className="text-accent-text" title={cards("openAccess")}>
              <OpenAccessIcon size={25} />
              <span className="sr-only">{cards("openAccess")}</span>
            </span>
          )}
        </h2>
        <p className="mt-2 text-button text-text-soft">{journal.shortDescription}</p>
        <dl className="mt-3 grid grid-cols-1 gap-y-3 text-meta sm:grid-cols-3">
          {facts.map((fact) => (
            <div key={fact.label} className="flex gap-1.5 border-l border-text-muted pl-2">
              <dt className="font-medium text-text">{fact.label}</dt>
              <dd className="text-text-muted">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-meta text-text-muted">
          <span className="font-medium text-text">{t("frequency")}: </span>
          {journal.frequency}
        </p>
        <JournalLinksBar journal={journal} />
      </div>
    </article>
  );
}
