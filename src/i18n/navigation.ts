import type { ComponentProps } from "react";
import { createElement } from "react";
import { useLocale } from "next-intl";
import { createNavigation } from "next-intl/navigation";
import { internalPath, localizePath } from "./paths";
import { routing } from "./routing";

const base = createNavigation(routing);

type Href = ComponentProps<typeof base.Link>["href"];

/** Rewrites an internal href to the locale's own address (see ./paths). */
function localizeHref<T extends Href>(locale: string, href: T): T {
  if (typeof href === "string") return localizePath(locale, href) as T;
  if (href && typeof href === "object" && typeof href.pathname === "string") {
    return { ...href, pathname: localizePath(locale, href.pathname) } as T;
  }
  return href;
}

/** next-intl's Link, with localised panel addresses (/uz/tahririyat instead of /uz/editor). */
export function Link(props: ComponentProps<typeof base.Link>) {
  const current = useLocale();
  const locale = props.locale ?? current;
  return createElement(base.Link, { ...props, href: localizeHref(locale, props.href) });
}

type RedirectArgs = Parameters<typeof base.redirect>[0];

export function redirect(args: RedirectArgs): never {
  return base.redirect({ ...args, href: localizeHref(args.locale, args.href) });
}

export function getPathname(args: Parameters<typeof base.getPathname>[0]) {
  return base.getPathname({ ...args, href: localizeHref(args.locale, args.href) });
}

/** The current page's internal path (the language switcher localises it for each locale). */
export function usePathname() {
  const pathname = base.usePathname();
  const locale = useLocale();
  return internalPath(locale, pathname) ?? pathname;
}

export const useRouter = base.useRouter;
