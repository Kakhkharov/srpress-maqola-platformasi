import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { internalPath, localizedAlias } from "./i18n/paths";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const locales: readonly string[] = routing.locales;

/**
 * Locale routing (next-intl, which also sends hreflang alternates in a Link header) plus a
 * canonical link: the page address without query string, so filtered and paged lists point
 * search engines at one URL.
 *
 * Localised panel addresses (src/i18n/paths.ts): "/uz/tahririyat" is served by the
 * "/uz/editor" page, and the old "/uz/editor" address redirects to "/uz/tahririyat".
 */
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, locale = "", ...rest] = pathname.split("/");
  if (locales.includes(locale)) {
    const path = `/${rest.join("/")}`;
    const alias = localizedAlias(locale, path);
    if (alias) {
      return NextResponse.redirect(new URL(`/${locale}${alias}${search}`, request.url), 308);
    }
    const internal = internalPath(locale, path);
    if (internal && internal !== path) {
      const response = NextResponse.rewrite(new URL(`/${locale}${internal}${search}`, request.url));
      response.headers.append("Link", `<${siteUrl}${pathname}>; rel="canonical"`);
      return response;
    }
  }
  const response = intl(request);
  if (!response.headers.get("location")) {
    response.headers.append("Link", `<${siteUrl}${pathname}>; rel="canonical"`);
  }
  return response;
}

export const config = {
  // Every path except API routes, Next.js internals and files with an extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
