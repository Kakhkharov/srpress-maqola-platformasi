import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { StatusBadge } from "@/components/account/status-badge";
import { Card } from "@/components/forms/account/shared";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { PublishForm, StartProductionForm } from "@/components/production/production-forms";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import { articleHref } from "@/server/content";
import { getProductionSubmission, listJournalIssues } from "@/server/services/production";
import { navRoles } from "@/server/services/reviewers";
import { countUnreadNotifications } from "@/server/services/submissions";

type Props = PageProps<"/[locale]/production/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("production"), robots: { index: false, follow: false } };
}

/** Placeholder id so the build can prerender the shell; real ids render on request. */
export function generateStaticParams() {
  return [{ id: "_" }];
}

const doneKeys = ["started", "published"] as const;

async function ProductionBody({ params, searchParams }: Omit<Props, "children">) {
  const { id } = await params;
  const { done } = await searchParams;
  const locale = await getActiveLocale();
  const user = await requireUser(locale, `${routes.production}/${id}`);
  const submission = await getProductionSubmission(user, id);
  if (!submission) notFound();
  const t = await getTranslations("Production");
  const s = await getTranslations("Submission");
  const [unread, issues] = await Promise.all([
    countUnreadNotifications(user.id),
    listJournalIssues(submission.journalId),
  ]);
  const latest = Math.max(1, ...submission.files.map((file) => file.version));
  const files = submission.files.filter((file) => file.version === latest);
  const notice = doneKeys.find((key) => key === done);

  return (
    <>
      <AccountNav unread={unread} current="production" {...navRoles(user)} />
      <Link href={routes.production} className="self-start">
        {t("back")}
      </Link>
      {notice && (
        <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
          {t(`done.${notice}`)}
        </p>
      )}
      <Card title={submission.title}>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={submission.status} />
          <span className="text-text-soft">{submission.manuscriptNo}</span>
          <span className="text-text-soft">
            {(submission.journal.title as Record<string, string>)[locale]}
          </span>
        </div>
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{t("authors")}</h3>
          <ol className="list-decimal pl-5">
            {submission.authors.map((author) => (
              <li key={author.id}>
                {author.firstName} {author.lastName}, {author.institution}, {author.country}
              </li>
            ))}
          </ol>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">{t("files")}</h3>
          <ul>
            {files.map((file) => (
              <li key={file.id}>
                {s(`fileKind.${file.kind}`)}:{" "}
                <a
                  href={`/api/files/${file.id}`}
                  className="underline"
                  aria-label={s("download", { name: file.fileName })}
                >
                  {file.fileName}
                </a>{" "}
                <span className="text-meta text-text-muted">
                  ({s("version", { version: file.version })})
                </span>
              </li>
            ))}
          </ul>
        </section>
      </Card>

      {submission.status === "ACCEPTED" && (
        <Card title={t("start")}>
          <StartProductionForm id={submission.id} />
        </Card>
      )}

      {submission.status === "PRODUCTION" && (
        <Card title={t("publishTitle")}>
          <PublishForm
            id={submission.id}
            defaults={{ title: submission.title, abstract: submission.abstract }}
            issues={issues.map((issue) => ({
              id: issue.id,
              label: t("issueOption", {
                volume: issue.volume.number,
                year: issue.volume.year,
                number: issue.number,
              }),
            }))}
          />
        </Card>
      )}

      {submission.status === "PUBLISHED" && submission.article && (
        <Card title={t("publishedInfo", { articleNo: submission.article.articleNo })}>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
            <dt className="text-text-muted">{t("doi")}</dt>
            <dd>{submission.article.doi}</dd>
          </dl>
          <div className="flex flex-wrap gap-4">
            <Link
              href={articleHref(submission.journal.slug, submission.article.articleNo)}
              className="underline"
            >
              {t("viewArticle")}
            </Link>
            <a href={`/api/production/${submission.id}/crossref`} className="underline">
              {t("crossref")}
            </a>
          </div>
          <p className="text-meta text-text-muted">{t("crossrefHint")}</p>
        </Card>
      )}
    </>
  );
}

export default async function ProductionSubmissionPage({ params, searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("production")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <ProductionBody params={params} searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
