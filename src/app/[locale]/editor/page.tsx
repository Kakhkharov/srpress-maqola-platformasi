import type { Metadata } from "next";
import { canDecideApplications, navRoles } from "@/server/services/reviewers";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/account-nav";
import { StatusBadge } from "@/components/account/status-badge";
import { Card } from "@/components/forms/account/shared";
import { SelectField, TextField } from "@/components/forms/field";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { buttonClasses } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { pageBanners } from "@/config/banners";
import { routes } from "@/config/navigation";
import { getActiveLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { buildQuery, enumParam, firstParam, pageParam } from "@/lib/search-params";
import { requireUser } from "@/server/auth/session";
import {
  countQueue,
  editorStageKeys,
  isEditor,
  listQueue,
  queueSorts,
  type EditorStage,
} from "@/server/services/editorial";
import { countUnreadNotifications } from "@/server/services/submissions";
import { localeHref } from "@/i18n/paths";

type Props = PageProps<"/[locale]/editor">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("editor"), robots: { index: false, follow: false } };
}

async function QueueBody({ searchParams }: { searchParams: Props["searchParams"] }) {
  const locale = await getActiveLocale();
  const params = await searchParams;
  const stage = enumParam(params, "stage", editorStageKeys);
  const sort = enumParam(params, "sort", queueSorts);
  const journal = firstParam(params, "journal") || undefined;
  const mine = firstParam(params, "mine") === "1";
  const q = firstParam(params, "q").trim().slice(0, 200) || undefined;
  const page = pageParam(params);
  const filters = { journal, mine: mine ? "1" : undefined, q, sort };
  const user = await requireUser(
    locale,
    `${routes.editor}${buildQuery({ ...filters, stage, page })}`,
  );
  if (!isEditor(user)) notFound();

  const t = await getTranslations("Editor");
  const format = await getFormatter();
  const options = { journal, mine, q, sort };
  const nav = await getTranslations("Navigation");
  const [result, counts, unread] = await Promise.all([
    listQueue(user, { ...options, stage, page }),
    countQueue(user, options),
    countUnreadNotifications(user.id),
  ]);
  const activeCount = editorStageKeys
    .filter((key) => key !== "closed")
    .reduce((sum, key) => sum + counts[key], 0);

  const stageLink = (value: EditorStage | undefined, label: string, count: number) => {
    const current = value === stage;
    return (
      <li key={value ?? "all"}>
        <Link
          href={`${routes.editor}${buildQuery({ ...filters, stage: value })}`}
          aria-current={current ? "page" : undefined}
          className={`inline-flex items-center gap-2 rounded-pill border px-4 py-1.5 text-button hover:no-underline ${current ? "border-brand bg-success-bg text-brand" : "border-border text-text-muted hover:border-brand"}`}
        >
          {label}
          <span className="text-meta">{count}</span>
        </Link>
      </li>
    );
  };

  return (
    <>
      <AccountNav unread={unread} current="editor" {...navRoles(user)} />
      {canDecideApplications(user) && (
        <Link href={routes.reviewerApplications} className="self-start">
          {nav("reviewerApplications")}
        </Link>
      )}
      <Card title={t("queue")}>
        {result.journals.length === 0 ? (
          <p className="text-text-soft">{t("noJournals")}</p>
        ) : (
          <>
            <form
              action={localeHref(locale, routes.editor)}
              method="get"
              aria-label={t("filters")}
              className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {stage && <input type="hidden" name="stage" value={stage} />}
              <SelectField
                id="queue-journal"
                name="journal"
                label={t("journal")}
                defaultValue={journal ?? ""}
              >
                <option value="">{t("allJournals")}</option>
                {result.journals.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {(item.title as Record<string, string>)[locale]}
                  </option>
                ))}
              </SelectField>
              <TextField
                id="queue-q"
                name="q"
                type="search"
                label={t("search")}
                placeholder={t("searchPlaceholder")}
                defaultValue={q ?? ""}
              />
              <SelectField
                id="queue-sort"
                name="sort"
                label={t("sort")}
                defaultValue={sort ?? "newest"}
              >
                {queueSorts.map((value) => (
                  <option key={value} value={value}>
                    {t(`sorts.${value}`)}
                  </option>
                ))}
              </SelectField>
              <div className="flex items-center gap-2 pb-2">
                <input
                  id="queue-mine"
                  name="mine"
                  type="checkbox"
                  value="1"
                  defaultChecked={mine}
                  className="size-4 accent-brand"
                />
                <label htmlFor="queue-mine">{t("mine")}</label>
              </div>
              <div className="flex flex-wrap gap-4 sm:col-span-2 lg:col-span-4">
                <button type="submit" className={`${buttonClasses.pill} min-w-32`}>
                  {t("apply")}
                </button>
                <Link href={routes.editor} className="self-center">
                  {t("reset")}
                </Link>
              </div>
            </form>
            <nav aria-label={t("stagesLabel")}>
              <ul className="flex flex-wrap gap-2">
                {stageLink(undefined, t("stages.all"), activeCount)}
                {editorStageKeys.map((key) => stageLink(key, t(`stages.${key}`), counts[key]))}
              </ul>
            </nav>
            <p role="status" className="text-meta text-text-muted">
              {t("found", { count: result.total })}
            </p>
            {result.items.length === 0 ? (
              <p className="text-text-soft">{t("empty")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-button">
                  <thead>
                    <tr className="border-b border-border-light">
                      {(
                        [
                          "number",
                          "title",
                          "journal",
                          "author",
                          "status",
                          "editor",
                          "submitted",
                        ] as const
                      ).map((column) => (
                        <th key={column} scope="col" className="px-3 py-3 font-medium">
                          {t(`columns.${column}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.items.map((item) => (
                      <tr key={item.id} className="border-b border-border-light last:border-b-0">
                        <td className="px-3 py-3 whitespace-nowrap">{item.manuscriptNo}</td>
                        <th scope="row" className="px-3 py-3 font-normal">
                          <Link href={`${routes.editor}/${item.id}`}>{item.title}</Link>
                        </th>
                        <td className="px-3 py-3">{item.journal.shortName}</td>
                        <td className="px-3 py-3">
                          {item.authors[0]
                            ? `${item.authors[0].firstName} ${item.authors[0].lastName}`
                            : "—"}
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-3 py-3">
                          {item.handlingEditor ? (
                            `${item.handlingEditor.firstName} ${item.handlingEditor.lastName}`
                          ) : (
                            <span className="text-text-muted">{t("unassigned")}</span>
                          )}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {item.submittedAt
                            ? format.dateTime(item.submittedAt, { dateStyle: "medium" })
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              page={result.page}
              pageCount={result.pageCount}
              path={routes.editor}
              params={{ ...filters, stage }}
            />
          </>
        )}
      </Card>
    </>
  );
}

/** Editorial queue: submitted manuscripts of the journals the viewer edits. */
export default async function EditorQueuePage({ searchParams }: Props) {
  const nav = await getTranslations("Navigation");
  return (
    <>
      <PageBanner title={nav("editor")} image={pageBanners.account} />
      <PageLayout>
        <Suspense>
          <QueueBody searchParams={searchParams} />
        </Suspense>
      </PageLayout>
    </>
  );
}
