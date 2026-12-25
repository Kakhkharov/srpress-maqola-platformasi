import { getFormatter, getTranslations } from "next-intl/server";
import { AdminForm, AdminInput, LocalizedFields } from "@/components/admin/admin-form";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { routes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { saveDepartment, saveSlide } from "@/server/actions/admin";
import { requireAdmin } from "@/server/auth/admin";
import { listContentForAdmin } from "@/server/services/admin";

export const generateMetadata = adminMetadata;

const text = (value: unknown) => value as Record<string, string>;

async function ContentBody() {
  const { user, locale } = await requireAdmin(`${routes.admin}/content`);
  const t = await getTranslations("Admin.content");
  const format = await getFormatter();
  const content = (await listContentForAdmin(user))!;
  return (
    <AdminShell user={user} current="content">
      <Card title={t("pages")}>
        <p className="text-text-soft">{t("pagesIntro")}</p>
        <ul className="flex flex-col gap-2">
          {content.pages.map((page) => (
            <li key={page.slug}>
              <Link href={`${routes.admin}/content/${page.slug}`} className="underline">
                {text(page.title)[locale]}
              </Link>{" "}
              <span className="text-meta text-text-muted">
                /{page.slug} ·{" "}
                {t("updated", { date: format.dateTime(page.updatedAt, { dateStyle: "medium" }) })}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={t("departments")}>
        <p className="text-text-soft">{t("departmentsIntro")}</p>
        {content.departments.map((department) => (
          <section
            key={department.id}
            aria-label={text(department.name)[locale]}
            className="flex flex-col gap-3 border-t border-divider pt-4"
          >
            <h3 className="font-medium">{text(department.name)[locale]}</h3>
            <AdminForm action={saveDepartment} hidden={{ id: department.id }} submit={t("save")}>
              <LocalizedFields name="name" label={t("name")} values={text(department.name)} />
              <LocalizedFields
                name="description"
                label={t("description")}
                values={text(department.description)}
                rows={3}
              />
              <AdminInput
                name="email"
                label={t("email")}
                type="email"
                value={department.email}
                required
              />
            </AdminForm>
          </section>
        ))}
      </Card>

      <Card title={t("slides")}>
        <p className="text-text-soft">{t("slidesIntro")}</p>
        {content.slides.map((slide, index) => (
          <section
            key={slide.id}
            aria-label={t("slide", { number: index + 1 })}
            className="flex flex-col gap-3 border-t border-divider pt-4"
          >
            <h3 className="font-medium">{t("slide", { number: index + 1 })}</h3>
            <AdminForm action={saveSlide} hidden={{ id: slide.id }} submit={t("save")}>
              <LocalizedFields name="title" label={t("slideTitle")} values={text(slide.title)} />
              <LocalizedFields
                name="text"
                label={t("slideText")}
                values={text(slide.text)}
                rows={3}
              />
            </AdminForm>
          </section>
        ))}
      </Card>
    </AdminShell>
  );
}

export default function AdminContentPage() {
  return (
    <AdminFrame>
      <ContentBody />
    </AdminFrame>
  );
}
