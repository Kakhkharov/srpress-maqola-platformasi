import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["uz", "en", "ru"],
  defaultLocale: "uz",
  localePrefix: "always",
  // "/" always opens the default locale (uz); the browser language is not used.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
