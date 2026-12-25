import { Fragment } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { JournalSummary } from "@/server/content";

/** Green "Current Issue | Special Issue | Archive" bar under a journal card or row. */
export async function JournalLinksBar({ journal }: { journal: JournalSummary }) {
  const t = await getTranslations("Cards");
  const links = [
    { label: t("currentIssue"), href: `/journal/${journal.slug}/current-issue` },
    { label: t("specialIssue"), href: `/special-issue/${journal.slug}` },
    { label: t("archive"), href: `/singleArchive/${journal.slug}` },
  ];
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-3 bg-success-bg px-1.5 py-1.5 text-action font-bold text-brand">
      {links.map((link, index) => (
        <Fragment key={link.href}>
          {index > 0 && <span aria-hidden="true">|</span>}
          <Link href={link.href} className="text-brand hover:text-hover hover:no-underline">
            {link.label}
            <span className="sr-only">: {journal.title}</span>
          </Link>
        </Fragment>
      ))}
    </p>
  );
}
