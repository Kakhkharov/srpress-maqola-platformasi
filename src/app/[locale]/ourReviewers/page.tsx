import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { initials } from "@/components/people/member-card";
import { pageBanners } from "@/config/banners";
import { getActiveLocale } from "@/i18n/locale";
import { listReviewers } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  return { title: t("reviewers"), description: p("reviewersIntro") };
}

export default async function ReviewersPage() {
  const locale = await getActiveLocale();
  const t = await getTranslations("Navigation");
  const p = await getTranslations("Pages");
  const people = await getTranslations("People");
  const reviewers = await listReviewers(locale);

  return (
    <>
      <PageBanner
        title={t("reviewers")}
        summary={p("reviewersIntro")}
        image={pageBanners.reviewers}
      />
      <PageLayout>
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {reviewers.map((reviewer) => (
            <li key={reviewer.name}>
              <article className="flex h-full flex-col items-center rounded-card bg-surface p-(--card-padding) text-center">
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-16 items-center justify-center rounded-pill bg-success-bg text-title font-medium text-brand"
                >
                  {initials(reviewer.name)}
                </span>
                <h2 className="text-title font-medium">{reviewer.name}</h2>
                <p className="mt-2 text-meta text-text-muted">{reviewer.affiliation}</p>
                <p className="mt-1 text-meta text-text-muted">
                  <span className="sr-only">{people("country")}: </span>
                  {reviewer.country}
                </p>
              </article>
            </li>
          ))}
        </ul>
      </PageLayout>
    </>
  );
}
