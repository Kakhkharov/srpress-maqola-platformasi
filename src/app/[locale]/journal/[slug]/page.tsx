import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArticleGrid } from "@/components/article/article-grid";
import { JournalHeader } from "@/components/journal/journal-header";
import { MemberGrid } from "@/components/people/member-grid";
import { LinkCard } from "@/components/ui/link-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import {
  getCurrentIssue,
  getJournal,
  listEditorialBoard,
  listIssueArticles,
  listJournalSlugs,
  listOnlineFirst,
} from "@/server/content";

export async function generateStaticParams() {
  return (await listJournalSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const journal = await getJournal(await getActiveLocale(), slug);
  return journal ? { title: journal.title, description: journal.shortDescription } : {};
}

export default async function JournalPage({ params }: PageProps<"/[locale]/journal/[slug]">) {
  const { slug } = await params;
  const locale = await getActiveLocale();
  const journal = await getJournal(locale, slug);
  if (!journal) notFound();

  const t = await getTranslations("Journal");
  const cards = await getTranslations("Cards");
  const base = `/journal/${slug}`;
  const [current, special, board, onlineFirst] = await Promise.all([
    getCurrentIssue(locale, slug),
    getCurrentIssue(locale, slug, "special"),
    listEditorialBoard(locale, slug),
    listOnlineFirst(locale, slug),
  ]);
  const [currentArticles, specialArticles] = await Promise.all([
    current ? listIssueArticles(locale, slug, current.volume, current.number) : [],
    special ? listIssueArticles(locale, slug, special.volume, special.number) : [],
  ]);

  const infoCards = [
    { title: t("aimsAndScope"), text: journal.aimsAndScope, href: `${base}#aims-and-scope` },
    { title: t("subjects"), text: journal.subjects.join(", "), href: `${base}#subjects` },
    { title: t("cards.apc"), text: t("cards.apcText"), href: routes.apc },
    {
      title: t("cards.guidelines"),
      text: t("cards.guidelinesText"),
      href: routes.authorGuidelines,
    },
    { title: t("cards.ethics"), text: t("cards.ethicsText"), href: routes.publicationEthics },
  ];

  return (
    <>
      <JournalHeader journal={journal} />

      <div className="bg-surface py-15">
        <div className="container-page mx-auto">
          <div className="grid gap-8 bg-panel p-8 md:grid-cols-2 lg:px-12">
            <div className="flex flex-col gap-6">
              <p className="text-base">{journal.description}</p>
              <div>
                <h2 className="text-button font-bold">{t("chiefEditor")}:</h2>
                <p className="text-meta">
                  <span className="font-bold">{journal.chiefEditor.name}</span>{" "}
                  <span className="text-text-muted">{journal.chiefEditor.affiliation}</span>
                </p>
              </div>
            </div>
            <dl className="flex flex-col gap-5 text-button">
              <div>
                <dt className="font-bold">{t("frequency")}:</dt>
                <dd className="text-meta text-text-muted">{journal.frequency}</dd>
              </div>
              <div>
                <dt className="font-bold">{t("indexing")}:</dt>
                <dd className="text-meta text-text-muted">{journal.indexing.join(", ")}</dd>
              </div>
              <div id="aims-and-scope" className="scroll-mt-(--header-height)">
                <dt className="font-bold">{t("aimsAndScope")}:</dt>
                <dd className="text-meta text-text-muted">{journal.aimsAndScope}</dd>
              </div>
              <div id="subjects" className="scroll-mt-(--header-height)">
                <dt className="font-bold">{t("subjects")}:</dt>
                <dd>
                  <ul className="list-disc pl-5 text-meta text-text-muted">
                    {journal.subjects.map((subject) => (
                      <li key={subject}>{subject}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="container-page mx-auto flex flex-col gap-16 py-12">
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {infoCards.map((card) => (
            <li key={card.title}>
              <LinkCard href={card.href} title={card.title} text={card.text} />
            </li>
          ))}
        </ul>

        <section aria-labelledby="journal-current">
          <SectionHeading
            id="journal-current"
            title={`${t("currentIssue")} ${t("regular")}`}
            viewAll={
              current
                ? { href: current.href, label: cards("viewAll", { count: currentArticles.length }) }
                : undefined
            }
          />
          <ArticleGrid articles={currentArticles.slice(0, 4)} />
        </section>

        <section aria-labelledby="journal-special">
          <SectionHeading
            id="journal-special"
            title={t("specialIssue")}
            viewAll={{
              href: `/special-issue/${slug}`,
              label: cards("viewAll", { count: specialArticles.length }),
            }}
          />
          <ArticleGrid articles={specialArticles.slice(0, 4)} />
        </section>

        <section aria-labelledby="journal-board">
          <SectionHeading
            id="journal-board"
            title={t("editorialBoard")}
            viewAll={{
              href: `/editorialBoard/${slug}`,
              label: cards("viewAll", { count: board.length }),
            }}
          />
          <MemberGrid members={board.slice(0, 4)} />
        </section>

        <section aria-labelledby="journal-online-first">
          <SectionHeading
            id="journal-online-first"
            title={t("onlineFirst")}
            viewAll={{
              href: `/onlineFirstArticles/${slug}`,
              label: cards("viewAll", { count: onlineFirst.length }),
            }}
          />
          <ArticleGrid articles={onlineFirst.slice(0, 4)} />
        </section>
      </div>
    </>
  );
}
