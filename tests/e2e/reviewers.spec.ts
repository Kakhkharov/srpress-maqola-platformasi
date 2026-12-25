import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  grantRole,
  readMail,
  registerUser,
  sql,
  submitManuscript,
  uniqueEmail,
  withOwnIp,
} from "./helpers";

async function firstJournalSlug(): Promise<string> {
  const result = await sql(`select slug from "Journal" order by "sortOrder", slug limit 1`, []);
  return result.rows[0].slug;
}

async function newPerson(browser: Browser, label: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await withOwnIp(page);
  const email = await registerUser(page, uniqueEmail(label));
  return { page, email, close: () => context.close() };
}

async function moveTo(page: Page, status: string) {
  await page.reload();
  await page.getByLabel(/^Move to/).selectOption({ label: status });
  await page.getByRole("button", { name: "Change status" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "The status has been changed" }),
  ).toBeVisible();
}

async function expectNoAxeViolations(page: Page) {
  // Accent colour contrast is an open design question, measured in layout.spec.ts.
  const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  expect(results.violations).toEqual([]);
}

const REVIEW_TEXT =
  "The design is sound, but the irrigation volumes per plot should be reported for both " +
  "seasons, and the yield table needs standard errors.";

test.describe("reviewers", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("guests are asked to sign in before applying", async ({ page }) => {
    await page.goto("/en/becomeReviewer");
    await expect(page.getByText("Sign in or register to apply.")).toBeVisible();
    await page.getByRole("link", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/login\?next=%2FbecomeReviewer$/);
  });

  test("people without a reviewer role cannot open the reviewer pages", async ({ page }) => {
    await registerUser(page);
    await expect(page.getByRole("link", { name: "My reviews" })).toHaveCount(0);
    await page.goto("/en/reviewer");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.goto("/en/editor/reviewers");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });

  test("application, approval, invitation, anonymous review and the editor's view", async ({
    page,
    browser,
  }) => {
    test.setTimeout(180_000);
    const journal = await firstJournalSlug();
    const authorEmail = await registerUser(page);
    const title = `Drip irrigation of cotton ${Date.now()}`;
    const { id, number } = await submitManuscript(page, title);

    // 1. A researcher applies online.
    const reviewer = await newPerson(browser, "reviewer");
    const r = reviewer.page;
    await r.goto("/en/becomeReviewer");
    await r.getByRole("button", { name: "Send application" }).click();
    await expect(
      r.getByRole("alert").filter({ hasText: "Choose at least one journal." }),
    ).toBeVisible();
    await r
      .getByRole("group", { name: /Journals/ })
      .getByRole("checkbox")
      .first()
      .check();
    await r.getByLabel(/^Academic degree/).fill("PhD in Agronomy");
    await r.getByLabel(/^Areas of expertise/).fill("irrigation, cotton, soil water");
    await r.getByLabel(/^Short CV/).fill("Senior researcher, irrigation institute. 12 papers.");
    await r.getByLabel(/I agree to keep manuscripts confidential/).check();
    await expectNoAxeViolations(r);
    await r.getByRole("button", { name: "Send application" }).click();
    await expect(r.getByRole("status")).toHaveText(
      "Thank you. Your application has been sent to the editors.",
    );
    await r.reload();
    await expect(r.getByText(/: Under consideration/)).toBeVisible();

    // 2. The chief editor approves it; the applicant gets mail and the reviewer tab.
    const chief = await newPerson(browser, "chief");
    grantRole(chief.email, journal, "CHIEF_EDITOR");
    const c = chief.page;
    await c.goto("/en/editor");
    await c.getByRole("link", { name: "Reviewer applications" }).click();
    await expect(c).toHaveURL(/\/en\/editor\/reviewers$/);
    const application = c.getByRole("listitem").filter({ hasText: reviewer.email });
    await expect(application).toContainText("PhD in Agronomy");
    await expectNoAxeViolations(c);
    const since = Date.now();
    await application.getByRole("button", { name: "Approve" }).click();
    await expect(c.getByRole("status")).toHaveText("The applicant is now a reviewer.");
    const approved = await readMail(reviewer.email, since);
    expect(approved.subject).toMatch(/^You are now a reviewer of /);

    // 3. Invitations open once the manuscript is under review.
    await c.goto(`/en/editor/${id}`);
    await expect(
      c.getByText("Reviewers can be invited while the manuscript is under review."),
    ).toBeVisible();
    await moveTo(c, "Initial check");
    await moveTo(c, "Under review");
    await c.reload();
    const select = c.getByLabel("Reviewer", { exact: true });
    // The author is never offered as a reviewer of their own manuscript.
    await expect(select.locator("option")).not.toContainText([authorEmail]);
    // Other tests add reviewers to the same journal: choose this one by id.
    const [person] = (await sql(`select id from "User" where email=$1`, [reviewer.email])).rows;
    await select.selectOption(person.id);
    const invited = Date.now();
    await c.getByRole("button", { name: "Invite", exact: true }).click();
    await expect(
      c.getByRole("status").filter({ hasText: "The reviewer has been invited" }),
    ).toBeVisible();
    const invitation = await readMail(reviewer.email, invited);
    expect(invitation.subject).toBe(`Invitation to review: ${title}`);
    const link = invitation.text.match(/http\S+\/en\/reviewer\/(\S+)/)!;
    const assignmentId = link[1];
    await c.reload();
    await expect(c.getByText("Invited", { exact: true })).toBeVisible();

    // 4. The reviewer sees an anonymous manuscript; files open after accepting.
    await r.goto("/en/account");
    await r.getByRole("link", { name: "My reviews" }).click();
    await r
      .getByRole("row", { name: new RegExp(number) })
      .getByRole("link", { name: title })
      .click();
    await expect(r).toHaveURL(new RegExp(`/en/reviewer/${assignmentId}$`));
    await expect(r.getByText(/The authors' names are hidden from you/)).toBeVisible();
    await expect(r.getByText(authorEmail)).toHaveCount(0);
    await expect(r.getByText("The files become available after you accept.")).toBeVisible();
    await expectNoAxeViolations(r);
    await r.getByRole("button", { name: "Accept" }).click();
    await expect(r.getByRole("status")).toHaveText(
      "Thank you for accepting. The files are now available.",
    );
    await r.reload();
    const file = r.getByRole("link", { name: /^Download Manuscript/ });
    const response = await r.request.get((await file.getAttribute("href"))!);
    expect(response.status()).toBe(200);
    const disposition = response.headers()["content-disposition"];
    expect(disposition).toContain(number);
    expect(disposition).not.toContain("manuscript.docx");

    // 5. The review: validation, then a complete review.
    await r.getByRole("button", { name: "Submit review" }).click();
    await expect(
      r.getByRole("alert").filter({ hasText: "Please correct the marked fields." }),
    ).toBeVisible();
    await r.getByLabel(/^Recommendation/).selectOption({ label: "Minor revision" });
    await r.getByLabel(/^Comments to the author/).fill(REVIEW_TEXT);
    await r.getByLabel(/^Confidential comments to the editor/).fill("Solid work overall.");
    await r.getByRole("button", { name: "Submit review" }).click();
    await expect(r.getByRole("status")).toHaveText(
      "Thank you. Your review has been sent to the editor.",
    );
    await r.reload();
    await expect(r.getByText(REVIEW_TEXT)).toBeVisible();
    await expect(r.getByRole("button", { name: "Submit review" })).toHaveCount(0);

    // 6. The editor reads the review and is notified.
    await c.reload();
    await expect(c.getByText("Review submitted", { exact: true })).toBeVisible();
    await expect(c.getByText("Minor revision", { exact: true })).toBeVisible();
    await expect(c.getByText("Solid work overall.")).toBeVisible();
    await c.goto("/en/account/notifications");
    await expect(
      c.getByRole("link", { name: new RegExp(`A review of .* \\(${number}\\)`) }),
    ).toBeVisible();

    // 7. Nobody else can open the review page or the files.
    const stranger = await newPerson(browser, "stranger");
    await stranger.page.goto(`/en/reviewer/${assignmentId}`);
    await expect(stranger.page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    const denied = await stranger.page.request.get((await file.getAttribute("href"))!);
    expect(denied.status()).toBe(404);

    await Promise.all([reviewer.close(), chief.close(), stranger.close()]);
  });

  test("a reviewer can decline and the editor can cancel an invitation", async ({
    page,
    browser,
  }) => {
    test.setTimeout(150_000);
    const journal = await firstJournalSlug();
    await registerUser(page);
    const { id } = await submitManuscript(page, `Saline soils ${Date.now()}`);
    const chief = await newPerson(browser, "chief2");
    grantRole(chief.email, journal, "CHIEF_EDITOR");
    const one = await newPerson(browser, "rev-one");
    const two = await newPerson(browser, "rev-two");
    grantRole(one.email, journal, "REVIEWER");
    grantRole(two.email, journal, "REVIEWER");
    const c = chief.page;
    await c.goto(`/en/editor/${id}`);
    await moveTo(c, "Initial check");
    await moveTo(c, "Under review");

    const invite = async (email: string) => {
      await c.reload();
      const select = c.getByLabel("Reviewer", { exact: true });
      const [person] = await sql(`select id from "User" where email=$1`, [email]).then(
        (result) => result.rows,
      );
      await select.selectOption(person.id);
      await c.getByRole("button", { name: "Invite", exact: true }).click();
      await expect(c.getByRole("status").filter({ hasText: "invited" })).toBeVisible();
    };
    await invite(one.email);
    await invite(two.email);

    // Reviewer one declines with a reason.
    await one.page.goto("/en/reviewer");
    await one.page.getByRole("row").nth(1).getByRole("link").click();
    await one.page.getByLabel("Reason (optional)").fill("Travelling this month.");
    await one.page.getByRole("button", { name: "Decline" }).click();
    await expect(one.page.getByRole("status")).toHaveText("You declined the invitation.");

    // The editor cancels reviewer two's invitation.
    await c.reload();
    await expect(c.getByText("Reason: Travelling this month.")).toBeVisible();
    await c.getByRole("button", { name: "Cancel invitation" }).click();
    await expect(
      c.getByRole("status").filter({ hasText: "The invitation has been cancelled." }),
    ).toBeVisible();
    await two.page.goto("/en/reviewer");
    await expect(two.page.getByText("You have no review invitations.")).toBeVisible();

    await Promise.all([chief.close(), one.close(), two.close()]);
  });
});
