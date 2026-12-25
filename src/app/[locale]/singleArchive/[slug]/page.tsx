import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { JournalHeader } from "@/components/journal/journal-header";
import { PageLayout } from "@/components/layout/page-layout";
import { Link } from "@/i18n/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { getJournal, listJournalSlugs, listVolumes } from "@/server/content";

export async function generateStaticParams() {
  return (await listJournalSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/singleArchive/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const journal = await getJournal(await getActiveLocale(), slug);
  const t = await getTranslations("Journal");
  return { title: journal ? `${t("archive")}: ${journal.title}` : t("archive") };
}

export default async function JournalArchivePage({
  params,
}: PageProps<"/[locale]/singleArchive/[slug]">) {
  const { slug } = await params;
  const locale = await getActiveLocale();
  const journal = await getJournal(locale, slug);
  if (!journal) notFound();
  const t = await getTranslations("Journal");
  const volumes = await listVolumes(locale, slug);

  return (
    <>
      <JournalHeader journal={journal} />
      <PageLayout>
        <h2 className="text-section font-medium">{t("archive")}</h2>
        <ul className="flex flex-col gap-6">
          {volumes.map((volume) => (
            <li key={volume.number} className="rounded-card bg-surface p-(--card-padding)">
              <h3 className="text-title font-medium">
                <Link href={volume.href} className="text-text hover:text-brand">
                  {t("volume", { volume: volume.number, year: volume.year })}
                </Link>
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {volume.issues.map((issue) => (
                  <li key={issue.href}>
                    <Link
                      href={issue.href}
                      className="inline-flex h-(--pill-height) items-center rounded-pill border border-border px-4 text-button text-text hover:border-brand hover:text-brand hover:no-underline"
                    >
                      {t("issue", { number: issue.number })} · {issue.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </PageLayout>
    </>
  );
}
