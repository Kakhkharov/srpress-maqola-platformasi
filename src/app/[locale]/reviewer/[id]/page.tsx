import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { DoneNotice } from "@/components/reviewers/done-notice";
import { RespondForm, ReviewForm } from "@/components/reviewers/review-forms";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import { getMyReview, navRoles } from "@/server/services/reviewers";
import { countUnreadNotifications } from "@/server/services/submissions";

type Props = PageProps<"/[locale]/reviewer/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("reviewer"), robots: { index: false, follow: false } };
}

/** Placeholder id so the build can prerender the shell; real ids render on request. */
export function generateStaticParams() {
  return [{ id: "_" }];
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

async function ReviewBody({ params, searchParams }: Omit<Props, "children">) {
  const { id } = await params;
  const { done } = await searchParams;
  const locale = await getActiveLocale();
  const user = await requireUser(locale, `${routes.reviewer}/${id}`);
  const review = await getMyReview(user.id, id);
  if (!review) notFound();
  const t = await getTranslations("Reviews");
  const s = await getTranslations("Submission");
  const format = await getFormatter();
  const unread = await countUnreadNotifications(user.id);
  const day = (value: Date) => format.dateTime(value, { dateStyle: "medium" });
  const { submission } = review;
  const inReview = submission.status === "IN_REVIEW";

  return (
    <>
      <AccountNav unread={unread} current="reviewer" {...navRoles(user)} />
      <Link href={routes.reviewer} className="self-start">
        {t("reviewer.back")}
      </Link>
      <DoneNotice value={done} />
      <Card title={submission.title}>
        <p className="rounded-control bg-panel p-3 text-text-soft">{t("reviewer.anonymous")}</p>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
          <dt className="text-text-muted">{s("number")}</dt>
          <dd>{submission.manuscriptNo}</dd>
          <dt className="text-text-muted">{s("journal")}</dt>
          <dd>{(submission.journal.title as Record<string, string>)[locale]}</dd>
          <dt className="text-text-muted">{t("reviewer.columns.status")}</dt>
          <dd>
            {t(`status.${review.status}`)} · {t("reviewer.round", { round: review.round })}
          </dd>
          <dt className="text-text-muted">{t("reviewer.columns.due")}</dt>
          <dd>{day(review.dueAt)}</dd>
        </dl>
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{s("abstract")}</h3>
          <p className="whitespace-pre-line text-text-soft">{submission.abstract}</p>
        </section>
        {submission.versions.map((item) => (
          <section key={item.round} className="flex flex-col gap-2">
            <h3 className="font-medium">{t("reviewer.authorResponse", { round: item.round })}</h3>
            <p className="whitespace-pre-line text-text-soft">{item.response}</p>
          </section>
        ))}
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{t("reviewer.files")}</h3>
          {submission.files.length === 0 ? (
            <p className="text-text-muted">{t("reviewer.filesAfterAccept")}</p>
          ) : (
            <ul>
              {submission.files.map((file) => {
                const label = `${s(`fileKind.${file.kind}`)}, ${s("version", { version: file.version })}`;
                return (
                  <li key={file.id}>
                    <a
                      href={`/api/files/${file.id}`}
                      className="underline"
                      aria-label={s("download", { name: label })}
                    >
                      {label}
                    </a>{" "}
                    <span className="text-meta text-text-muted">({formatSize(file.size)})</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </Card>

      {review.status === "INVITED" && (
        <Card title={t("reviewer.invitation")}>
          <p>{t("reviewer.invitationText", { date: day(review.dueAt) })}</p>
          <RespondForm id={review.id} />
        </Card>
      )}

      {review.status === "DECLINED" && (
        <Card title={t("reviewer.invitation")}>
          <p className="text-text-soft">{t("reviewer.declinedText")}</p>
        </Card>
      )}

      {review.status === "ACCEPTED" && (
        <Card title={t("reviewer.form")}>
          {inReview ? (
            <ReviewForm id={review.id} />
          ) : (
            <p className="text-text-soft">{t("reviewer.closed")}</p>
          )}
        </Card>
      )}

      {review.status === "SUBMITTED" && review.recommendation && (
        <Card title={t("reviewer.form")}>
          <p className="text-meta text-text-muted">
            {review.submittedAt && t("reviewer.submittedOn", { date: day(review.submittedAt) })}
          </p>
          <dl className="flex flex-col gap-2">
            <dt className="font-medium">{t("editor.recommendation")}</dt>
            <dd>{t(`recommendations.${review.recommendation}`)}</dd>
            <dt className="font-medium">{t("editor.toAuthor")}</dt>
            <dd className="whitespace-pre-line">{review.commentsToAuthor}</dd>
            {review.commentsToEditor && (
              <>
                <dt className="font-medium">{t("editor.toEditor")}</dt>
                <dd className="whitespace-pre-line">{review.commentsToEditor}</dd>
              </>
            )}
          </dl>
        </Card>
      )}
    </>
  );
}

export default async function ReviewPage({ params, searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("reviewer")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <ReviewBody params={params} searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
