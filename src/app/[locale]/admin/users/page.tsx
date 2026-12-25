import { getFormatter, getTranslations } from "next-intl/server";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { TextField } from "@/components/forms/field";
import { buttonClasses } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { requireAdmin } from "@/server/auth/admin";
import { listUsers } from "@/server/services/admin";
import { localeHref } from "@/i18n/paths";

export const generateMetadata = adminMetadata;

type Props = PageProps<"/[locale]/admin/users">;
const path = `${routes.admin}/users`;
const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

async function UsersBody({ searchParams }: Pick<Props, "searchParams">) {
  const { user, locale } = await requireAdmin(path);
  const params = await searchParams;
  const q = one(params.q).slice(0, 100);
  const page = Math.max(1, Number.parseInt(one(params.page), 10) || 1);
  const t = await getTranslations("Admin.users");
  const roles = await getTranslations("Account.profile");
  const format = await getFormatter();
  const result = (await listUsers(user, q, page))!;
  return (
    <AdminShell user={user} current="users">
      <Card title={t("title")}>
        <form
          role="search"
          action={localeHref(locale, path)}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="min-w-64 flex-1">
            <TextField
              id="admin-user-q"
              name="q"
              type="search"
              label={t("search")}
              defaultValue={q}
              maxLength={100}
            />
          </div>
          <button type="submit" className={buttonClasses.pill}>
            {t("find")}
          </button>
        </form>
        <p className="text-text-soft" role="status">
          {t("count", { count: result.total })}
        </p>
        {result.rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-button">
              <caption className="sr-only">{t("title")}</caption>
              <thead>
                <tr className="border-b border-border-light">
                  {(["name", "email", "institution", "roles", "state", "created"] as const).map(
                    (column) => (
                      <th key={column} scope="col" className="px-3 py-3 font-medium">
                        {t(`columns.${column}`)}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.id} className="border-b border-border-light last:border-b-0">
                    <th scope="row" className="px-3 py-3 font-normal">
                      <Link href={`${path}/${row.id}`}>{row.name}</Link>
                    </th>
                    <td className="px-3 py-3">{row.email}</td>
                    <td className="px-3 py-3">{row.institution}</td>
                    <td className="px-3 py-3">
                      {[
                        ...(row.role === "ADMIN" ? [roles("roleAdmin")] : []),
                        ...row.memberships.map(
                          (m) => `${roles(`journalRoles.${m.role}`)} · ${m.journal.shortName}`,
                        ),
                      ].join(", ") || "—"}
                    </td>
                    <td className="px-3 py-3">
                      {row.blockedAt
                        ? t("blocked")
                        : row.emailVerified
                          ? t("active")
                          : t("unverified")}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {format.dateTime(row.createdAt, { dateStyle: "medium" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={page}
          pageCount={result.pages}
          path={path}
          params={{ q: q || undefined }}
        />
      </Card>
    </AdminShell>
  );
}

export default function AdminUsersPage({ searchParams }: Props) {
  return (
    <AdminFrame>
      <UsersBody searchParams={searchParams} />
    </AdminFrame>
  );
}
