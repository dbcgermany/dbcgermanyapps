/**
 * Single source for the photos, logos and partner links the site shows.
 * The files are our own: photos in /public/brand/forum (stills from the
 * forum film that also runs in the homepage hero), logos in /public/brand.
 * Keep files under /brand: the proxy redirects other public folders.
 */

const FORUM = "/brand/forum" as const;

export const DBC = {
  parentSite: "https://diambilaybusinesscenter.com",
  sisterSites: {
    richesses: "https://www.richessesdafriquebydbc.com",
    academie: "https://academieinvestirenafrique.fr",
  },
  logo: "/brand/dbc-icon.svg",
  logoDownload: "/brand/dbc-logo.svg",
  hero: {
    home: `${FORUM}/panel-discussion.jpg`,
    services: `${FORUM}/panel-discussion.jpg`,
  },
  photo: {
    incubation: `${FORUM}/pitch-session.jpg`,
    courses: `${FORUM}/podium.jpg`,
    investments: `${FORUM}/arrival.jpg`,
    mentorship: `${FORUM}/conversation.jpg`,
    events: `${FORUM}/host.jpg`,
    elearning: `${FORUM}/listener.jpg`,
    about: `${FORUM}/panel-discussion.jpg`,
    newsFallback: `${FORUM}/audience.jpg`,
    eventFallback: `${FORUM}/audience.jpg`,
  },
  gallery: [
    `${FORUM}/panel-discussion.jpg`,
    `${FORUM}/audience-question.jpg`,
    `${FORUM}/question.jpg`,
    `${FORUM}/panel-perspectives.jpg`,
  ],
} as const;
