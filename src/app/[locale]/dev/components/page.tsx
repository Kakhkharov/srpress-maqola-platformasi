import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArticleCard } from "@/components/article/article-card";
import { SelectField, TextField } from "@/components/forms/field";
import { JournalCard } from "@/components/journal/journal-card";
import { Ribbon } from "@/components/layout/ribbon";
import { ButtonLink } from "@/components/ui/button";
import { ButtonShowcase } from "@/components/ui/button-showcase";
import { PromoCard } from "@/components/ui/promo-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { devPagesEnabled } from "@/config/env";
import { routes } from "@/config/navigation";
import type { Locale } from "@/i18n/routing";
import { listJournals, listRecentArticles } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DevComponents");
  return { title: t("title"), robots: { index: false, follow: false } };
}

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <h2 id={id} className="text-article-h font-medium text-accent-text uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function DevComponentsPage() {
  if (!devPagesEnabled) {
    notFound();
  }

  const t = await getTranslations("DevComponents");
  const cards = await getTranslations("Cards");
  const locale = (await getLocale()) as Locale;
  const [journals, articles] = await Promise.all([
    listJournals(locale),
    listRecentArticles(locale, 4),
  ]);

  return (
    <div className="flex flex-col gap-16 py-12">
      <div className="container-page flex flex-col gap-4">
        <h1 className="text-hero font-bold text-brand-deep">{t("title")}</h1>
        <p className="max-w-prose text-text-muted">{t("intro")}</p>
      </div>

      <div className="flex flex-col gap-6">
        <h2 className="container-page text-article-h font-medium text-accent-text uppercase">
          {t("ribbon")}
        </h2>
        <Ribbon />
      </div>

      <div className="container-page flex flex-col gap-16">
        <Block id="buttons" title={t("buttons")}>
          <ButtonShowcase />
        </Block>

        <Block id="inputs" title={t("inputs")}>
          <div className="grid max-w-xl grid-cols-1 gap-4">
            <TextField
              id="demo-email"
              name="email"
              type="email"
              label={t("emailLabel")}
              hint={t("emailHint")}
              required
              requiredLabel={t("required")}
              autoComplete="email"
            />
            <TextField
              id="demo-article-no"
              name="articleNo"
              label={t("errorLabel")}
              error={t("errorText")}
              defaultValue="A1"
            />
            <SelectField id="demo-journal" name="journal" label={t("journalLabel")} defaultValue="">
              <option value="" disabled>
                {t("journalPlaceholder")}
              </option>
              {journals.map((journal) => (
                <option key={journal.slug} value={journal.slug}>
                  {journal.title}
                </option>
              ))}
            </SelectField>
          </div>
        </Block>

        <Block id="article-cards" title={t("articleCards")}>
          <SectionHeading
            title={t("recent")}
            viewAll={{
              href: routes.onlineFirst,
              label: cards("viewAll", { count: articles.length }),
            }}
          />
          <ul className="grid grid-cols-1 gap-grid sm:grid-cols-2 lg:grid-cols-4">
            {articles.map((article) => (
              <li key={article.articleNo}>
                <ArticleCard article={article} />
              </li>
            ))}
          </ul>
        </Block>

        <Block id="journal-cards" title={t("journalCards")}>
          <ul className="grid grid-cols-1 gap-x-grid gap-y-10 lg:grid-cols-2">
            {journals.map((journal) => (
              <li key={journal.slug}>
                <JournalCard journal={journal} />
              </li>
            ))}
          </ul>
        </Block>

        <Block id="promo-cards" title={t("promoCards")}>
          <ul className="grid grid-cols-1 gap-grid sm:grid-cols-2 lg:grid-cols-4">
            <li>
              <PromoCard
                title={t("statusTitle")}
                image={{ src: "/samples/promo-status.svg", alt: "" }}
              >
                <form action={`/${locale}${routes.articleStatus}`} method="get">
                  <p className="mb-4">{t("statusText")}</p>
                  <div className="flex gap-2.5">
                    <label htmlFor="promo-article-no" className="sr-only">
                      {t("statusPlaceholder")}
                    </label>
                    <input
                      id="promo-article-no"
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
        </Block>
      </div>
    </div>
  );
}
