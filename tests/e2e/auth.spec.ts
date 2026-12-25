import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  fillRegistration,
  PASSWORD,
  readCode,
  readMail,
  registerUser,
  signInWithPassword,
  signOut,
  sql,
  uniqueEmail,
  withOwnIp,
} from "./helpers";

test.describe("accounts", () => {
  test.beforeEach(async ({ page }) => withOwnIp(page));

  test("register, confirm email, sign out and sign in with password", async ({ page }) => {
    const email = await registerUser(page);
    await page.goto("/en/account/profile");
    await expect(page.getByText(email)).toBeVisible();
    await expect(page.getByText("Author", { exact: true })).toBeVisible();
    await signOut(page);
    await signInWithPassword(page, email);
    await expect(page).toHaveURL(/\/en\/account$/);
  });

  test("sign in with a one-time code", async ({ page }) => {
    const email = await registerUser(page);
    await signOut(page);
    await page.goto("/en/login");
    await page.locator("#login-code-email").fill(email);
    const since = Date.now() - 1000;
    await page.getByRole("button", { name: "Get code" }).click();
    const code = await readCode(email, since);
    await page.getByLabel("Verification code").fill("000000" === code ? "111111" : "000000");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("The code is wrong.")).toBeVisible();
    await page.getByLabel("Verification code").fill(code);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/en\/account$/);
  });

  test("code for an unknown address gets the same answer and no mail", async ({ page }) => {
    const email = uniqueEmail("nobody");
    await page.goto("/en/login");
    await page.locator("#login-code-email").fill(email);
    await page.getByRole("button", { name: "Get code" }).click();
    await expect(page.getByText(`We sent a 6-digit code to ${email}`)).toBeVisible();
    await expect(readMail(email, 0, 10)).rejects.toThrow();
  });

  test("wrong password and unconfirmed email", async ({ page }) => {
    const email = uniqueEmail("pending");
    await fillRegistration(page, email);
    await page.getByRole("button", { name: "Register" }).click();
    await expect(page.getByLabel("Verification code")).toBeVisible();

    await signInWithPassword(page, email, "Wrong-password-1");
    await expect(page.getByText("Wrong email or password.")).toBeVisible();

    const since = Date.now() - 1000;
    await signInWithPassword(page, email);
    await expect(page.getByText("Please confirm your email first")).toBeVisible();
    await page.getByLabel("Verification code").fill(await readCode(email, since));
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/en\/account$/);
  });

  test("registration validation", async ({ page }) => {
    await fillRegistration(page, "not-an-email");
    await page.getByLabel("Confirm password").fill("Something-else-1");
    await page.getByLabel(/personal data/).uncheck();
    await page.getByRole("button", { name: "Register" }).click();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByText("The passwords do not match.")).toBeVisible();
    await expect(page.getByText("Please give your consent to continue.")).toBeVisible();
    // Entered values survive the round trip, passwords do not.
    await expect(page.getByLabel("Institution")).toHaveValue("Sample State University");
    await expect(page.locator("#account-password")).toHaveValue("");
  });

  test("registering an existing email reveals nothing and notifies the owner", async ({ page }) => {
    const email = await registerUser(page);
    await signOut(page);
    await fillRegistration(page, email);
    const since = Date.now() - 1000;
    await page.getByRole("button", { name: "Register" }).click();
    await expect(page.getByText(`We sent a 6-digit code to ${email}`)).toBeVisible();
    const mail = await readMail(email, since);
    expect(mail.subject).toBe("You already have an account");
    expect(mail.text).toContain("/en/login");
    const users = await sql(`SELECT count(*)::int AS n FROM "User" WHERE email = $1`, [email]);
    expect(users.rows[0].n).toBe(1);
  });

  test("reset a forgotten password", async ({ page }) => {
    const email = await registerUser(page);
    await signOut(page);
    await page.goto("/en/login");
    await page.getByRole("tab", { name: "With a password" }).click();
    await page.getByRole("link", { name: "Forgot your password?" }).click();
    await expect(page).toHaveURL(/\/en\/forgotPassword$/);
    await page.locator("#forgot-email").fill(email);
    const since = Date.now() - 1000;
    await page.getByRole("button", { name: "Get code" }).click();
    await page.getByLabel("Verification code").fill(await readCode(email, since));
    await page.getByLabel("New password").fill("Yangi-parol-2027");
    await page.getByLabel("Confirm password").fill("Yangi-parol-2027");
    await page.getByRole("button", { name: "Save password" }).click();
    await expect(page.getByText("Your password has been updated.")).toBeVisible();

    await signInWithPassword(page, email);
    await expect(page.getByText("Wrong email or password.")).toBeVisible();
    await signInWithPassword(page, email, "Yangi-parol-2027");
    await expect(page).toHaveURL(/\/en\/account$/);
  });

  test("edit profile and change password", async ({ page }) => {
    const email = await registerUser(page);
    await page.goto("/en/account/profile");
    await page.getByLabel("Institution").fill("Institute of Soil Science");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Profile saved.")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Institution")).toHaveValue("Institute of Soil Science");

    await page.getByLabel("Current password").fill("Wrong-password-1");
    await page.getByLabel("New password").fill("Boshqa-parol-99");
    await page.getByLabel("Confirm password").fill("Boshqa-parol-99");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText("The current password is wrong.")).toBeVisible();
    await page.getByLabel("Current password").fill(PASSWORD);
    await page.getByLabel("New password").fill("Boshqa-parol-99");
    await page.getByLabel("Confirm password").fill("Boshqa-parol-99");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText("Password changed.")).toBeVisible();
    await signOut(page);
    await signInWithPassword(page, email, "Boshqa-parol-99");
    await expect(page).toHaveURL(/\/en\/account$/);
  });

  test("protected pages", async ({ page }) => {
    await page.goto("/en/account");
    await expect(page).toHaveURL(/\/en\/login\?next=%2Faccount$/);
    await page.goto("/en/admin");
    await expect(page).toHaveURL(/\/en\/login\?next=%2Fadmin$/);

    const email = await registerUser(page);
    await page.goto("/en/admin");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.goto("/en/login");
    await expect(page).toHaveURL(/\/en\/account$/);

    await sql(`UPDATE "User" SET role = 'ADMIN' WHERE email = $1`, [email]);
    await page.goto("/en/account/profile");
    await expect(page.getByText("Administrator", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Administration" }).first().click();
    await expect(page).toHaveURL(/\/en\/admin$/);
    await page.goto("/en/admin/users");
    await expect(page.getByRole("rowheader", { name: "Dilnoza Karimova" }).first()).toBeVisible();
  });

  test("after sign-in the visitor returns to the page they asked for", async ({ page }) => {
    const email = await registerUser(page);
    await sql(`UPDATE "User" SET role = 'ADMIN' WHERE email = $1`, [email]);
    await signOut(page);
    await page.goto("/en/admin");
    await page.getByRole("tab", { name: "With a password" }).click();
    await page.locator("#login-password-email").fill(email);
    await page.locator("#login-password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/en\/admin$/);
  });

  test("code requests are rate limited per address", async ({ page }) => {
    const email = uniqueEmail("limited");
    await page.goto("/en/forgotPassword");
    for (let attempt = 0; attempt < 3; attempt++) {
      await page.getByLabel("Email").fill(email);
      await page.getByRole("button", { name: "Get code" }).click();
      await expect(page.getByLabel("Verification code")).toBeVisible();
      await page.getByRole("button", { name: "Use another email" }).click();
    }
    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Get code" }).click();
    await expect(page.getByText("Too many attempts.")).toBeVisible();
  });

  test("emails go out in the page language", async ({ page }) => {
    const email = uniqueEmail("ru");
    await page.goto("/ru/registration");
    await page.getByLabel("Эл. почта").fill(email);
    await page.locator("#account-password").fill(PASSWORD);
    await page.getByLabel("Подтвердите пароль").fill(PASSWORD);
    await page.getByLabel("Имя").fill("Айгуль");
    await page.getByLabel("Фамилия").fill("Рахимова");
    await page.getByLabel("Организация").fill("Университет");
    await page.getByLabel("Страна").fill("Узбекистан");
    await page.getByLabel(/условиями/).check();
    await page.getByLabel(/персональных/).check();
    const since = Date.now() - 1000;
    await page.getByRole("button", { name: "Зарегистрироваться" }).click();
    await expect(page.getByLabel("Код подтверждения")).toBeVisible();
    const mail = await readMail(email, since);
    expect(mail.subject).toMatch(/^Код подтверждения e-mail: \d{6}$/);
  });

  for (const path of ["/uz/kirish", "/en/registration", "/ru/forgotPassword"]) {
    test(`accessibility ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }
});
