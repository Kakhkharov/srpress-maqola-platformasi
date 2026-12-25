import { getTranslations } from "next-intl/server";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { requireAdmin } from "@/server/auth/admin";
import { listJournalsForAdmin } from "@/server/services/admin";

export const generateMetadata = adminMetadata;

async function JournalsBody() {
  const { user, locale } = await requireAdmin(`${routes.admin}/journals`);
  const t = await getTranslations("Admin.journals");
  const journals = (await listJournalsForAdmin(user))!;
  return (
    <AdminShell user={user} current="journals">
      <Card title={t("title")}>
        <p className="text-text-soft">{t("intro")}</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-button">
            <caption className="sr-only">{t("title")}</caption>
            <thead>
              <tr className="border-b border-border-light">
                {(["title", "shortName", "articles", "submissions", "members"] as const).map(
                  (column) => (
                    <th key={column} scope="col" className="px-3 py-3 font-medium">
                      {t(`columns.${column}`)}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {journals.map((journal) => (
                <tr key={journal.id} className="border-b border-border-light last:border-b-0">
                  <th scope="row" className="px-3 py-3 font-normal">
                    <Link href={`${routes.admin}/journals/${journal.slug}`}>
                      {(journal.title as Record<Locale, string>)[locale]}
                    </Link>
                  </th>
                  <td className="px-3 py-3">{journal.shortName}</td>
                  <td className="px-3 py-3">{journal._count.articles}</td>
                  <td className="px-3 py-3">{journal._count.submissions}</td>
                  <td className="px-3 py-3">{journal._count.members}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AdminShell>
  );
}

export default function AdminJournalsPage() {
  return (
    <AdminFrame>
      <JournalsBody />
    </AdminFrame>
  );
}
