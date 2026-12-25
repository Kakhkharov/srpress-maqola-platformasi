import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { databaseUrl, registerUser, submitManuscript, withOwnIp } from "./helpers";

/** Runs `npm run demo:submissions` against the e2e database. */
function addDemoSubmissions(email: string) {
  execFileSync(
    process.execPath,
    ["node_modules/tsx/dist/cli.mjs", "scripts/demo-submissions.mts", email],
    {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: "pipe",
    },
  );
}

async function groupCount(page: Page, label: string) {
  const card = page.getByRole("link", { name: new RegExp(`^\\d+ ${label}$`) });
  return Number((await card.innerText()).match(/\d+/)![0]);
}

test.describe("author dashboard", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("a new author sees an empty dashboard", async ({ page }) => {
    await registerUser(page);
    await expect(page.getByText("You have not submitted a manuscript yet.")).toBeVisible();
    await expect(page.getByText("No new notifications.")).toBeVisible();
    expect(await groupCount(page, "Drafts")).toBe(0);
    await page.getByRole("link", { name: "Submit a manuscript" }).click();
    await expect(page).toHaveURL(/\/en\/submit-manuscript$/);
  });

  test("dashboard, history, manuscript page, withdrawal and notifications", async ({ page }) => {
    const email = await registerUser(page);
    addDemoSubmissions(email);
    await page.reload();

    expect(await groupCount(page, "Drafts")).toBe(1);
    expect(await groupCount(page, "Waiting for you")).toBe(1);
    expect(await groupCount(page, "Under consideration")).toBe(3);
    expect(await groupCount(page, "Published")).toBe(0);
    expect(await groupCount(page, "Closed")).toBe(1);
    await expect(page.getByText("The editor asked you to revise a manuscript.")).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Account sections" });
    await expect(nav.getByRole("link", { name: /Notifications\s*12/ })).toBeVisible();

    // History with a status filter.
    await nav.getByRole("link", { name: "My manuscripts" }).click();
    await expect(page.getByRole("rowheader")).toHaveCount(6);
    await page.getByRole("link", { name: "Closed" }).click();
    await expect(page).toHaveURL(/group=closed/);
    await expect(page.getByRole("rowheader")).toHaveCount(1);
    await expect(page.getByRole("rowheader")).toContainText("Grain storage losses");

    // Manuscript page: status, editor's note and timeline.
    await page.getByRole("link", { name: "All", exact: true }).click();
    await page.getByRole("link", { name: /Pollinator diversity/ }).click();
    await expect(page.getByText("Revise the manuscript following the comments")).toBeVisible();
    await expect(page.getByText("Please add the statistical analysis")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Status history" })).toBeVisible();
    await expect(page.getByText(/ATJ-M-\d{2}-\d{4}/).first()).toBeVisible();

    // Withdrawal needs the confirmation tick.
    await page.getByText("Withdraw the manuscript").click();
    await page.getByRole("button", { name: "Withdraw" }).click();
    await expect(page.getByText("Please tick the confirmation box.")).toBeVisible();
    await page.getByLabel(/I want to withdraw/).check();
    await page.getByRole("button", { name: "Withdraw" }).click();
    await expect(page.getByText("You withdrew the manuscript.")).toBeVisible();
    await expect(page.getByText("Withdraw the manuscript")).toHaveCount(0);

    // Notifications: unread ones are marked and can be cleared.
    await page
      .getByRole("navigation", { name: "Account sections" })
      .getByRole("link", { name: /Notifications/ })
      .click();
    await expect(page.getByText("new", { exact: true })).toHaveCount(12);
    await page.getByRole("button", { name: "Mark all as read" }).click();
    await expect(page.getByText("new", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Mark all as read" })).toHaveCount(0);
  });

  test("an author never sees another author's manuscripts", async ({ page, browser }) => {
    const email = await registerUser(page);
    addDemoSubmissions(email);
    await page.goto("/en/onlineSubmission/history");
    await page.getByRole("link", { name: /Pollinator diversity/ }).click();
    await page.waitForURL(/\/history\/[^/?]+$/);
    const ownUrl = page.url();

    const other = await browser.newContext();
    const otherPage = await other.newPage();
    await withOwnIp(otherPage);
    await registerUser(otherPage);
    await otherPage.goto("/en/onlineSubmission/history");
    await expect(otherPage.getByText("No manuscripts in this section.")).toBeVisible();
    await otherPage.goto(ownUrl);
    await expect(otherPage.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await other.close();
  });

  test("signed-out visitors are sent to sign in", async ({ page }) => {
    await page.goto("/en/onlineSubmission/history?group=closed");
    await expect(page).toHaveURL(
      /\/en\/login\?next=%2FonlineSubmission%2Fhistory%3Fgroup%3Dclosed$/,
    );
    await page.goto("/en/account/notifications");
    await expect(page).toHaveURL(/\/en\/login\?next=%2Faccount%2Fnotifications$/);
  });

  test("Uzbek panel addresses, old addresses and the language switcher", async ({ page }) => {
    await registerUser(page);
    const { id } = await submitManuscript(page, `Uzbek addresses check ${Date.now()}`);
    const switchTo = (locale: string) => page.locator(`a[hreflang="${locale}"]:visible`).first();

    // English address -> Uzbek address of the same manuscript, and back.
    await page.goto(`/en/onlineSubmission/history/${id}`);
    await expect(switchTo("uz")).toHaveAttribute("href", `/uz/qolyozmalarim/${id}`);
    await switchTo("uz").click();
    await expect(page).toHaveURL(new RegExp(`/uz/qolyozmalarim/${id}$`));
    await expect(page.getByRole("heading", { name: /Uzbek addresses check/ })).toBeVisible();
    await expect(switchTo("en")).toHaveAttribute("href", `/en/onlineSubmission/history/${id}`);
    await expect(switchTo("ru")).toHaveAttribute("href", `/ru/onlineSubmission/history/${id}`);

    // Account navigation in Uzbek uses the Uzbek addresses.
    await page.goto("/uz/kabinet");
    await page.locator('a[href="/uz/kabinet/xabarnomalar"]').first().click();
    await expect(page).toHaveURL(/\/uz\/kabinet\/xabarnomalar$/);
    await expect(switchTo("en")).toHaveAttribute("href", "/en/account/notifications");

    // Old (English) addresses under /uz, e.g. in earlier mails, move to the new ones.
    await page.goto(`/uz/onlineSubmission/history/${id}?submitted=1`);
    await expect(page).toHaveURL(new RegExp(`/uz/qolyozmalarim/${id}\\?submitted=1$`));
    await page.goto("/uz/admin/journals");
    await expect(page).toHaveURL(/\/uz\/admin\/jurnallar$/);

    // Signed out: the Uzbek page sends to the Uzbek sign-in page.
    await page.context().clearCookies();
    await page.goto("/uz/qolyozma-yuborish");
    await expect(page).toHaveURL(/\/uz\/kirish\?next=%2Fsubmit-manuscript$/);
  });

  test("dashboard pages are accessible", async ({ page }) => {
    const email = await registerUser(page);
    addDemoSubmissions(email);
    for (const path of [
      "/uz/kabinet",
      "/ru/onlineSubmission/history",
      "/en/account/notifications",
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
      expect(results.violations.map((v) => `${path} ${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    }
  });
});
