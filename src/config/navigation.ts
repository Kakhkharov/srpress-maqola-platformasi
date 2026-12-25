/**
 * Site navigation. Labels are message keys in the `Navigation` namespace of messages/*.json;
 * paths follow docs/SITE_MAP.md and are locale-free (the i18n Link adds the prefix).
 * Optional modules (blogs, events, subscription, advertising) are left out until approved.
 */
export const routes = {
  home: "/",
  about: "/aboutUs",
  journals: "/journals",
  currentIssues: "/currentIssues",
  specialIssues: "/special-issue",
  archive: "/archive",
  onlineFirst: "/onlineFirstArticles",
  articles: "/articles",
  editorialBoard: "/editorialBoard",
  reviewers: "/ourReviewers",
  search: "/search-article",
  articleStatus: "/ArticleStatus",
  contact: "/contactUs",
  login: "/login",
  registration: "/registration",
  forgotPassword: "/forgotPassword",
  account: "/account",
  accountProfile: "/account/profile",
  notifications: "/account/notifications",
  submissions: "/onlineSubmission/history",
  submitManuscript: "/submit-manuscript",
  editor: "/editor",
  reviewerApplications: "/editor/reviewers",
  reviewer: "/reviewer",
  production: "/production",
  admin: "/admin",
  submit: "/submit-your-research",
  becomeReviewer: "/becomeReviewer",
  services: "/product-and-services",
  policies: "/support-and-policies",
  authorGuidelines: "/author-guidelines",
  publicationEthics: "/publication-ethics",
  apc: "/apc",
  peerReview: "/peer-review-process-article",
  roleOfEditor: "/role-of-editor",
  roleOfReviewers: "/role-of-reviewers",
  roleOfAuthor: "/role-of-author",
  forReaders: "/for-readers",
  openAccess: "/open-access",
  copyright: "/copyright",
} as const;

export type RouteKey = keyof typeof routes;

export interface NavItem {
  /** Message key in the `Navigation` namespace. */
  label: RouteKey;
  href: string;
}

const item = (label: RouteKey): NavItem => ({ label, href: routes[label] });

/** Text links in the desktop header, left to right. */
export const headerLinks: NavItem[] = [item("about"), item("journals")];

/** Outlined pill button in the header. */
export const headerCta: NavItem = item("submit");

/** Icon links on the right of the header. */
export const headerIcons = {
  search: item("search"),
  contact: item("contact"),
  login: item("login"),
} as const;

/** Mobile menu order (matches the reference mobile menu). */
export const mobileMenuLinks: NavItem[] = [
  item("about"),
  item("journals"),
  item("submit"),
  item("search"),
  item("contact"),
  item("login"),
];

/** "Journals | Services | Policies" ribbon. */
export const ribbonLinks: NavItem[] = [item("journals"), item("services"), item("policies")];

/** Sub-navigation of the signed-in area. Labels are keys in `Navigation`. */
export const accountLinks = [
  { label: "dashboard", href: routes.account },
  { label: "submissions", href: routes.submissions },
  { label: "notifications", href: routes.notifications },
  { label: "accountProfile", href: routes.accountProfile },
] as const;

/** Extra tab for journal editors and administrators. */
export const editorLink = { label: "editor", href: routes.editor } as const;

/** Extra tab for administrators. */
export const adminLink = { label: "admin", href: routes.admin } as const;

/** Sections of the admin panel (labels are keys in Admin.nav). */
export const adminSections = [
  { label: "overview", href: routes.admin },
  { label: "users", href: `${routes.admin}/users` },
  { label: "journals", href: `${routes.admin}/journals` },
  { label: "content", href: `${routes.admin}/content` },
  { label: "messages", href: `${routes.admin}/messages` },
  { label: "settings", href: `${routes.admin}/settings` },
  { label: "audit", href: `${routes.admin}/audit` },
] as const;

/** Extra tab for production staff and chief editors. */
export const productionLink = { label: "production", href: routes.production } as const;

/** Extra tab for reviewers. */
export const reviewerLink = { label: "reviewer", href: routes.reviewer } as const;

export interface FooterColumn {
  /** Message key in the `Footer` namespace. */
  title: "journals" | "policies" | "services" | "connect";
  links: NavItem[];
}

/** Static footer columns. The "journals" column is filled from the content layer. */
export const footerColumns: FooterColumn[] = [
  {
    title: "policies",
    links: [
      item("authorGuidelines"),
      item("publicationEthics"),
      item("apc"),
      item("peerReview"),
      item("roleOfEditor"),
      item("roleOfReviewers"),
      item("roleOfAuthor"),
      item("forReaders"),
      item("openAccess"),
      item("copyright"),
    ],
  },
  {
    title: "services",
    links: [
      item("journals"),
      item("currentIssues"),
      item("specialIssues"),
      item("archive"),
      item("onlineFirst"),
      item("articles"),
      item("editorialBoard"),
      item("reviewers"),
    ],
  },
  {
    title: "connect",
    links: [item("contact"), item("submit"), item("becomeReviewer")],
  },
];
