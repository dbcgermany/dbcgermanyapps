import { cache } from "react";
import { createReadClient } from "@dbc/supabase/server";

/** Sections that only make sense while they have something to show. */
export type LiveSections = {
  news: boolean;
  events: boolean;
  jobs: boolean;
};

type CountResult = { count: number | null; error: unknown };

// If the database does not answer, the section stays visible.
const hasRows = ({ count, error }: CountResult) => Boolean(error) || (count ?? 0) > 0;

/**
 * Which of these sections have published content. The menu, footer, homepage,
 * services, FAQ and sitemap leave a section out while it is empty.
 */
export const getLiveSections = cache(async (): Promise<LiveSections> => {
  const db = createReadClient();
  const published = (table: "news_posts" | "events" | "job_offers") =>
    db.from(table).select("id", { count: "exact", head: true }).eq("is_published", true);

  const [news, events, jobs] = await Promise.all([
    published("news_posts"),
    published("events").gte("ends_at", new Date().toISOString()),
    published("job_offers"),
  ]);
  return { news: hasRows(news), events: hasRows(events), jobs: hasRows(jobs) };
});
