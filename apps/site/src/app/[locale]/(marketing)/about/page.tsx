import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { Reveal } from "@dbc/ui";
import type { AboutSections } from "@dbc/types";
import { createReadClient } from "@dbc/supabase/server";
import { seoFromI18n } from "@/lib/seo";
import { DBC } from "@/lib/dbc-assets";
import {
  AboutMission,
  AboutStory,
  AboutValues,
  AboutProofNumbers,
  AboutPressStrip,
  AboutFinalCta,
} from "@/components/about/about-sections";
import { TeamPreviewStrip } from "@/components/about/team-preview-strip";
import type { TeamMemberCardData } from "@/components/team/team-member-card";
import { WhereWeOperateMap } from "@/components/where-we-operate-map";

// Admin edits to company_info / team_members fire pingRevalidate on
// /about so the minute TTL is mostly defensive.
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return seoFromI18n({ locale, pathSuffix: "/about", pageKey: "about" });
}

type Locale = "en" | "de" | "fr";

type CompanyInfoRow = {
  legal_name: string | null;
  legal_form: string | null;
  office_line1: string | null;
  office_postal_code: string | null;
  office_city: string | null;
  about_sections_en: Partial<AboutSections> | null;
  about_sections_de: Partial<AboutSections> | null;
  about_sections_fr: Partial<AboutSections> | null;
};

type FeaturedRow = {
  slug: string;
  name: string;
  role_en: string;
  role_de: string | null;
  role_fr: string | null;
  photo_url: string | null;
};

async function loadCompanyInfo(): Promise<CompanyInfoRow | null> {
  const supabase = createReadClient();
  const { data } = await supabase
    .from("company_info")
    .select(
      "legal_name, legal_form, office_line1, office_postal_code, office_city, about_sections_en, about_sections_de, about_sections_fr"
    )
    .eq("id", 1)
    .maybeSingle();
  return (data as CompanyInfoRow | null) ?? null;
}

async function loadFeaturedTeam(locale: Locale): Promise<TeamMemberCardData[]> {
  const supabase = createReadClient();
  const { data } = await supabase
    .from("team_members")
    .select("slug, name, role_en, role_de, role_fr, photo_url")
    .eq("visibility", "public")
    .eq("featured_on_about", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })
    .limit(6);
  const rows = (data as FeaturedRow[] | null) ?? [];
  return rows.map((m) => ({
    slug: m.slug,
    name: m.name,
    photoUrl: m.photo_url,
    role:
      (locale === "de" ? m.role_de : locale === "fr" ? m.role_fr : m.role_en) ||
      m.role_en,
  }));
}

