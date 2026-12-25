import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Collects console errors and failed requests of a page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("every internal link on the site resolves without console errors", async ({ page }) => {
  test.setTimeout(600_000);
  const errors = watchErrors(page);
  const queue = ["/uz"];
  const seen = new Set(queue);
  const broken: string[] = [];

  while (queue.length > 0) {
    const path = queue.shift()!;
    // Under the load of the parallel suite a navigation is sometimes aborted; try once more.
    const response = await page.goto(path).catch(() => page.goto(path));
    await page.waitForLoadState("load");
    if (!response || response.status() >= 400) {
      broken.push(`${path} -> ${response?.status()}`);
      continue;
    }
    const readLinks = () =>
      page
        .locator("a[href]")
        .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href") ?? ""));
    // A page may still be replaced while the suite is busy; read it again once it has loaded.
    const hrefs = await readLinks().catch(async () => {
      await page.waitForLoadState("load");
      return readLinks();
    });
    for (const href of hrefs) {
      if (!href.startsWith("/uz") || href.includes("/dev/")) continue;
      const clean = href.split("#")[0]!.split("?")[0]!;
      if (!seen.has(clean)) {
        seen.add(clean);
        queue.push(clean);
      }
    }
  }

  expect(broken).toEqual([]);
  expect(errors).toEqual([]);
  expect(seen.size).toBeGreaterThan(40);
});

test("pages render in all three locales", async ({ page }) => {
  for (const locale of ["uz", "en", "ru"]) {
    for (const path of ["", "/journals", "/journal/agrar-tadqiqotlar", "/author-guidelines"]) {
      const response = await page.goto(`/${locale}${path}`);
      expect(response?.status(), `/${locale}${path}`).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
    }
  }
});

test("home carousel and article tabs work with keyboard", async ({ page }) => {
  await page.goto("/en");
  const carousel = page.getByRole("region", { name: "Highlights" });
  await expect(carousel.getByRole("heading", { level: 1 })).toBeVisible();
  await carousel.getByRole("button", { name: "Next slide" }).click();
  await expect(carousel.getByText("Journals in agricultural and natural sciences")).toBeVisible();
  await carousel.getByRole("button", { name: "Go to slide 3" }).click();
  await expect(carousel.getByText("Join our reviewer community")).toBeVisible();

  const viewed = page.getByRole("tab", { name: "Most viewed" });
  await viewed.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Most recent" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("current-issue link redirects to the latest issue", async ({ page }) => {
  await page.goto("/en/journal/agrar-tadqiqotlar/current-issue");
  await expect(page).toHaveURL(/\/en\/journal\/agrar-tadqiqotlar\/2\/4$/);
  await expect(page.getByRole("heading", { name: /Volume 2, Issue 4/ })).toBeVisible();
});

test("search finds articles and validates length", async ({ page }) => {
  await page.goto("/en/search-article?q=irrigation");
  await expect(page.getByRole("heading", { name: /results for “irrigation”/ })).toBeVisible();
  await expect(page.locator("mark").first()).toHaveText(/irrigation/i);
  await page.goto("/en/search-article?q=ab");
  await expect(page.locator("#query-q-error")).toHaveText("Enter at least 3 characters.");
  await page.goto("/en/search-article?q=qwertyuiop");
  await expect(page.getByRole("heading", { name: "No results for “qwertyuiop”" })).toBeVisible();
  await expect(page.getByText(/remove filters/)).toBeVisible();
});

test("search filters and sorting apply from the form", async ({ page }) => {
  await page.goto("/en/search-article");
  await page.getByLabel("Search articles").fill("sample");
  await page.getByLabel("Journal").selectOption("biologiya-va-ekologiya");
  await page.getByLabel("Sort by").selectOption("title");
  await page.locator("#query-q").press("Enter");
  await expect(page).toHaveURL(/journal=biologiya-va-ekologiya/);
  const meta = page.locator("ol article > p:first-child");
  await expect(meta.first()).toBeVisible();
  for (const text of await meta.allTextContents()) expect(text).toContain("Biology and Ecology");
  await expect(
    page.getByRole("navigation", { name: "Sort by" }).getByRole("link", { name: "Title A–Z" }),
  ).toHaveAttribute("aria-current", "true");
});

