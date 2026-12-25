import { getLocale, getTranslations } from "next-intl/server";
import { footerColumns } from "@/config/navigation";
import type { Locale } from "@/i18n/routing";
import { listJournals } from "@/server/content";
import { FooterAccordion, type FooterSection } from "./footer-accordion";
import { SiteLogo } from "./site-logo";

/**
 * White footer, 1231 px wide (docs/DESIGN_SYSTEM.md section 4): logo column + Journals,
 * Policies, Services, Connect. Columns become an accordion up to 1024 px.
 */
export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Navigation");
  const locale = (await getLocale()) as Locale;
  const journals = await listJournals(locale);

  const sections: FooterSection[] = [
    {
      id: "journals",
      title: t("journals"),
      links: journals.map((journal) => ({
        href: `/journal/${journal.slug}`,
        label: journal.title,
      })),
    },
    ...footerColumns.map((column) => ({
      id: column.title,
      title: t(column.title),
      links: column.links.map((link) => ({ href: link.href, label: nav(link.label) })),
    })),
  ];

  return (
    <footer className="border-t border-border-light bg-surface">
      <h2 className="sr-only">{t("title")}</h2>
      <div className="mx-auto max-w-content px-4 lg:px-0 lg:pt-(--footer-padding-top)">
        <ul className="lg:grid lg:grid-cols-(--footer-columns)">
          <li className="flex justify-center border-b border-border-light py-8 lg:block lg:border-b-0 lg:py-0">
            <SiteLogo />
          </li>
          <FooterAccordion sections={sections} />
        </ul>
      </div>
    </footer>
  );
}
