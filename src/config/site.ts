/**
 * Site identity. The only place the platform name and logo are defined.
 * Placeholder values — the owner will supply the final name and logo later.
 */
export const siteConfig = {
  name: "Maqola Platforma",
  shortName: "Maqola",
  /** Square logo mark shown next to the name (header, mobile menu, footer). */
  logoMark: {
    src: "/logo-mark.svg",
    width: 30,
    height: 30,
  },
} as const;

export type SiteConfig = typeof siteConfig;
