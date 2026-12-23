import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@dbc/ui";
import { createReadClient } from "@dbc/supabase/server";
import { getCompanyInfo } from "@/lib/company-info";
import { JsonLd, articleJsonLd, breadcrumbJsonLd } from "@/lib/json-ld";
import { DBC } from "@/lib/dbc-assets";
import { NewsCard } from "@/components/news-card";
import { ShareButtons } from "@/components/share-buttons";
import {
  fetchRelatedPosts,
  readingTimeMinutes,
  toNewsCard,
  toLocale,
  bylineNames,
  type RawPostAuthor,
} from "@/lib/news";

export const revalidate = 60;

// Built on the first visit, then kept for the time above.
export function generateStaticParams() {
  return [];
}

async function getPost(slug: string) {
  const supabase = createReadClient();
  const { data } = await supabase
    .from("news_posts")
    .select(
      "id, slug, title_en, title_de, title_fr, excerpt_en, excerpt_de, excerpt_fr, body_en, body_de, body_fr, cover_image_url, author_name, published_at, updated_at, is_published, seo_title, seo_description, seo_title_en, seo_title_de, seo_title_fr, seo_description_en, seo_description_de, seo_description_fr, og_title_en, og_title_de, og_title_fr, og_description_en, og_description_de, og_description_fr, og_image_url, canonical_url, robots_noindex, robots_nofollow, schema_type, post_authors(role, sort_order, authors(slug, display_name, type, photo_url, role_title_en, role_title_de, role_title_fr, bio_en, bio_de, bio_fr, team_members(name, photo_url, role_en, role_de, role_fr, bio_en, bio_de, bio_fr), speakers(first_name, last_name, photo_url, title_en, title_de, title_fr, bio_en, bio_de, bio_fr), profiles(display_name, first_name, last_name, avatar_url)))"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data;
}

// A renamed slug → the article's current published slug (for 301s).
async function resolveSlugRedirect(slug: string): Promise<string | null> {
  const supabase = createReadClient();
  const { data } = await supabase
    .from("news_slug_history")
    .select("news_posts(slug, is_published)")
    .eq("old_slug", slug)
    .maybeSingle();
  const p = data?.news_posts as
    | { slug: string; is_published: boolean }
    | { slug: string; is_published: boolean }[]
    | null
    | undefined;
  const post = Array.isArray(p) ? p[0] : p;
  return post && post.is_published ? post.slug : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const l = (locale === "de" || locale === "fr" ? locale : "en") as "en" | "de" | "fr";
  const f = (k: string) =>
    (post as unknown as Record<string, string | null>)[`${k}_${l}`] ?? null;
  const title =
    f("seo_title") ??
    (post.seo_title as string | null) ??
    (post[`title_${l}` as "title_en" | "title_de" | "title_fr"] as string) ??
    post.title_en;
  const excerptKey = `excerpt_${l}` as "excerpt_en" | "excerpt_de" | "excerpt_fr";
  const bodyKey = `body_${l}` as "body_en" | "body_de" | "body_fr";
  const rawDesc =
    f("seo_description") ??
    (post.seo_description as string | null) ??
    (post[excerptKey] as string | null) ??
    ((post[bodyKey] as string) ?? "").slice(0, 160);
  const description = rawDesc.length > 160 ? rawDesc.slice(0, 157) + "..." : rawDesc;
  const ogTitle = f("og_title") ?? title;
  const ogDescription = f("og_description") ?? description;
  const image = (post.og_image_url as string | null) ?? post.cover_image_url;
  const canonical =
    (post.canonical_url as string | null) || `${SITE_URL}/${locale}/news/${slug}`;
  return {
    title,
    description: description || undefined,
    robots: {
      index: !(post.robots_noindex as boolean),
      follow: !(post.robots_nofollow as boolean),
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription || undefined,
      type: "article",
      publishedTime: post.published_at ?? undefined,
      modifiedTime: (post.updated_at as string | null) ?? undefined,
      images: image ? [{ url: image }] : undefined,
    },
    alternates: {
      canonical,
      languages: {
        en: `${SITE_URL}/en/news/${slug}`,
        de: `${SITE_URL}/de/news/${slug}`,
        fr: `${SITE_URL}/fr/news/${slug}`,
      },
    },
  };
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    const target = await resolveSlugRedirect(slug);
    if (target && target !== slug) permanentRedirect(`/${locale}/news/${target}`);
    notFound();
  }

  const l = (locale === "de" || locale === "fr" ? locale : "en") as
    | "en"
    | "de"
    | "fr";
  const title =
    (post[`title_${l}` as "title_en" | "title_de" | "title_fr"] as string) ||
    post.title_en;
  const body =
    (post[`body_${l}` as "body_en" | "body_de" | "body_fr"] as string) ||
    post.body_en;
  // Bodies are rich HTML (headings, links, lists), sanitized at write time
  // by the admin save action (see @dbc/legal sanitizeRichHtml) so this public
  // ISR render path stays free of the jsdom-backed sanitizer at runtime.
  const cover = post.cover_image_url ?? DBC.photo.newsFallback;
  const company = await getCompanyInfo();
  const excerptKey = `excerpt_${l}` as "excerpt_en" | "excerpt_de" | "excerpt_fr";
  const excerpt = (post[excerptKey] as string | null) ?? body.slice(0, 200);
  const readMin = readingTimeMinutes(body);
  const tNews = await getTranslations({ locale, namespace: "site.news" });
  const related = (await fetchRelatedPosts(post.id)).map((p) => toNewsCard(p, toLocale(locale)));
  const isUpdated =
    !!post.published_at &&
    !!post.updated_at &&
    new Date(post.updated_at as string).getTime() -
      new Date(post.published_at).getTime() >
      86_400_000;

  // Names resolve live from the linked Team/Speaker/admin profile (SSOT).
  const bylineAuthors = bylineNames(
    (post.post_authors as unknown as RawPostAuthor[] | null) ?? null,
    post.author_name as string | null
  ).map((a) => ({ slug: a.slug, display_name: a.name }));

  const jsonLd = articleJsonLd({
    title,
    description: excerpt,
    slug: post.slug,
    published_at: post.published_at ?? "",
    updated_at: (post.updated_at as string | null) ?? post.published_at ?? "",
    author_name: post.author_name,
    authors: bylineAuthors.map((a) => ({
      name: a.display_name,
      url: `${SITE_URL}/${locale}/news/author/${a.slug}`,
    })),
    cover_image_url: post.cover_image_url,
    publisher: company?.legal_name ?? "DBC Germany",
    publisher_logo: company?.logo_light_url ?? null,
    schemaType: (post.schema_type as string | null) ?? "NewsArticle",
  });
  const breadcrumb = breadcrumbJsonLd([
    { name: "DBC Germany", url: `${SITE_URL}/${locale}` },
    {
      name: l === "de" ? "News" : l === "fr" ? "Actualités" : "News",
      url: `${SITE_URL}/${locale}/news`,
    },
    { name: title, url: `${SITE_URL}/${locale}/news/${slug}` },
  ]);

  return (
    <article className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
      <Link
        href={`/${locale}/news`}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        &larr;{" "}
        {l === "de" ? "Alle News" : l === "fr" ? "Toutes les actualités" : "All news"}
      </Link>

      <Reveal>
      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {post.published_at && (
          <time dateTime={post.published_at}>
            {new Date(post.published_at).toLocaleDateString(locale, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
        )}
        <span className="flex flex-wrap items-center gap-1">
          <span aria-hidden>·</span>
          {bylineAuthors.map((a, i) => (
            <span key={a.slug}>
              {i > 0 && <span>, </span>}
              <Link
                href={`/${locale}/news/author/${a.slug}`}
                className="hover:text-foreground"
              >
                {a.display_name}
              </Link>
            </span>
          ))}
        </span>
        <span aria-hidden>·</span>
        <span>{tNews("minRead", { n: readMin })}</span>
        {isUpdated && (
          <span>
            ·{" "}
            {tNews("updatedOn", {
              date: new Date(post.updated_at as string).toLocaleDateString(locale, {
                year: "numeric",
                month: "long",
                day: "numeric",
              }),
            })}
          </span>
        )}
      </div>

      <h1 className="mt-3 font-heading text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
        {title}
      </h1>
      </Reveal>

      <Reveal delay={80}>
      <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl">
        <Image
          src={cover}
          alt={title}
          fill
          sizes="(min-width: 768px) 768px, 100vw"
          className="object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      </Reveal>

      <Reveal delay={160}>
      <div
        className="prose prose-neutral dark:prose-invert mt-10 max-w-none text-base leading-8 text-foreground [&_figure]:my-6 [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-lg [&_img]:rounded-lg"
        dangerouslySetInnerHTML={{ __html: body }}
      />
      </Reveal>

      <ShareButtons
        url={`${SITE_URL}/${locale}/news/${slug}`}
        title={title}
      />

      {related.length > 0 && (
        <Reveal delay={80}>
          <div className="mt-16 border-t border-border pt-10">
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              {tNews("related")}
            </h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              {related.map((card) => (
                <NewsCard key={card.slug} locale={locale} post={card} />
              ))}
            </div>
          </div>
        </Reveal>
      )}
    </article>
  );
}
