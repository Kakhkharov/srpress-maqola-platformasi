import { getLocale } from "next-intl/server";
import type { Locale } from "./routing";

/** The active locale, typed. */
export async function getActiveLocale(): Promise<Locale> {
  return (await getLocale()) as Locale;
}
