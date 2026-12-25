import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";

export default async function NotFoundPage() {
  const t = await getTranslations("NotFound");

  return (
    <div className="container-page flex flex-col items-start gap-4 py-20">
      <p className="text-hero font-bold text-brand-deep">404</p>
      <h1 className="text-section font-medium">{t("title")}</h1>
      <p className="text-text-muted">{t("text")}</p>
      <ButtonLink href="/" variant="pill">
        {t("home")}
      </ButtonLink>
    </div>
  );
}
