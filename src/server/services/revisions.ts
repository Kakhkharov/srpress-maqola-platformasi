import "server-only";
import { getDb } from "@/server/db";
import { deleteStoredFile, putFile } from "@/server/storage";
import type { Upload } from "./manuscripts";
import type { Viewer } from "./permissions";
import { changeSubmissionStatus, type ChangeStatusError } from "./submissions";

/**
 * Review rounds (Phase 12). A decision closes a round; the author sees its letter and the
 * reviewers' comments to the author, numbered, never named. A revision starts the next round.
 */
export const RESPONSE_MAX = 10000;

/** Comments to the author of the submitted reviews of one round, in invitation order. */
export async function roundComments(submissionId: string, round: number): Promise<string[]> {
  const rows = await getDb().reviewAssignment.findMany({
    where: { submissionId, round, status: "SUBMITTED" },
    select: { commentsToAuthor: true },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((row) => row.commentsToAuthor ?? "").filter(Boolean);
}

/** Decisions of the author's manuscript with the anonymous reviewer comments of each round. */
export async function listDecisionsForAuthor(authorId: string, submissionId: string) {
  const db = getDb();
  const submission = await db.submission.findFirst({
    where: { id: submissionId, authorId },
    select: {
      decisions: {
        orderBy: { round: "asc" },
        select: {
          id: true,
          number: true,
          round: true,
          decision: true,
          letter: true,
          createdAt: true,
        },
      },
      versions: {
        orderBy: { round: "asc" },
        select: { id: true, round: true, response: true, createdAt: true },
      },
    },
  });
  if (!submission) return { decisions: [], versions: [] };
  const decisions = await Promise.all(
    submission.decisions.map(async (decision) => ({
      ...decision,
      comments: await roundComments(submissionId, decision.round),
    })),
  );
  return { decisions, versions: submission.versions };
}

/** Author responses of all revisions (editors and reviewers of later rounds read them). */
export async function listVersions(submissionId: string) {
  return getDb().submissionVersion.findMany({
    where: { submissionId },
    orderBy: { round: "asc" },
    select: { id: true, round: true, response: true, createdAt: true },
  });
}

export type RevisionError = ChangeStatusError | "manuscriptRequired";

/**
 * The author sends a revised version: response to the reviewers and new files. Files get the
 * new round as their version; the manuscript goes back under review and the editors who handle
 * it are notified.
 */
export async function submitRevision(
  viewer: Viewer,
  submissionId: string,
  response: string,
  uploads: Upload[],
): Promise<{ ok: true; round: number } | { ok: false; error: RevisionError }> {
  const db = getDb();
  const submission = await db.submission.findFirst({
    where: { id: submissionId, authorId: viewer.id },
    select: {
      id: true,
      status: true,
      round: true,
      title: true,
      manuscriptNo: true,
      handlingEditorId: true,
    },
  });
  if (!submission) return { ok: false, error: "notFound" };
  if (submission.status !== "REVISION_REQUESTED") return { ok: false, error: "notAllowed" };
  if (!uploads.some((upload) => upload.kind === "MANUSCRIPT")) {
    return { ok: false, error: "manuscriptRequired" };
  }
  const round = submission.round + 1;
  const written: string[] = [];
  try {
    for (const upload of uploads)
      written.push(await putFile(`manuscripts/${viewer.id}`, upload.bytes));
    // Editors to tell: the handling editor, else whoever invited reviewers before.
    const inviters = await db.reviewAssignment.findMany({
      where: { submissionId, invitedById: { not: null } },
      select: { invitedById: true },
      distinct: ["invitedById"],
    });
    const notify = new Set(
      submission.handlingEditorId
        ? [submission.handlingEditorId]
        : inviters.map((row) => row.invitedById!).filter(Boolean),
    );
    const result = await changeSubmissionStatus(
      viewer,
      submissionId,
      "IN_REVIEW",
      undefined,
      async (tx) => {
        await tx.submission.update({ where: { id: submissionId }, data: { round } });
        await tx.submissionVersion.create({ data: { submissionId, round, response } });
        await tx.submissionFile.createMany({
          data: uploads.map((upload, index) => ({
            submissionId,
            kind: upload.kind,
            fileName: upload.fileName,
            mimeType: upload.mimeType,
            size: upload.bytes.byteLength,
            storageKey: written[index],
            version: round,
          })),
        });
        for (const userId of notify) {
          await tx.notification.create({
            data: {
              userId,
              type: "revision-submitted",
              submissionId,
              data: { title: submission.title, manuscriptNo: submission.manuscriptNo, round },
            },
          });
        }
      },
    );
    if (!result.ok) throw Object.assign(new Error("status"), { code: result.error });
    return { ok: true, round };
  } catch (error) {
    await Promise.all(written.map((key) => deleteStoredFile(key)));
    const code = (error as { code?: ChangeStatusError }).code;
    if (code) return { ok: false, error: code };
    throw error;
  }
}
