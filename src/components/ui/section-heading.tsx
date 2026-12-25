import { Link } from "@/i18n/navigation";
import { ChevronRightIcon } from "./icons";

interface SectionHeadingProps {
  id?: string;
  title: string;
  viewAll?: { href: string; label: string };
}

/** Section title (32 / 500) with an optional orange "View all (n)" link (14 / 500). */
export function SectionHeading({ id, title, viewAll }: SectionHeadingProps) {
  return (
    <div className="mb-8 flex flex-wrap items-baseline gap-x-6 gap-y-2">
      <h2 id={id} className="text-section leading-11 font-medium text-text">
        {title}
      </h2>
      {viewAll && (
        <Link
          href={viewAll.href}
          className="inline-flex items-center gap-1 text-action leading-(--lh-button) font-medium text-accent-text hover:text-accent-text"
        >
          {viewAll.label}
          <ChevronRightIcon size={14} />
        </Link>
      )}
    </div>
  );
}
