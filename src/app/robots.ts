import type { MetadataRoute } from "next";
import { env } from "@/config/env";
import { routes } from "@/config/navigation";
import { localizedPanelPaths } from "@/i18n/paths";

/** Public pages are open to crawlers; accounts, editorial work, admin and APIs are not. */
export default function robots(): MetadataRoute.Robots {
  const site = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const privatePaths = [
    routes.account,
    routes.submitManuscript,
    "/onlineSubmission",
    routes.editor,
    routes.reviewer,
    routes.production,
    routes.admin,
    "/dev",
    routes.login,
    routes.registration,
    routes.forgotPassword,
    // Uzbek addresses of the same pages (/uz/tahririyat …).
    ...localizedPanelPaths().map(({ path }) => path),
  ];
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // "$" and "/" keep /editor from also matching /editorialBoard.
      disallow: ["/api/", ...privatePaths.flatMap((path) => [`/*${path}$`, `/*${path}/`])],
    },
    sitemap: `${site}/sitemap.xml`,
  };
}
