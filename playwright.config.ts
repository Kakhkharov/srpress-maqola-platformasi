import { defineConfig, devices } from "@playwright/test";

const port = 3100;
const baseURL = `http://localhost:${port}`;
const dbPort = 5544;
/** Mail is not sent in tests: the app writes it here and auth.spec.ts reads the codes. */
export const mailOutboxDir = ".data/mail-e2e";
export const databaseUrl = `postgresql://postgres:postgres@127.0.0.1:${dbPort}/postgres?sslmode=disable`;

/**
 * E2E tests run against a production build (`next start`) with developer pages enabled.
 * A throw-away in-memory PostgreSQL (PGlite, seeded with the fixtures) starts first; the app is
 * then built and served against it.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // The single-connection test database (PGlite) slows down when every worker is busy.
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "off",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      testIgnore: /(production|admin)\.spec\.ts/,
    },
    {
      // Publishing and the admin panel change content the public-site tests expect: run last.
      name: "content-changes",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      testMatch: /(production|admin)\.spec\.ts/,
      dependencies: ["chromium"],
    },
  ],
  webServer: [
    {
      command: `npx tsx scripts/test-db.mts ${dbPort}`,
      port: dbPort,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      // Build and start with developer pages enabled (the flag is read at build time).
      command: `npm run build && npx next start -p ${port}`,
      url: `${baseURL}/uz`,
      reuseExistingServer: !process.env.CI,
      timeout: 600_000,
      env: {
        ENABLE_DEV_PAGES: "true",
        DATABASE_URL: databaseUrl,
        // PGlite serves every connection from one session, so transactions of parallel
        // connections would interleave. One connection keeps them apart.
        DATABASE_POOL_MAX: "1",
        NEXT_PUBLIC_SITE_URL: baseURL,
        BETTER_AUTH_SECRET: "e2e-only-secret-not-used-anywhere-else-0123456789",
        MAIL_OUTBOX_DIR: mailOutboxDir,
        UPLOAD_DIR: ".data/uploads-e2e",
        SMTP_HOST: "",
      },
    },
  ],
});
