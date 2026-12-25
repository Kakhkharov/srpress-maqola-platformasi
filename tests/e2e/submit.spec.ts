import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { docx, fillManuscript, readMail, registerUser, withOwnIp } from "./helpers";

const author = (page: Page, n: number) => page.getByRole("group", { name: `Author ${n}` });

test.describe("manuscript submission", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("draft, files, validation and submission", async ({
    page,
    browser,
    playwright,
    baseURL,
  }) => {
    const email = await registerUser(page);
    await page.goto("/en/account");
    await page.getByRole("link", { name: "Submit a manuscript" }).click();
    await expect(page).toHaveURL(/\/en\/submit-manuscript$/);

    // The first author block starts with the account's details.
    await expect(author(page, 1).getByLabel(/^Email/)).toHaveValue(email);
    await fillManuscript(page);
    await page.getByRole("button", { name: "Add an author" }).click();
    const second = author(page, 2);
    await second.getByLabel(/^First name/).fill("Dilnoza");
    await second.getByLabel(/^Last name/).fill("Karimova");
    await second.getByLabel(/^Email/).fill("dilnoza@example.org");
    await second.getByLabel(/^Institution/).fill("Research Institute of Irrigation");
    await second.getByLabel(/^Country/).fill("Uzbekistan");
    await page.getByLabel(/^Manuscript file/).setInputFiles(docx("wheat-manuscript.docx"));
    await page.getByLabel("Table files").setInputFiles(docx("tables.docx"));
    await page.getByRole("button", { name: "Save draft" }).click();

    await expect(page.getByText("The draft has been saved.")).toBeVisible();
    await expect(page).toHaveURL(/\?draft=/);
    await expect(page.getByLabel("Remove wheat-manuscript.docx")).toBeVisible();
    await expect(page.getByLabel("Remove tables.docx")).toBeVisible();

    // A reload opens the same draft with everything filled in.
    await page.reload();
    await expect(page.getByLabel(/^Manuscript title/)).toHaveValue(/Deficit irrigation/);
    await expect(author(page, 2).getByLabel(/^Last name/)).toHaveValue("Karimova");
    await expect(page.getByText("You are editing a saved draft.")).toBeVisible();

    // Submitting without the declaration keeps the draft and explains why.
    await page.getByRole("button", { name: "Submit manuscript" }).click();
    await expect(
      page.getByText(/The draft was saved, but it cannot be submitted yet/),
    ).toBeVisible();
    await expect(page.getByText("Please confirm the declaration.")).toBeVisible();

    const since = Date.now();
    await page.getByLabel(/I confirm that the manuscript is original/).check();
    await page.getByRole("button", { name: "Submit manuscript" }).click();
    await expect(page).toHaveURL(/\/en\/onlineSubmission\/history\/[^/?]+\?submitted=1$/);
    const notice = page.getByText(/Your manuscript has been submitted\. Its number is/);
    await expect(notice).toBeVisible();
    const number = (await notice.innerText()).match(/[A-Z]+-M-\d{2}-\d{4}/)![0];
    await expect(page.getByText("Submitted", { exact: true }).first()).toBeVisible();

    const mail = await readMail(email, since);
    expect(mail.subject).toBe(`Manuscript received: ${number}`);
    expect(mail.text).toContain("Deficit irrigation of winter wheat");

    // The author can download the file; another user gets 404.
    const link = page.getByRole("link", { name: "Download wheat-manuscript.docx" });
    const href = (await link.getAttribute("href"))!;
    const own = await page.request.get(href);
    expect(own.status()).toBe(200);
    expect(own.headers()["content-disposition"]).toContain("wheat-manuscript.docx");
    expect(own.headers()["cache-control"]).toContain("no-store");

    const other = await browser.newContext();
    const otherPage = await other.newPage();
    await withOwnIp(otherPage);
    await registerUser(otherPage);
    expect((await otherPage.request.get(href)).status()).toBe(404);
    await other.close();
    const anonymous = await playwright.request.newContext({ baseURL });
    expect((await anonymous.get(href)).status()).toBe(404);
    await anonymous.dispose();

    // A submitted manuscript can no longer be edited as a draft.
    const id = page.url().match(/history\/([^/?]+)/)![1];
    await page.goto(`/en/submit-manuscript?draft=${id}`);
    await expect(page).toHaveURL(new RegExp(`/en/onlineSubmission/history/${id}$`));
  });

  test("required fields and file checks", async ({ page }) => {
    await registerUser(page);
    await page.goto("/en/submit-manuscript");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(
      page.getByText("Please correct the marked fields. Nothing was saved."),
    ).toBeVisible();
    await expect(page.locator("#ms-journal")).toBeFocused();

    // The browser refuses a wrong extension at once.
    await page.getByLabel(/^Manuscript file/).setInputFiles({
      name: "paper.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.7"),
    });
    await expect(page.getByText("Only MS Word files (.doc, .docx) are accepted.")).toBeVisible();

    // The server looks inside: a PDF renamed to .docx is refused.
    await fillManuscript(page);
    await page.getByLabel(/^Manuscript file/).setInputFiles({
      name: "renamed.docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      buffer: Buffer.from("%PDF-1.7 not a word file"),
    });
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByText("The file is not a valid Word document.")).toBeVisible();
    await expect(page).not.toHaveURL(/draft=/);

    // Submitting a complete form without a file asks for the manuscript.
    await page.getByLabel(/I confirm that the manuscript is original/).check();
    await page.getByRole("button", { name: "Submit manuscript" }).click();
    await expect(page.getByText("Attach the manuscript file.")).toBeVisible();
    await expect(page).toHaveURL(/draft=/);
  });

  test("an author deletes a draft", async ({ page }) => {
    await registerUser(page);
    await page.goto("/en/submit-manuscript");
    await page.locator("#ms-journal").selectOption({ index: 1 });
    await page.getByLabel(/^Manuscript title/).fill("Draft to be deleted");
    await page.getByLabel(/^Manuscript file/).setInputFiles(docx("draft.docx"));
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByText("The draft has been saved.")).toBeVisible();

    await page.goto("/en/onlineSubmission/history?group=drafts");
    await page.getByRole("link", { name: "Draft to be deleted" }).click();
    await expect(page.getByRole("link", { name: "Continue editing" })).toBeVisible();
    await page.getByText("Delete the draft").click();
    await page.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Please tick the confirmation box.")).toBeVisible();
    await page.getByLabel(/I want to delete this draft/).check();
    await page.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("The draft has been deleted.")).toBeVisible();
    await expect(page.getByText("No manuscripts in this section.")).toBeVisible();
  });

  test("the information page leads to the form and signed-out visitors sign in first", async ({
    page,
  }) => {
    await page.goto("/en/submit-your-research");
    await page.getByRole("link", { name: "Submit a manuscript" }).click();
    await expect(page).toHaveURL(/\/en\/login\?next=%2Fsubmit-manuscript$/);
  });

  test("the form is accessible, also with errors", async ({ page }) => {
    await registerUser(page);
    for (const locale of ["uz", "ru", "en"]) {
      await page.goto(`/${locale}/submit-manuscript`);
      if (locale === "en") await page.getByRole("button", { name: "Submit manuscript" }).click();
      const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
      expect(results.violations.map((v) => `${locale} ${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    }
  });
});
