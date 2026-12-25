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

const pdf = (name: string) => ({
  name,
  mimeType: "application/pdf",
  buffer: Buffer.concat([
    Buffer.from("%PDF-1.7\n"),
    Buffer.alloc(2048, 32),
    Buffer.from("\n%%EOF"),
  ]),
});

test.describe("production and publishing", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("people without a production role cannot open production", async ({ page }) => {
    await registerUser(page);
    await expect(page.getByRole("link", { name: "Production" })).toHaveCount(0);
    await page.goto("/en/production");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });

  test("an accepted manuscript is published with a DOI, a PDF and a Crossref deposit", async ({
    page,
    browser,
  }) => {
    test.setTimeout(240_000);
    const [{ slug, shortName }] = (
      await sql(`select slug, "shortName" from "Journal" order by "sortOrder", slug limit 1`, [])
    ).rows;
    const authorEmail = await registerUser(page);
    const title = `Cover crops and soil carbon ${Date.now()}`;
    const { id, number } = await submitManuscript(page, title);

    const chief = await newPerson(browser, "chief");
    const staff = await newPerson(browser, "production");
    grantRole(chief.email, slug, "CHIEF_EDITOR");
    grantRole(staff.email, slug, "PRODUCTION");

    const c = chief.page;
    await c.goto(`/en/editor/${id}`);
    for (const status of ["Initial check", "Under review", "Awaiting decision", "Accepted"]) {
      await moveTo(c, status);
    }

    // Production staff find it in their queue and start production; the author is told.
    const p = staff.page;
    await p.goto("/en/account");
    await p.getByRole("link", { name: "Production" }).click();
    await expect(p).toHaveURL(/\/en\/production$/);
    await p
      .getByRole("row", { name: new RegExp(number) })
      .getByRole("link", { name: title })
      .click();
    const started = Date.now();
    await p.getByRole("button", { name: "Start production" }).click();
    await expect(p.getByRole("status")).toHaveText(
      "Production has started. The author has been told.",
    );
    expect((await readMail(authorEmail, started)).subject).toBe(`${number}: In production`);

    // Publishing: validation, then the metadata in three languages and the PDF.
    await p.getByRole("button", { name: "Publish article" }).click();
    await expect(p.getByText("Attach the final PDF.")).toBeVisible();
    await expect(p.getByRole("alert").filter({ hasText: "Nothing was published" })).toBeVisible();
    await expect(p.getByLabel(/^Title \(English\)/)).toHaveValue(title);
    await p.getByLabel(/^Title \(Uzbek\)/).fill(`Qoplama ekinlar ${title}`);
    await p.getByLabel(/^Keywords \(English\)/).fill("cover crops, soil carbon");
    await p.getByLabel(/^Pages/).fill("12-20");
    await p.getByLabel(/^Final PDF/).setInputFiles({ ...pdf("final.docx") });
    await p.getByRole("button", { name: "Publish article" }).click();
    await expect(p.getByText("Only PDF files are accepted.")).toBeVisible();
    await p.getByLabel(/^Final PDF/).setInputFiles(pdf("final.pdf"));
    const published = Date.now();
    await p.getByRole("button", { name: "Publish article" }).click();
    await expect(p.getByRole("status")).toHaveText("The article has been published.");
    const heading = p.getByRole("heading", {
      name: new RegExp(`^Published as ${shortName}-\\d{4}$`),
    });
    await expect(heading).toBeVisible();
    const articleNo = (await heading.innerText()).replace("Published as ", "");
    const doi = `10.00000/${articleNo.toLowerCase()}`;
    await expect(p.getByText(doi)).toBeVisible();

    // Crossref deposit for the DOI.
    const deposit = await p.request.get(`/api/production/${id}/crossref`);
    expect(deposit.status()).toBe(200);
    const xml = await deposit.text();
    expect(xml).toContain(`<doi>${doi}</doi>`);
    expect(xml).toContain("<first_page>12</first_page>");
    const denied = await page.request.get(`/api/production/${id}/crossref`);
    expect(denied.status()).toBe(404);

    // The author is told and the article is on the site with its PDF.
    const mail = await readMail(authorEmail, published);
    expect(mail.subject).toBe(`Your article has been published: ${title}`);
    expect(mail.text).toContain(`DOI: ${doi}`);
    await p.getByRole("link", { name: "Open the article" }).click();
    await expect(p).toHaveURL(new RegExp(`/en/journal/${slug}/${articleNo}$`));
    await expect(p.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(p.getByText("cover crops").first()).toBeVisible();
    const pdfLink = p.getByRole("link", { name: /PDF/ }).first();
    const file = await page.request.get((await pdfLink.getAttribute("href"))!);
    expect(file.status()).toBe(200);
    expect(file.headers()["content-type"]).toBe("application/pdf");
    await page.goto(`/uz/journal/${slug}/${articleNo}`);
    await expect(
      page.getByRole("heading", { level: 1, name: `Qoplama ekinlar ${title}` }),
    ).toBeVisible();

    // The author's history links to the article; the dashboard counts it as published.
    await page.goto(`/en/onlineSubmission/history/${id}`);
    await expect(page.getByText("Published", { exact: true }).first()).toBeVisible();

    await Promise.all([chief.close(), staff.close()]);
  });
});
