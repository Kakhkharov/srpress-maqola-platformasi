import { getTranslations } from "next-intl/server";

/** Result keys a reviewer action may redirect with (?done=…), shown after the page reloads. */
export const doneKeys = [
  "applied",
  "approved",
  "rejected",
  "cancelled",
  "accepted",
  "declined",
  "submitted",
] as const;
export type DoneKey = (typeof doneKeys)[number];

export async function DoneNotice({ value }: { value: string | string[] | undefined }) {
  const key = doneKeys.find((item) => item === value);
  if (!key) return null;
  const t = await getTranslations("Reviews.done");
  return (
    <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
      {t(key)}
    </p>
  );
}
