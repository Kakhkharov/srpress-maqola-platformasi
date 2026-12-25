import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGE = "/en/dev/components";

test.describe("header (desktop)", () => {
  test("shows links, pill, languages and icons", async ({ page }) => {
    await page.goto(PAGE);
    const header = page.locator("header");
    await expect(header).toHaveCSS("height", "80px");
    await expect(header).toHaveCSS("position", "fixed");
    await expect(header.getByRole("link", { name: "About us" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Submit Manuscript" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Search" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Login" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
  });

  test("skip link is the first focusable element", async ({ page }) => {
    await page.goto(PAGE);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("burger opens an accessible menu that Escape closes", async ({ page }) => {
    await page.goto(PAGE);
    const burger = page.getByRole("button", { name: "Open menu" });
    await expect(burger).toHaveAttribute("aria-expanded", "false");
    await burger.click();

    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await expect(burger).toHaveAttribute("aria-expanded", "true");
    await expect(dialog.getByRole("link", { name: "Contact Us" })).toBeVisible();
    // Focus is inside the dialog and stays there.
    for (let i = 0; i < 15; i++) await page.keyboard.press("Tab");
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(burger).toBeFocused();
  });

  test("footer sections are an accordion", async ({ page }) => {
    await page.goto(PAGE);
    const toggle = page.getByRole("button", { name: "Policies" });
    const link = page.locator("footer").getByRole("link", { name: "Publication Ethics" });
    await expect(link).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(link).toBeVisible();
    await toggle.click();
    await expect(link).toBeHidden();
  });
});

test("footer columns are visible on desktop", async ({ page }) => {
  await page.goto(PAGE);
  const footer = page.locator("footer");
  for (const name of ["Journals", "Policies", "Services", "Connect"]) {
    await expect(footer.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await expect(footer.getByRole("link", { name: "Copyright" })).toBeVisible();
});

test("components page has no accessibility violations (except known contrast)", async ({
  page,
}) => {
  await page.goto(PAGE);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .disableRules(["color-contrast"])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});

test("colour contrast findings are recorded", async ({ page }, testInfo) => {
  await page.goto(PAGE);
  const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  const nodes = results.violations.flatMap((v) => v.nodes.map((n) => n.target.join(" ")));
  testInfo.annotations.push({ type: "color-contrast", description: `${nodes.length} nodes` });
  await testInfo.attach("color-contrast.json", {
    body: JSON.stringify(results.violations, null, 2),
    contentType: "application/json",
  });
});

for (const width of [1440, 1024, 768, 375]) {
  test(`header and footer screenshots at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PAGE);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("header")).toHaveScreenshot(`header-${width}.png`);
    await expect(page.locator("footer")).toHaveScreenshot(`footer-${width}.png`);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBe(0);
  });
}
