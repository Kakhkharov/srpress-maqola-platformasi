import { describe, expect, it } from "vitest";
import {
  canTransition,
  formatDecisionNo,
  formatManuscriptNo,
  isFinal,
  noteRequired,
  nextStatuses,
  statusGroups,
  submissionStatuses,
  transitionActor,
} from "@/server/services/submission-status";

describe("manuscript workflow", () => {
  it("follows the documented main path", () => {
    const path = [
      "DRAFT",
      "SUBMITTED",
      "SCREENING",
      "IN_REVIEW",
      "DECISION",
      "ACCEPTED",
      "PRODUCTION",
      "PUBLISHED",
    ] as const;
    for (let i = 1; i < path.length; i++) expect(canTransition(path[i - 1], path[i])).toBe(true);
  });

  it("rejects skipped or backward moves", () => {
    expect(canTransition("SUBMITTED", "ACCEPTED")).toBe(false);
    expect(canTransition("PUBLISHED", "IN_REVIEW")).toBe(false);
    expect(canTransition("REJECTED", "SUBMITTED")).toBe(false);
    expect(canTransition("DRAFT", "WITHDRAWN")).toBe(false);
  });

  it("knows who makes each move", () => {
    expect(transitionActor("DRAFT", "SUBMITTED")).toBe("author");
    expect(transitionActor("REVISION_REQUESTED", "IN_REVIEW")).toBe("author");
    expect(transitionActor("DECISION", "REVISION_REQUESTED")).toBe("editor");
    expect(transitionActor("PRODUCTION", "PUBLISHED")).toBe("production");
  });

  it("authors may withdraw until a decision is made", () => {
    expect(nextStatuses("IN_REVIEW", "author")).toEqual(["WITHDRAWN"]);
    expect(nextStatuses("DECISION", "author")).toEqual([]);
    expect(nextStatuses("ACCEPTED", "author")).toEqual([]);
  });

  it("final states end the workflow and every status belongs to one group", () => {
    expect(["PUBLISHED", "REJECTED", "WITHDRAWN"].every((s) => isFinal(s as never))).toBe(true);
    const grouped = Object.values(statusGroups).flat();
    expect(grouped.toSorted()).toEqual([...submissionStatuses].toSorted());
  });

  it("formats manuscript numbers", () => {
    expect(formatManuscriptNo("ATJ", 2026, 7)).toBe("ATJ-M-26-0007");
  });
});

describe("editorial decisions", () => {
  it("a rejection and a revision request must explain themselves", () => {
    expect(noteRequired).toEqual(["REJECTED", "REVISION_REQUESTED"]);
    for (const status of noteRequired) expect(transitionActor("DECISION", status)).toBe("editor");
  });

  it("editors cannot skip review, but may reject before it (desk rejection)", () => {
    expect(nextStatuses("SUBMITTED", "editor").toSorted()).toEqual(["REJECTED", "SCREENING"]);
    expect(canTransition("SUBMITTED", "IN_REVIEW")).toBe(false);
    expect(canTransition("SUBMITTED", "ACCEPTED")).toBe(false);
    expect(nextStatuses("SCREENING", "editor").toSorted()).toEqual(["IN_REVIEW", "REJECTED"]);
    expect(nextStatuses("IN_REVIEW", "editor")).toEqual(["DECISION"]);
  });

  it("decision numbers extend the manuscript number with the round", () => {
    expect(formatDecisionNo("AT-M-26-0001", 1)).toBe("AT-M-26-0001-Q1");
    expect(formatDecisionNo("AT-M-26-0001", 2)).toBe("AT-M-26-0001-Q2");
  });
});
