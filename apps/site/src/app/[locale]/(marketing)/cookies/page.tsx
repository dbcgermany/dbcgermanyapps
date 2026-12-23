import { buildPageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import type { Metadata } from "next";
import {
  getCompanyInfo,
  CookiePolicy,
  LegalPageShell,
  type LegalLocale,
} from "@dbc/legal";
import { TICKETS_URL } from "@/lib/links";

// ISR: reads company_info from the DB → follows the site's standard
// revalidate window (company-info saves also path-revalidate this route).
export const revalidate = 60;

const titles: Record<string, string> = {
  en: "Cookie Policy — DBC Germany",
  de: "Cookie-Richtlinie — DBC Germany",
  fr: "Politique des cookies — DBC Germany",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale, pathSuffix: "/cookies", title: titles[locale] ?? titles.en });
}

export default async function CookiePolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const company = await getCompanyInfo();
  const l = (locale === "de" || locale === "fr" ? locale : "en") as LegalLocale;

  return (
    <LegalPageShell locale={l} homeHref={`/${locale}`}>
      <CookiePolicy
          company={company}
          locale={l}
          siteUrl={SITE_URL}
          marketingSiteUrl={SITE_URL}
          ticketsSiteUrl={TICKETS_URL}
        />
    </LegalPageShell>
  );
}
