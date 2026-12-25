import { describe, expect, it } from "vitest";
import { buildQuery, enumParam, pageParam, pageWindow } from "@/lib/search-params";

describe("pagination helpers", () => {
  it("shows first, last and neighbours with gaps", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(6, 20)).toEqual([1, "gap", 5, 6, 7, "gap", 20]);
    // A gap of one page is shown as the page itself.
    expect(pageWindow(3, 20)).toEqual([1, 2, 3, 4, "gap", 20]);
  });

  it("reads and builds query strings", () => {
    expect(pageParam({ page: "3" })).toBe(3);
    expect(pageParam({ page: "-1" })).toBe(1);
    expect(pageParam({ page: ["2", "5"] })).toBe(2);
    expect(enumParam({ sort: "views" }, "sort", ["recent", "views"] as const)).toBe("views");
    expect(enumParam({ sort: "<script>" }, "sort", ["recent", "views"] as const)).toBeUndefined();
    expect(buildQuery({ q: "a b", page: 1, sort: undefined, journal: "" })).toBe("?q=a+b");
    expect(buildQuery({ page: 2 })).toBe("?page=2");
  });
});
