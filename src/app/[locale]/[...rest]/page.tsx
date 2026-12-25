import { notFound } from "next/navigation";

/** Unknown paths inside a locale render the localized not-found page (with header and footer). */
export default function CatchAllPage() {
  notFound();
}
