import type { Metadata, Viewport } from "next";
import { Montserrat, Ubuntu, DM_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { loadMessages } from "@dbc/i18n";
import { createReadClient } from "@dbc/supabase/server";
import { LOCALES, type Locale } from "@dbc/types";
import { ThemeProvider, CookieConsent, BRAND_HEX } from "@dbc/ui";
import { Ga4WithConsent } from "@/components/ga4-with-consent";
import { MaintenanceNotice } from "@/components/maintenance-notice";
import { clientMessages } from "@/lib/client-messages";
import { getCompanyInfo } from "@/lib/company-info";
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/json-ld";
import { SITE_URL } from "@/lib/site-url";
import "../globals.css";

export const revalidate = 60;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

const ubuntu = Ubuntu({
  variable: "--font-ubuntu",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

/** What every page shares. Title, description and addresses belong to each page, see lib/seo.ts. */
export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompanyInfo();
  const brandName = company?.brand_name ?? "DBC Germany";
  return {
    metadataBase: new URL(SITE_URL),
    title: brandName,
    appleWebApp: { capable: true, title: brandName, statusBarStyle: "default" },
    icons: {
      icon: [
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/icon.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
      shortcut: "/favicon.ico",
    },
    verification: {
      google: company?.google_site_verification ?? undefined,
      other: company?.bing_site_verification
        ? { "msvalidate.01": company.bing_site_verification }
        : undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BRAND_HEX.paper },
    { media: "(prefers-color-scheme: dark)", color: BRAND_HEX.paperDark },
  ],
};

async function getMaintenance() {
  const { data } = await createReadClient()
    .from("site_settings")
    .select(
      "maintenance_mode, maintenance_message_en, maintenance_message_de, maintenance_message_fr"
    )
    .eq("id", 1)
    .maybeSingle();
  return data?.maintenance_mode ? data : null;
}

// Header and footer live in the route groups: `(marketing)` has the full
// ones, `(funnels)` has short ones for pages that ads link to.
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: given } = await params;
  if (!LOCALES.includes(given as Locale)) notFound();
  const locale = given as Locale;
  setRequestLocale(locale);

  const [messages, company, maintenance, t] = await Promise.all([
    loadMessages(locale),
    getCompanyInfo(),
    getMaintenance(),
    getTranslations({ locale, namespace: "site.cookies" }),
  ]);
  const organization = organizationJsonLd(company);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${montserrat.variable} ${ubuntu.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-body">
        {organization && <JsonLd data={organization} />}
        <JsonLd data={websiteJsonLd()} />
        <ThemeProvider defaultTheme="system">
          <NextIntlClientProvider locale={locale} messages={clientMessages(messages)}>
            {maintenance ? (
              <MaintenanceNotice
                locale={locale}
                message={
                  maintenance[`maintenance_message_${locale}`] ??
                  maintenance.maintenance_message_en
                }
              />
            ) : (
              children
            )}
          </NextIntlClientProvider>
          <CookieConsent
            translations={{
              title: t("title"),
              description: t("description"),
              accept: t("accept"),
              reject: t("reject"),
            }}
          />
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
        <Ga4WithConsent gaId={process.env.NEXT_PUBLIC_GA4_ID} />
      </body>
    </html>
  );
}
