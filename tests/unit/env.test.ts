import { describe, expect, it } from "vitest";
import { parseEnv } from "@/config/env";

describe("parseEnv", () => {
  it("applies defaults", () => {
    expect(parseEnv({})).toEqual({
      NODE_ENV: "development",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      ENABLE_DEV_PAGES: false,
      DATABASE_POOL_MAX: 10,
      SMTP_PORT: 587,
      SMTP_SECURE: false,
      MAIL_FROM: "Maqola Platforma <no-reply@localhost>",
      MAIL_OUTBOX_DIR: ".data/mail",
      UPLOAD_DIR: ".data/uploads",
      DOI_PREFIX: "10.00000",
    });
  });

  it("requires a long auth secret", () => {
    expect(() => parseEnv({ BETTER_AUTH_SECRET: "short" })).toThrow(/Invalid environment/);
  });

  it("parses boolean strings", () => {
    expect(parseEnv({ ENABLE_DEV_PAGES: "true" }).ENABLE_DEV_PAGES).toBe(true);
  });

  it("rejects an invalid URL", () => {
    expect(() => parseEnv({ NEXT_PUBLIC_SITE_URL: "not a url" })).toThrow(
      /Invalid environment variables/,
    );
  });
});
