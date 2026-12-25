import { describe, expect, it } from "vitest";
import { internalPath, localeHref, localizedAlias, localizePath } from "@/i18n/paths";

describe("localised panel addresses", () => {
  it("Uzbek gets Uzbek addresses, keeping ids, queries and fragments", () => {
    expect(localizePath("uz", "/admin/journals")).toBe("/admin/jurnallar");
    expect(localizePath("uz", "/editor/reviewers")).toBe("/tahririyat/taqrizchilar");
    expect(localizePath("uz", "/editor/abc123")).toBe("/tahririyat/abc123");
    expect(localizePath("uz", "/onlineSubmission/history/x1?submitted=1")).toBe(
      "/qolyozmalarim/x1?submitted=1",
    );
    expect(localeHref("uz", "/account/notifications#n")).toBe("/uz/kabinet/xabarnomalar#n");
  });

  it("English, Russian and public pages keep their paths", () => {
    expect(localizePath("en", "/admin/journals")).toBe("/admin/journals");
    expect(localizePath("ru", "/editor/abc")).toBe("/editor/abc");
    expect(localizePath("uz", "/editorialBoard")).toBe("/editorialBoard");
    expect(localizePath("uz", "/journals")).toBe("/journals");
  });

  it("maps addresses back to pages, and old addresses to new ones", () => {
    expect(internalPath("uz", "/tahririyat/taqrizchilar")).toBe("/editor/reviewers");
    expect(internalPath("uz", "/qolyozmalarim/x1")).toBe("/onlineSubmission/history/x1");
    expect(internalPath("uz", "/journals")).toBeNull();
    expect(internalPath("en", "/tahririyat")).toBeNull();
    expect(localizedAlias("uz", "/editor/x")).toBe("/tahririyat/x");
    expect(localizedAlias("uz", "/admin")).toBeNull();
    expect(localizedAlias("uz", "/tahririyat")).toBeNull();
    expect(localizedAlias("en", "/editor")).toBeNull();
  });
});
