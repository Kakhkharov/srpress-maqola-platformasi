import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import {
  AdminCheckbox,
  AdminForm,
  AdminInput,
  AdminSelect,
  LocalizedFields,
} from "@/components/admin/admin-form";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { addIssue, moveToIssue, saveJournal } from "@/server/actions/admin";
import { requireAdmin } from "@/server/auth/admin";
import { articleHref } from "@/server/content";
import { getJournalForAdmin } from "@/server/services/admin";

export const generateMetadata = adminMetadata;

export function generateStaticParams() {
  return [{ slug: "_" }];
}

type Props = PageProps<"/[locale]/admin/journals/[slug]">;
const text = (value: unknown) => value as Record<string, string>;

async function JournalBody({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const { user, locale } = await requireAdmin(`${routes.admin}/journals/${slug}`);
  const journal = await getJournalForAdmin(user, slug);
  if (!journal) notFound();
  const t = await getTranslations("Admin.journal");
  const format = await getFormatter();
  const issues = journal.volumes.flatMap((volume) =>
    volume.issues.map((issue) => ({
      id: issue.id,
      label: t("issueOption", { volume: volume.number, year: volume.year, number: issue.number }),
    })),
  );
  const latest = journal.volumes[0];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <AdminShell user={user} current="journals">
      <Link href={`${routes.admin}/journals`} className="self-start">
        {t("back")}
      </Link>
      <Card title={text(journal.title)[locale as Locale]}>
        <AdminForm action={saveJournal} hidden={{ journalId: journal.id }} submit={t("save")}>
          <LocalizedFields name="title" label={t("journalTitle")} values={text(journal.title)} />
          <LocalizedFields
            name="shortDescription"
            label={t("shortDescription")}
            values={text(journal.shortDescription)}
            rows={4}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminInput
              name="chiefEditorName"
              label={t("chiefEditor")}
              value={journal.chiefEditorName}
              required
            />
            <AdminInput
              name="printIssn"
              label={t("printIssn")}
              value={journal.printIssn}
              hint="1234-5678"
            />
            <AdminInput
              name="onlineIssn"
              label={t("onlineIssn")}
              value={journal.onlineIssn}
              hint="1234-5678"
            />
            <AdminInput
              name="sortOrder"
              label={t("sortOrder")}
              value={String(journal.sortOrder)}
              type="number"
              required
            />
          </div>
        </AdminForm>
      </Card>

      <Card title={t("issues")}>
        {journal.volumes.length === 0 ? (
          <p className="text-text-soft">{t("noIssues")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {journal.volumes.map((volume) =>
              volume.issues.map((issue) => (
                <li key={issue.id}>
                  {t("issueOption", {
                    volume: volume.number,
                    year: volume.year,
                    number: issue.number,
                  })}
                  {" · "}
                  {text(issue.label)[locale]}
                  {" · "}
                  <span className="text-text-muted">
                    {format.dateTime(issue.publishedAt, { dateStyle: "medium" })},{" "}
                    {t("articleCount", { count: issue._count.articles })}
                    {issue.type === "SPECIAL" ? `, ${t("special")}` : ""}
                  </span>
                </li>
              )),
            )}
          </ul>
        )}
        <h3 className="font-medium">{t("addIssue")}</h3>
        <AdminForm action={addIssue} hidden={{ journalId: journal.id }} submit={t("create")}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminInput
              name="volume"
              label={t("volume")}
              type="number"
              value={String(latest?.number ?? 1)}
              required
            />
            <AdminInput
              name="year"
              label={t("year")}
              type="number"
              value={String(latest?.year ?? new Date().getFullYear())}
              required
            />
            <AdminInput name="number" label={t("number")} type="number" required />
            <AdminInput
              name="publishedAt"
              label={t("publishedAt")}
              type="date"
              value={today}
              required
            />
          </div>
          <LocalizedFields name="label" label={t("label")} values={{}} hint={t("labelHint")} />
          <AdminCheckbox name="special" label={t("special")} />
        </AdminForm>
      </Card>

      <Card title={t("onlineFirst")}>
        {journal.articles.length === 0 ? (
          <p className="text-text-soft">{t("noOnlineFirst")}</p>
        ) : issues.length === 0 ? (
          <p className="text-text-soft">{t("needIssue")}</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {journal.articles.map((article) => (
              <li
                key={article.id}
                className="flex flex-col gap-2 border-b border-border-light pb-4 last:border-b-0"
              >
                <Link href={articleHref(journal.slug, article.articleNo)}>
                  {article.articleNo}: {text(article.title)[locale]}
                </Link>
                <AdminForm
                  action={moveToIssue}
                  hidden={{ articleId: article.id }}
                  submit={t("move")}
                  variant="default"
                  inline
                >
                  <AdminSelect
                    name="issueId"
                    label={t("moveTo")}
                    options={[
                      { value: "", label: t("chooseIssue") },
                      ...issues.map((issue) => ({ value: issue.id, label: issue.label })),
                    ]}
                  />
                </AdminForm>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AdminShell>
  );
}

export default function AdminJournalPage({ params }: Props) {
  return (
    <AdminFrame>
      <JournalBody params={params} />
    </AdminFrame>
  );
}
