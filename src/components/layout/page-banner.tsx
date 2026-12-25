import Image from "next/image";
import { Ribbon } from "./ribbon";

interface PageBannerProps {
  title: string;
  image: string;
  /** Optional one-line summary under the title. */
  summary?: string;
}

/**
 * Page banner (reference list and policy pages): 330 px image, page title in a light box on the
 * left, "Journals | Services | Policies" box in the bottom-right corner.
 */
export function PageBanner({ title, image, summary }: PageBannerProps) {
  return (
    <div className="relative isolate flex min-h-(--banner-height) flex-col justify-between overflow-hidden">
      <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
      <div className="container-page mx-auto flex flex-1 items-center py-10">
        <div className="max-w-(--main-column) bg-banner-overlay px-5 py-3">
          <h1 className="text-banner font-medium text-text">{title}</h1>
          {summary && <p className="mt-2 text-base text-text-soft">{summary}</p>}
        </div>
      </div>
      <Ribbon
        variant="banner"
        className="self-end max-sm:w-full max-sm:justify-center max-sm:px-2 max-sm:text-action max-sm:tracking-ribbon"
      />
    </div>
  );
}
