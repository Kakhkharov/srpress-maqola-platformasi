import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";
import type { HeroSlideView } from "@/server/content";
import { Carousel } from "./carousel";

/**
 * Home hero (reference "customCarousel"): 524 px, light gradient background, illustration on the
 * left ~60 %, title 33 / 700 brand-deep, text and two CTA pills on the right.
 */
export async function Hero({ slides }: { slides: HeroSlideView[] }) {
  const t = await getTranslations("Home");
  const total = slides.length;

  return (
    <div className="bg-(image:--gradient-hero)">
      <Carousel
        label={t("heroLabel")}
        labels={{
          previous: t("previous"),
          next: t("next"),
          goTo: slides.map((_, index) => t("goTo", { number: index + 1 })),
          slideOf: slides.map((_, index) => t("slideOf", { number: index + 1, total })),
        }}
        slides={slides.map((slide, index) => ({
          id: slide.id,
          content: (
            <div className="grid min-h-(--hero-height) lg:grid-cols-[3fr_2fr]">
              <div className="relative min-h-60">
                <Image
                  src={slide.image}
                  alt=""
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1025px) 60vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-center gap-5 px-8 pt-8 pb-16 lg:px-10">
                {index === 0 ? (
                  <h1 className="text-hero-slide font-bold text-brand-deep">{slide.title}</h1>
                ) : (
                  <h2 className="text-hero-slide font-bold text-brand-deep">{slide.title}</h2>
                )}
                <p className="text-base text-brand-deep">{slide.text}</p>
                <div className="mt-3 flex flex-col items-start gap-4">
                  <ButtonLink href={slide.primary.href} variant="cta-orange">
                    {slide.primary.label}
                  </ButtonLink>
                  {slide.secondary && (
                    <ButtonLink href={slide.secondary.href} variant="cta-teal">
                      {slide.secondary.label}
                    </ButtonLink>
                  )}
                </div>
              </div>
            </div>
          ),
        }))}
      />
    </div>
  );
}
