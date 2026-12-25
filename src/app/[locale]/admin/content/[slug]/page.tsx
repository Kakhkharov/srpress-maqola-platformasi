import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AdminForm, LocalizedFields } from "@/components/admin/admin-form";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { savePage } from "@/server/actions/admin";
import { requireAdmin } from "@/server/auth/admin";
import { getPageForAdmin } from "@/server/services/admin";

export const generateMetadata = adminMetadata;

export function generateStaticParams() {
  return [{ slug: "_" }];
}

type Props = PageProps<"/[locale]/admin/content/[slug]">;

const join = (values: Record<string, string[]> | undefined, separator: string) =>
  Object.fromEntries(
    routing.locales.map((locale) => [locale, (values?.[locale] ?? []).join(separator)]),
  );

async function PageBody({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const { user, locale } = await requireAdmin(`${routes.admin}/content/${slug}`);
  const page = await getPageForAdmin(user, slug);
  if (!page) notFound();
  const t = await getTranslations("Admin.content");
  return (
    <AdminShell user={user} current="content">
      <div className="flex flex-wrap gap-4">
        <Link href={`${routes.admin}/content`}>{t("back")}</Link>
        <Link href={`/${slug}`}>{t("viewPage")}</Link>
      </div>
      <Card title={page.title[locale]}>
        <AdminForm action={savePage} hidden={{ slug }} submit={t("save")}>
          <p className="text-text-soft">{t("pageHint")}</p>
          <LocalizedFields name="title" label={t("pageTitle")} values={page.title} />
          <LocalizedFields name="summary" label={t("summary")} values={page.summary} rows={3} />
          {page.sections.map((section, index) => (
            <fieldset key={section.id} className="flex flex-col gap-4 border-t border-divider pt-4">
              <legend className="font-medium">
                {t("section", { number: index + 1, heading: section.heading[locale] })}
              </legend>
              <input type="hidden" name="section" value={section.id} />
              <LocalizedFields
                name={`${section.id}.heading`}
                label={t("heading")}
                values={section.heading}
              />
              <LocalizedFields
                name={`${section.id}.paragraphs`}
                label={t("paragraphs")}
                values={join(section.paragraphs, "\n\n")}
                rows={8}
                hint={t("paragraphsHint")}
              />
              <LocalizedFields
                name={`${section.id}.list`}
                label={t("list")}
                values={join(section.list, "\n")}
                rows={4}
                required={false}
                hint={t("listHint")}
              />
            </fieldset>
          ))}
        </AdminForm>
      </Card>
    </AdminShell>
  );
}

export default function AdminPageEditor({ params }: Props) {
  return (
    <AdminFrame>
      <PageBody params={params} />
    </AdminFrame>
  );
}
