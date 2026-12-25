import type { Metadata } from "next";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { DoneNotice } from "@/components/reviewers/done-notice";
import { ApplyForm } from "@/components/reviewers/review-forms";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/server/auth/session";
import { listApplyJournals, listMyApplications } from "@/server/services/reviewers";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { ButtonLink } from "@/components/ui/button";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { listDepartments } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  const r = await getTranslations("Reviewer");
  return { title: t("becomeReviewer"), description: r("intro") };
}

/** The online application: a sign-in prompt for guests, the form and past applications for members. */
type Props = PageProps<"/[locale]/becomeReviewer">;

async function ApplySection({ searchParams }: { searchParams: Props["searchParams"] }) {
  const notice = <DoneNotice value={(await searchParams).done} />;
  const locale = await getActiveLocale();
  const t = await getTranslations("Reviews");
  const user = await getCurrentUser();
  if (!user) {
    const next = { pathname: routes.login, query: { next: routes.becomeReviewer } };
    return (
      <div className="flex flex-col gap-4">
        {notice}
        <p className="text-page text-text-soft">{t("apply.signInFirst")}</p>
        <div className="flex flex-wrap gap-4">
          <ButtonLink href={next} variant="pill">
            {t("apply.signIn")}
          </ButtonLink>
          <ButtonLink href={routes.registration} variant="pill">
            {t("apply.register")}
          </ButtonLink>
        </div>
      </div>
    );
  }
  const format = await getFormatter();
  const [journals, applications] = await Promise.all([
    listApplyJournals(user, locale),
    listMyApplications(user.id),
  ]);
  return (
    <div className="flex flex-col gap-6">
      {notice}
      {applications.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="font-medium">{t("apply.pending")}</h3>
          <ul className="flex flex-col gap-1">
            {applications.map((item) => (
              <li key={item.id}>
                {(item.journal.title as Record<string, string>)[locale]}:{" "}
                {t(`appStatus.${item.status}`)}{" "}
                <span className="text-meta text-text-muted">
                  ({format.dateTime(item.createdAt, { dateStyle: "medium" })})
                </span>
                {item.status === "APPROVED" && (
                  <>
                    {" · "}
                    <Link href={routes.reviewer}>{t("reviewer.title")}</Link>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {journals.some((journal) => !journal.blocked) && <ApplyForm journals={journals} />}
    </div>
  );
}

export default async function BecomeReviewerPage({ searchParams }: Props) {
  const locale = await getActiveLocale();
  const nav = await getTranslations("Navigation");
  const t = await getTranslations("Reviewer");
  const reviews = await getTranslations("Reviews");
  const office = (await listDepartments(locale)).find((item) => item.id === "editorial");
  const requirements = t.raw("requirements") as string[];

  return (
    <>
      <PageBanner title={nav("becomeReviewer")} image={pageBanners.becomeReviewer} />
      <PageLayout>
        <div className="flex flex-col gap-6 rounded-card bg-surface p-8">
          <p className="text-page text-text-soft">{t("intro")}</p>
          <section aria-labelledby="rev-who">
            <h2 id="rev-who" className="mb-2 text-article-h font-medium text-accent-text">
              {t("requirementsTitle")}
            </h2>
            <ul className="list-disc pl-10 text-page text-text-soft">
              {requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="rev-how" className="flex flex-col gap-4">
            <h2 id="rev-how" className="text-article-h font-medium text-accent-text">
              {t("howTitle")}
            </h2>
            <p className="text-page text-text-soft">{t("howText")}</p>
            <div className="flex flex-wrap gap-4">
              {office && (
                <a
                  href={`mailto:${office.email}`}
                  className="inline-flex h-(--pill-height) items-center rounded-pill border border-pill bg-surface p-(--pill-padding) font-medium text-pill hover:text-hover hover:no-underline"
                >
                  {t("apply")}: {office.email}
                </a>
              )}
              <ButtonLink href={routes.roleOfReviewers} variant="pill">
                {t("roleLink")}
              </ButtonLink>
            </div>
          </section>
          <section aria-labelledby="rev-apply" className="flex flex-col gap-4">
            <h2 id="rev-apply" className="text-article-h font-medium text-accent-text">
              {reviews("apply.title")}
            </h2>
            <Suspense>
              <ApplySection searchParams={searchParams} />
            </Suspense>
          </section>
        </div>
      </PageLayout>
    </>
  );
}
