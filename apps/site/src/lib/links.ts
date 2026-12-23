/**
 * The one place for every address outside this website that belongs to
 * DBC Germany: ticket shop, web app and phone apps. `null` means "not online
 * yet"; everything that would lead there stays hidden until it is filled in.
 */
export const TICKETS_URL =
  process.env.NEXT_PUBLIC_TICKETS_URL || "https://tickets.dbc-germany.com";

type AppAddresses = {
  /** Web app, without a slash at the end. */
  web: string | null;
  appStore: string | null;
  googlePlay: string | null;
};

const APP: AppAddresses = {
  web: null,
  appStore: null,
  googlePlay: null,
};

/** The app screen where a visitor continues, for each service. */
const APP_SCREEN = {
  incubation: "/apply/incubation",
  courses: "/discover",
  investments: "/documents/new/business_plan",
  mentorship: "/apply/coaching",
  elearning: "/discover",
} as const;

export type ServiceWithApp = keyof typeof APP_SCREEN;

export function appServiceUrl(service: ServiceWithApp): string | null {
  return APP.web && `${APP.web}${APP_SCREEN[service]}`;
}

/** Where the app can be opened or installed, for the footer. */
export const APP_LINKS = (["web", "appStore", "googlePlay"] as const).flatMap((key) => {
  const url = APP[key];
  return url ? [{ key, url }] : [];
});
