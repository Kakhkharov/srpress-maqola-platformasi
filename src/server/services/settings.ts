import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { routing } from "@/i18n/routing";
import type { Localized } from "@/server/content/types";
import { getDb } from "@/server/db";

/**
 * Site settings edited in the admin panel. Read through a "use cache" function tagged
 * "settings"; the save action calls updateTag("settings").
 */
export interface SeoSettings {
  /** Meta description per language; empty = the default text from messages. */
  description: Localized;
  /** Meta keywords per language (comma separated). */
  keywords: Localized;
  /** Content of the google-site-verification meta tag. */
  googleVerification: string;
  /** Content of the yandex-verification meta tag. */
  yandexVerification: string;
}

const emptyLocalized = () =>
  Object.fromEntries(routing.locales.map((locale) => [locale, ""])) as Localized;

export const defaultSeo = (): SeoSettings => ({
  description: emptyLocalized(),
  keywords: emptyLocalized(),
  googleVerification: "",
  yandexVerification: "",
});

export async function getSeoSettings(): Promise<SeoSettings> {
  "use cache";
  if (!process.env.VITEST) {
    cacheTag("settings");
    cacheLife("hours");
  }
  const row = await getDb().siteSetting.findUnique({ where: { key: "seo" } });
  const value = (row?.value ?? {}) as Partial<SeoSettings>;
  const base = defaultSeo();
  return {
    description: { ...base.description, ...value.description },
    keywords: { ...base.keywords, ...value.keywords },
    googleVerification: value.googleVerification ?? "",
    yandexVerification: value.yandexVerification ?? "",
  };
}

export async function saveSeoSettings(value: SeoSettings) {
  const json = value as unknown as Prisma.InputJsonValue;
  await getDb().siteSetting.upsert({
    where: { key: "seo" },
    create: { key: "seo", value: json },
    update: { value: json },
  });
}
