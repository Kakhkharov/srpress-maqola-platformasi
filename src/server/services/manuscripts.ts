import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { MAX_FILES, type FileKind } from "@/lib/submission-files";
import type { SubmissionInput, SubmissionValues } from "@/lib/submission-schema";
import { getDb } from "@/server/db";
import { deleteStoredFile, putFile, readStoredFile } from "@/server/storage";
import { canEditJournal, canProduceForJournal, isAdmin, type Viewer } from "./permissions";
import { reviewsSubmission } from "./reviewers";
import { changeSubmissionStatus } from "./submissions";

/**
 * Writing manuscripts: drafts (create, edit, delete), files and the move to SUBMITTED.
 * Only the author touches a draft; every query filters by authorId and status DRAFT.
 */
export interface StoredFileView {
  id: string;
  kind: FileKind;
  fileName: string;
  size: number;
}

export interface Upload {
  kind: FileKind;
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
}

export interface DraftForm {
  id: string;
  values: SubmissionInput;
  files: StoredFileView[];
}

const fileSelect = { id: true, kind: true, fileName: true, size: true } as const;

/** A draft of the author's in the shape of the form, or null (not theirs, or no longer a draft). */
export async function getDraftForm(authorId: string, id: string): Promise<DraftForm | null> {
  const row = await getDb().submission.findFirst({
    where: { id, authorId, status: "DRAFT" },
    include: {
      journal: { select: { slug: true } },
      authors: { orderBy: { order: "asc" } },
      files: { select: fileSelect, orderBy: { createdAt: "asc" } },
      previousDecision: { select: { number: true } },
    },
  });
  if (!row) return null;
  const corresponding = row.authors.findIndex((author) => author.isCorresponding);
  return {
    id: row.id,
    values: {
      journal: row.journal.slug,
      issueType: row.issueType,
      articleType: row.articleType,
      title: row.title,
      researchArea: row.researchArea ?? "",
      researchYear: row.researchYear ? String(row.researchYear) : "",
      researchDuration: row.researchDuration ?? "",
      abstract: row.abstract,
      messageToEditor: row.messageToEditor ?? "",
      previousDecision: row.previousDecision?.number ?? "",
      country: row.country ?? "",
      authors: row.authors.map(({ firstName, lastName, email, institution, country }) => ({
        firstName,
        lastName,
        email,
        institution,
        country,
      })),
      corresponding: Math.max(0, corresponding),
      declaration: false,
    },
    files: row.files,
  };
}

export type SaveError = "notFound" | "journal" | "tooManyFiles" | "previousDecision";

/**
 * The author's own rejection decisions, newest first (suggested in the form). Only rejections
 * of the same author can be quoted.
 */
export async function listMyRejections(authorId: string) {
  const rows = await getDb().decision.findMany({
    where: { decision: "REJECTED", number: { not: null }, submission: { authorId } },
    orderBy: { createdAt: "desc" },
    select: { number: true, submission: { select: { title: true } } },
  });
  return rows.map((row) => ({ number: row.number!, title: row.submission.title }));
}

/**
 * Creates or updates a draft with the form values, removes the files the author unticked and
 * stores the new uploads. A new manuscript file replaces the previous one.
 */
