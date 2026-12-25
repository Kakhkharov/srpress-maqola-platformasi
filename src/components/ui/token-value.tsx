"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Shows the value of a CSS custom property as computed by the browser. */
export function TokenValue({ name }: { name: string }) {
  const value = useSyncExternalStore(
    subscribe,
    () => getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
    () => "",
  );

  return (
    <code data-token={name} className="text-meta text-control-text">
      {value}
    </code>
  );
}
