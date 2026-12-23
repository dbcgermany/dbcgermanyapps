/**
 * Partner companies we may show with name and logo. Add one only with its
 * written consent. What each does stands in the messages, under
 * `site.partnerCompanies.items`.
 */
export const PARTNER_COMPANIES = [
  {
    key: "monaluxe",
    name: "Monaluxe",
    website: "https://monaluxe.com",
    logo: { src: "/brand/partners/monaluxe.png", width: 471, height: 480 },
    brandColor: "#00983d",
  },
  {
    key: "championsAcademy",
    name: "Champion's Academy",
    website: "https://championsacademyrdc.com",
    logo: { src: "/brand/partners/champions-academy.png", width: 480, height: 246 },
    brandColor: "#ff0202",
  },
] as const;
