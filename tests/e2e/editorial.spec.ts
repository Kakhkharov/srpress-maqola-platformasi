import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  docx,
  fillManuscript,
  grantRole,
  readMail,
  registerUser,
  sql,
  submitManuscript,
  uniqueEmail,
  withOwnIp,
} from "./helpers";

async function journalSlugs(): Promise<string[]> {
  const result = await sql(`select slug from "Journal" order by "sortOrder", slug`, []);
  return result.rows.map((row: { slug: string }) => row.slug);
}

/** A second signed-in person in their own browser context. */
async function newPerson(browser: Browser, label: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await withOwnIp(page);
  const email = await registerUser(page, uniqueEmail(label));
  return { page, email, close: () => context.close() };
}

async function moveTo(
  page: Page,
  status: string,
  note = "",
  expected = "The status has been changed",
) {
  await page.reload();
  await page.getByLabel(/^Move to/).selectOption({ label: status });
  if (note) await page.getByLabel("Message to the author").fill(note);
  await page.getByRole("button", { name: "Change status" }).click();
  await expect(
    page
      .getByRole(expected.startsWith("The status") ? "status" : "alert")
      .filter({ hasText: expected }),
  ).toBeVisible();
}

test.describe("editorial office", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("people without an editor role do not see the editorial office", async ({ page }) => {
    await registerUser(page);
    await expect(page.getByRole("link", { name: "Editorial office" })).toHaveCount(0);
    await page.goto("/en/editor");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });

  test("queue, assignment, notes and status changes with mail to the author", async ({
    page,
    browser,
  }) => {
    test.setTimeout(120_000);
    const [journal] = await journalSlugs();
    const authorEmail = await registerUser(page);
    const title = `Soil salinity mapping ${Date.now()}`;
    const { id, number } = await submitManuscript(page, title);

    const chief = await newPerson(browser, "chief");
    grantRole(chief.email, journal, "CHIEF_EDITOR");
    const editor = chief.page;
    await editor.goto("/en/account");
    await editor.getByRole("link", { name: "Editorial office" }).click();
    await expect(editor).toHaveURL(/\/en\/editor$/);

    // Find it in "New" by searching its title.
    await editor.getByLabel("Search").fill(title);
    await editor.getByRole("button", { name: "Apply" }).click();
    await editor.getByRole("link", { name: /^New/ }).click();
    await expect(editor.getByRole("status")).toHaveText("1 manuscript");
    const row = editor.getByRole("row", { name: new RegExp(number) });
    await expect(row).toContainText("Not assigned");
    await row.getByRole("link", { name: title }).click();
    await expect(editor).toHaveURL(new RegExp(`/en/editor/${id}$`));
    await expect(editor.getByText(`<${authorEmail}>`)).toBeVisible();

    // The chief editor assigns themself.
    const select = editor.getByLabel("Editor", { exact: true });
    await select.selectOption({ index: 1 });
    await editor.getByRole("button", { name: "Save" }).click();
    await expect(editor.getByText("The handling editor has been saved.")).toBeVisible();

    // An internal note stays internal.
    await editor.getByLabel("Note", { exact: true }).fill("Check the sampling design.");
    await editor.getByRole("button", { name: "Add note" }).click();
    await expect(editor.getByText("The note has been added.")).toBeVisible();
    await editor.reload();
    await expect(editor.getByText("Check the sampling design.")).toBeVisible();

    // Workflow: rejection needs a message; valid moves notify the author by email.
    await moveTo(editor, "Initial check");
    await moveTo(editor, "Rejected *", "", "Write a message to the author for this decision.");
    const since = Date.now();
    await moveTo(editor, "Under review");
    const mail = await readMail(authorEmail, since);
    expect(mail.subject).toBe(`${number}: Under review`);

    await moveTo(editor, "Awaiting decision");
    const decisionSince = Date.now();
    await moveTo(editor, "Revision requested *", "Please add the regional soil map.");
    const revisionMail = await readMail(authorEmail, decisionSince);
    expect(revisionMail.text).toContain("Please add the regional soil map.");

    // The author sees the message and the new status, but never the internal note.
    await page.goto(`/en/onlineSubmission/history/${id}`);
    // Shown in the decision letter and in the status history.
    await expect(page.getByText("Please add the regional soil map.")).toHaveCount(2);
    await expect(page.getByText("Check the sampling design.")).toHaveCount(0);

    // Every change is in the audit log.
    const audit = await sql(
      `select action from "AuditLog" where "entityId" = $1 order by "createdAt"`,
      [id],
    );
    expect(audit.rows.map((r: { action: string }) => r.action)).toEqual([
      "submission.status",
      "submission.assign-editor",
      "submission.status",
      "submission.status",
      "submission.status",
      "submission.status",
    ]);
    await chief.close();
  });

  test("desk rejection gives a decision number that a later submission can quote", async ({
    page,
    browser,
  }) => {
    test.setTimeout(120_000);
    const [first, second] = await journalSlugs();
    const authorEmail = await registerUser(page);
    const { id, number } = await submitManuscript(page, `Grain storage losses ${Date.now()}`);

    const chief = await newPerson(browser, "desk");
    grantRole(chief.email, first, "CHIEF_EDITOR");
    grantRole(chief.email, second, "CHIEF_EDITOR");
    const editor = chief.page;

    // Step 3 (editorial office): a new manuscript can be rejected before any review.
    await editor.goto(`/en/editor/${id}`);
    const since = Date.now();
    await moveTo(editor, "Rejected *", "Outside the scope of the journal.");
    const decisionNo = `${number}-Q1`;
    const mail = await readMail(authorEmail, since);
    expect(mail.text).toContain("Outside the scope of the journal.");
    expect(mail.text).toContain(`Decision number: ${decisionNo}`);

    // The author sees the number with the decision.
    await page.goto(`/en/onlineSubmission/history/${id}`);
    await expect(page.getByText(decisionNo)).toBeVisible();

    // A later manuscript to another journal: an unknown number is refused, the real one kept.
    await page.goto("/en/submit-manuscript");
    await fillManuscript(page, `Grain storage losses, revised ${Date.now()}`);
    await page.locator("#ms-journal").selectOption({ index: 2 });
    await page.getByLabel(/^Manuscript file/).setInputFiles(docx("manuscript.docx"));
    await page.getByLabel(/I confirm that the manuscript is original/).check();
    const previous = page.getByLabel("Number of the previous rejection decision");
    await previous.fill("XX-M-26-9999-Q1");
    await page.getByRole("button", { name: "Submit manuscript" }).click();
    await expect(
      page.getByText("No such rejection decision was found.", { exact: false }),
    ).toBeVisible();
    await page.getByLabel(/^Manuscript file/).setInputFiles(docx("manuscript.docx"));
    await page.getByLabel(/I confirm that the manuscript is original/).check();
    await page
      .getByLabel("Number of the previous rejection decision")
      .fill(decisionNo.toLowerCase());
    await page.getByRole("button", { name: "Submit manuscript" }).click();
    await page.waitForURL(/\/history\/[^/?]+\?submitted=1$/);
    const secondId = page.url().match(/history\/([^/?]+)/)![1];

    // The second journal's editor sees the quoted rejection and its reason.
    await editor.goto(`/en/editor/${secondId}`);
    await expect(
      editor.getByRole("heading", { name: `Previous rejection: ${decisionNo}` }),
    ).toBeVisible();
    await expect(editor.getByText("Outside the scope of the journal.")).toBeVisible();
    await chief.close();
  });

  test("editors take manuscripts; other journals and own manuscripts stay hidden", async ({
    page,
    browser,
  }) => {
    const [first, second] = await journalSlugs();
    await registerUser(page);
    const { id } = await submitManuscript(page, `Orchard irrigation ${Date.now()}`);

    // A plain editor can take an unassigned manuscript but not assign others.
    const editor = await newPerson(browser, "editor");
    grantRole(editor.email, first, "EDITOR");
    await editor.page.goto(`/en/editor/${id}`);
    await expect(editor.page.getByLabel("Editor", { exact: true })).toHaveCount(0);
    await editor.page.getByRole("button", { name: "Assign to me" }).click();
    await expect(editor.page.getByText("The handling editor has been saved.")).toBeVisible();
    await editor.page.goto("/en/editor?mine=1");
    await expect(editor.page.getByRole("link", { name: /Orchard irrigation/ })).toBeVisible();

    // An editor of another journal gets the same 404 as for a missing manuscript.
    const outsider = await newPerson(browser, "outsider");
    grantRole(outsider.email, second, "EDITOR");
    await outsider.page.goto(`/en/editor/${id}`);
    await expect(outsider.page.getByRole("heading", { name: "Page not found" })).toBeVisible();

    // Nobody handles their own manuscript.
    const own = await submitManuscript(editor.page, `Editor's own paper ${Date.now()}`);
    await editor.page.goto(`/en/editor/${own.id}`);
    await expect(editor.page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await editor.page.goto("/en/editor?stage=new");
    await expect(editor.page.getByRole("link", { name: /Editor's own paper/ })).toHaveCount(0);

    await editor.close();
    await outsider.close();
  });

  test("editorial pages are accessible", async ({ page, browser }) => {
    const [journal] = await journalSlugs();
    await registerUser(page);
    const { id } = await submitManuscript(page, `Accessible manuscript ${Date.now()}`);
    const chief = await newPerson(browser, "a11y-chief");
    grantRole(chief.email, journal, "CHIEF_EDITOR");
    for (const path of ["/uz/tahririyat", `/ru/editor/${id}`, `/en/editor/${id}`]) {
      await chief.page.goto(path);
      const results = await new AxeBuilder({ page: chief.page })
        .disableRules(["color-contrast"])
        .analyze();
      expect(results.violations.map((v) => `${path} ${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    }
    await chief.close();
  });
});
