"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { SiteLogo } from "./site-logo";

interface MobileMenuProps {
  links: { href: string; label: string }[];
  labels: { open: string; close: string; menu: string };
}

/**
 * Burger button and slide-in menu for widths up to 1024 px.
 * Accessible dialog: focus moves into the panel, Tab is trapped, Escape closes,
 * focus returns to the burger button, page scroll is locked while open.
 */
export function MobileMenu({ links, labels }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      panel ? [...panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")] : [];
    focusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onResize = () => {
      if (window.matchMedia("(min-width: 1025px)").matches) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    const button = buttonRef.current;
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      button?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={labels.open}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
        className="mr-3.5 flex size-6 shrink-0 items-center justify-center text-text-muted lg:hidden"
      >
        <MenuIcon size={24} />
      </button>

      <aside
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        className={`fixed inset-0 z-40 flex flex-col overflow-y-auto border-l border-border-light bg-surface shadow-menu transition-[translate,visibility] duration-(--duration-panel) ease-in-out lg:hidden ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-light px-4">
          <SiteLogo tone="brand" onNavigate={close} />
          <button
            type="button"
            aria-label={labels.close}
            onClick={close}
            className="flex size-6 items-center justify-center text-text"
          >
            <CloseIcon size={18} />
          </button>
        </div>
        <nav aria-label={labels.menu} className="px-4 pt-4 pb-8">
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className="flex h-(--menu-item-height) items-center pl-4 text-base leading-(--lh-title) text-text hover:text-hover-accent hover:no-underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 pl-4">
            <LocaleSwitcher />
          </div>
        </nav>
      </aside>
    </>
  );
}
