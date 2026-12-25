import Image from "next/image";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

interface SiteLogoProps {
  /** Text colour of the site name. */
  tone?: "muted" | "brand";
  className?: string;
  onNavigate?: () => void;
}

/** Logo mark + site name, linking to the home page. Reference: 30 px mark, 18 px / 700 name. */
export function SiteLogo({ tone = "muted", className = "", onNavigate }: SiteLogoProps) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className={`flex shrink-0 items-center hover:no-underline ${className}`}
    >
      <Image
        src={siteConfig.logoMark.src}
        alt=""
        width={siteConfig.logoMark.width}
        height={siteConfig.logoMark.height}
        priority
      />
      <span
        className={`ml-2.5 text-logo leading-(--lh-title) font-bold ${
          tone === "brand" ? "text-brand" : "text-text-muted"
        }`}
      >
        {siteConfig.name}
      </span>
    </Link>
  );
}
