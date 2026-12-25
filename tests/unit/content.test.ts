// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  findArticleStatus,
  getArticle,
  getCurrentIssue,
  getPage,
  listArticles,
  listJournals,
  listOnlineFirst,
  listVolumes,
  queryArticles,
} from "@/server/content";
import { footerColumns } from "@/config/navigation";

describe("content layer", () => {
  it("lists journals in every locale", async () => {
    for (const locale of ["uz", "en", "ru"] as const) {
      const journals = await listJournals(locale);
      expect(journals.length).toBeGreaterThan(0);
      expect(journals.every((journal) => journal.title.length > 0)).toBe(true);
    }
  });

  it("current issue is the latest regular issue", async () => {
    const issue = await getCurrentIssue("en", "agrar-tadqiqotlar");
    expect(issue).toMatchObject({ volume: 2, number: 4, type: "regular" });
  });

  it("volumes are newest first and carry their issues", async () => {
    const volumes = await listVolumes("uz", "agrar-tadqiqotlar");
    expect(volumes.map((volume) => volume.number)).toEqual([2, 1]);
    expect(volumes[0]!.issues.length).toBe(3);
  });

  it("online first articles have no issue", async () => {
    const articles = await listOnlineFirst("en");
    for (const article of articles) {
      expect((await getArticle("en", article.journalSlug, article.articleNo))?.issue).toBeNull();
    }
  });

  it("sorts by views", async () => {
    const views = (await listArticles("en", { sort: "views" })).map((article) => article.views);
    expect(views).toEqual([...views].sort((a, b) => b - a));
  });

  it("search needs 3 characters and matches titles in any language", async () => {
    expect((await queryArticles("uz", { q: "ab" })).terms).toEqual([]);
    expect((await queryArticles("uz", { q: "irrigation" })).total).toBeGreaterThan(0);
    expect((await queryArticles("en", { q: "AT-1001" })).items[0]?.articleNo).toBe("AT-1001");
  });

  it("search ranks title matches first, requires every word and finds abstracts", async () => {
    const drip = await queryArticles("en", { q: "drip irrigation" });
    expect(drip.items[0]?.title.toLowerCase()).toContain("drip irrigation");
    expect(drip.terms).toEqual(["drip", "irrigation"]);
    expect((await queryArticles("en", { q: "drip juniper" })).total).toBe(0);
    // "NDVI" appears only in the abstract and keywords of BE-2001.
    const ndvi = await queryArticles("en", { q: "ndvi" });
    expect(ndvi.items.map((item) => item.articleNo)).toContain("BE-2001");
    expect(ndvi.items[0]?.snippet).toMatch(/NDVI/);
  });

  it("filters, sorts and paginates", async () => {
    const all = await queryArticles("en", { pageSize: 5 });
    expect(all.total).toBe(16);
    expect(all.pageCount).toBe(4);
    const last = await queryArticles("en", { pageSize: 5, page: 99 });
    expect(last.page).toBe(4);
    expect(last.items).toHaveLength(1);
    const journal = await queryArticles("en", { journal: "biologiya-va-ekologiya" });
    expect(journal.items.every((item) => item.journalSlug === "biologiya-va-ekologiya")).toBe(true);
    const reviews = await queryArticles("en", { type: "review" });
    expect(reviews.items.every((item) => item.type === "review")).toBe(true);
    const titles = (await queryArticles("en", { sort: "title", pageSize: 50 })).items.map(
      (item) => item.title,
    );
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, "en")));
    const online = await queryArticles("en", { onlineFirst: true });
    expect(online.total).toBe(4);
    expect(all.years[0]).toBeGreaterThanOrEqual(all.years.at(-1)!);
  });

  it("article status is case-insensitive", async () => {
    const status = await findArticleStatus("en", "be-2001");
    expect(status?.status).toBe("onlineFirst");
    expect(status?.timeline.map((step) => step.done)).toEqual([true, true, true, false]);
    expect((await findArticleStatus("en", "AT-0961"))?.timeline.at(-1)?.done).toBe(true);
    expect(await findArticleStatus("en", "nope")).toBeNull();
  });

  it("every policy link in the footer has a page", async () => {
    const policies = footerColumns.find((column) => column.title === "policies")!.links;
    for (const link of policies) {
      expect(await getPage("ru", link.href.slice(1)), link.href).not.toBeNull();
    }
  });
});