function pickSections(
  company: CompanyInfoRow | null,
  locale: Locale
): Partial<AboutSections> {
  if (!company) return {};
  const primary =
    locale === "de"
      ? company.about_sections_de
      : locale === "fr"
        ? company.about_sections_fr
        : company.about_sections_en;
  const fallback = company.about_sections_en ?? {};
  // Merge per-key: if DE/FR have some sections but not others, the
  // missing ones fall back to EN. Admins often translate one section at
  // a time — this avoids blank holes.
  return { ...fallback, ...(primary ?? {}) };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const l = (locale === "de" || locale === "fr" ? locale : "en") as Locale;
  const t = await getTranslations({ locale, namespace: "site" });

  const [company, featured] = await Promise.all([
    loadCompanyInfo(),
    loadFeaturedTeam(l),
  ]);
  const sections = pickSections(company, l);
  const finalCtaFallback = {
    title:
      l === "de"
        ? "Lerne das Team kennen"
        : l === "fr"
          ? "Rencontre l'équipe"
          : "Meet the team",
    primaryCta:
      l === "de"
        ? "Zum Team"
        : l === "fr"
          ? "Voir l'équipe"
          : "See the team",
    primaryCtaHref: `/${locale}/team`,
  };

  return (
    <>

      <section className="relative overflow-hidden border-b border-border">
        <Image
          src={DBC.photo.about}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
          referrerPolicy="no-referrer"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-r from-background/95 via-background/85 to-background/60"
        />
        <div className="relative mx-auto max-w-4xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t("about.eyebrow")}
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {t("about.title")}
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-8 text-lg leading-8 text-muted-foreground">
              {t("about.body")}
            </p>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
              <Image
                src={DBC.logo}
                alt="DBC Germany"
                width={18}
                height={18}
                className="h-4 w-4 object-contain"
                referrerPolicy="no-referrer"
              />
              {t("affiliation.badge")}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-3xl">
                <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                  {t("about.founder.heading")}
                </h2>
                <p className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">
                  {t("about.founder.role")}
                </p>
                <div className="mt-5 space-y-4 text-base leading-7 text-muted-foreground">
                  <p>{t("about.founder.p1")}</p>
                  <p>{t("about.founder.p2")}</p>
                  <p>{t("about.founder.p3")}</p>
                  <p>{t("about.founder.p4")}</p>
                </div>
            </div>
          </Reveal>
        </div>
      </section>

      <AboutMission data={sections.mission} />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <blockquote className="border-l-4 border-primary bg-muted/30 px-6 py-8 sm:px-10">
              <p className="font-heading text-xl italic leading-relaxed text-foreground sm:text-2xl">
                “{t("about.conviction")}”
              </p>
              <footer className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                — {t("about.convictionAttribution")}
              </footer>
            </blockquote>
          </Reveal>
        </div>
      </section>

      <AboutProofNumbers data={sections.metrics} />
      <AboutStory data={sections.story} />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid items-center gap-12 md:grid-cols-2">
              <div className="order-last md:order-first">
                <WhereWeOperateMap
                  ariaLabel={
                    l === "de"
                      ? "Karte der DBC-Standorte: Lubumbashi, Düsseldorf und Herblay-sur-Seine."
                      : l === "fr"
                        ? "Carte des bureaux DBC : Lubumbashi, Düsseldorf et Herblay-sur-Seine."
                        : "Map showing DBC offices in Lubumbashi, Düsseldorf and Herblay-sur-Seine."
                  }
                />
              </div>
              <div>
                <h2 className="font-heading text-2xl font-bold">
                  {l === "de"
                    ? "Wo wir sind"
                    : l === "fr"
                      ? "Où nous sommes"
                      : "Where we operate"}
                </h2>
                <ul className="mt-4 space-y-4 text-base">
                  <li className="flex items-start gap-3">
                    <span aria-hidden className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
                    <span>
                      <strong>DBC International</strong>
                      <br />
                      378, Av Likasi, Lubumbashi,{" "}
                      {l === "de"
                        ? "Demokratische Republik Kongo"
                        : l === "fr"
                          ? "République démocratique du Congo"
                          : "Democratic Republic of the Congo"}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span aria-hidden className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong>
                        {[company?.legal_name, company?.legal_form]
                          .filter(Boolean)
                          .join(" ") || "DBC Germany UG (haftungsbeschränkt)"}
                      </strong>
                      <br />
                      {[
                        company?.office_line1,
                        [company?.office_postal_code, company?.office_city]
                          .filter(Boolean)
                          .join(" "),
                      ]
                        .filter(Boolean)
                        .join(", ") || "Speditionstraße 15a, 40221 Düsseldorf"}
                      , {l === "de" ? "Deutschland" : l === "fr" ? "Allemagne" : "Germany"}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span aria-hidden className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent/70" />
                    <span>
                      <strong>DBC France SAS</strong>
                      <br />
                      43 Avenue du Gros Chêne, 95220 Herblay-sur-Seine,{" "}
                      {l === "de" ? "Frankreich" : "France"}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <AboutValues data={sections.values} />
      <AboutPressStrip data={sections.press} />

      <TeamPreviewStrip members={featured} locale={locale} />

      <AboutFinalCta data={sections.finalCta} fallback={finalCtaFallback} />
    </>
  );
}
