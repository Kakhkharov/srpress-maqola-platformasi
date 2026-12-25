import { Fragment } from "react";
import { getTranslations } from "next-intl/server";
import { ribbonLinks } from "@/config/navigation";
import { Link } from "@/i18n/navigation";

interface RibbonProps {
  className?: string;
  /** "strip": full-width green strip (home). "banner": light box on the corner of a page banner. */
  variant?: "strip" | "banner";
}

/**
 * "Journals | Services | Policies" links (docs/DESIGN_SYSTEM.md section 4).
 * Strip: 50 px, green gradient, 18.5 px brand links. Banner: 50 px light box, 16 px uppercase
 * links with 4 px letter spacing, bottom-right of the page banner.
 */
export async function Ribbon({ className = "", variant = "strip" }: RibbonProps) {
  const t = await getTranslations("Header");
  const nav = await getTranslations("Navigation");
  const look =
    variant === "banner"
      ? "bg-banner-overlay px-6 text-base font-medium tracking-banner uppercase"
      : "justify-center bg-(image:--gradient-ribbon) py-3.5 text-action font-medium tracking-ribbon md:text-ribbon";

  return (
    <nav
      aria-label={t("ribbon")}
      className={`flex h-(--ribbon-height) items-center gap-3.5 text-brand ${look} ${className}`}
    >
      {ribbonLinks.map((link, index) => (
        <Fragment key={link.href}>
          {index > 0 && <span aria-hidden="true">|</span>}
          <Link href={link.href} className="text-brand hover:text-hover hover:no-underline">
            {link.label === "journals" ? t("ribbonJournals") : nav(link.label)}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
