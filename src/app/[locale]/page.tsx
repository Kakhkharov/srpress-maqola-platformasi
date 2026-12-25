import { getTranslations } from "next-intl/server";
import { ArticleGrid } from "@/components/article/article-grid";
import { Hero } from "@/components/home/hero";
import { JournalCard } from "@/components/journal/journal-card";
import { Ribbon } from "@/components/layout/ribbon";
import { MemberGrid } from "@/components/people/member-grid";
import { ButtonLink } from "@/components/ui/button";
import { PromoCard } from "@/components/ui/promo-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Tabs } from "@/components/ui/tabs";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import type { Locale } from "@/i18n/routing";
import {
  listArticles,
  listEditorialBoard,
  listHeroSlides,
  listIssueArticles,
  listIssues,
  listJournals,
  listOnlineFirst,
} from "@/server/content";

async function listSpecialIssueArticles(locale: Locale) {
  const journals = await listJournals(locale);
  const perJournal = await Promise.all(
    journals.map(async (journal) => {
      const [latest] = await listIssues(locale, journal.slug, "special");
      return latest ? listIssueArticles(locale, journal.slug, latest.volume, latest.number) : [];
    }),
  );
  return perJournal.flat();
}

export default async function HomePage() {
  const locale = await getActiveLocale();
  const t = await getTranslations("Home");
  const cards = await getTranslations("Cards");

  const [slides, journals, onlineFirst, special, mostViewed, recent, board, allArticles] =
    await Promise.all([
      listHeroSlides(locale),
      listJournals(locale),
      listOnlineFirst(locale),
      listSpecialIssueArticles(locale),
      listArticles(locale, { sort: "views", limit: 4 }),
      listArticles(locale, { sort: "recent", limit: 4 }),
      listEditorialBoard(locale),
      listArticles(locale),
    ]);
  const seniorEditors = board.filter((member) => member.role !== "editor").slice(0, 4);

  return (
    <>
      <Hero slides={slides} />
      <Ribbon />

      <div className="container-page mx-auto flex flex-col gap-16 py-16">
        <section aria-labelledby="home-journals">
          <SectionHeading
            id="home-journals"
            title={t("journals")}
            viewAll={{ href: routes.journals, label: cards("viewAll", { count: journals.length }) }}
          />
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_var(--sidebar-width)]">
            <ul className="grid gap-12 xl:grid-cols-2">
              {journals.map((journal) => (
                <li key={journal.slug}>
                  <JournalCard journal={journal} />
                </li>
              ))}
            </ul>
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
              <li>
                <PromoCard
                  title={t("statusTitle")}
                  image={{ src: "/samples/promo-status.svg", alt: "" }}
                >
                  <form action={`/${locale}${routes.articleStatus}`} method="get">
                    <p className="mb-4">{t("statusText")}</p>
                    <div className="flex gap-2.5">
                      <label htmlFor="home-article-no" className="sr-only">
                        {t("statusPlaceholder")}
                      </label>
                      <input
                        id="home-article-no"
                        name="no"
                        required
                        minLength={3}
                        placeholder={t("statusPlaceholder")}
                        className="input min-w-0 flex-1 inset-shadow-input"
                      />
                      <button type="submit" className="btn shrink-0">
                        {t("statusButton")}
                      </button>
                    </div>
                  </form>
                </PromoCard>
              </li>
              <li>
                <PromoCard
                  title={t("reviewerTitle")}
                  image={{ src: "/samples/promo-reviewer.svg", alt: "" }}
                >
                  <p className="mb-4">{t("reviewerText")}</p>
                  <ButtonLink href={routes.becomeReviewer} variant="pill">
                    {t("reviewerLink")}
                  </ButtonLink>
                </PromoCard>
              </li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="home-online-first">
          <SectionHeading
            id="home-online-first"
            title={t("onlineFirst")}
            viewAll={{
              href: routes.onlineFirst,
              label: cards("viewAll", { count: onlineFirst.length }),
            }}
          />
          <ArticleGrid articles={onlineFirst.slice(0, 4)} />
        </section>

        <section aria-labelledby="home-special">
          <SectionHeading
            id="home-special"
            title={t("specialIssues")}
            viewAll={{
              href: routes.specialIssues,
              label: cards("viewAll", { count: special.length }),
            }}
          />
          <ArticleGrid articles={special.slice(0, 4)} />
        </section>

        <section aria-labelledby="home-articles">
          <SectionHeading
            id="home-articles"
            title={t("articles")}
            viewAll={{
              href: routes.articles,
              label: cards("viewAll", { count: allArticles.length }),
            }}
          />
          <Tabs
            label={t("articles")}
            tabs={[
              {
                id: "viewed",
                label: t("mostViewed"),
                panel: <ArticleGrid articles={mostViewed} />,
              },
              { id: "recent", label: t("mostRecent"), panel: <ArticleGrid articles={recent} /> },
            ]}
          />
        </section>

        <section aria-labelledby="home-board">
          <SectionHeading
            id="home-board"
            title={t("editorialBoard")}
            viewAll={{
              href: routes.editorialBoard,
              label: cards("viewAll", { count: board.length }),
            }}
          />
          <MemberGrid members={seniorEditors} />
        </section>
      </div>
    </>
  );
}
