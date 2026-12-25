import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { OpenAccessIcon } from "@/components/ui/icons";
import type { JournalSummary, VolumeView } from "@/server/content";

interface ArchiveCardProps {
  journal: JournalSummary;
  volumes: VolumeView[];
}

/**
 * Archive card (reference "/archive"): white card with cover, title, up to 8 volume pills and a
 * bottom strip with ISSN, frequency and a dark "All archive list" link.
 */
export async function ArchiveCard({ journal, volumes }: ArchiveCardProps) {
  const t = await getTranslations("Journal");
  const cards = await getTranslations("Cards");
  const archiveHref = `/singleArchive/${journal.slug}`;

  return (
    <article className="overflow-hidden rounded-card bg-surface">
      <div className="flex gap-5 p-4 max-sm:flex-col">
        <Image
          src={journal.cover.src}
          alt=""
          width={journal.cover.width}
          height={journal.cover.height}
          className="h-(--journal-cover-height) w-(--journal-cover-width) shrink-0 object-cover max-sm:hidden"
        />
        <div className="min-w-0 flex-1 pt-2">
          <h2 className="flex items-start gap-2 text-title font-medium text-text">
            <Link
              href={`/journal/${journal.slug}`}
              className="text-text hover:text-brand hover:no-underline"
            >
              {journal.title}
            </Link>
            {journal.isOpenAccess && (
              <span className="text-accent-text" title={cards("openAccess")}>
                <OpenAccessIcon size={22} />
                <span className="sr-only">{cards("openAccess")}</span>
              </span>
            )}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {volumes.slice(0, 8).map((volume) => (
              <li key={volume.number}>
                <Link
                  href={volume.href}
                  className="inline-flex h-(--pill-height) items-center rounded-pill border border-border px-3 text-meta text-text uppercase hover:border-brand hover:text-brand hover:no-underline"
                >
                  {t("volume", { volume: volume.number, year: volume.year })}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="grid text-button sm:grid-cols-4">
        <dl className="contents">
          <div className="flex gap-1.5 border-r border-surface bg-quick-link-bg px-4 py-3">
            <dt className="font-bold">{t("printIssn")}</dt>
            <dd>{journal.printIssn}</dd>
          </div>
          <div className="flex gap-1.5 border-r border-surface bg-quick-link-bg px-4 py-3">
            <dt className="font-bold">{t("onlineIssn")}</dt>
            <dd>{journal.onlineIssn}</dd>
          </div>
          <div className="flex gap-1.5 bg-quick-link-bg px-4 py-3">
            <dt className="font-bold">{t("frequency")}</dt>
            <dd className="truncate" title={journal.frequency}>
              {journal.frequency}
            </dd>
          </div>
        </dl>
        <div className="flex">
          <Link
            href={archiveHref}
            className="flex flex-1 items-center justify-center gap-1 bg-navy px-4 py-3 font-bold text-surface hover:text-surface hover:no-underline hover:brightness-125"
          >
            {t("allArchive")} <span aria-hidden="true">→</span>
            <span className="sr-only">: {journal.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