test("article list sorts and paginates", async ({ page }) => {
  await page.goto("/en/articles");
  await expect(page.getByText("Showing 1–9 of 16")).toBeVisible();
  const pages = page.getByRole("navigation", { name: "Pages" });
  await expect(pages.locator('[aria-current="page"]')).toHaveText(/1/);
  await pages.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText("Showing 10–16 of 16")).toBeVisible();
  await expect(page.locator("main ul > li article")).toHaveCount(7);

  await page
    .getByRole("navigation", { name: "Sort by" })
    .getByRole("link", { name: "Most viewed" })
    .click();
  await expect(page).toHaveURL(/sort=views/);
  await expect(page).not.toHaveURL(/page=/);
  const views = await page
    .locator("main ul > li article")
    .evaluateAll((cards) =>
      cards.map((card) =>
        Number(card.textContent!.match(/([\d,]+) views?/)![1]!.replace(/,/g, "")),
      ),
    );
  expect(views).toEqual([...views].sort((x, y) => y - x));

  // An out-of-range page shows the last page instead of an empty list.
  await page.goto("/en/articles?page=99");
  await expect(page.getByText("Showing 10–16 of 16")).toBeVisible();
});

test("article status form shows the timeline, format errors and not found", async ({ page }) => {
  await page.goto("/en");
  await page.getByLabel("Article number").fill("at-0961");
  await page.getByRole("button", { name: "Get Status" }).click();
  const timeline = page.getByRole("list", { name: "Article progress" });
  await expect(timeline.getByRole("listitem")).toHaveCount(4);
  await expect(timeline.getByRole("listitem").last()).toContainText("Published in an issue");
  await page.goto("/en/ArticleStatus?no=BE-2001");
  await expect(
    page.getByRole("list", { name: "Article progress" }).getByRole("listitem").last(),
  ).toContainText("Not yet");
  await page.goto("/en/ArticleStatus?no=hello world");
  await expect(page.locator("#query-no-error")).toContainText("looks like AT-1001");
  await page.goto("/en/ArticleStatus?no=ZZ-0000");
  await expect(page.getByText(/No article with the number/)).toBeVisible();
});

test("contact form validates and accepts a message", async ({ page }) => {
  await page.goto("/en/contactUs");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("This field is required.").first()).toBeVisible();
  await page.getByLabel(/^Name/).fill("Test Person");
  await page.getByLabel(/^Email/).fill("not-an-email");
  await page.getByLabel(/^Message/).fill("Hello, this is a test message.");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByLabel(/^Email/).fill("test@example.com");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toContainText("Thank you!");
});

