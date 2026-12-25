import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { initials } from "@/components/people/member-card";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { articleJsonLd, authorMetaPairs, citationData } from "@/lib/article-meta";
import { formatCitation, type CitationFormat } from "@/lib/citation";
import type { ArticleAuthor, ArticleDetail, ArticleSummary } from "@/server/content";
import { CiteDialog } from "./cite-dialog";
import { CopyLinkButton } from "./copy-link-button";

interface ArticleViewProps {
  locale: Locale;
  article: ArticleDetail;
  similar: ArticleSummary[];
}

const sectionHeading =
  "mb-2 scroll-mt-(--header-height) border-b border-divider text-article-h leading-11 font-medium text-accent-text uppercase";

/**
 * Article page (reference "/journal/{slug}/{articleNo}"): header card (type, volume / issue /
 * pages / DOI, title, authors with initials, email, affiliations), dates and citation line,
 * full text; sidebar with journal, metrics, PDF, cite, share, "In this Article" and
 * "Similar Articles".
 */
export async function ArticleView({ locale, article, similar }: ArticleViewProps) {
  const t = await getTranslations("Article");
  const j = await getTranslations("Journal");
  const cards = await getTranslations("Cards");
  const format = await getFormatter();
  const date = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });
  const text = article.text;

  const data = citationData(locale, article);
  const citations = Object.fromEntries(
    (["apa", "mla", "bibtex", "ris"] as CitationFormat[]).map((id) => [
      id,
      formatCitation(id, data),
    ]),
  ) as Record<CitationFormat, string>;

  const location = article.issue
    ? `${j("issueFull", { volume: article.issue.volume, number: article.issue.number, label: article.issue.label })}${article.pages ? `: ${article.pages}` : ""}`
    : t("onlineFirst");

  const toc = [
    ...(text
      ? [
          { id: "abstract", label: t("abstract") },
          { id: "keywords", label: t("keywords") },
          ...text.sections.map((section) => ({ id: section.id, label: section.heading })),
          { id: "references", label: t("references") },
        ]
      : []),
  ];

  const authors: ArticleAuthor[] =
    text?.authors ?? article.authors.map((name) => ({ name, affiliations: [] }));
  const corresponding = text?.authors.find((author) => author.corresponding);

  return (
    <div className="container-page mx-auto grid gap-x-8 gap-y-7.5 py-(--section-padding-y) lg:grid-cols-[minmax(0,1fr)_var(--sidebar-width)]">
      {/* React hoists these into <head> in this order (Google Scholar pairs author and institution). */}
      {authorMetaPairs(article).map((meta, index) => (
        <meta key={index} name={meta.name} content={meta.content} />
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd(locale, article)).replace(/</g, "\\u003c"),
        }}
      />
      <article className="flex min-w-0 flex-col gap-7.5">
        <header className="rounded-card bg-surface px-5 pb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-divider">
            <p className="text-article-h leading-11 font-medium text-accent-text">
              {cards(`articleTypes.${article.type}`)}
            </p>
            <p className="text-meta font-medium">
              {location}, {t("doi")}: {article.doi}
            </p>
          </div>
          <h1 className="my-6 text-section leading-11 font-medium">{article.title}</h1>
          <ul className="flex flex-wrap gap-x-10 gap-y-4">
            {authors.map((author) => (
              <li key={author.name} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-pill bg-divider text-title font-medium text-surface"
                >
                  {initials(author.name)}
                </span>
                <span className="text-button font-bold">
                  {author.name}
                  {author.affiliations.length > 0 && <sup>{author.affiliations.join(",")}</sup>}
                  {author.corresponding && (
                    <sup>
                      <span aria-hidden="true">*</span>
                      <span className="sr-only">({t("corresponding")})</span>
                    </sup>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {corresponding?.email && (
            <p className="mt-5 text-button">
              <span className="font-bold">{t("email")}: </span>
              <a href={`mailto:${corresponding.email}`}>{corresponding.email}</a>
            </p>
          )}
          {text && (
            <details className="mt-3 rounded-control border border-border px-4 py-3">
              <summary className="cursor-pointer text-button font-bold text-text-muted">
                {t("affiliations")}
              </summary>
              <ol className="mt-3 text-page">
                {text.affiliations.map((affiliation, index) => (
                  <li key={affiliation}>
                    <sup>{index + 1}</sup>
                    {affiliation}
                  </li>
                ))}
              </ol>
            </details>
          )}
        </header>

        <section aria-label={t("citeLine")} className="rounded-card bg-surface px-5 py-4">
          <dl className="flex flex-wrap gap-x-3 gap-y-1 text-button">
            {[
              ...(text
                ? [
                    { label: t("submitted"), value: date(text.submittedAt) },
                    { label: t("accepted"), value: date(text.acceptedAt) },
                  ]
                : []),
              { label: t("firstOnline"), value: date(article.onlineAt) },
              { label: t("doi"), value: article.doi },
            ].map((item, index) => (
              <div key={item.label} className="flex gap-1.5">
                {index > 0 && (
                  <span aria-hidden="true" className="font-bold">
                    |
                  </span>
                )}
                <dt className="font-bold">{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-meta text-text-soft">
            <span className="font-medium">{t("citeLine")}: </span>
            {citations.apa}
          </p>
        </section>

        <div className="rounded-card bg-surface px-5 py-6">
          {text ? (
            <>
              <section aria-labelledby="abstract" className="mb-8">
                <h2 id="abstract" className={sectionHeading}>
                  {t("abstract")}
                </h2>
                <p className="text-page text-text-soft">{text.abstract}</p>
              </section>
              <section aria-labelledby="keywords" className="mb-8">
                <h2 id="keywords" className={sectionHeading}>
                  {t("keywords")}
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {text.keywords.map((keyword) => (
                    <li key={keyword}>
                      <Link
                        href={`/search-article?q=${encodeURIComponent(keyword)}`}
                        className="inline-block rounded-control bg-navy px-1.5 py-0.5 text-base text-surface hover:text-surface hover:no-underline hover:brightness-125"
                      >
                        {keyword}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
              {text.sections.map((section) => (
                <section key={section.id} aria-labelledby={section.id} className="mb-8">
                  <h2 id={section.id} className={sectionHeading}>
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="mb-4 text-page text-text-soft">
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
              <section aria-labelledby="references">
                <h2 id="references" className={sectionHeading}>
                  {t("references")}
                </h2>
                <ol className="list-decimal pl-6 text-page text-text-soft">
                  {text.references.map((reference) => (
                    <li key={reference} className="mb-2">
                      {reference}
                    </li>
                  ))}
                </ol>
              </section>
            </>
          ) : (
            <p className="text-page text-text-muted">{t("noFullText")}</p>
          )}
        </div>
      </article>

      <aside aria-label={t("actions")} className="flex flex-col gap-7.5">
        <div className="flex flex-col gap-3">
          <Image
            src={article.journal.cover.src}
            alt=""
            width={article.journal.cover.width}
            height={article.journal.cover.height}
            className="h-37.5 w-24 object-cover"
          />
          <p className="text-base font-medium">{t("publishedIn")}</p>
          <Link href={`/journal/${article.journalSlug}`} className="text-base text-text">
            {article.journal.title}
          </Link>
        </div>

        <div className="flex flex-col gap-4 rounded-card bg-surface p-5">
          <h2 className="text-base font-medium">{t("metrics")}</h2>
          <p className="flex flex-col">
            <span className="text-section font-medium">{format.number(article.views)}</span>
            <span className="text-meta">{t("views")}</span>
          </p>
          <div className="flex flex-col gap-3 border-t border-divider pt-4">
            {text?.pdf && (
              <>
                <a
                  href={text.pdf}
                  target="_blank"
                  rel="noopener"
                  className="flex h-10 items-center justify-center rounded-pill border border-brand text-base text-brand hover:bg-success-bg hover:no-underline"
                >
                  {t("viewPdf")}
                </a>
                <a
                  href={text.pdf}
                  download={`${article.articleNo}.pdf`}
                  className="flex h-10 items-center justify-center rounded-pill bg-navy text-base text-surface hover:text-surface hover:no-underline hover:brightness-125"
                >
                  {t("downloadPdf")}
                </a>
              </>
            )}
            <CiteDialog
              citations={citations}
              fileName={article.articleNo}
              labels={{
                open: t("cite"),
                title: t("citeTitle"),
                format: t("formatLabel"),
                copy: t("copy"),
                copied: t("copied"),
                downloadRis: t("downloadRis"),
                downloadBib: t("downloadBib"),
                close: t("close"),
              }}
            />
            <CopyLinkButton label={t("share")} done={t("linkCopied")} />
          </div>
        </div>

        {toc.length > 0 && (
          <nav aria-labelledby="article-toc" className="rounded-card bg-surface p-(--card-padding)">
            <h2 id="article-toc" className="mb-3 text-article-h font-medium">
              {t("inThisArticle")}
            </h2>
            <ul>
              {toc.map((item) => (
                <li key={item.id} className="border-b border-divider last:border-b-0">
                  <a
                    href={`#${item.id}`}
                    className="block px-2 py-1.5 text-toc font-medium text-text-soft hover:text-brand hover:no-underline"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {similar.length > 0 && (
          <section aria-labelledby="similar" className="rounded-card bg-surface p-(--card-padding)">
            <h2 id="similar" className="mb-3 text-article-h font-medium">
              {t("similar")}
            </h2>
            <ul className="flex flex-col gap-4">
              {similar.map((item) => (
                <li key={item.articleNo}>
                  <Link
                    href={item.href}
                    className="text-title font-medium text-text hover:text-brand"
                  >
                    {item.title}
                  </Link>
                  <p className="text-meta text-text-muted">{item.authors.join(", ")}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </div>
  );
}
