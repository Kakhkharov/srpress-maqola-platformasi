import type { Metadata } from "next";
import { navRoles } from "@/server/services/reviewers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { StatusBadge } from "@/components/account/status-badge";
import { DeleteDraftForm } from "@/components/account/delete-draft-form";
import { WithdrawForm } from "@/components/account/withdraw-form";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import { RevisionForm } from "@/components/account/revision-form";
import { listDecisionsForAuthor } from "@/server/services/revisions";
import { nextStatuses } from "@/server/services/submission-status";
import { countUnreadNotifications, getMySubmission } from "@/server/services/submissions";

type Props = PageProps<"/[locale]/onlineSubmission/history/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("submissions"), robots: { index: false, follow: false } };
}

/**
 * Manuscripts are private and only known at request time. One placeholder id lets the build
 * prerender the page shell (header and footer); real ids render on request inside Suspense.
 */
export function generateStaticParams() {
  return [{ id: "_" }];
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

async function SubmissionBody({
  params,
  searchParams,
}: {
  params: Props["params"];
  searchParams: Props["searchParams"];
}) {
  const { id } = await params;
  const query = await searchParams;
  const justSubmitted = query.submitted === "1";
  const revised = typeof query.revised === "string" ? Number(query.revised) : 0;
  const locale = await getActiveLocale();
  const user = await requireUser(locale, `${routes.submissions}/${id}`);
  // Another author's manuscript looks exactly like a missing one.
  const submission = await getMySubmission(user.id, id);
  if (!submission) notFound();
  const t = await getTranslations("Submission");
  const format = await getFormatter();
  const [unread, rounds] = await Promise.all([
    countUnreadNotifications(user.id),
    listDecisionsForAuthor(user.id, id),
  ]);
  const date = (value: Date) => format.dateTime(value, { dateStyle: "medium", timeStyle: "short" });
  const canWithdraw = nextStatuses(submission.status, "author").includes("WITHDRAWN");
  const journalTitle = (submission.journal.title as Record<string, string>)[locale];

  return (
    <>
      <AccountNav unread={unread} current="submissions" {...navRoles(user)} />
      <Link href={routes.submissions} className="self-start">
        {t("back")}
      </Link>
      {justSubmitted && submission.manuscriptNo && (
        <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
          {t("submittedNotice", { number: submission.manuscriptNo })}
        </p>
      )}
      <Card title={submission.title}>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={submission.status} />
          <span className="text-text-soft">{t(`statusHelp.${submission.status}`)}</span>
        </div>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
          <dt className="text-text-muted">{t("number")}</dt>
          <dd>{submission.manuscriptNo ?? t("noNumber")}</dd>
          <dt className="text-text-muted">{t("journal")}</dt>
          <dd>{journalTitle}</dd>
          <dt className="text-text-muted">{t("type")}</dt>
          <dd>{t(`articleType.${submission.articleType}`)}</dd>
          {submission.submittedAt && (
            <>
              <dt className="text-text-muted">{t("submitted")}</dt>
              <dd>{date(submission.submittedAt)}</dd>
            </>
          )}
        </dl>
        {submission.article && (
          <Link
            href={`/journal/${submission.article.journal.slug}/${submission.article.articleNo}`}
            className="self-start"
          >
            {t("published")}
          </Link>
        )}
        {submission.status === "DRAFT" && (
          <>
            <ButtonLink
              href={`${routes.submitManuscript}?draft=${submission.id}`}
              variant="pill"
              className="self-start"
            >
              {t("continueDraft")}
            </ButtonLink>
            <DeleteDraftForm id={submission.id} />
          </>
        )}
        {canWithdraw && <WithdrawForm id={submission.id} />}
      </Card>

      {revised > 1 && (
        <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
          {t("revision.done", { round: revised })}
        </p>
      )}

      {submission.status === "REVISION_REQUESTED" && (
        <Card title={t("revision.title")}>
          <RevisionForm id={submission.id} />
        </Card>
      )}

      {rounds.decisions.length > 0 && (
        <Card title={t("decisions")}>
          {rounds.decisions.map((decision) => {
            const answer = rounds.versions.find((item) => item.round === decision.round + 1);
            return (
              <section
                key={decision.id}
                aria-labelledby={`round-${decision.round}`}
                className="flex flex-col gap-3 border-l-2 border-brand pl-4"
              >
                <h3
                  id={`round-${decision.round}`}
                  className="flex flex-wrap items-center gap-3 font-medium"
                >
                  {t("round", { round: decision.round })}
                  <StatusBadge status={decision.decision} />
                  <span className="text-meta font-normal text-text-muted">
                    {date(decision.createdAt)}
                  </span>
                </h3>
                {decision.number && (
                  <p>
                    {t("decisionNo")}: <strong>{decision.number}</strong>
                    {decision.decision === "REJECTED" && (
                      <span className="block text-meta text-text-muted">{t("decisionNoHint")}</span>
                    )}
                  </p>
                )}
                {decision.letter && (
                  <div>
                    <p className="font-medium">{t("letter")}</p>
                    <p className="whitespace-pre-line">{decision.letter}</p>
                  </div>
                )}
                {decision.comments.length === 0 ? (
                  <p className="text-text-soft">{t("noComments")}</p>
                ) : (
                  decision.comments.map((comments, index) => (
                    <div key={index} className="rounded-control bg-panel p-3">
                      <p className="font-medium">{t("reviewer", { n: index + 1 })}</p>
                      <p className="whitespace-pre-line">{comments}</p>
                    </div>
                  ))
                )}
                {answer && (
                  <div>
                    <p className="font-medium">{t("yourResponse", { round: answer.round })}</p>
                    <p className="whitespace-pre-line text-text-soft">{answer.response}</p>
                  </div>
                )}
              </section>
            );
          })}
        </Card>
      )}

      <Card title={t("history")}>
        <ol className="flex flex-col gap-4">
          {submission.events.map((event) => (
            <li key={event.id} className="border-l-2 border-brand pl-4">
              <p className="flex flex-wrap items-center gap-3">
                <StatusBadge status={event.toStatus} />
                <span className="text-meta text-text-muted">
                  {date(event.createdAt)} · {event.actorId === user.id ? t("byYou") : t("byEditor")}
                </span>
              </p>
              {event.note && (
                <p className="mt-2 rounded-control bg-panel p-3">
                  <span className="font-medium">{t("noteLabel")}: </span>
                  {event.note}
                </p>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <Card title={t("details")}>
        {submission.abstract && (
          <section className="flex flex-col gap-2">
            <h3 className="font-medium">{t("abstract")}</h3>
            <p className="whitespace-pre-line text-text-soft">{submission.abstract}</p>
          </section>
        )}
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{t("authors")}</h3>
          <ol className="list-decimal pl-5">
            {submission.authors.map((author) => (
              <li key={author.id}>
                {author.firstName} {author.lastName}, {author.institution}, {author.country}
                {author.isCorresponding && (
                  <span className="text-text-muted"> ({t("corresponding")})</span>
                )}
              </li>
            ))}
          </ol>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{t("files")}</h3>
          {submission.files.length === 0 ? (
            <p className="text-text-muted">{t("noFiles")}</p>
          ) : (
            <ul>
              {submission.files.map((file) => (
                <li key={file.id}>
                  {t(`fileKind.${file.kind}`)}:{" "}
                  <a
                    href={`/api/files/${file.id}`}
                    download={file.fileName}
                    className="underline"
                    aria-label={t("download", { name: file.fileName })}
                  >
                    {file.fileName}
                  </a>{" "}
                  <span className="text-meta text-text-muted">
                    ({t("version", { version: file.version })}, {formatSize(file.size)})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </Card>
    </>
  );
}

export default async function SubmissionPage({ params, searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("account")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <SubmissionBody params={params} searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
