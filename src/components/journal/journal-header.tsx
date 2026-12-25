import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ChevronRightIcon } from "@/components/ui/icons";
import type { JournalDetail } from "@/server/content";

/**
 * Journal header (reference "/journal/{slug}"): 48 px white bar with the journal name and its
 * sections, a 320 px banner with cover, title, ISSN / ratings strip and "Submit Article", and a
 * row of grey quick links.
 */
export async function JournalHeader({
  journal,
  barOnly = false,
}: {
  journal: Pick<
    JournalDetail,
    "slug" | "shortName" | "title" | "banner" | "cover" | "printIssn" | "onlineIssn" | "ratings"
  >;
  /** Article pages show only the 48 px journal bar (reference article page). */
  barOnly?: boolean;
}) {
  const t = await getTranslations("Journal");
  const base = `/journal/${journal.slug}`;
  const sections = [
    { label: t("about"), href: base },
    { label: t("currentIssue"), href: `${base}/current-issue` },
    { label: t("specialIssue"), href: `/special-issue/${journal.slug}` },
    { label: t("editorialBoard"), href: `/editorialBoard/${journal.slug}` },
    { label: t("onlineFirst"), href: `/onlineFirstArticles/${journal.slug}` },
    { label: t("archive"), href: `/singleArchive/${journal.slug}` },
  ];
  const quickLinks = [
    { label: t("currentIssue"), href: `${base}/current-issue` },
    { label: t("specialIssue"), href: `/special-issue/${journal.slug}` },
    { label: t("archive"), href: `/singleArchive/${journal.slug}` },
    { label: t("mostViewed"), href: `${base}/most-viewed` },
  ];
  const facts = [
    { label: t("printIssn"), value: journal.printIssn },
    { label: t("onlineIssn"), value: journal.onlineIssn },
    ...journal.ratings.filter((rating) => rating.label !== "ISSN"),
  ];

  return (
    <div>
      <nav aria-label={t("navLabel")} className="border-b border-border-light bg-surface">
        <div className="container-page mx-auto flex h-(--journal-bar-height) items-center gap-8 overflow-x-auto">
          <Link
            href={base}
            className="shrink-0 font-medium whitespace-nowrap text-accent-text hover:text-accent-text"
          >
            {journal.shortName}
          </Link>
          <ul className="flex shrink-0 items-center gap-5 text-button font-medium whitespace-nowrap">
            {sections.map((section) => (
              <li key={section.href}>
                <Link href={section.href} className="text-text hover:text-brand hover:no-underline">
                  {section.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {!barOnly && (
        <>
          <div className="relative isolate flex min-h-(--journal-banner-height) flex-col justify-between overflow-hidden">
            <Image
              src={journal.banner}
              alt=""
              fill
              priority
              sizes="100vw"
              className="-z-10 object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-banner-shade" />
            <div className="container-page mx-auto flex flex-1 items-center gap-6 py-8">
              <Image
                src={journal.cover.src}
                alt=""
                width={journal.cover.width}
                height={journal.cover.height}
                className="h-37.5 w-24 shrink-0 border-4 border-surface object-cover max-sm:hidden"
              />
              <h1 className="max-w-(--main-column) text-hero-slide font-medium text-surface">
                {journal.title}
              </h1>
            </div>
            <div className="flex flex-wrap justify-end">
              <dl className="flex flex-wrap bg-banner-overlay">
                {facts.map((fact) => (
                  <div key={fact.label} className="border-r border-border px-5 py-2">
                    <dt className="text-button text-text">{fact.label}</dt>
                    <dd className="text-base text-text-muted">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <Link
                href="/submit-your-research"
                className="flex items-center gap-2 bg-(image:--gradient-cta-orange) px-8 py-3 font-bold text-surface hover:text-surface hover:no-underline hover:brightness-105 max-sm:w-full max-sm:justify-center"
              >
                {t("submitArticle")}
                <ChevronRightIcon size={16} />
              </Link>
            </div>
          </div>

          <nav aria-label={t("quickLinks")} className="bg-surface py-3.75">
            <ul className="container-page mx-auto flex flex-wrap justify-center gap-5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex rounded-control bg-quick-link-bg p-(--quick-link-padding) text-button font-medium text-quick-link-text hover:text-brand hover:no-underline max-sm:px-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </div>
  );
}
