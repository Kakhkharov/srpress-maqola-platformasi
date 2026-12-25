import "server-only";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import type { Prisma } from "@/generated/prisma/client";
import type { Locale } from "@/i18n/routing";
import { crossrefXml, makeDoi, nextArticleNo } from "@/lib/publishing";
import { articleHref } from "@/server/content";
import { buildSearchText } from "@/server/content/search-text";
import { getDb } from "@/server/db";
import { deleteStoredFile, putFile } from "@/server/storage";
import { canProduceForJournal, isAdmin, type Viewer } from "./permissions";
import { changeSubmissionStatus, type ChangeStatusError } from "./submissions";

/**
 * Production (Phase 13): accepted manuscripts are prepared and published as articles with a
 * DOI. Production staff and chief editors of the journal do this, never on their own manuscript.
 */
export const productionStatuses = ["ACCEPTED", "PRODUCTION", "PUBLISHED"] as const;

export function isProducer(viewer: Viewer) {
  return (
    isAdmin(viewer) ||
    viewer.memberships.some((m) => m.role === "PRODUCTION" || m.role === "CHIEF_EDITOR")
  );
}

function producedJournalIds(viewer: Viewer, all: { id: string }[]) {
  return all.map((journal) => journal.id).filter((id) => canProduceForJournal(viewer, id));
}

/** Accepted and in-production manuscripts first, then the 20 most recently published. */
export async function listProductionQueue(viewer: Viewer) {
  const db = getDb();
  const journalIds = producedJournalIds(
    viewer,
    await db.journal.findMany({ select: { id: true } }),
  );
  const select = {
    id: true,
    manuscriptNo: true,
    title: true,
    status: true,
    updatedAt: true,
    journal: { select: { shortName: true, slug: true } },
    article: { select: { articleNo: true, doi: true } },
  } satisfies Prisma.SubmissionSelect;
  const base = { journalId: { in: journalIds }, authorId: { not: viewer.id } };
  const [open, published] = await Promise.all([
    db.submission.findMany({
      where: { ...base, status: { in: ["ACCEPTED", "PRODUCTION"] } },
      select,
      orderBy: { updatedAt: "asc" },
    }),
    db.submission.findMany({
      where: { ...base, status: "PUBLISHED" },
      select,
      orderBy: { updatedAt: "desc" },
      take: 20,
    }),
  ]);
  return { open, published };
}

export async function getProductionSubmission(viewer: Viewer, id: string) {
  const row = await getDb().submission.findUnique({
    where: { id },
    include: {
      journal: { select: { id: true, slug: true, shortName: true, title: true } },
      authors: { orderBy: { order: "asc" } },
      files: { orderBy: [{ version: "desc" }, { kind: "asc" }] },
      article: { select: { articleNo: true, doi: true, status: true } },
    },
  });
  if (!row || row.authorId === viewer.id || !canProduceForJournal(viewer, row.journalId)) {
    return null;
  }
  if (!(productionStatuses as readonly string[]).includes(row.status)) return null;
  return row;
}

export type ProductionSubmission = NonNullable<Awaited<ReturnType<typeof getProductionSubmission>>>;

/** Issues of a journal for the "publish in" choice, newest first. */
export async function listJournalIssues(journalId: string) {
  return getDb().issue.findMany({
    where: { volume: { journalId } },
    select: {
      id: true,
      number: true,
      label: true,
      volume: { select: { number: true, year: true } },
    },
    orderBy: [{ volume: { number: "desc" } }, { number: "desc" }],
  });
}

export interface PublishInput {
  title: Record<Locale, string>;
  abstract: Record<Locale, string>;
  keywords: Record<Locale, string[]>;
  pages: string | null;
  issueId: string | null;
  pdf: Uint8Array;
}

export type PublishError = ChangeStatusError | "issue";

/**
 * Publishes the manuscript: the article (number, DOI, authors, affiliations, search text) and
 * its PDF are created in the same transaction that moves the manuscript to PUBLISHED.
 */
export async function publishSubmission(
  viewer: Viewer,
  submissionId: string,
  input: PublishInput,
): Promise<
  | { ok: true; articleNo: string; doi: string; journalSlug: string }
  | { ok: false; error: PublishError }
