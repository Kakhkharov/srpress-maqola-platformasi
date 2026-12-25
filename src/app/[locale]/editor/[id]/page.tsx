import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { StatusBadge } from "@/components/account/status-badge";
import { AssignForm, NoteForm, StatusForm } from "@/components/editor/editor-forms";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import {
  canAssignOthers,
  getEditorSubmission,
  isEditor,
  listJournalEditors,
} from "@/server/services/editorial";
import { DoneNotice } from "@/components/reviewers/done-notice";
import { listVersions } from "@/server/services/revisions";
import { CancelInvitation, InviteForm, RemindForm } from "@/components/reviewers/review-forms";
import { dateInputValue } from "@/lib/review-schema";
import {
  listAssignmentsForEditor,
  listInvitableReviewers,
  navRoles,
  REVIEW_DAYS,
} from "@/server/services/reviewers";
import { nextStatuses } from "@/server/services/submission-status";
import { countUnreadNotifications } from "@/server/services/submissions";

type Props = PageProps<"/[locale]/editor/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("editor"), robots: { index: false, follow: false } };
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

const fullName = (person: { firstName: string; lastName: string }) =>
  `${person.firstName} ${person.lastName}`;

async function EditorSubmissionBody({ params, searchParams }: Omit<Props, "children">) {
  const { id } = await params;
  const { done } = await searchParams;
  const locale = await getActiveLocale();
  const user = await requireUser(locale, `${routes.editor}/${id}`);
  if (!isEditor(user)) notFound();
  // Manuscripts of journals the viewer does not edit look exactly like missing ones.
  const submission = await getEditorSubmission(user, id);
  if (!submission) notFound();

  const t = await getTranslations("Editor");
  const s = await getTranslations("Submission");
  const issue = await getTranslations("SubmitForm.issueTypes");
  const format = await getFormatter();
  const r = await getTranslations("Reviews");
  const [unread, editors, assignments, invitable, versions] = await Promise.all([
    countUnreadNotifications(user.id),
    listJournalEditors(submission.journalId, submission.authorId),
    listAssignmentsForEditor(user, submission.id, submission.journalId),
    listInvitableReviewers(user, submission.id),
    listVersions(submission.id),
  ]);
  const day = (value: Date) => format.dateTime(value, { dateStyle: "medium" });
  const date = (value: Date) => format.dateTime(value, { dateStyle: "medium", timeStyle: "short" });
  const moves = nextStatuses(submission.status, "editor");
  const journalTitle = (submission.journal.title as Record<string, string>)[locale];
  const detail = (label: string, value: string | number | null | undefined) =>
    value ? (
      <>
        <dt className="text-text-muted">{label}</dt>
        <dd>{value}</dd>
      </>
    ) : null;

  return (
    <>
      <AccountNav unread={unread} current="editor" {...navRoles(user)} />
      <Link href={routes.editor} className="self-start">
        {t("back")}
      </Link>
      <Card title={submission.title}>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={submission.status} />
          <span className="text-text-soft">{s(`statusHelp.${submission.status}`)}</span>
        </div>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
          {detail(s("number"), submission.manuscriptNo)}
          {detail(s("journal"), journalTitle)}
          {detail(t("articleType"), s(`articleType.${submission.articleType}`))}
          {detail(t("issueType"), issue(submission.issueType))}
          {detail(t("submittedBy"), `${fullName(submission.author)} <${submission.author.email}>`)}
          {submission.submittedAt && detail(s("submitted"), date(submission.submittedAt))}
          {detail(t("researchArea"), submission.researchArea)}
          {detail(t("researchYear"), submission.researchYear)}
          {detail(t("researchDuration"), submission.researchDuration)}
          {detail(t("country"), submission.country)}
        </dl>
      </Card>

      <Card title={t("actions")}>
        <section aria-labelledby="assign-h" className="flex flex-col gap-3">
          <h3 id="assign-h" className="font-medium">
            {t("assignment")}
          </h3>
          <AssignForm
            id={submission.id}
            current={submission.handlingEditor}
            editors={editors}
            viewerId={user.id}
            canAssignOthers={canAssignOthers(user, submission.journalId)}
          />
        </section>
        <section
          aria-labelledby="status-h"
          className="flex flex-col gap-3 border-t border-divider pt-5"
        >
          <h3 id="status-h" className="font-medium">
            {t("changeStatus")}
          </h3>
          <StatusForm id={submission.id} moves={moves} />
        </section>
      </Card>

      <Card title={r("editor.title")}>
        <DoneNotice value={done} />
        {versions.map((item) => (
          <section key={item.id} className="flex flex-col gap-1">
            <h3 className="font-medium">{r("editor.authorResponse", { round: item.round })}</h3>
            <p className="whitespace-pre-line text-text-soft">{item.response}</p>
          </section>
        ))}
        {assignments.length === 0 ? (
          <p className="text-text-soft">{r("editor.none")}</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {assignments.map((item) => (
              <li key={item.id} className="flex flex-col gap-2 rounded-control bg-panel p-4">
                <p className="flex flex-wrap items-center gap-3">
                  <span className="text-meta text-text-muted">
                    {r("editor.round", { round: item.round })}
                  </span>
                  <span className="font-medium">{fullName(item.reviewer)}</span>
                  <span className="text-meta text-text-muted">{item.reviewer.email}</span>
                  <span className="rounded-pill border border-pill px-3 text-meta">
                    {r(`status.${item.status}`)}
                  </span>
                  <span className="text-meta text-text-muted">
                    {item.submittedAt
                      ? r("reviewer.submittedOn", { date: day(item.submittedAt) })
                      : r("editor.due", { date: day(item.dueAt) })}
                  </span>
                </p>
                {item.declineReason && (
                  <p className="text-text-soft">
                    {r("editor.reason", { reason: item.declineReason })}
                  </p>
                )}
                {item.status === "SUBMITTED" && item.recommendation && (
                  <dl className="flex flex-col gap-2">
                    <dt className="font-medium">{r("editor.recommendation")}</dt>
                    <dd>{r(`recommendations.${item.recommendation}`)}</dd>
                    <dt className="font-medium">{r("editor.toAuthor")}</dt>
                    <dd className="whitespace-pre-line">{item.commentsToAuthor}</dd>
                    {item.commentsToEditor && (
                      <>
                        <dt className="font-medium">{r("editor.toEditor")}</dt>
                        <dd className="whitespace-pre-line">{item.commentsToEditor}</dd>
                      </>
                    )}
                  </dl>
                )}
                {item.remindedAt && (
                  <p className="text-meta text-text-muted">
                    {r("editor.reminded", { date: day(item.remindedAt) })}
                  </p>
                )}
                {(item.status === "INVITED" || item.status === "ACCEPTED") &&
                  item.round === submission.round && (
                    <div className="flex flex-wrap gap-3">
                      {submission.status === "IN_REVIEW" && (
                        <RemindForm id={submission.id} assignmentId={item.id} />
                      )}
                      <CancelInvitation id={submission.id} assignmentId={item.id} />
                    </div>
                  )}
              </li>
            ))}
          </ul>
        )}
        <section
          aria-labelledby="invite-h"
          className="flex flex-col gap-3 border-t border-divider pt-5"
        >
          <h3 id="invite-h" className="font-medium">
            {r("editor.invite")}
          </h3>
          {submission.status !== "IN_REVIEW" ? (
            <p className="text-text-soft">{r("editor.onlyInReview")}</p>
          ) : (
            <InviteForm
              id={submission.id}
              reviewers={invitable}
              defaultDue={dateInputValue(REVIEW_DAYS)}
              minDue={dateInputValue(1)}
            />
          )}
        </section>
      </Card>

      <Card title={t("details")}>
        {submission.previousDecision && (
          <section className="flex flex-col gap-2" aria-labelledby="previous-decision">
            <h3 id="previous-decision" className="font-medium">
              {t("previousDecision")}: {submission.previousDecision.number}
            </h3>
            <p className="text-text-soft">
              {t("previousDecisionOf", {
                journal: submission.previousDecision.submission.journal.shortName,
                manuscriptNo: submission.previousDecision.submission.manuscriptNo ?? "",
                date: date(submission.previousDecision.createdAt),
              })}
            </p>
            <p className="font-medium">{submission.previousDecision.submission.title}</p>
            {submission.previousDecision.letter && (
              <p className="whitespace-pre-line text-text-soft">
                {submission.previousDecision.letter}
              </p>
            )}
          </section>
        )}
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{t("messageToEditor")}</h3>
          <p className="whitespace-pre-line text-text-soft">
            {submission.messageToEditor || t("noMessage")}
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{s("abstract")}</h3>
          <p className="whitespace-pre-line text-text-soft">{submission.abstract}</p>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{s("authors")}</h3>
          <ol className="list-decimal pl-5">
            {submission.authors.map((author) => (
              <li key={author.id}>
                {fullName(author)}, {author.institution}, {author.country} ·{" "}
                <a href={`mailto:${author.email}`} className="underline">
                  {author.email}
                </a>
                {author.isCorresponding && (
                  <span className="text-text-muted"> ({s("corresponding")})</span>
                )}
              </li>
            ))}
          </ol>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{s("files")}</h3>
          {submission.files.length === 0 ? (
            <p className="text-text-muted">{s("noFiles")}</p>
          ) : (
            <ul>
              {submission.files.map((file) => (
                <li key={file.id}>
                  {s(`fileKind.${file.kind}`)}:{" "}
                  <a
                    href={`/api/files/${file.id}`}
                    download={file.fileName}
                    className="underline"
                    aria-label={s("download", { name: file.fileName })}
                  >
                    {file.fileName}
                  </a>{" "}
                  <span className="text-meta text-text-muted">
                    ({s("version", { version: file.version })}, {formatSize(file.size)})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </Card>

      <Card title={t("history")}>
        <ol className="flex flex-col gap-4">
          {submission.events.map((event) => (
            <li key={event.id} className="border-l-2 border-brand pl-4">
              <p className="flex flex-wrap items-center gap-3">
                <StatusBadge status={event.toStatus} />
                <span className="text-meta text-text-muted">
                  {date(event.createdAt)} ·{" "}
                  {event.actor
                    ? event.actor.id === submission.authorId
                      ? `${fullName(event.actor)} (${t("byAuthor")})`
                      : fullName(event.actor)
                    : t("bySystem")}
                </span>
              </p>
              {event.note && (
                <p className="mt-2 rounded-control bg-panel p-3 whitespace-pre-line">
                  {event.note}
                </p>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <Card title={t("notes")}>
        <p className="text-meta text-text-muted">{t("notesHint")}</p>
        {submission.notes.length === 0 ? (
          <p className="text-text-soft">{t("noNotes")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {submission.notes.map((note) => (
              <li key={note.id} className="rounded-control bg-panel p-3">
                <p className="text-meta text-text-muted">
                  {fullName(note.author)} · {date(note.createdAt)}
                </p>
                <p className="whitespace-pre-line">{note.body}</p>
              </li>
            ))}
          </ul>
        )}
        <NoteForm id={submission.id} />
      </Card>
    </>
  );
}

export default async function EditorSubmissionPage({ params, searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("editor")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <EditorSubmissionBody params={params} searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
