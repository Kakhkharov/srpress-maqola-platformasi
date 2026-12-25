"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

/** Interactive button samples for the token page: every button works and reports clicks. */
export function ButtonDemo() {
  const t = useTranslations("DevTokens");
  const [count, setCount] = useState(0);
  const increment = () => setCount((value) => value + 1);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="btn" onClick={increment}>
          {t("buttonDefault")}
        </button>
        <button
          type="button"
          onClick={increment}
          className="btn rounded-pill border-accent bg-accent font-medium text-surface"
        >
          {t("buttonCta")}
        </button>
        <button
          type="button"
          onClick={increment}
          className="btn rounded-pill border-brand font-medium text-brand"
        >
          {t("buttonCtaOutline")}
        </button>
      </div>
      <p role="status" className="text-meta text-text-muted">
        {t("buttonClicked", { count })}
      </p>
    </div>
  );
}
