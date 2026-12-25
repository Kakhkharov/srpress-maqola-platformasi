import { getTranslations } from "next-intl/server";
import { headerCta, headerIcons, headerLinks, mobileMenuLinks } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/button";
import { PhoneIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { MobileMenu } from "./mobile-menu";
import { SiteLogo } from "./site-logo";

const iconLinkClass =
  "flex items-center border-r border-header-divider py-2.5 pr-5 pl-0 text-text-muted transition-colors duration-(--duration-fast) hover:text-hover-accent hover:no-underline max-sm:pt-3.5 max-sm:pr-1.5 max-sm:border-header-divider/20";

/**
 * Fixed 80 px header (docs/DESIGN_SYSTEM.md section 4).
 * Desktop (>= 1025 px): logo, text links, outlined pill, language links, three icons.
 * Up to 1024 px: burger + logo + icons; the links move into the mobile menu.
 */
export async function SiteHeader() {
  const t = await getTranslations("Header");
  const nav = await getTranslations("Navigation");

  const menuLinks = mobileMenuLinks.map((link) => ({ href: link.href, label: nav(link.label) }));

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 bg-surface px-4 py-2 text-base focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t("skipToContent")}
      </a>
      <header className="fixed inset-x-0 top-0 z-30 bg-surface">
        <div className="mx-auto flex h-header max-w-shell items-center p-(--header-padding-mobile) max-sm:pr-4 lg:p-(--header-padding)">
          <MobileMenu
            links={menuLinks}
            labels={{
              open: t("openMenu"),
              close: t("closeMenu"),
              menu: t("menu"),
            }}
          />
          <SiteLogo className="sm:mr-7.5 lg:mr-0" />

          <nav aria-label={t("mainNav")} className="hidden items-center lg:flex">
            {headerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="ml-(--nav-gap) text-base leading-(--lh-button) font-medium text-text-muted transition-colors duration-(--duration-fast) hover:text-hover hover:no-underline"
              >
                {nav(link.label)}
              </Link>
            ))}
          </nav>

          <span className="flex-1" />

          <div className="mx-(--nav-gap) hidden lg:block">
            <ButtonLink href={headerCta.href} variant="pill">
              {nav(headerCta.label)}
            </ButtonLink>
          </div>

          <div className="hidden border-r border-header-divider py-2.5 pr-5 lg:block">
            <LocaleSwitcher compact />
          </div>

          <Link href={headerIcons.search.href} className={`ml-5 max-sm:ml-3 ${iconLinkClass}`}>
            <SearchIcon />
            <span className="sr-only">{nav(headerIcons.search.label)}</span>
          </Link>
          <Link href={headerIcons.contact.href} className={`ml-5 max-sm:ml-3 ${iconLinkClass}`}>
            <PhoneIcon />
            <span className="sr-only">{nav(headerIcons.contact.label)}</span>
          </Link>
          <Link
            href={headerIcons.login.href}
            className="ml-5 flex items-center pt-1 text-text-muted transition-colors duration-(--duration-fast) hover:text-hover-accent hover:no-underline max-sm:ml-3"
          >
            <UserIcon />
            <span className="sr-only">{nav(headerIcons.login.label)}</span>
          </Link>
        </div>
      </header>
      <div aria-hidden="true" className="h-header" />
    </>
  );
}
