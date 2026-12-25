"use client";

import { useState, type ReactNode } from "react";
import { ChevronRightIcon } from "@/components/ui/icons";

interface CarouselProps {
  label: string;
  slides: { id: string; content: ReactNode }[];
  labels: { previous: string; next: string; goTo: string[]; slideOf: string[] };
}

/**
 * Accessible carousel without autoplay (WAI-ARIA carousel pattern): previous / next buttons,
 * dot buttons, inactive slides are hidden from everyone.
 */
export function Carousel({ label, slides, labels }: CarouselProps) {
  const [active, setActive] = useState(0);
  const count = slides.length;
  const go = (index: number) => setActive((index + count) % count);

  return (
    <section aria-roledescription="carousel" aria-label={label} className="relative">
      <div aria-live="polite">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={labels.slideOf[index]}
            hidden={index !== active}
          >
            {slide.content}
          </div>
        ))}
      </div>
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(active - 1)}
            aria-label={labels.previous}
            className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 rotate-180 items-center justify-center rounded-pill bg-banner-overlay text-text hover:text-brand"
          >
            <ChevronRightIcon size={20} />
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            aria-label={labels.next}
            className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-pill bg-banner-overlay text-text hover:text-brand"
          >
            <ChevronRightIcon size={20} />
          </button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => go(index)}
                aria-label={labels.goTo[index]}
                aria-current={index === active ? "true" : undefined}
                className="flex size-6 items-center justify-center"
              >
                <span
                  className={`block size-2.5 rounded-pill ${index === active ? "bg-brand" : "bg-border"}`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
