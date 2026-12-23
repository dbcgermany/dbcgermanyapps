import { getTranslations } from "next-intl/server";
import { WhereWeOperateMap } from "@/components/where-we-operate-map";
import { PARTNER_LOCATIONS } from "@/lib/locations";

function LocationEntry({
  name,
  address,
  dotClassName,
}: {
  name: string;
  address: string;
  dotClassName: string;
}) {
  return (
    <li className="flex items-start gap-3">
      <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dotClassName}`} />
      <span>
        <strong>{name}</strong>
        <br />
        {address}
      </span>
    </li>
  );
}

/** Our office, then the partners we share the DBC brand with, beside a map. */
export async function AboutLocations({
  locale,
  companyName,
  companyAddress,
}: {
  locale: string;
  companyName: string;
  companyAddress: string;
}) {
  const t = await getTranslations({ locale, namespace: "site.about.locations" });

  return (
    <div className="grid items-center gap-12 md:grid-cols-2">
      <div className="order-last md:order-first">
        <WhereWeOperateMap ariaLabel={t("mapLabel")} />
      </div>
      <div>
        <h2 className="font-heading text-2xl font-bold">{t("ownTitle")}</h2>
        <ul className="mt-4 text-base">
          <LocationEntry
            name={companyName}
            address={`${companyAddress}, ${t("countries.germany")}`}
            dotClassName="bg-primary"
          />
        </ul>
        <h3 className="mt-8 font-heading text-lg font-bold">{t("partnersTitle")}</h3>
        <ul className="mt-4 space-y-4 text-base">
          {PARTNER_LOCATIONS.map((partner) => (
            <LocationEntry
              key={partner.key}
              name={partner.name}
              address={`${partner.address}, ${t(`countries.${partner.key}`)}`}
              dotClassName="bg-accent"
            />
          ))}
        </ul>
      </div>
    </div>
  );
}
