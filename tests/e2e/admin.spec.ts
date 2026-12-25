import { expect, test, type Browser } from "@playwright/test";
import { PASSWORD, registerUser, signInWithPassword, sql, uniqueEmail, withOwnIp } from "./helpers";

/** These tests change journals, pages and settings: they run after the public-site tests. */

async function newAdmin(browser: Browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await withOwnIp(page);
  const email = await registerUser(page, uniqueEmail("admin"));
  await sql(`UPDATE "User" SET role = 'ADMIN' WHERE email = $1`, [email]);
  return { page, email, close: () => context.close() };
}

const saved = (page: import("@playwright/test").Page) =>
  expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();

test.describe("admin panel", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("only administrators see the admin panel", async ({ page }) => {
    await registerUser(page);
    await expect(page.getByRole("link", { name: "Administration" })).toHaveCount(0);
    for (const path of ["/en/admin/users", "/en/admin/audit", "/en/admin/settings"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    }
  });

  test("users: search, journal roles, site role, blocking and the audit log", async ({
    page,
    browser,
  }) => {
    test.setTimeout(300_000);
    const personEmail = await registerUser(page, uniqueEmail("person"));
    const admin = await newAdmin(browser);
    const a = admin.page;

    await a.goto("/en/account");
    await a.getByRole("link", { name: "Administration" }).click();
    await expect(a).toHaveURL(/\/en\/admin$/);
    await expect(a.getByRole("heading", { name: "Overview" })).toBeVisible();
    await a
      .getByRole("navigation", { name: "Admin sections" })
      .getByRole("link", { name: "Users and roles" })
      .click();
    await a.getByLabel("Name, email or institution").fill(personEmail);
    await a.getByRole("button", { name: "Find" }).click();
    await expect(a.getByText("1 account", { exact: true })).toBeVisible();
    await a.getByRole("rowheader").getByRole("link").click();

    // Journal role: grant, then remove.
    await a.getByLabel("Journal", { exact: true }).selectOption({ index: 0 });
    await a.getByLabel("Role", { exact: true }).selectOption("EDITOR");
    await a.getByRole("button", { name: "Grant" }).click();
    await saved(a);
    await expect(a.getByText(/^Editor · /)).toBeVisible();
    await a.getByLabel("Role", { exact: true }).selectOption("EDITOR");
    await a.getByRole("button", { name: "Grant" }).click();
    await expect(a.getByText("The person already has this role.")).toBeVisible();
    await a.getByRole("button", { name: "Remove" }).click();
    await expect(a.getByText("No journal roles.")).toBeVisible();

    // Own account: no role change, no blocking.
    await a.goto("/en/admin/users?q=" + encodeURIComponent(admin.email));
    await a.getByRole("rowheader").getByRole("link").click();
    await expect(a.getByText("You cannot change your own site role.")).toBeVisible();
    await expect(a.getByText("You cannot block your own account.")).toBeVisible();

    // Blocking signs the person out and stops new sign-ins; unblocking lets them in again.
    await a.goto("/en/admin/users?q=" + encodeURIComponent(personEmail));
    await a.getByRole("rowheader").getByRole("link").click();
    await a.getByLabel("Reason").fill("Spam submissions");
    await a.getByRole("button", { name: "Block account" }).click();
    await expect(a.getByText(/Blocked since .*Reason: Spam submissions/)).toBeVisible();
    await page.goto("/en/account");
    await expect(page).toHaveURL(/\/en\/login/);
    await signInWithPassword(page, personEmail, PASSWORD);
    await expect(
      page.getByText("This account has been blocked. Please contact the editorial office."),
    ).toBeVisible();
    await a.getByRole("button", { name: "Unblock account" }).click();
    await expect(a.getByRole("button", { name: "Block account" })).toBeVisible();
    await signInWithPassword(page, personEmail, PASSWORD);
    await expect(page).toHaveURL(/\/en\/account$/);

    // Site role: make the person an administrator.
    await a.getByLabel("Site role").selectOption("ADMIN");
    await a.getByRole("button", { name: "Save" }).click();
    await saved(a);
    // The block form above may still show its own "Saved.": wait for the stored role.
    await expect(async () => {
      await a.reload();
      await expect(a.getByLabel("Site role")).toHaveValue("ADMIN", { timeout: 1000 });
    }).toPass();
    await page.goto("/en/admin");
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();

    // Everything above is in the audit log.
    await a.goto("/en/admin/audit");
    await a.getByLabel("Action").selectOption({ label: "Account blocked" });
    await a.getByRole("button", { name: "Filter" }).click();
    await expect(a.getByRole("rowheader", { name: "Account blocked" }).first()).toBeVisible();
    await a.getByLabel("Person (email)").fill(admin.email);
    await a.getByRole("button", { name: "Filter" }).click();
    await expect(a.getByText("1 entry", { exact: true })).toBeVisible();
    await expect(a.getByRole("cell", { name: /Spam submissions/ })).toBeVisible();
    await admin.close();
  });

  test("journals: details, a new issue and moving an Online First article into it", async ({
    browser,
  }) => {
    test.setTimeout(300_000);
    const [journal] = (
      await sql(`select id, slug from "Journal" order by "sortOrder", slug limit 1`, [])
    ).rows;
    const online = (
      await sql(
        `select "articleNo" from "Article" where "journalId" = $1 and "issueId" is null order by "articleNo" limit 1`,
        [journal.id],
      )
    ).rows[0];
    const admin = await newAdmin(browser);
    const a = admin.page;
    await a.goto("/en/admin/journals");
    await a.getByRole("rowheader").getByRole("link").first().click();
    await expect(a).toHaveURL(new RegExp(`/en/admin/journals/${journal.slug}$`));

    await a.getByLabel("Print ISSN").fill("12345");
    await a.getByRole("button", { name: "Save journal" }).click();
    await expect(a.getByText("Enter the ISSN like 1234-5678.")).toBeVisible();
    await a.getByLabel("Print ISSN").fill("2181-0001");
    await a.getByRole("button", { name: "Save journal" }).click();
    await saved(a);

    const volume = 90 + Math.floor(Math.random() * 9);
    const fillIssue = async () => {
      await a.getByRole("spinbutton", { name: "Volume" }).fill(String(volume));
      await a.getByRole("spinbutton", { name: "Year" }).fill("2026");
      await a.getByLabel("Issue number").fill("1");
      for (const [language, text] of [
        ["Uzbek", "2026-yil dekabr"],
        ["English", "December 2026"],
        ["Russian", "Декабрь 2026"],
      ]) {
        await a.getByLabel(`Label (${language})`).fill(text);
      }
      await a.getByRole("button", { name: "Create issue" }).click();
    };
    await fillIssue();
    await saved(a);
    await expect(a.getByText(`Vol. ${volume} (2026), No. 1 · December 2026`)).toBeVisible();
    await fillIssue();
    await expect(a.getByText("This issue already exists in the volume.")).toBeVisible();

    if (online) {
      const item = a.getByRole("listitem").filter({ hasText: `${online.articleNo}:` });
      await item.getByLabel("Move into").selectOption({ label: `Vol. ${volume} (2026), No. 1` });
      await item.getByRole("button", { name: "Move" }).click();
      await expect(a.getByRole("link", { name: new RegExp(`^${online.articleNo}:`) })).toHaveCount(
        0,
      );
      await a.goto(`/en/journal/${journal.slug}/${online.articleNo}`);
      await expect(a.getByText(`Volume ${volume}, Issue 1`).first()).toBeVisible();
    }
    await admin.close();
  });

  test("site texts and SEO settings change the public site", async ({ browser }) => {
    test.setTimeout(300_000);
    const admin = await newAdmin(browser);
    const a = admin.page;
    const stamp = Date.now();

    await a.goto("/en/admin/content");
    await a.locator(`a[href="/en/admin/content/aboutUs"]`).click();
    await expect(a).toHaveURL(/\/en\/admin\/content\/aboutUs$/);
    await a
      .getByRole("textbox", { name: "Title (English)", exact: true })
      .fill(`About the platform ${stamp}`);
    await a.getByRole("textbox", { name: "Title (Uzbek)", exact: true }).fill("");
    await a.getByRole("button", { name: "Save" }).click();
    await expect(a.getByText("Please correct the marked fields. Nothing was saved.")).toBeVisible();
    await a.getByRole("textbox", { name: "Title (Uzbek)", exact: true }).fill("Biz haqimizda");
    await a.getByRole("button", { name: "Save" }).click();
    await saved(a);
    await a.goto("/en/aboutUs");
    await expect(
      a.getByRole("heading", { level: 1, name: `About the platform ${stamp}` }),
    ).toBeVisible();

    await a.goto("/en/admin/content");
    const department = a
      .getByRole("region")
      .filter({ has: a.getByLabel("Email") })
      .first();
    await department.getByLabel("Email").fill("not-an-email");
    await department.getByRole("button", { name: "Save" }).click();
    await expect(department.getByText("Enter a valid email address.")).toBeVisible();
    await department.getByLabel("Email").fill(`office-${stamp}@example.org`);
    await department.getByRole("button", { name: "Save" }).click();
    await saved(a);
    await a.goto("/en/contactUs");
    await expect(a.getByText(`office-${stamp}@example.org`)).toBeVisible();

    await a.goto("/en/admin/settings");
    await a.getByLabel("Site description (English)").fill(`Open journals ${stamp}`);
    await a.getByLabel("Google verification code").fill("abc 123");
    await a.getByRole("button", { name: "Save settings" }).click();
    await expect(a.getByText("Only letters, digits, - and _.")).toBeVisible();
    await a.getByLabel("Google verification code").fill("abc-123");
    await a.getByRole("button", { name: "Save settings" }).click();
    await saved(a);
    await a.goto("/en");
    await expect(a.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      `Open journals ${stamp}`,
    );
    await expect(a.locator('meta[name="google-site-verification"]')).toHaveAttribute(
      "content",
      "abc-123",
    );
    await admin.close();
  });
});
