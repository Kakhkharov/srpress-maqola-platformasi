import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ButtonDemo } from "@/components/ui/button-demo";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { TokenValue } from "@/components/ui/token-value";
import {
  breakpointTokens,
  colorTokens,
  fontTokens,
  sizeTokens,
  typographyRoles,
} from "@/config/design-tokens";
import { devPagesEnabled } from "@/config/env";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DevTokens");
  return {
    title: t("title"),
    robots: { index: false, follow: false },
  };
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="flex flex-col gap-4">
      <h2 id={`${id}-heading`} className="text-article-h font-medium text-accent-text uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

function TokenTable({
  tokens,
  labels,
}: {
  tokens: readonly string[];
  labels: { token: string; value: string };
}) {
  return (
    <div className="overflow-x-auto rounded-control border border-border bg-surface">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-divider text-meta text-text-muted">
            <th scope="col" className="px-3 py-2 font-medium">
              {labels.token}
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              {labels.value}
            </th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((token) => (
            <tr key={token} className="border-b border-divider last:border-b-0">
              <td className="px-3 py-2">
                <code className="text-meta">{token}</code>
              </td>
              <td className="px-3 py-2">
                <TokenValue name={token} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function DevTokensPage() {
  if (!devPagesEnabled) {
    notFound();
  }

  const t = await getTranslations("DevTokens");
  const labels = { token: t("token"), value: t("value") };

  return (
    <div className="container-page flex flex-col gap-12 py-12">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-action font-bold text-brand">
            {t("backHome")}
          </Link>
          <LocaleSwitcher />
        </div>
        <h1 className="text-hero font-bold text-brand-deep">{t("title")}</h1>
        <p className="max-w-prose text-text-muted">{t("intro")}</p>
      </header>

      <Section id="colors" title={t("colors")}>
        <ul className="grid grid-cols-1 gap-grid sm:grid-cols-2 lg:grid-cols-4">
          {colorTokens.map((token) => (
            <li
              key={token}
              className="flex flex-col overflow-hidden rounded-control border border-border bg-surface"
            >
              <span
                aria-hidden="true"
                className="h-20 border-b border-divider"
                style={{ backgroundColor: `var(${token})` }}
              />
              <span className="flex flex-col gap-1 px-3 py-2">
                <code className="text-meta text-text">{token}</code>
                <TokenValue name={token} />
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="typography" title={t("typography")}>
        <div className="overflow-x-auto rounded-control border border-border bg-surface">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-divider text-meta text-text-muted">
                <th scope="col" className="px-3 py-2 font-medium">
                  {t("role")}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t("value")}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t("sample")}
                </th>
              </tr>
            </thead>
            <tbody>
              {typographyRoles.map((role) => (
                <tr key={role.key} className="border-b border-divider align-top last:border-b-0">
                  <td className="px-3 py-3 text-meta">{t(`roles.${role.key}`)}</td>
                  <td className="px-3 py-3">
                    <code className="text-meta text-control-text">{role.spec}</code>
                  </td>
                  <td className="px-3 py-3 wrap-anywhere" data-role={role.key}>
                    <p className={role.className}>{t("sampleLatin")}</p>
                    <p className={role.className} lang="ru">
                      {t("sampleCyrillic")}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TokenTable tokens={fontTokens} labels={labels} />
      </Section>

      <Section id="sizes" title={t("sizes")}>
        <TokenTable tokens={sizeTokens} labels={labels} />
      </Section>

      <Section id="breakpoints" title={t("breakpoints")}>
        <TokenTable tokens={breakpointTokens} labels={labels} />
      </Section>

      <Section id="buttons" title={t("buttons")}>
        <ButtonDemo />
      </Section>

      <Section id="inputs" title={t("inputs")}>
        <div className="grid max-w-xl grid-cols-1 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="demo-email" className="text-button text-control-text">
              {t("inputLabel")}{" "}
              <span className="text-danger" aria-hidden="true">
                *
              </span>
              <span className="sr-only">({t("required")})</span>
            </label>
            <input
              id="demo-email"
              name="email"
              type="email"
              required
              autoComplete="off"
              placeholder={t("inputPlaceholder")}
              className="input"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="demo-journal" className="text-button text-control-text">
              {t("selectLabel")}
            </label>
            <select id="demo-journal" name="journal" className="input" defaultValue="">
              <option value="" disabled>
                {t("selectOption")}
              </option>
            </select>
          </div>
        </div>
      </Section>

      <Section id="links" title={t("links")}>
        <ul className="flex flex-col gap-2">
          <li>
            <Link href="/">{t("inlineLink")}</Link>
          </li>
          <li>
            <a href="#colors" className="text-action font-bold text-brand">
              {t("actionLink")}
            </a>
          </li>
          <li>
            <a href="#typography" className="text-action font-medium text-accent-text">
              {t("viewAllLink")}
            </a>
          </li>
        </ul>
      </Section>
    </div>
  );
}
