import { getFormatter, getTranslations } from "next-intl/server";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { Pagination } from "@/components/ui/pagination";
import { routes } from "@/config/navigation";
import { requireAdmin } from "@/server/auth/admin";
import { listContactMessages } from "@/server/services/admin";

export const generateMetadata = adminMetadata;

type Props = PageProps<"/[locale]/admin/messages">;
const path = `${routes.admin}/messages`;

async function MessagesBody({ searchParams }: Pick<Props, "searchParams">) {
  const { user } = await requireAdmin(path);
  const { page: raw } = await searchParams;
  const page = Math.max(1, Number.parseInt(String(raw ?? ""), 10) || 1);
  const t = await getTranslations("Admin.messages");
  const format = await getFormatter();
  const result = (await listContactMessages(user, page))!;
  return (
    <AdminShell user={user} current="messages">
      <Card title={t("title")}>
        <p className="text-text-soft">{t("intro", { count: result.total })}</p>
        <ul className="flex flex-col gap-4">
          {result.rows.map((message) => (
            <li key={message.id} className="flex flex-col gap-2 border-t border-divider pt-4">
              <p className="flex flex-wrap gap-x-3 text-meta text-text-muted">
                <span>
                  {format.dateTime(message.createdAt, { dateStyle: "medium", timeStyle: "short" })}
                </span>
                <span>{message.name}</span>
                <a href={`mailto:${message.email}`}>{message.email}</a>
                {message.phone && <span>{message.phone}</span>}
              </p>
              {message.subject && <p className="font-medium">{message.subject}</p>}
              <p className="whitespace-pre-line">{message.message}</p>
            </li>
          ))}
        </ul>
        <Pagination page={page} pageCount={result.pages} path={path} />
      </Card>
    </AdminShell>
  );
}

export default function AdminMessagesPage({ searchParams }: Props) {
  return (
    <AdminFrame>
      <MessagesBody searchParams={searchParams} />
    </AdminFrame>
  );
}
