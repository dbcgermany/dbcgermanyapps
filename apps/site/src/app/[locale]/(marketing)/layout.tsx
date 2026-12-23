import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getLiveSections } from "@/lib/live-sections";

// Marketing chrome (sticky nav, multi-column footer). Funnel pages under
// `[locale]/(funnels)/*` use their own minimal chrome instead so that
// social-media-ad landings aren't distracted by competing CTAs.
export default async function MarketingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const live = await getLiveSections();
  return (
    <>
      <SiteHeader locale={locale} live={live} />
      <main>{children}</main>
      <SiteFooter locale={locale} live={live} />
    </>
  );
}
