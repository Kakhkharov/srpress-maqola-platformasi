import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";
import { LinkCard } from "@/components/ui/link-card";
import { sidebarCards } from "@/config/banners";
import { routes } from "@/config/navigation";

/** Right-hand column of list pages: promo link cards and a "Contact us" pill. */
export async function PageSidebar() {
  const t = await getTranslations("Sidebar");
  return (
    <aside aria-label={t("label")} className="flex flex-col gap-7.5">
      {sidebarCards.map((card) => (
        <LinkCard
          key={card.key}
          href={card.href}
          image={card.image}
          title={t(`${card.key}Title`)}
          text={t(`${card.key}Text`)}
          headingLevel="h2"
        />
      ))}
      <ButtonLink href={routes.contact} variant="pill" className="w-full">
        {t("contact")}
      </ButtonLink>
    </aside>
  );
}
