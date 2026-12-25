import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";
import type { StaticPageView } from "@/server/content";

/** Sections of a static page (reference "/author-guidelines"): accent headings, 14 / 22 text. */
export function StaticContent({ page }: { page: StaticPageView }) {
  return (
    <div className="rounded-card bg-surface px-5 py-4">
      {page.sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-h`}
          className="mb-6 scroll-mt-(--header-height) last:mb-0"
        >
          <h2
            id={`${section.id}-h`}
            className="mb-2 border-b border-divider text-article-h leading-11 font-medium text-accent-text"
          >
            {section.heading}
          </h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mb-4 text-page text-text-soft">
              {paragraph}
            </p>
          ))}
          {section.list.length > 0 && (
            <ul className="mb-4 list-disc pl-10 text-page text-text-soft">
              {section.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {section.action && (
            <ButtonLink href={section.action.href} variant="pill" className="mb-4">
              {section.action.label}
            </ButtonLink>
          )}
        </section>
      ))}
    </div>
  );
}

/** "In this page" box used as the sidebar of static pages. */
export async function PageToc({ page }: { page: StaticPageView }) {
  const t = await getTranslations("Static");
  return (
    <nav
      aria-labelledby="toc-title"
      className="self-start rounded-card bg-surface p-(--card-padding) lg:sticky lg:top-[calc(var(--header-height)+16px)]"
    >
      <h2 id="toc-title" className="mb-3 text-article-h font-medium text-text">
        {t("inThisPage")}
      </h2>
      <ul>
        {page.sections.map((section) => (
          <li key={section.id} className="border-b border-divider last:border-b-0">
            <a
              href={`#${section.id}`}
              className="block px-2 py-1.5 text-toc font-medium text-text-soft hover:text-brand hover:no-underline"
            >
              {section.heading}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
