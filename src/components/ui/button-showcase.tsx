"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button, type ButtonVariant } from "./button";

const variants: { variant: ButtonVariant; label: string }[] = [
  { variant: "default", label: "Default" },
  { variant: "pill", label: "Pill" },
  { variant: "cta-orange", label: "CTA orange" },
  { variant: "cta-teal", label: "CTA teal" },
];

/** Every button variant; clicking one reports it, so each control visibly works. */
export function ButtonShowcase() {
  const t = useTranslations("DevComponents");
  const [last, setLast] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        {variants.map(({ variant, label }) => (
          <Button key={variant} variant={variant} onClick={() => setLast(label)}>
            {label}
          </Button>
        ))}
        <Button disabled>Disabled</Button>
      </div>
      <p role="status" className="text-meta text-text-muted">
        {t("clicked", { name: last ?? t("none") })}
      </p>
    </div>
  );
}
