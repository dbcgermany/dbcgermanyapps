/** Our own office and our partners' locations, for the About page list and map. */
export type Location = {
  key: "germany" | "drCongo" | "france";
  city: string;
  /** [longitude, latitude] */
  coordinates: [number, number];
  /** Side of the map marker its name stands on, so neighbours do not overlap. */
  labelSide: "left" | "right";
  isPartner: boolean;
};

export type PartnerLocation = Location & { name: string; address: string };

export const OWN_OFFICE: Location = {
  key: "germany",
  city: "Düsseldorf",
  coordinates: [6.7735, 51.2277],
  labelSide: "right",
  isPartner: false,
};

export const PARTNER_LOCATIONS: PartnerLocation[] = [
  {
    key: "drCongo",
    name: "DBC International",
    address: "378, Av Likasi, Lubumbashi",
    city: "Lubumbashi",
    coordinates: [27.4794, -11.6647],
    labelSide: "right",
    isPartner: true,
  },
  {
    key: "france",
    name: "DBC France SAS",
    address: "43 Avenue du Gros Chêne, 95220 Herblay-sur-Seine",
    city: "Herblay-sur-Seine",
    coordinates: [2.1633, 49.0067],
    labelSide: "left",
    isPartner: true,
  },
];

export const LOCATIONS: Location[] = [OWN_OFFICE, ...PARTNER_LOCATIONS];
