import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { PageToc, StaticContent } from "@/components/page/static-content";
import { getActiveLocale } from "@/i18n/locale";
import { getPage, listPageSlugs } from "@/server/content";

/** Static and policy pages from the content layer (about, guidelines, ethics, APC, …). */
export async function generateStaticParams() {
  return (await listPageSlugs()).map((page) => ({ page }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[page]">): Promise<Metadata> {
  const { page: slug } = await params;
  const page = await getPage(await getActiveLocale(), slug);
  return page ? { title: page.title, description: page.summary } : {};
}

export default async function StaticPage({ params }: PageProps<"/[locale]/[page]">) {
  const { page: slug } = await params;
  const page = await getPage(await getActiveLocale(), slug);
  if (!page) notFound();

  return (
    <>
      <PageBanner title={page.title} summary={page.summary} image={page.banner} />
      <PageLayout sidebar={<PageToc page={page} />}>
        <StaticContent page={page} />
      </PageLayout>
    </>
  );
}
