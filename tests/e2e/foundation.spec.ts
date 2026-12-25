import { expect, test, type Page } from "@playwright/test";

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("root redirects to the default locale", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/uz$/);
});

for (const locale of ["uz", "en", "ru"] as const) {
  test(`home page opens in ${locale}`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(`/${locale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("token page shows values from tokens.css", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/uz/dev/tokens");

  await expect(page.locator('[data-token="--color-page"]').first()).toHaveText("#faf9f4");
  await expect(page.locator('[data-token="--color-accent"]').first()).toHaveText("#f5962d");
  await expect(page.locator('[data-token="--control-height"]')).toHaveText("34px");
  await expect(page.locator('[data-token="--breakpoint-lg"]')).toHaveText("1025px");

  const body = await page.evaluate(() => {
    const style = getComputedStyle(document.body);
    return { background: style.backgroundColor, color: style.color, font: style.fontFamily };
  });
  expect(body.background).toBe("rgb(250, 249, 244)");
  expect(body.color).toBe("rgb(40, 40, 40)");
  expect(body.font).toMatch(/Roboto/i);

  const hero = page.getByRole("heading", { level: 1 });
  await expect(hero).toHaveCSS("font-size", "42px");
  await expect(hero).toHaveCSS("font-weight", "700");

  expect(errors).toEqual([]);
});

test("Cyrillic text is rendered with Roboto", async ({ page }) => {
  await page.goto("/ru/dev/tokens");
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() =>
    [...document.fonts].some((font) => /roboto/i.test(font.family) && font.status === "loaded"),
  );
  expect(loaded).toBe(true);
  const sample = page.locator('[data-role="body"] p[lang="ru"]');
  await expect(sample).toContainText("Научные статьи");
  // Under load the Cyrillic subset may still be downloading: load it explicitly, then check.
  expect(
    await sample.evaluate(async (el) => {
      const font = `16px ${getComputedStyle(el).fontFamily}`;
      await document.fonts.load(font, el.textContent ?? "");
      return document.fonts.check(font, el.textContent ?? "");
    }),
  ).toBe(true);
});

test("buttons respond and the locale switcher keeps the path", async ({ page }) => {
  await page.goto("/uz/dev/tokens");
  await page.getByRole("button", { name: "Oddiy tugma" }).click();
  await expect(page.getByRole("status")).toHaveText("Bosildi: 1 marta");

  await page.locator("#main").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/dev\/tokens$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Design tokens");
});
