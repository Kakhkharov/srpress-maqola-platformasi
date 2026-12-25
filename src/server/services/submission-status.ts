/**
 * Manuscript workflow rules (docs/DATABASE_SCHEMA.md "Qo'lyozma holatlari"). Pure data and
 * functions, shared by the services, the pages and the unit tests.
 */
export const submissionStatuses = [
  "DRAFT",
  "SUBMITTED",
  "SCREENING",
  "IN_REVIEW",
  "DECISION",
  "REVISION_REQUESTED",
  "ACCEPTED",
  "PRODUCTION",
  "PUBLISHED",
  "REJECTED",
  "WITHDRAWN",
] as const;

export type SubmissionStatus = (typeof submissionStatuses)[number];

/** Who may make a move: the manuscript's author, the journal's editors, or production staff. */
export type Actor = "author" | "editor" | "production";

const moves: Record<SubmissionStatus, Partial<Record<SubmissionStatus, Actor>>> = {
  DRAFT: { SUBMITTED: "author" },
  // The editorial office may reject straight away (desk rejection) or after the initial check.
  SUBMITTED: { SCREENING: "editor", REJECTED: "editor", WITHDRAWN: "author" },
  SCREENING: { IN_REVIEW: "editor", REJECTED: "editor", WITHDRAWN: "author" },
  IN_REVIEW: { DECISION: "editor", WITHDRAWN: "author" },
  DECISION: { ACCEPTED: "editor", REVISION_REQUESTED: "editor", REJECTED: "editor" },
  REVISION_REQUESTED: { IN_REVIEW: "author", WITHDRAWN: "author" },
  ACCEPTED: { PRODUCTION: "production" },
  PRODUCTION: { PUBLISHED: "production" },
  PUBLISHED: {},
  REJECTED: {},
  WITHDRAWN: {},
};

/** The actor allowed to move `from` -> `to`, or null when the move is not allowed. */
export function transitionActor(from: SubmissionStatus, to: SubmissionStatus): Actor | null {
  return moves[from][to] ?? null;
}

export function canTransition(from: SubmissionStatus, to: SubmissionStatus): boolean {
  return transitionActor(from, to) !== null;
}

export function nextStatuses(from: SubmissionStatus, actor?: Actor): SubmissionStatus[] {
  return (Object.entries(moves[from]) as [SubmissionStatus, Actor][])
    .filter(([, who]) => !actor || who === actor)
    .map(([to]) => to);
}

export function isFinal(status: SubmissionStatus): boolean {
  return nextStatuses(status).length === 0;
}

/** Editorial moves that must tell the author why (the note is required). */
export const noteRequired: readonly SubmissionStatus[] = ["REJECTED", "REVISION_REQUESTED"];

/** Moves out of DECISION that close a review round with a decision letter. */
export const decisionStatuses: readonly SubmissionStatus[] = [
  "ACCEPTED",
  "REVISION_REQUESTED",
  "REJECTED",
];

/** Dashboard groups. */
export const statusGroups = {
  drafts: ["DRAFT"],
  actionNeeded: ["REVISION_REQUESTED"],
  inProgress: ["SUBMITTED", "SCREENING", "IN_REVIEW", "DECISION", "ACCEPTED", "PRODUCTION"],
  published: ["PUBLISHED"],
  closed: ["REJECTED", "WITHDRAWN"],
} as const satisfies Record<string, readonly SubmissionStatus[]>;

export type StatusGroup = keyof typeof statusGroups;

/** Tone of the status badge. */
export function statusTone(
  status: SubmissionStatus,
): "neutral" | "info" | "warning" | "success" | "danger" {
  if (status === "DRAFT" || status === "WITHDRAWN") return "neutral";
  if (status === "REVISION_REQUESTED") return "warning";
  if (status === "ACCEPTED" || status === "PRODUCTION" || status === "PUBLISHED") return "success";
  if (status === "REJECTED") return "danger";
  return "info";
}

/** "ATJ" + 2026 + 7 -> "ATJ-M-26-0007". */
/** Number of a decision, quoted by the author in a later submission: AT-M-26-0001-Q1. */
export function formatDecisionNo(manuscriptNo: string, round: number) {
  return `${manuscriptNo}-Q${round}`;
}

export function formatManuscriptNo(journalShortName: string, year: number, sequence: number) {
  return `${journalShortName}-M-${String(year % 100).padStart(2, "0")}-${String(sequence).padStart(4, "0")}`;
}
