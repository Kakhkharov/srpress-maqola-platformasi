import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { MemberGrid } from "@/components/people/member-grid";
import { pageBanners } from "@/config/banners";
import { Link } from "@/i18n/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { listEditorialBoard, listJournals } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("editorialBoard"), description: p("editorialIntro") };
}

export default async function EditorialBoardPage() {
  const locale = await getActiveLocale();
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  const [journals, members] = await Promise.all([listJournals(locale), listEditorialBoard(locale)]);

  return (
    <>
      <PageBanner
        title={t("editorialBoard")}
        summary={p("editorialIntro")}
        image={pageBanners.editorialBoard}
      />
      <PageLayout>
        {journals.map((journal) => (
          <section
            key={journal.slug}
            aria-labelledby={`eb-${journal.slug}`}
            className="flex flex-col gap-6"
          >
            <h2 id={`eb-${journal.slug}`} className="text-title font-medium">
              <Link href={`/editorialBoard/${journal.slug}`} className="text-text hover:text-brand">
                {journal.title}
              </Link>
            </h2>
            <MemberGrid
              members={members.filter((member) => member.journalSlug === journal.slug)}
              columns={3}
            />
          </section>
        ))}
      </PageLayout>
    </>
  );
}
