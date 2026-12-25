/**
 * Localised addresses of the private panels. Pages live under their internal (English) path in
 * src/app/[locale]/; in Uzbek they are served under the addresses below (the proxy rewrites them)
 * and every link, redirect and mail points at the Uzbek address. The old internal address under
 * /uz redirects to the Uzbek one, so links in mails sent earlier keep working.
 * English and Russian keep the internal paths.
 */
const uzPaths: Record<string, string> = {
  "/login": "/kirish",
  "/registration": "/royxatdan-otish",
  "/forgotPassword": "/parolni-tiklash",
  "/account": "/kabinet",
  "/account/profile": "/kabinet/profil",
  "/account/notifications": "/kabinet/xabarnomalar",
  "/submit-manuscript": "/qolyozma-yuborish",
  "/onlineSubmission/history": "/qolyozmalarim",
  "/becomeReviewer": "/taqrizchi-bolish",
  "/editor": "/tahririyat",
  "/editor/reviewers": "/tahririyat/taqrizchilar",
  "/reviewer": "/taqriz",
  "/production": "/nashr",
  "/admin": "/admin",
  "/admin/users": "/admin/foydalanuvchilar",
  "/admin/journals": "/admin/jurnallar",
  "/admin/content": "/admin/sayt-matnlari",
  "/admin/messages": "/admin/xabarlar",
  "/admin/settings": "/admin/sozlamalar",
  "/admin/audit": "/admin/audit-jurnali",
};

type Table = [from: string, to: string][];

const byLength = (table: Table) => table.toSorted(([a], [b]) => b.length - a.length);
const toLocalized: Record<string, Table> = { uz: byLength(Object.entries(uzPaths)) };
const toInternal: Record<string, Table> = {
  uz: byLength(Object.entries(uzPaths).map(([from, to]) => [to, from])),
};

/** Replaces the longest matching path prefix (whole segments only); null when none matches. */
function replacePrefix(table: Table | undefined, pathname: string): string | null {
  if (!table) return null;
  for (const [from, to] of table) {
    if (pathname === from || pathname.startsWith(`${from}/`))
      return to + pathname.slice(from.length);
  }
  return null;
}

/** Splits "/a/b?x=1#h" into the path and the rest. */
function split(href: string): [string, string] {
  const index = href.search(/[?#]/);
  return index === -1 ? [href, ""] : [href.slice(0, index), href.slice(index)];
}

/** The address of an internal, locale-free path in `locale` ("/editor/1" -> "/tahririyat/1"). */
export function localizePath(locale: string, href: string): string {
  const [pathname, rest] = split(href);
  return (replacePrefix(toLocalized[locale], pathname) ?? pathname) + rest;
}

/** The internal path of a localised, locale-free address, or null when it is not localised. */
export function internalPath(locale: string, pathname: string): string | null {
  return replacePrefix(toInternal[locale], pathname);
}

/** The localised address when `pathname` is an internal path that has one, else null. */
export function localizedAlias(locale: string, pathname: string): string | null {
  const localized = replacePrefix(toLocalized[locale], pathname);
  return localized && localized !== pathname ? localized : null;
}

/** "/uz/tahririyat/1": the full address of an internal path, with the locale prefix. */
export function localeHref(locale: string, href: string): string {
  return `/${locale}${localizePath(locale, href)}`;
}

/** Every localised panel address (robots.txt keeps them out of search engines). */
export function localizedPanelPaths(): { locale: string; path: string }[] {
  return Object.entries(toLocalized).flatMap(([locale, table]) =>
    table.filter(([from, to]) => from !== to).map(([, path]) => ({ locale, path })),
  );
}
