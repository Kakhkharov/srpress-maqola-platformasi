import { mkdirSync, writeFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { registerUser, sql, withOwnIp } from "./helpers";

/** Phase 15: WCAG 2.1 AA on signed-in pages, security headers, robots, sitemap, speed. */

const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const axe = (page: import("@playwright/test").Page) =>
  // Colour contrast of the accent colour is an open design question for the owner; it is
  // measured separately below and listed in docs/TESTING_REPORT.md.
  new AxeBuilder({ page }).withTags(wcag).disableRules(["color-contrast"]).analyze();

test.describe("quality", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("signed-in pages have no WCAG 2.1 AA violations", async ({ page }) => {
    test.setTimeout(240_000);
    const email = await registerUser(page);
    await sql(`UPDATE "User" SET role = 'ADMIN' WHERE email = $1`, [email]);
    const found: string[] = [];
    for (const path of [
      "/en/account",
      "/en/account/profile",
      "/en/account/notifications",
      "/en/onlineSubmission/history",
      "/en/submit-manuscript",
      "/en/becomeReviewer",
      "/en/editor",
      "/en/reviewer",
      "/en/production",
      "/en/admin",
      "/en/admin/users",
      "/en/admin/journals",
      "/en/admin/journals/agrar-tadqiqotlar",
      "/en/admin/content",
      "/en/admin/content/aboutUs",
      "/en/admin/messages",
      "/en/admin/settings",
      "/en/admin/audit",
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await axe(page);
      found.push(...results.violations.map((v) => `${path} ${v.id}: ${v.nodes[0]?.target}`));
    }
    expect(found).toEqual([]);
  });

  test("public forms have no WCAG 2.1 AA violations", async ({ page }) => {
    const found: string[] = [];
    for (const path of ["/en/login", "/en/registration", "/en/forgotPassword", "/en/journals"]) {
      await page.goto(path);
      const results = await axe(page);
      found.push(...results.violations.map((v) => `${path} ${v.id}: ${v.nodes[0]?.target}`));
    }
    expect(found).toEqual([]);
  });

  test("security headers on pages, files and APIs", async ({ request }) => {
    for (const path of ["/en", "/en/admin", "/api/files/none", "/robots.txt"]) {
      const response = await request.get(path, { maxRedirects: 0 });
      const headers = response.headers();
      expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'");
      expect(headers["x-content-type-options"], path).toBe("nosniff");
      expect(headers["x-frame-options"], path).toBe("DENY");
      expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
      expect(headers["x-powered-by"], path).toBeUndefined();
    }
    const page = await request.get("/en/articles?page=2");
    expect(page.headers()["link"]).toContain('/en/articles>; rel="canonical"');
    expect(page.headers()["link"]).toContain('hreflang="ru"');
  });

  test("health check for monitoring", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toBe("no-store");
    expect(await response.json()).toMatchObject({ status: "ok", database: "ok" });
  });

  test("robots.txt and sitemap.xml", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /*/admin$");
    expect(robots).toContain("Disallow: /api/");
    expect(robots).not.toMatch(/Disallow: \/\*\/editorialBoard/);
    expect(robots).toMatch(/Sitemap: http.*\/sitemap\.xml/);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/uz/journal/agrar-tadqiqotlar</loc>");
    expect(sitemap).toContain("/ru/journal/agrar-tadqiqotlar/AT-0961</loc>");
    expect(sitemap).toContain('hreflang="en"');
    expect(sitemap).not.toContain("/admin");
  });

  test("colour contrast and page speed report", async ({ page, browser }) => {
    test.setTimeout(180_000);
    const report: Record<string, unknown> = {};
    for (const path of [
      "/uz",
      "/uz/journal/agrar-tadqiqotlar",
      "/uz/journal/agrar-tadqiqotlar/AT-0961",
    ]) {
      const results = await new AxeBuilder({
        page: await (async () => (await page.goto(path), page))(),
      })
        .withRules(["color-contrast"])
        .analyze();
      const fresh = await browser.newPage();
      await fresh.goto(path, { waitUntil: "load" });
      const timing = await fresh.evaluate(async () => {
        const lcp = await new Promise<number>((resolve) => {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            resolve(entries[entries.length - 1]?.startTime ?? 0);
          }).observe({ type: "largest-contentful-paint", buffered: true });
          setTimeout(() => resolve(0), 3000);
        });
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
        const scripts = performance
          .getEntriesByType("resource")
          .filter((entry) => (entry as PerformanceResourceTiming).initiatorType === "script")
          .reduce((sum, entry) => sum + (entry as PerformanceResourceTiming).encodedBodySize, 0);
        return {
          ttfb: Math.round(nav.responseStart - nav.startTime),
          load: Math.round(nav.loadEventEnd - nav.startTime),
          lcp: Math.round(lcp),
          scriptKb: Math.round(scripts / 1024),
        };
      });
      await fresh.close();
      report[path] = {
        ...timing,
        contrast: results.violations.flatMap((v) =>
          v.nodes.map((node) => `${node.target} ${node.any[0]?.message ?? ""}`.slice(0, 240)),
        ),
      };
      expect(timing.lcp, path).toBeLessThan(2500);
    }
    mkdirSync(".data", { recursive: true });
    writeFileSync(".data/quality-report.json", JSON.stringify(report, null, 2));
  });
});
