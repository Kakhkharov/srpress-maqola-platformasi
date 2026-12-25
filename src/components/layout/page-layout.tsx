import type { ReactNode } from "react";
import { PageSidebar } from "./page-sidebar";

interface PageLayoutProps {
  children: ReactNode;
  /** Replaces the default promo sidebar (for example a page table of contents). */
  sidebar?: ReactNode;
}

/**
 * Two-column page body (reference "Main_container"): 848 px main column and a 261 px sidebar,
 * 32 px apart, 48 px above and 50 px below. The sidebar drops under the content below 1025 px.
 */
export async function PageLayout({ children, sidebar }: PageLayoutProps) {
  return (
    <div className="container-page mx-auto grid gap-x-8 gap-y-7.5 py-(--section-padding-y) lg:grid-cols-[minmax(0,1fr)_var(--sidebar-width)]">
      <div className="flex min-w-0 flex-col gap-7.5">{children}</div>
      {sidebar ?? <PageSidebar />}
    </div>
  );
}
