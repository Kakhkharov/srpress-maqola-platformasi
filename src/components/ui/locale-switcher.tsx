"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/**
 * Links to the current page in every locale. `compact` shows two-letter codes (header);
 * the full language name stays available to screen readers.
 */
export function LocaleSwitcher({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("LocaleSwitcher");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")} className="flex items-center gap-3 text-meta">
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          hrefLang={locale}
          lang={locale}
          aria-current={locale === current ? "true" : undefined}
          className={`hover:no-underline ${
            locale === current ? "font-bold text-text" : "text-text-muted hover:text-hover"
          }`}
        >
          {compact ? (
            <>
              <span className="uppercase">{locale}</span>
              <span className="sr-only"> – {t(locale)}</span>
            </>
          ) : (
            t(locale)
          )}
        </Link>
      ))}
    </nav>
  );
}
