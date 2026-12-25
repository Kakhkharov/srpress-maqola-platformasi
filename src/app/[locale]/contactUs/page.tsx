import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/forms/contact-form";
import { PageBanner } from "@/components/layout/page-banner";
import { PageLayout } from "@/components/layout/page-layout";
import { pageBanners } from "@/config/banners";
import { getActiveLocale } from "@/i18n/locale";
import { listDepartments } from "@/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("contact") };
}

export default async function ContactPage() {
  const locale = await getActiveLocale();
  const nav = await getTranslations("Navigation");
  const t = await getTranslations("Contact");
  const departments = await listDepartments(locale);

  return (
    <>
      <PageBanner title={nav("contact")} image={pageBanners.contact} />
      <PageLayout>
        <section aria-labelledby="departments" className="rounded-card bg-surface">
          <h2
            id="departments"
            className="border-b border-border-light px-6 py-5 text-article-h font-medium"
          >
            {t("departments")}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-button">
              <thead>
                <tr className="border-b border-border-light">
                  <th scope="col" className="px-6 py-4 font-medium">
                    {t("department")}
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium">
                    {t("description")}
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium">
                    {t("email")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {departments.map((department) => (
                  <tr key={department.id} className="border-b border-border-light last:border-b-0">
                    <th scope="row" className="px-6 py-5 font-normal">
                      {department.name}
                    </th>
                    <td className="px-6 py-5 text-text-soft">{department.description}</td>
                    <td className="px-6 py-5">
                      <a href={`mailto:${department.email}`}>{department.email}</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section aria-labelledby="contact-form" className="rounded-card bg-surface p-6">
          <h2
            id="contact-form"
            className="mb-6 border-b border-border-light pb-4 text-article-h font-medium"
          >
            {t("formTitle")}
          </h2>
          <ContactForm />
        </section>
      </PageLayout>
    </>
  );
}
