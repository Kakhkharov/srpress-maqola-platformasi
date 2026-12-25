import { describe, expect, it } from "vitest";
import {
  canAccessOwnRecord,
  canEditJournal,
  canManageUsers,
  canProduceForJournal,
  canReviewForJournal,
  hasJournalRole,
  type Viewer,
} from "@/server/services/permissions";

const author: Viewer = { id: "u1", role: "USER", memberships: [] };
const editor: Viewer = {
  id: "u2",
  role: "USER",
  memberships: [{ journalId: "j1", role: "EDITOR" }],
};
const reviewer: Viewer = {
  id: "u3",
  role: "USER",
  memberships: [{ journalId: "j2", role: "REVIEWER" }],
};
const admin: Viewer = { id: "u9", role: "ADMIN", memberships: [] };

describe("permissions", () => {
  it("nobody signed in has no rights", () => {
    expect(canEditJournal(null, "j1")).toBe(false);
    expect(canManageUsers(undefined)).toBe(false);
    expect(canAccessOwnRecord(null, "u1")).toBe(false);
  });

  it("journal roles apply only in their journal", () => {
    expect(canEditJournal(editor, "j1")).toBe(true);
    expect(canEditJournal(editor, "j2")).toBe(false);
    expect(canReviewForJournal(reviewer, "j2")).toBe(true);
    expect(canEditJournal(reviewer, "j2")).toBe(false);
    expect(canProduceForJournal(editor, "j1")).toBe(false);
  });

  it("authors only see their own records", () => {
    expect(canAccessOwnRecord(author, "u1")).toBe(true);
    expect(canAccessOwnRecord(author, "u2")).toBe(false);
    expect(canEditJournal(author, "j1")).toBe(false);
    expect(canManageUsers(author)).toBe(false);
  });

  it("admins hold every role", () => {
    expect(canManageUsers(admin)).toBe(true);
    expect(canAccessOwnRecord(admin, "u1")).toBe(true);
    expect(hasJournalRole(admin, "any", ["PRODUCTION"])).toBe(true);
  });
});
