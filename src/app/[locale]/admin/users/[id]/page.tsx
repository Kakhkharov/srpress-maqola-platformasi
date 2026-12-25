import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { AdminForm, AdminSelect, AdminTextArea } from "@/components/admin/admin-form";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  changeBlocked,
  changeSiteRole,
  grantJournalRole,
  revokeJournalRole,
} from "@/server/actions/admin";
import { requireAdmin } from "@/server/auth/admin";
import { getUserForAdmin, listJournalsForAdmin } from "@/server/services/admin";
import { journalRoles } from "@/server/services/permissions";

export const generateMetadata = adminMetadata;

/** Placeholder id so the build can prerender the shell; real ids render on request. */
export function generateStaticParams() {
  return [{ id: "_" }];
}

type Props = PageProps<"/[locale]/admin/users/[id]">;

async function UserBody({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const path = `${routes.admin}/users/${id}`;
  const { user: viewer, locale } = await requireAdmin(path);
  const found = await getUserForAdmin(viewer, id);
  if (!found) notFound();
  const { user, history } = found;
  const t = await getTranslations("Admin.user");
  const profile = await getTranslations("Account.profile");
  const audit = await getTranslations("Admin.audit");
  const format = await getFormatter();
  const journals = (await listJournalsForAdmin(viewer))!;
  const self = user.id === viewer.id;
  const rows: [string, string][] = [
    [t("email"), user.email],
    [t("institution"), user.institution],
    [t("country"), user.country],
    [t("verified"), user.emailVerified ? t("yes") : t("no")],
    [t("registered"), format.dateTime(user.createdAt, { dateStyle: "medium" })],
    [t("submissions"), String(user._count.submissions)],
    [t("reviews"), String(user._count.reviewAssignments)],
  ];

  return (
    <AdminShell user={viewer} current="users">
      <Link href={`${routes.admin}/users`} className="self-start">
        {t("back")}
      </Link>
      <Card title={user.name}>
        {user.blockedAt && (
          <p role="status" className="rounded-control border border-danger p-4 text-danger">
            {t("blockedSince", {
              date: format.dateTime(user.blockedAt, { dateStyle: "medium" }),
            })}
            {user.blockedReason ? ` ${t("reason")}: ${user.blockedReason}` : ""}
          </p>
        )}
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title={t("siteRole")}>
        {self ? (
          <p className="text-text-soft">{t("selfRole")}</p>
        ) : (
          <AdminForm action={changeSiteRole} hidden={{ userId: user.id }} submit={t("save")} inline>
            <AdminSelect
              name="role"
              label={t("siteRole")}
              value={user.role}
              options={[
                { value: "USER", label: profile("roleUser") },
                { value: "ADMIN", label: profile("roleAdmin") },
              ]}
            />
          </AdminForm>
        )}
      </Card>

      <Card title={t("journalRoles")}>
        {user.memberships.length === 0 ? (
          <p className="text-text-soft">{t("noJournalRoles")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {user.memberships.map((membership) => (
              <li
                key={membership.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-border-light pb-3 last:border-b-0"
              >
                <span>
                  {profile(`journalRoles.${membership.role}`)} ·{" "}
                  {(membership.journal.title as Record<Locale, string>)[locale]}
                </span>
                <AdminForm
                  action={revokeJournalRole}
                  hidden={{ membershipId: membership.id }}
                  submit={t("remove")}
                  variant="default"
                  inline
                />
              </li>
            ))}
          </ul>
        )}
        <h3 className="font-medium">{t("addRole")}</h3>
        <AdminForm action={grantJournalRole} hidden={{ userId: user.id }} submit={t("add")} inline>
          <AdminSelect
            name="journalId"
            label={t("journal")}
            options={journals.map((journal) => ({
              value: journal.id,
              label: (journal.title as Record<Locale, string>)[locale],
            }))}
          />
          <AdminSelect
            name="role"
            label={t("role")}
            options={journalRoles.map((role) => ({
              value: role,
              label: profile(`journalRoles.${role}`),
            }))}
          />
        </AdminForm>
      </Card>

      <Card title={user.blockedAt ? t("unblockTitle") : t("blockTitle")}>
        {self ? (
          <p className="text-text-soft">{t("selfBlock")}</p>
        ) : user.blockedAt ? (
          <AdminForm
            action={changeBlocked}
            hidden={{ userId: user.id, block: "0" }}
            submit={t("unblock")}
          />
        ) : (
          <AdminForm
            action={changeBlocked}
            hidden={{ userId: user.id, block: "1" }}
            submit={t("block")}
          >
            <p className="text-text-soft">{t("blockHint")}</p>
            <AdminTextArea name="reason" label={t("reason")} rows={2} />
          </AdminForm>
        )}
      </Card>

      <Card title={t("history")}>
        {history.length === 0 ? (
          <p className="text-text-soft">{t("noHistory")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {history.map((entry) => (
              <li key={entry.id}>
                <span className="text-meta text-text-muted">
                  {format.dateTime(entry.createdAt, { dateStyle: "medium", timeStyle: "short" })}
                </span>{" "}
                {audit.has(`actions.${entry.action}`)
                  ? audit(`actions.${entry.action}` as "actions.admin.user.block")
                  : entry.action}
                {entry.actor ? ` · ${entry.actor.name}` : ""}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AdminShell>
  );
}

export default function AdminUserPage({ params }: Props) {
  return (
    <AdminFrame>
      <UserBody params={params} />
    </AdminFrame>
  );
}
