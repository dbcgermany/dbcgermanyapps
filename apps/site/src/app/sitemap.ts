import type { MetadataRoute } from "next";
import { createReadClient } from "@dbc/supabase/server";
import { LOCALES } from "@dbc/types";
import { getLiveSections } from "@/lib/live-sections";
import { SITE_URL } from "@/lib/site-url";

export const revalidate = 3600;

// Events are missing on purpose: their pages belong to the ticket shop, which has its own sitemap.
const PAGES = [
  "",
  "/services",
  "/services/incubation",
  "/services/courses",
  "/services/investments",
  "/services/mentorship",
  "/services/elearning",
  "/about",
  "/team",
  "/partners",
  "/press",
  "/faq",
  "/contact",
  "/newsletter",
  "/imprint",
  "/privacy",
  "/terms",
  "/cookies",
  "/us-privacy-notice",
];

/** One entry per language, each naming the other two. */
function entries(path: string, changed?: string | null): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    LOCALES.map((locale) => [locale, `${SITE_URL}/${locale}${path}`])
  );
  return LOCALES.map((locale) => ({
    url: languages[locale],
    lastModified: changed ?? undefined,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = createReadClient();
  const [live, posts, categories, authors, team, jobs] = await Promise.all([
    getLiveSections(),
    db.from("news_posts").select("slug, updated_at").eq("is_published", true).eq("robots_noindex", false),
    db.from("news_categories").select("slug"),
    db.from("authors").select("slug").eq("is_public", true),
    db.from("team_members").select("slug").eq("visibility", "public"),
    db.from("job_offers").select("id").eq("is_published", true),
  ]);

  return [
    ...PAGES.flatMap((path) => entries(path)),
    ...(live.events ? entries("/events") : []),
    ...(live.jobs ? entries("/careers") : []),
    ...(posts.data ?? []).flatMap((post) => entries(`/news/${post.slug}`, post.updated_at)),
    ...(live.news
      ? [
          ...entries("/news"),
          ...(categories.data ?? []).flatMap(({ slug }) => entries(`/news/category/${slug}`)),
          ...(authors.data ?? []).flatMap(({ slug }) => entries(`/news/author/${slug}`)),
        ]
      : []),
    ...(team.data ?? []).flatMap(({ slug }) => entries(`/team/${slug}`)),
    ...(jobs.data ?? []).flatMap(({ id }) => entries(`/careers/${id}`)),
  ];
}
