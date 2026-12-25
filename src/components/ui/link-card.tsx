import Image from "next/image";
import { Link } from "@/i18n/navigation";

interface LinkCardProps {
  href: string;
  title: string;
  text: string;
  image?: string;
  headingLevel?: "h2" | "h3";
}

/**
 * Whole-card link (reference "CardA card_link"): optional 120 px image, title 16 / 500, text
 * 12.8 / 20. Used in the sidebar, the services and policies hubs and the journal info row.
 */
export function LinkCard({ href, title, text, image, headingLevel = "h3" }: LinkCardProps) {
  const Heading = headingLevel;
  return (
    <article className="h-full">
      <Link
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-card bg-surface text-text hover:no-underline focus-visible:outline-offset-4"
      >
        {image && (
          <div className="relative h-(--promo-image-height) w-full">
            <Image src={image} alt="" fill sizes="261px" className="object-cover" />
          </div>
        )}
        <div className="flex flex-1 flex-col p-(--card-padding) pt-4">
          <Heading className="mb-2 text-title font-medium text-text group-hover:text-brand">
            {title}
          </Heading>
          <p className="text-small text-text-soft">{text}</p>
        </div>
      </Link>
    </article>
  );
}
