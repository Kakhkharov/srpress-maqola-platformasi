import { getTranslations } from "next-intl/server";
import { AdminForm, AdminInput, LocalizedFields } from "@/components/admin/admin-form";
import { AdminFrame, AdminShell, adminMetadata } from "@/components/admin/admin-shell";
import { Card } from "@/components/forms/account/shared";
import { routes } from "@/config/navigation";
import { saveSeo } from "@/server/actions/admin";
import { requireAdmin } from "@/server/auth/admin";
import { getSeoSettings } from "@/server/services/settings";

export const generateMetadata = adminMetadata;

async function SettingsBody() {
  const { user } = await requireAdmin(`${routes.admin}/settings`);
  const t = await getTranslations("Admin.settings");
  const seo = await getSeoSettings();
  return (
    <AdminShell user={user} current="settings">
      <Card title={t("seo")}>
        <AdminForm action={saveSeo} submit={t("save")}>
          <p className="text-text-soft">{t("seoIntro")}</p>
          <LocalizedFields
            name="description"
            label={t("description")}
            values={seo.description}
            rows={3}
            required={false}
            hint={t("descriptionHint")}
          />
          <LocalizedFields
            name="keywords"
            label={t("keywords")}
            values={seo.keywords}
            required={false}
            hint={t("keywordsHint")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminInput
              name="googleVerification"
              label={t("google")}
              value={seo.googleVerification}
              hint={t("verificationHint")}
            />
            <AdminInput
              name="yandexVerification"
              label={t("yandex")}
              value={seo.yandexVerification}
              hint={t("verificationHint")}
            />
          </div>
        </AdminForm>
      </Card>
      <Card title={t("site")}>
        <p className="text-text-soft">{t("siteIntro")}</p>
      </Card>
    </AdminShell>
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminFrame>
      <SettingsBody />
    </AdminFrame>
  );
}