> {
  const db = getDb();
  const submission = await getProductionSubmission(viewer, submissionId);
  if (!submission) return { ok: false, error: "notFound" };
  if (submission.status !== "PRODUCTION") return { ok: false, error: "notAllowed" };
  if (input.issueId) {
    const issue = await db.issue.findFirst({
      where: { id: input.issueId, volume: { journalId: submission.journalId } },
      select: { id: true },
    });
    if (!issue) return { ok: false, error: "issue" };
  }
  const key = await putFile(`articles/${submission.journal.slug}`, input.pdf);
  let published = { articleNo: "", doi: "" };
  try {
    const accepted = await db.decision.findFirst({
      where: { submissionId, decision: "ACCEPTED" },
      select: { createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    const result = await changeSubmissionStatus(
      viewer,
      submissionId,
      "PUBLISHED",
      undefined,
      async (tx) => {
        const numbers = await tx.article.findMany({
          where: { journalId: submission.journalId },
          select: { articleNo: true },
        });
        const articleNo = nextArticleNo(
          submission.journal.shortName,
          numbers.map((row) => row.articleNo),
        );
        const doi = makeDoi(env.DOI_PREFIX, articleNo);
        const now = new Date();
        // Affiliations: one per distinct institution and country, numbered in author order.
        const places: string[] = [];
        for (const author of submission.authors) {
          const place = `${author.institution}, ${author.country}`;
          if (!places.includes(place)) places.push(place);
        }
        const same = (text: string) => ({ uz: text, en: text, ru: text });
        const article = await tx.article.create({
          data: {
            articleNo,
            journalId: submission.journalId,
            issueId: input.issueId,
            type: submission.articleType,
            status: input.issueId ? "PUBLISHED" : "ONLINE_FIRST",
            title: input.title,
            abstract: input.abstract,
            keywords: input.keywords,
            body: [],
            references: [],
            doi,
            pages: input.pages,
            submittedAt: submission.submittedAt,
            acceptedAt: accepted?.createdAt ?? now,
            onlineAt: now,
            affiliations: {
              create: places.map((text, index) => ({ order: index + 1, text: same(text) })),
            },
          },
          select: { id: true, affiliations: { select: { id: true, order: true } } },
        });
        for (const [index, author] of submission.authors.entries()) {
          const order = places.indexOf(`${author.institution}, ${author.country}`) + 1;
          await tx.articleAuthor.create({
            data: {
              articleId: article.id,
              order: index + 1,
              name: `${author.firstName} ${author.lastName}`,
              email: author.isCorresponding ? author.email : null,
              isCorresponding: author.isCorresponding,
              affiliations: {
                connect: article.affiliations
                  .filter((a) => a.order === order)
                  .map((a) => ({ id: a.id })),
              },
            },
          });
        }
        await tx.articleFile.create({
          data: { articleId: article.id, kind: "PDF", storageKey: key },
        });
        await tx.articleSearch.create({
          data: {
            articleId: article.id,
            ...buildSearchText({
              articleNo,
              doi,
              title: input.title,
              keywords: input.keywords,
              authors: submission.authors.map((author) => `${author.firstName} ${author.lastName}`),
              abstract: input.abstract,
            }),
          },
        });
        await tx.submission.update({
          where: { id: submissionId },
          data: { articleId: article.id },
        });
        await tx.auditLog.create({
          data: {
            actorId: viewer.id,
            action: "article.publish",
            entityType: "Article",
            entityId: article.id,
            data: { submissionId, articleNo, doi },
          },
        });
        published = { articleNo, doi };
      },
    );
    if (!result.ok) {
      await deleteStoredFile(key);
      return { ok: false, error: result.error };
    }
    return { ok: true, ...published, journalSlug: submission.journal.slug };
  } catch (error) {
    await deleteStoredFile(key);
    throw error;
  }
}

/** The Crossref deposit of a published manuscript's article, for production staff. */
export async function getCrossrefDeposit(viewer: Viewer, submissionId: string) {
  const submission = await getProductionSubmission(viewer, submissionId);
  if (!submission?.articleId) return null;
  const article = await getDb().article.findUnique({
    where: { id: submission.articleId },
    select: {
      articleNo: true,
      doi: true,
      title: true,
      pages: true,
      onlineAt: true,
      journal: { select: { title: true, shortName: true, onlineIssn: true, printIssn: true } },
      issue: { select: { number: true, volume: { select: { number: true, year: true } } } },
    },
  });
  if (!article) return null;
  const title = article.title as Record<Locale, string>;
  const journalTitle = article.journal.title as Record<Locale, string>;
  return {
    fileName: `${article.articleNo}-crossref.xml`,
    xml: crossrefXml({
      batchId: `${article.articleNo}-${Date.now()}`,
      timestamp: new Date(),
      depositor: {
        name: env.CROSSREF_DEPOSITOR_NAME ?? siteConfig.name,
        email: env.CROSSREF_DEPOSITOR_EMAIL ?? "no-reply@localhost",
      },
      registrant: siteConfig.name,
      journal: {
        title: journalTitle.en,
        shortName: article.journal.shortName,
        onlineIssn: article.journal.onlineIssn,
        printIssn: article.journal.printIssn,
      },
      issue: article.issue
        ? {
            volume: article.issue.volume.number,
            number: article.issue.number,
            year: article.issue.volume.year,
          }
        : null,
      article: {
        title: title.en,
        authors: submission.authors.map((author, index) => ({
          firstName: author.firstName,
          lastName: author.lastName,
          first: index === 0,
        })),
        published: article.onlineAt,
        pages: article.pages,
        doi: article.doi,
        url: `${env.NEXT_PUBLIC_SITE_URL}/en${articleHref(submission.journal.slug, article.articleNo)}`,
      },
    }),
  };
}

/** A public article PDF from storage (published articles are open access). */
export async function getArticlePdf(fileId: string) {
  return getDb().articleFile.findFirst({
    where: { id: fileId, kind: "PDF", article: { status: { not: "WITHDRAWN" } } },
    select: { storageKey: true, article: { select: { articleNo: true } } },
  });
}
