import { execFileSync } from "node:child_process";
import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  databaseUrl,
  docx,
  grantRole,
  readMail,
  registerUser,
  sql,
  submitManuscript,
  uniqueEmail,
  withOwnIp,
} from "./helpers";

async function newPerson(browser: Browser, label: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await withOwnIp(page);
  const email = await registerUser(page, uniqueEmail(label));
  return { page, email, close: () => context.close() };
}

/** An account card, found by its heading. */
const card = (page: Page, title: string) =>
  page.locator("section", { has: page.getByRole("heading", { name: title, exact: true }) }).first();

async function moveTo(page: Page, status: string, note = "") {
  await page.reload();
  await page.getByLabel(/^Move to/).selectOption({ label: status });
  if (note) await page.getByLabel("Message to the author").fill(note);
  await page.getByRole("button", { name: "Change status" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "The status has been changed" }),
  ).toBeVisible();
}

async function invite(page: Page, reviewerEmail: string) {
  await page.reload();
  const [person] = (await sql(`select id from "User" where email=$1`, [reviewerEmail])).rows;
  await page.getByLabel("Reviewer", { exact: true }).selectOption(person.id);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "invited" })).toBeVisible();
}

/** Runs `npm run reviews:remind` against the e2e database; returns its summary line. */
function runReminders() {
  return execFileSync(
    process.execPath,
    [
      "--import",
      "./scripts/server-only-hook.mjs",
      "--import",
      "tsx",
      "scripts/review-reminders.mts",
    ],
    {
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
        SMTP_HOST: "",
        MAIL_OUTBOX_DIR: ".data/mail-e2e",
      },
      encoding: "utf8",
    },
  ).trim();
}

const REVIEW =
  "Please report the soil moisture sensor calibration and add a figure of daily water use " +
  "for both seasons.";

test.describe("decisions and review rounds", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("decision letter with reviews, revision, second round and reminders", async ({
    page,
    browser,
  }) => {
    test.setTimeout(240_000);
    const [{ slug }] = (
      await sql(`select slug from "Journal" order by "sortOrder", slug limit 1`, [])
    ).rows;
    const authorEmail = await registerUser(page);
    const title = `Mulching of tomato beds ${Date.now()}`;
    const { id, number } = await submitManuscript(page, title);

    const chief = await newPerson(browser, "chief");
    const reviewer = await newPerson(browser, "reviewer");
    grantRole(chief.email, slug, "CHIEF_EDITOR");
    grantRole(reviewer.email, slug, "REVIEWER");
    const c = chief.page;
    const r = reviewer.page;

    // Round 1: review.
    await c.goto(`/en/editor/${id}`);
    await moveTo(c, "Initial check");
    await moveTo(c, "Under review");
    await invite(c, reviewer.email);
    const [first] = (await sql(`select id from "ReviewAssignment" where "submissionId"=$1`, [id]))
      .rows;
    await r.goto(`/en/reviewer/${first.id}`);
    await r.getByRole("button", { name: "Accept" }).click();
    await expect(r.getByRole("status")).toContainText("Thank you for accepting");
    await r.getByLabel(/^Recommendation/).selectOption({ label: "Major revision" });
    await r.getByLabel(/^Comments to the author/).fill(REVIEW);
    await r.getByRole("button", { name: "Submit review" }).click();
    await expect(r.getByRole("status")).toContainText("Your review has been sent");

    // Decision: the letter and the reviewer's comments reach the author, without the name.
    await moveTo(c, "Awaiting decision");
    const since = Date.now();
    await moveTo(c, "Revision requested *", "Please address the reviewer's comments.");
    const letter = await readMail(authorEmail, since);
    expect(letter.text).toContain("Please address the reviewer's comments.");
    expect(letter.text).toContain("Reviewer 1");
    expect(letter.text).toContain(REVIEW);
    expect(letter.text).not.toContain(reviewer.email);

    await page.goto(`/en/onlineSubmission/history/${id}`);
    const decisions = card(page, "Decisions and reviews");
    await expect(decisions.getByRole("heading", { name: /Round 1/ })).toBeVisible();
    await expect(decisions.getByText(REVIEW)).toBeVisible();
    await expect(page.getByText(reviewer.email)).toHaveCount(0);

    // The revision: validation, then the revised manuscript and the response.
    const form = card(page, "Submit a revised version");
    await form.getByRole("button", { name: "Submit revision" }).click();
    await expect(form.getByText("Attach the manuscript file.")).toBeVisible();
    await expect(form.getByText("This field is required.")).toBeVisible();
    await form
      .getByLabel(/^Response to the reviewers/)
      .fill("We added the calibration and the figure.");
    await form.getByLabel(/^Revised manuscript/).setInputFiles(docx("revised.docx"));
    await form.getByRole("button", { name: "Submit revision" }).click();
    await expect(page).toHaveURL(new RegExp(`/history/${id}\\?revised=2$`));
    await expect(page.getByRole("status")).toContainText("under review again (round 2)");
    await expect(page.getByText("version 2")).toBeVisible();
    await expect(page.getByText("We added the calibration and the figure.")).toBeVisible();

    // Round 2: the editor is notified, sees the response and invites the reviewer again.
    await c.goto("/en/account/notifications");
    await expect(
      c.getByRole("link", { name: new RegExp(`A revision of .* \\(${number}\\)`) }),
    ).toBeVisible();
    await c.goto(`/en/editor/${id}`);
    await expect(c.getByText("Author's response (round 2)")).toBeVisible();
    await invite(c, reviewer.email);
    await c.reload();
    await expect(c.getByText("Round 2", { exact: true })).toBeVisible();
    await expect(c.getByText("Round 1", { exact: true })).toBeVisible();
    // Only the open invitation of the current round can be reminded.
    await expect(c.getByRole("button", { name: "Send reminder" })).toHaveCount(1);

    const [second] = (
      await sql(`select id from "ReviewAssignment" where "submissionId"=$1 and round=2`, [id])
    ).rows;
    await r.goto(`/en/reviewer/${second.id}`);
    await expect(r.getByText("The authors' response to the reviewers (round 2)")).toBeVisible();
    await expect(r.getByText("Invited · Round 2")).toBeVisible();

    // Reminders: by hand, then the job (unanswered invitation, then overdue).
    const manual = Date.now();
    await c.getByRole("button", { name: "Send reminder" }).click();
    await expect(
      c.getByRole("status").filter({ hasText: "The reminder has been sent." }),
    ).toBeVisible();
    expect((await readMail(reviewer.email, manual)).subject).toBe(
      `Reminder: invitation to review ${title}`,
    );

    await sql(
      `update "ReviewAssignment" set "createdAt" = now() - interval '4 days', "remindedAt" = null where id=$1`,
      [second.id],
    );
    const job = Date.now();
    expect(runReminders()).toContain("1 to answer");
    expect((await readMail(reviewer.email, job)).subject).toBe(
      `Reminder: invitation to review ${title}`,
    );
    expect(runReminders()).toContain("0 to answer, 0 due soon, 0 overdue");

    await sql(`update "ReviewAssignment" set "dueAt" = now() - interval '1 day' where id=$1`, [
      second.id,
    ]);
    const late = Date.now();
    expect(runReminders()).toContain("1 overdue");
    expect((await readMail(reviewer.email, late)).subject).toBe(`Overdue review: ${title}`);
    await c.goto("/en/account/notifications");
    await expect(
      c.getByRole("link", { name: new RegExp(`A review of .* is overdue`) }),
    ).toBeVisible();

    await Promise.all([chief.close(), reviewer.close()]);
  });
});
