import { getFormatter, getTranslations } from "next-intl/server";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { adminSections, routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { requireAdmin } from "@/server/auth/admin";
import { adminOverview } from "@/server/services/admin";

export const generateMetadata = adminMetadata;

async function OverviewBody() {
  const { user } = await requireAdmin(routes.admin);
  const t = await getTranslations("Admin");
  const format = await getFormatter();
  const counts = (await adminOverview(user))!;
  const stats = [
    ["users", counts.users],
    ["admins", counts.admins],
    ["blocked", counts.blocked],
    ["submissions", counts.submissions],
    ["open", counts.open],
    ["articles", counts.articles],
    ["messages", counts.messages],
  ] as const;
  return (
    <AdminShell user={user} current="overview">
      <Card title={t("overview.title")}>
        <p className="text-text-soft">{t("overview.intro")}</p>
        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([key, value]) => (
            <div key={key} className="flex flex-col rounded-card border border-border-light p-4">
              <dt className="order-2 text-meta text-text-muted">{t(`overview.${key}`)}</dt>
              <dd className="order-1 text-section font-medium">{format.number(value)}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card title={t("overview.sections")}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {adminSections.slice(1).map((section) => (
            <li key={section.href} className="flex flex-col gap-1">
              <Link href={section.href} className="font-medium">
                {t(`nav.${section.label}`)}
              </Link>
              <span className="text-meta text-text-muted">
                {t(`overview.about.${section.label}`)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </AdminShell>
  );
}

export default function AdminPage() {
  return (
    <AdminFrame>
      <OverviewBody />
    </AdminFrame>
  );
}
