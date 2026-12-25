import type { Metadata } from "next";
import { navRoles } from "@/server/services/reviewers";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { DeleteDraftForm } from "@/components/account/delete-draft-form";
import { ManuscriptForm } from "@/components/forms/manuscript/manuscript-form";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { buildQuery, firstParam } from "@/lib/search-params";
import { requireUser } from "@/server/auth/session";
import { listJournals } from "@/server/content";
import { getDraftForm, listMyRejections } from "@/server/services/manuscripts";
import { countUnreadNotifications, getMySubmission } from "@/server/services/submissions";
import { localeHref } from "@/i18n/paths";

type Props = PageProps<"/[locale]/submit-manuscript">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("submitManuscript"), robots: { index: false, follow: false } };
}

async function FormBody({ searchParams }: { searchParams: Props["searchParams"] }) {
  const locale = await getActiveLocale();
  const params = await searchParams;
  const draftId = firstParam(params, "draft") || undefined;
  const journal = firstParam(params, "journal") || undefined;
  const user = await requireUser(
    locale,
    `${routes.submitManuscript}${buildQuery({ draft: draftId, journal })}`,
  );
  const [journals, unread, draft, rejections] = await Promise.all([
    listJournals(locale),
    countUnreadNotifications(user.id),
    draftId ? getDraftForm(user.id, draftId) : null,
    listMyRejections(user.id),
  ]);
  if (draftId && !draft) {
    // Already submitted: show the manuscript instead. Someone else's: not found.
    if (await getMySubmission(user.id, draftId))
      redirect(localeHref(locale, `${routes.submissions}/${draftId}`));
    notFound();
  }

  return (
    <>
      <AccountNav unread={unread} current="submissions" {...navRoles(user)} />
      <ManuscriptForm
        journals={journals.map(({ slug, title }) => ({ slug, title }))}
        draft={draft}
        rejections={rejections}
        journal={journals.some((item) => item.slug === journal) ? journal : undefined}
        me={{
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          institution: user.institution ?? "",
          country: user.country ?? "",
        }}
      />
      {draft && <DeleteDraftForm id={draft.id} />}
    </>
  );
}

export default async function SubmitManuscriptPage({ searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("submitManuscript")} image={pageBanners.submit} />
      <PageLayout>
        <Suspense>
          <FormBody searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
