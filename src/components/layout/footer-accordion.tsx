"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { ChevronDownIcon } from "@/components/ui/icons";

export interface FooterSection {
  id: string;
  title: string;
  links: { href: string; label: string }[];
}

/**
 * Footer link columns. From 1025 px: four static columns. Up to 1024 px: accordion
 * (one section open at a time, 0.48 s height animation as on the reference).
 */
export function FooterAccordion({ sections }: { sections: FooterSection[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      {sections.map((section) => {
        const open = openId === section.id;
        const contentId = `footer-${section.id}`;
        return (
          <li key={section.id} className="border-b border-border-light lg:border-b-0">
            <h2 className="text-base leading-(--lh-title) font-medium text-text">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={contentId}
                onClick={() => setOpenId(open ? null : section.id)}
                className="flex w-full items-center justify-between py-8 pl-6 text-left lg:hidden"
              >
                <span>{section.title}</span>
                <ChevronDownIcon
                  className={`mr-6 transition-transform duration-(--duration-accordion) ease-(--ease-accordion) ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>
              <span className="hidden h-6 items-center pl-6 lg:flex">{section.title}</span>
            </h2>
            <div
              id={contentId}
              className={`grid transition-[grid-template-rows,visibility] duration-(--duration-accordion) ease-(--ease-accordion) lg:visible lg:mt-6 lg:grid-rows-[1fr] lg:bg-transparent ${
                open ? "visible grid-rows-[1fr] bg-surface-muted" : "invisible grid-rows-[0fr]"
              }`}
            >
              <ul className="overflow-hidden px-6 lg:pt-6">
                {section.links.map((link, index) => (
                  <li
                    key={link.href}
                    className={`mb-4 ${index === 0 ? "max-lg:mt-6" : ""} last:max-lg:mb-6`}
                  >
                    <Link
                      href={link.href}
                      className="text-footer-link text-text-muted transition-colors duration-(--duration-fast) hover:text-hover-accent hover:no-underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </>
  );
}
