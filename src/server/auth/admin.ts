import "server-only";
import { notFound } from "next/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { isAdmin } from "@/server/services/permissions";
import { requireUser } from "./session";

/** Signed-in administrator or a 404 (the admin panel does not reveal itself to others). */
export async function requireAdmin(path: string) {
  const locale = await getActiveLocale();
  const user = await requireUser(locale, path);
  if (!isAdmin(user)) notFound();
  return { user, locale };
}