export async function saveDraft(
  author: Viewer,
  input: {
    id?: string;
    values: SubmissionValues;
    uploads: Upload[];
    removeFileIds: string[];
  },
): Promise<{ ok: true; id: string; files: StoredFileView[] } | { ok: false; error: SaveError }> {
  const db = getDb();
  const journal = await db.journal.findUnique({
    where: { slug: input.values.journal },
    select: { id: true },
  });
  if (!journal) return { ok: false, error: "journal" };

  let previousDecisionId: string | null = null;
  if (input.values.previousDecision) {
    const decision = await db.decision.findFirst({
      where: {
        number: input.values.previousDecision,
        decision: "REJECTED",
        submission: { authorId: author.id },
      },
      select: { id: true },
    });
    if (!decision) return { ok: false, error: "previousDecision" };
    previousDecisionId = decision.id;
  }

  const existing = input.id
    ? await db.submission.findFirst({
        where: { id: input.id, authorId: author.id, status: "DRAFT" },
        select: { id: true, files: { select: { id: true, kind: true, storageKey: true } } },
      })
    : null;
  if (input.id && !existing) return { ok: false, error: "notFound" };

  const replacesManuscript = input.uploads.some((upload) => upload.kind === "MANUSCRIPT");
  const removed = (existing?.files ?? []).filter(
    (file) =>
      input.removeFileIds.includes(file.id) || (replacesManuscript && file.kind === "MANUSCRIPT"),
  );
  const kept = (existing?.files.length ?? 0) - removed.length;
  if (kept + input.uploads.length > MAX_FILES) return { ok: false, error: "tooManyFiles" };

  const values = input.values;
  const fields = {
    journalId: journal.id,
    issueType: values.issueType,
    articleType: values.articleType,
    title: values.title,
    abstract: values.abstract,
    researchArea: values.researchArea || null,
    researchYear: /^\d{4}$/.test(values.researchYear) ? Number(values.researchYear) : null,
    researchDuration: values.researchDuration || null,
    messageToEditor: values.messageToEditor || null,
    previousDecisionId,
    country: values.country || null,
  } satisfies Prisma.SubmissionUncheckedUpdateInput;

  // Files are written first (outside the transaction, which stays short); if the database step
  // fails they are removed again.
  const id = existing?.id;
  const written: { upload: Upload; key: string }[] = [];
  try {
    for (const upload of input.uploads) {
      written.push({ upload, key: await putFile(`manuscripts/${author.id}`, upload.bytes) });
    }
    const result = await db.$transaction(async (tx) => {
      const submission = id
        ? await tx.submission.update({ where: { id }, data: fields, select: { id: true } })
        : await tx.submission.create({
            data: {
              ...fields,
              authorId: author.id,
              events: { create: { toStatus: "DRAFT", actorId: author.id } },
            },
            select: { id: true },
          });
      await tx.submissionAuthor.deleteMany({ where: { submissionId: submission.id } });
      await tx.submissionAuthor.createMany({
        data: values.authors.map((person, order) => ({
          ...person,
          submissionId: submission.id,
          order,
          isCorresponding: order === values.corresponding,
        })),
      });
      if (removed.length) {
        await tx.submissionFile.deleteMany({
          where: { id: { in: removed.map((file) => file.id) }, submissionId: submission.id },
        });
      }
      for (const { upload, key } of written) {
        await tx.submissionFile.create({
          data: {
            submissionId: submission.id,
            kind: upload.kind,
            fileName: upload.fileName,
            mimeType: upload.mimeType,
            size: upload.bytes.byteLength,
            storageKey: key,
          },
        });
      }
      const files = await tx.submissionFile.findMany({
        where: { submissionId: submission.id },
        select: fileSelect,
        orderBy: { createdAt: "asc" },
      });
      return { id: submission.id, files };
    });
    await Promise.all(removed.map((file) => deleteStoredFile(file.storageKey)));
    return { ok: true, ...result };
  } catch (error) {
    await Promise.all(written.map(({ key }) => deleteStoredFile(key)));
    throw error;
  }
}

/** Moves the author's complete draft to SUBMITTED; the manuscript file must be attached. */
export async function submitDraft(
  author: Viewer,
  id: string,
): Promise<
  | { ok: true; manuscriptNo: string; title: string; journalSlug: string }
  | { ok: false; error: "notFound" | "manuscriptRequired" | "notAllowed" }
> {
  const db = getDb();
  const draft = await db.submission.findFirst({
    where: { id, authorId: author.id, status: "DRAFT" },
    select: { _count: { select: { files: { where: { kind: "MANUSCRIPT" } } } } },
  });
  if (!draft) return { ok: false, error: "notFound" };
  if (draft._count.files === 0) return { ok: false, error: "manuscriptRequired" };
  const moved = await changeSubmissionStatus(author, id, "SUBMITTED");
  if (!moved.ok)
    return { ok: false, error: moved.error === "notAllowed" ? "notAllowed" : "notFound" };
  const row = await db.submission.findUniqueOrThrow({
    where: { id },
    select: { manuscriptNo: true, title: true, journal: { select: { slug: true } } },
  });
  return {
    ok: true,
    manuscriptNo: row.manuscriptNo ?? "",
    title: row.title,
    journalSlug: row.journal.slug,
  };
}

/** Deletes the author's draft with its files. Submitted manuscripts are withdrawn instead. */
export async function deleteDraft(author: Viewer, id: string): Promise<boolean> {
  const db = getDb();
  const draft = await db.submission.findFirst({
    where: { id, authorId: author.id, status: "DRAFT" },
    select: { id: true, files: { select: { storageKey: true } } },
  });
  if (!draft) return false;
  await db.submission.delete({ where: { id: draft.id } });
  await Promise.all(draft.files.map((file) => deleteStoredFile(file.storageKey)));
  return true;
}

/**
 * A manuscript file for download: the author, the journal's editors, site administrators and
 * reviewers who accepted the invitation may read it. Reviewers get a neutral file name, so the
 * original name cannot reveal the author. Returns null otherwise, without saying whether the
 * file exists.
 */
export async function getFileForDownload(viewer: Viewer, fileId: string) {
  const file = await getDb().submissionFile.findUnique({
    where: { id: fileId },
    select: {
      fileName: true,
      mimeType: true,
      storageKey: true,
      kind: true,
      version: true,
      submissionId: true,
      submission: { select: { authorId: true, journalId: true, manuscriptNo: true } },
    },
  });
  if (!file) return null;
  const { authorId, journalId, manuscriptNo } = file.submission;
  const insider =
    viewer.id === authorId ||
    isAdmin(viewer) ||
    canEditJournal(viewer, journalId) ||
    canProduceForJournal(viewer, journalId);
  if (!insider && !(await reviewsSubmission(viewer, file.submissionId))) return null;
  const extension = file.fileName.slice(file.fileName.lastIndexOf("."));
  return {
    fileName: insider
      ? file.fileName
      : `${manuscriptNo ?? "manuscript"}-${file.kind.toLowerCase()}-v${file.version}${extension}`,
    mimeType: file.mimeType,
    bytes: await readStoredFile(file.storageKey),
  };
}
