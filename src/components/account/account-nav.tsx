import { useTranslations } from "next-intl";
import {
  accountLinks,
  adminLink,
  editorLink,
  productionLink,
  reviewerLink,
} from "@/config/navigation";
import { Link } from "@/i18n/navigation";

type Section =
  | (typeof accountLinks)[number]["label"]
  | typeof editorLink.label
  | typeof reviewerLink.label
  | typeof productionLink.label
  | typeof adminLink.label;

/** Sub-navigation of the signed-in area; the current section is marked with aria-current. */
export function AccountNav({
  unread,
  current,
  editor = false,
  reviewer = false,
  production = false,
  admin = false,
}: {
  unread: number;
  current: Section;
  /** Shows the "Editorial office" tab (journal editors and administrators). */
  editor?: boolean;
  /** Shows the "My reviews" tab (journal reviewers). */
  reviewer?: boolean;
  /** Shows the "Production" tab. */
  production?: boolean;
  /** Shows the "Administration" tab. */
  admin?: boolean;
}) {
  const links = [
    ...accountLinks,
    ...(reviewer ? [reviewerLink] : []),
    ...(editor ? [editorLink] : []),
    ...(production ? [productionLink] : []),
    ...(admin ? [adminLink] : []),
  ];
  const t = useTranslations("Navigation");
  const label = useTranslations("Dashboard");
  return (
    <nav aria-label={label("label")} className="rounded-card bg-surface px-6">
      <ul className="flex flex-wrap gap-x-6">
        {links.map((link) => {
          const active = link.label === current;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px flex items-center gap-2 border-b-2 py-4 text-base font-medium hover:no-underline ${active ? "border-accent text-text" : "border-transparent text-text-muted hover:text-text"}`}
              >
                {t(link.label)}
                {link.label === "notifications" && unread > 0 && (
                  <span className="rounded-pill bg-accent px-2 text-meta text-surface">
                    {unread}
                    <span className="sr-only"> {label("unreadCount", { count: unread })}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
