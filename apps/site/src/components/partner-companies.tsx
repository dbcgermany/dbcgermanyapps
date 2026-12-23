import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@dbc/ui";
import { PARTNER_COMPANIES } from "@/lib/partner-companies";

/** Our partner companies as cards: logo on the company's own colour, what it does, its website. */
export async function PartnerCompanies({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "site.partnerCompanies" });

  return (
    <>
      <Reveal>
        <h2 className="font-heading text-2xl font-bold">{t("title")}</h2>
      </Reveal>
      <ul className="mt-6 grid gap-6 sm:grid-cols-2">
        {PARTNER_COMPANIES.map(({ key, name, website, logo, brandColor }, i) => (
          <Reveal key={key} as="li" delay={i * 60} className="h-full">
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
            >
              <span
                className="flex h-40 items-center justify-center p-6"
                style={{ backgroundColor: brandColor }}
              >
                <Image
                  {...logo}
                  alt=""
                  sizes="240px"
                  className="h-full w-auto object-contain"
                />
              </span>
              <span className="flex flex-1 flex-col p-6">
                <strong className="font-heading text-lg">{name}</strong>
                <span className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                  {t(`items.${key}`)}
                </span>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  {t("visit")}
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">
                    &rarr;
                  </span>
                </span>
              </span>
            </a>
          </Reveal>
        ))}
      </ul>
    </>
  );
}
