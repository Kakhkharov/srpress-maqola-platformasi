"use client";

import { useState } from "react";

/** Copies the current page address. */
export function CopyLinkButton({ label, done }: { label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
      }}
      className="flex h-10 w-full items-center justify-center rounded-pill border border-navy text-base text-navy hover:bg-surface-muted"
    >
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}
