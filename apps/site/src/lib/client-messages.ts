type Messages = { [key: string]: unknown };

const pick = (from: Messages, keys: string[]): Messages =>
  Object.fromEntries(keys.filter((key) => key in from).map((key) => [key, from[key]]));

/**
 * The texts that components in the browser use (`useTranslations`). The rest
 * stays on the server, so a page does not carry the texts of the admin and
 * the ticket shop. A component that needs another group adds it here.
 */
export function clientMessages(all: Messages): Messages {
  const site = all.site as Messages;
  return {
    ...pick(all, ["errors", "funnelWizard", "person", "ui"]),
    site: {
      ...pick(site, ["nav", "theme", "news", "newsletter", "funnel"]),
      careers: pick(site.careers as Messages, ["form"]),
    },
  };
}
