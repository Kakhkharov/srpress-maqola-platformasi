import { getFormatter, getTranslations } from "next-intl/server";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { SelectField, TextField } from "@/components/forms/field";
import { buttonClasses } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { routes } from "@/config/navigation";
import { requireAdmin } from "@/server/auth/admin";
import { listAuditLog } from "@/server/services/admin";
import { localeHref } from "@/i18n/paths";

export const generateMetadata = adminMetadata;

type Props = PageProps<"/[locale]/admin/audit">;
const path = `${routes.admin}/audit`;
const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

async function AuditBody({ searchParams }: Pick<Props, "searchParams">) {
  const { user, locale } = await requireAdmin(path);
  const params = await searchParams;
  const action = one(params.action).slice(0, 100);
  const actor = one(params.actor).slice(0, 200);
  const page = Math.max(1, Number.parseInt(one(params.page), 10) || 1);
  const t = await getTranslations("Admin.audit");
  const format = await getFormatter();
  const result = (await listAuditLog(user, { action, actor }, page))!;
  const label = (value: string) =>
    t.has(`actions.${value}`) ? t(`actions.${value}` as "actions.admin.user.block") : value;
  return (
    <AdminShell user={user} current="audit">
      <Card title={t("title")}>
        <p className="text-text-soft">{t("intro")}</p>
        <form
          role="search"
          action={localeHref(locale, path)}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="min-w-56">
            <SelectField id="audit-action" name="action" label={t("action")} defaultValue={action}>
              <option value="">{t("allActions")}</option>
              {result.actions.map((value) => (
                <option key={value} value={value}>
                  {label(value)}
                </option>
              ))}
            </SelectField>
          </div>
          <div className="min-w-56">
            <TextField
              id="audit-actor"
              name="actor"
              type="search"
              label={t("actor")}
              defaultValue={actor}
              maxLength={200}
            />
          </div>
          <button type="submit" className={buttonClasses.pill}>
            {t("filter")}
          </button>
        </form>
        <p role="status" className="text-text-soft">
          {t("count", { count: result.total })}
        </p>
        {result.rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-button">
              <caption className="sr-only">{t("title")}</caption>
              <thead>
                <tr className="border-b border-border-light">
                  {(["time", "actor", "action", "entity", "details"] as const).map((column) => (
                    <th key={column} scope="col" className="px-3 py-3 font-medium">
                      {t(`columns.${column}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-border-light align-top last:border-b-0"
                  >
                    <td className="px-3 py-3 whitespace-nowrap">
                      {format.dateTime(row.createdAt, { dateStyle: "medium", timeStyle: "short" })}
                    </td>
                    <td className="px-3 py-3">{row.actor ? row.actor.name : t("system")}</td>
                    <th scope="row" className="px-3 py-3 font-normal">
                      {label(row.action)}
                    </th>
                    <td className="px-3 py-3 break-all">
                      {row.entityType} · {row.entityId}
                    </td>
                    <td className="px-3 py-3 text-meta break-all text-text-muted">
                      {JSON.stringify(row.data) === "{}" ? "—" : JSON.stringify(row.data)}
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
          params={{ action: action || undefined, actor: actor || undefined }}
        />
      </Card>
    </AdminShell>
  );
}

export default function AdminAuditPage({ searchParams }: Props) {
  return (
    <AdminFrame>
      <AuditBody searchParams={searchParams} />
    </AdminFrame>
  );
}