test("unknown journal, article and page show the not-found page", async ({ page }) => {
  // With cacheComponents the shell streams first, so a dynamic notFound() keeps HTTP 200 and
  // adds noindex (Next.js behaviour); see docs/TESTING_REPORT.md. Static unknown paths are 404.
  for (const path of [
    "/uz/journal/no-such-journal",
    "/uz/journal/agrar-tadqiqotlar/XX-1",
    "/uz/no-such-page",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "Sahifa topilmadi" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
  expect((await page.goto("/uz/a/b/c/d"))?.status()).toBe(404);
});

const articlePath = "/en/journal/agrar-tadqiqotlar/AT-0961";

test("article page has scholarly meta tags and JSON-LD", async ({ page }) => {
  await page.goto(articlePath);
  const meta = (name: string) =>
    page.$$eval(`meta[name="${name}"]`, (tags) => tags.map((tag) => tag.getAttribute("content")));
  expect(await meta("citation_title")).toEqual([
    "Field assessment of salt-stress tolerance in cotton varieties",
  ]);
  expect(await meta("citation_doi")).toEqual(["10.00000/sample.AT-0961"]);
  expect(await meta("citation_volume")).toEqual(["2"]);
  expect(await meta("citation_firstpage")).toEqual(["301"]);
  expect(await meta("citation_pdf_url")).toEqual([
    expect.stringMatching(/\/samples\/pdf\/AT-0961\.pdf$/),
  ]);
  // Authors and institutions alternate in <head>, as Google Scholar expects.
  const pairs = await page.$$eval(`head meta[name^="citation_author"]`, (tags) =>
    tags.map((tag) => `${tag.getAttribute("name")}=${tag.getAttribute("content")}`),
  );
  expect(pairs[0]).toBe("citation_author=Sh. Rasulov");
  expect(pairs[1]).toMatch(/^citation_author_institution=/);
  const jsonLd = JSON.parse(
    (await page.locator(`script[type="application/ld+json"]`).textContent()) ?? "{}",
  );
  expect(jsonLd["@type"]).toBe("ScholarlyArticle");
  expect(jsonLd.identifier.value).toBe("10.00000/sample.AT-0961");
});

test("article PDF opens and downloads", async ({ page, request }) => {
  await page.goto(articlePath);
  const view = page.getByRole("link", { name: "View PDF" });
  const href = await view.getAttribute("href");
  const response = await request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  // Opens in a new tab (headless Chromium has no PDF viewer, so the tab URL is not checked).
  await expect(view).toHaveAttribute("target", "_blank");
  const [popup] = await Promise.all([page.waitForEvent("popup"), view.click()]);
  await popup.close();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Download PDF" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("AT-0961.pdf");
});

test("article cite dialog, table of contents and similar articles work", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(articlePath);
  await page.getByRole("button", { name: "Cite" }).click();
  const dialog = page.getByRole("dialog", { name: "Cite this article" });
  await expect(dialog).toBeVisible();
  await expect(page.getByTestId("citation-text")).toContainText(
    "Rasulov, Sh., & Abdullayeva, G. (2026).",
  );
  await dialog.getByLabel("BibTeX").check();
  await expect(page.getByTestId("citation-text")).toContainText("@article{AT-0961,");
  const [ris] = await Promise.all([
    page.waitForEvent("download"),
    dialog.getByRole("button", { name: "Download RIS" }).click(),
  ]);
  expect(ris.suggestedFilename()).toBe("AT-0961.ris");
  await dialog.getByRole("button", { name: "Copy" }).click();
  await expect(dialog.getByRole("button", { name: "Copied" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await page
    .getByRole("navigation", { name: "In this Article" })
    .getByRole("link", { name: "References" })
    .click();
  await expect(page).toHaveURL(/#references$/);
  await expect(page.getByRole("heading", { name: "References" })).toBeInViewport();

  await page.getByRole("region", { name: "Similar Articles" }).getByRole("link").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Effect of drip irrigation on winter wheat yield in arid regions",
  );
});

for (const path of [
  "/uz",
  "/uz/journal/agrar-tadqiqotlar",
  "/uz/author-guidelines",
  "/uz/contactUs",
  "/uz/archive",
  "/uz/journal/agrar-tadqiqotlar/AT-0961",
  "/uz/search-article?q=sug%27orish",
  "/uz/articles?page=2",
  "/uz/ArticleStatus?no=AT-0961",
]) {
  test(`no axe violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  });
}

const widths = [1440, 1024, 768, 375];
for (const path of [
  "/uz",
  "/uz/journals",
  "/uz/journal/agrar-tadqiqotlar",
  "/uz/archive",
  "/uz/author-guidelines",
  "/uz/contactUs",
  "/uz/journal/agrar-tadqiqotlar/AT-0961",
  "/uz/search-article?q=sug%27orish",
  "/uz/articles",
]) {
  test(`no horizontal overflow on ${path}`, async ({ page }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
  });
}
