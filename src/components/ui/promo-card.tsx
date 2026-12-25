import Image from "next/image";
import type { ReactNode } from "react";

interface PromoCardProps {
  title: string;
  image: { src: string; alt: string };
  children: ReactNode;
}

/**
 * Promo card (reference "CardA"): 120 px image on top, title, short text and an action
 * (form or link) supplied by the caller. Used for "Article status", "Become a reviewer".
 */
export function PromoCard({ title, image, children }: PromoCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card bg-surface">
      <div className="relative h-(--promo-image-height) w-full">
        <Image src={image.src} alt={image.alt} fill sizes="261px" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-(--card-padding) pt-4">
        <h3 className="mb-2 text-title font-medium text-text">{title}</h3>
        <div className="text-small text-text-soft">{children}</div>
      </div>
    </article>
  );
}
