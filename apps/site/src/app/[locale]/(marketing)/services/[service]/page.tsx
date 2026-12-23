import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { Reveal } from "@dbc/ui";
import { seoFromI18n } from "@/lib/seo";
import { JsonLd, serviceJsonLd, breadcrumbJsonLd } from "@/lib/json-ld";
import { DBC } from "@/lib/dbc-assets";
import { appServiceUrl } from "@/lib/links";

const SERVICE_PAGE_KEY: Record<string, string> = {
  incubation: "servicesIncubation",
  courses: "servicesCourses",
  investments: "servicesInvestments",
  mentorship: "servicesMentorship",
  elearning: "servicesElearning",
};

const VALID_SERVICES = [
  "incubation",
  "courses",
  "investments",
  "mentorship",
  "elearning",
] as const;
type ValidService = (typeof VALID_SERVICES)[number];

const SERVICE_PHOTOS: Record<ValidService, string> = {
  incubation: DBC.photo.incubation,
  courses: DBC.photo.courses,
  investments: DBC.photo.investments,
  mentorship: DBC.photo.mentorship,
  elearning: DBC.photo.elearning,
};

function isValidService(s: string): s is ValidService {
  return (VALID_SERVICES as readonly string[]).includes(s);
}

export function generateStaticParams() {
  return VALID_SERVICES.map((service) => ({ service }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; service: string }>;
}): Promise<Metadata> {
  const { locale, service } = await params;
  if (!isValidService(service)) return {};
  const pageKey = SERVICE_PAGE_KEY[service] ?? "services";
  return seoFromI18n({
    locale,
    pathSuffix: `/services/${service}`,
    pageKey,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; service: string }>;
}) {
  const { locale, service } = await params;
  if (!isValidService(service)) notFound();

  const t = await getTranslations({ locale, namespace: "site" });
  const bullets = t.raw(`services.${service}.bullets`) as string[];

  const appUrl = appServiceUrl(service);

  const serviceSchema = serviceJsonLd({
    name: t(`services.${service}.title`),
    description: t(`services.${service}.long`),
    url: `${SITE_URL}/${locale}/services/${service}`,
    image: `${SITE_URL}${SERVICE_PHOTOS[service as ValidService]}`,
  });
  const breadcrumb = breadcrumbJsonLd([
    { name: "DBC Germany", url: `${SITE_URL}/${locale}` },
    {
      name: t("nav.services"),
      url: `${SITE_URL}/${locale}/services`,
    },
    {
      name: t(`services.${service}.title`),
      url: `${SITE_URL}/${locale}/services/${service}`,
    },
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <JsonLd data={serviceSchema} />
      <JsonLd data={breadcrumb} />
      <Link
        href={`/${locale}/services`}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        &larr; {t("nav.services")}
      </Link>

      <div className="mt-6 grid gap-12 md:grid-cols-[3fr_2fr]">
        <div>
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t("services.eyebrow")}
            </p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-5xl">
              {t(`services.${service}.title`)}
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              {t(`services.${service}.long`)}
            </p>
          </Reveal>

          <ul className="mt-10 space-y-3">
            {bullets.map((b, i) => (
              <Reveal key={b} as="li" delay={Math.min(i, 5) * 40} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
                >
                  &#x2713;
                </span>
                <span className="text-base leading-7 text-foreground">{b}</span>
              </Reveal>
            ))}
          </ul>

          <Reveal>
          <div className="mt-10 flex flex-wrap gap-3">
            {appUrl ? (
              <a
                href={appUrl}
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                {t("services.openInApp")}
              </a>
            ) : service === "elearning" ? (
              <a
                href="https://richessesdafriquebydbc.podia.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                {locale === "de"
                  ? "Zur Richesses d'Afrique Akademie"
                  : locale === "fr"
                    ? "Accéder à l'académie Richesses d'Afrique"
                    : "Open the Richesses d'Afrique academy"}
              </a>
            ) : service === "incubation" ? (
              <Link
                href={`/${locale}/services/incubation/apply`}
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                {locale === "de"
                  ? "Jetzt bewerben"
                  : locale === "fr"
                    ? "Candidater maintenant"
                    : "Apply now"}
              </Link>
            ) : (
              <Link
                href={`/${locale}/contact`}
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                {t("cta.secondary")}
              </Link>
            )}
            <Link
              href={`/${locale}/services`}
              className="rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted"
            >
              {t("services.eyebrow")}
            </Link>
          </div>
          </Reveal>
        </div>

        {/* Visual panel */}
        <Reveal delay={80}>
        <aside className="relative overflow-hidden rounded-2xl border border-border">
          <Image
            src={SERVICE_PHOTOS[service as ValidService]}
            alt={t(`services.${service}.title`)}
            fill
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover"
            referrerPolicy="no-referrer"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-black/85 via-black/50 to-black/20"
          />
          <div className="relative flex h-full min-h-105 flex-col justify-end p-8 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
              {t("services.eyebrow")}
            </p>
            <p className="mt-3 font-heading text-2xl font-bold">
              {t(`services.${service}.title`)}
            </p>
            <p className="mt-3 text-sm text-white/80">
              {t(`services.${service}.short`)}
            </p>
            <div className="mt-8 border-t border-white/25 pt-4 text-xs text-white/75">
              <p>{t("cta.readySub")}</p>
            </div>
          </div>
        </aside>
        </Reveal>
      </div>
    </div>
  );
}
