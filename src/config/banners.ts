/**
 * Banner images of list and hub pages. Placeholder illustrations in public/samples; the owner
 * replaces them with real photos later. Static and policy pages take their banner from the
 * content layer.
 */
export const pageBanners = {
  journals: "/samples/banner-journals.svg",
  currentIssues: "/samples/banner-journals.svg",
  specialIssues: "/samples/banner-journals.svg",
  archive: "/samples/banner-archive.svg",
  onlineFirst: "/samples/banner-archive.svg",
  articles: "/samples/banner-archive.svg",
  editorialBoard: "/samples/banner-about.svg",
  reviewers: "/samples/banner-about.svg",
  search: "/samples/banner-guidelines.svg",
  articleStatus: "/samples/banner-guidelines.svg",
  contact: "/samples/banner-contact.svg",
  login: "/samples/banner-contact.svg",
  account: "/samples/banner-about.svg",
  submit: "/samples/banner-guidelines.svg",
  becomeReviewer: "/samples/banner-about.svg",
  services: "/samples/banner-services.svg",
  policies: "/samples/banner-policy.svg",
} as const;

export type BannerKey = keyof typeof pageBanners;

/** Promo cards in the right-hand sidebar of list and static pages. */
export const sidebarCards = [
  { key: "publish", href: "/submit-your-research", image: "/samples/promo-publish.svg" },
  { key: "reviewer", href: "/becomeReviewer", image: "/samples/promo-reviewer.svg" },
  { key: "openAccess", href: "/open-access", image: "/samples/promo-open-access.svg" },
  { key: "services", href: "/product-and-services", image: "/samples/promo-services.svg" },
  { key: "policies", href: "/support-and-policies", image: "/samples/promo-policies.svg" },
] as const;
