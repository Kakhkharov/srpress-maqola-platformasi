/**
 * Role checks. Pure functions over a Viewer so they can be unit tested; pages and actions get
 * the Viewer from src/server/auth/session.ts and check here before reading or changing data.
 *
 * Site roles: USER (every signed-in person; may submit as an author) and ADMIN.
 * Journal roles (JournalMembership): CHIEF_EDITOR, EDITOR, REVIEWER, PRODUCTION.
 */
export type SiteRole = "USER" | "ADMIN";
export type JournalRole = "CHIEF_EDITOR" | "EDITOR" | "REVIEWER" | "PRODUCTION";

export interface Viewer {
  id: string;
  role: SiteRole;
  memberships: { journalId: string; role: JournalRole }[];
}

export const journalRoles: readonly JournalRole[] = [
  "CHIEF_EDITOR",
  "EDITOR",
  "REVIEWER",
  "PRODUCTION",
];

export function isAdmin(viewer: Viewer | null | undefined): boolean {
  return viewer?.role === "ADMIN";
}

/** Admins hold every journal role. */
export function hasJournalRole(
  viewer: Viewer | null | undefined,
  journalId: string,
  roles: readonly JournalRole[],
): boolean {
  if (!viewer) return false;
  if (isAdmin(viewer)) return true;
  return viewer.memberships.some(
    (membership) => membership.journalId === journalId && roles.includes(membership.role),
  );
}

/** Make editorial decisions and assign reviewers in a journal. */
export function canEditJournal(viewer: Viewer | null | undefined, journalId: string): boolean {
  return hasJournalRole(viewer, journalId, ["CHIEF_EDITOR", "EDITOR"]);
}

/** Read manuscripts sent for review in a journal. */
export function canReviewForJournal(viewer: Viewer | null | undefined, journalId: string) {
  return hasJournalRole(viewer, journalId, ["REVIEWER", "EDITOR", "CHIEF_EDITOR"]);
}

/** Prepare accepted articles for publication. */
export function canProduceForJournal(viewer: Viewer | null | undefined, journalId: string) {
  return hasJournalRole(viewer, journalId, ["PRODUCTION", "CHIEF_EDITOR"]);
}

/** See the user list and change roles. */
export function canManageUsers(viewer: Viewer | null | undefined): boolean {
  return isAdmin(viewer);
}

/** Only the owner of a record (or an admin) may see it. */
export function canAccessOwnRecord(viewer: Viewer | null | undefined, ownerId: string): boolean {
  return Boolean(viewer) && (viewer!.id === ownerId || isAdmin(viewer));
}
