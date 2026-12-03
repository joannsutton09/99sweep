import type { MetadataRoute } from 'next';
import { gamesCatalogue } from '@/content/games-data';
import { indexableBlogPosts } from '@/content/blog';
import { guides } from '@/content/guides';
import { gameExtras } from '@/content/game-extras';

/**
 * Single source of truth for every sitemap: /sitemap.xml (src/app/sitemap.ts) and the
 * Rank Math-style index (/sitemap_index.xml + page/game/post/guide child sitemaps).
 * Only indexable URLs belong here (no noindex pages).
 */
export const SITE_URL = 'https://99sweepstakes.com';

/**
 * Last real content edit of the core pages and of the game pages. Used only as the
 * <lastmod> of the page-sitemap / game-sitemap entries in /sitemap_index.xml.
 * Bump these when those pages actually change (never stamp the build time).
 */
export const CORE_PAGES_LAST_MODIFIED = '2026-11-27';
export const GAME_PAGES_LAST_MODIFIED = '2026-11-23';

type Entries = MetadataRoute.Sitemap;

export interface SitemapGroup {
  /** Child sitemap file name, e.g. "page-sitemap.xml". */
  file: string;
  entries: Entries;
  /** Fallback lastmod for the index entry when no URL in the group carries a date. */
  fallbackLastModified: string;
}

// lastModified is only set where there is a real edit date (blog posts, guides, game pages with
// dated unique copy in game-extras.ts). Stamping every
// URL with the build time teaches Google to ignore the sitemap's dates.
function coreRoutes(): Entries {
  return [
    { url: `${SITE_URL}`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/games`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/rules`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/free-spin`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/affiliates`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/author/olivia-jane-parker`, changeFrequency: 'monthly', priority: 0.6 },
  ];
}

function blogIndexRoute(): Entries {
  return [{ url: `${SITE_URL}/blog`, changeFrequency: 'weekly', priority: 0.7 }];
}

function guidesIndexRoute(): Entries {
  return [{ url: `${SITE_URL}/guides`, changeFrequency: 'weekly', priority: 0.8 }];
}

function gameRoutes(): Entries {
  return gamesCatalogue.map((game) => ({
    url: `${SITE_URL}/games/${game.slug}`,
    // Only game pages with a recorded edit date (unique copy in game-extras.ts) carry a lastmod.
    ...(gameExtras[game.slug]?.dateModified
      ? { lastModified: gameExtras[game.slug]?.dateModified }
      : {}),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));
}

function postRoutes(): Entries {
  return indexableBlogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.dateModified,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));
}

// Guides: only live guide URLs (the /guides hub itself is in guidesIndexRoute).
function guideRoutes(): Entries {
  return guides.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: g.dateModified,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));
}

/** Flat list in the historical /sitemap.xml order. */
export function allSitemapEntries(): Entries {
  return [
    ...coreRoutes(),
    ...gameRoutes(),
    ...guidesIndexRoute(),
    ...guideRoutes(),
    ...blogIndexRoute(),
    ...postRoutes(),
  ];
}

/** Rank Math-style groups for /sitemap_index.xml. */
export function sitemapGroups(): SitemapGroup[] {
  return [
    {
      file: 'page-sitemap.xml',
      entries: [...coreRoutes(), ...guidesIndexRoute(), ...blogIndexRoute()],
      fallbackLastModified: CORE_PAGES_LAST_MODIFIED,
    },
    {
      file: 'game-sitemap.xml',
      entries: gameRoutes(),
      fallbackLastModified: GAME_PAGES_LAST_MODIFIED,
    },
    {
      file: 'post-sitemap.xml',
      entries: postRoutes(),
      fallbackLastModified: CORE_PAGES_LAST_MODIFIED,
    },
    {
      file: 'guide-sitemap.xml',
      entries: guideRoutes(),
      fallbackLastModified: CORE_PAGES_LAST_MODIFIED,
    },
  ];
}

export function getSitemapGroup(file: string): SitemapGroup | undefined {
  return sitemapGroups().find((g) => g.file === file);
}

const toDate = (d: string | Date) => (typeof d === 'string' ? d : d.toISOString().slice(0, 10));

/** Newest lastModified in a group, or the group's fallback date. */
export function groupLastModified(group: SitemapGroup): string {
  const dates = group.entries
    .map((e) => (e.lastModified ? toDate(e.lastModified) : undefined))
    .filter((d): d is string => Boolean(d))
    .sort();
  const newest = dates.at(-1);
  return newest ?? group.fallbackLastModified;
}

const escapeXml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const XML_HEAD =
  '<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n';

export function renderSitemapIndex(): string {
  const items = sitemapGroups()
    .map(
      (g) =>
        `  <sitemap>\n    <loc>${escapeXml(`${SITE_URL}/${g.file}`)}</loc>\n    <lastmod>${groupLastModified(g)}</lastmod>\n  </sitemap>`,
    )
    .join('\n');
  return `${XML_HEAD}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
}

export function renderUrlset(entries: Entries): string {
  const items = entries
    .map((e) => {
      const parts = [`    <loc>${escapeXml(e.url)}</loc>`];
      if (e.lastModified) parts.push(`    <lastmod>${toDate(e.lastModified)}</lastmod>`);
      if (e.changeFrequency) parts.push(`    <changefreq>${e.changeFrequency}</changefreq>`);
      if (e.priority !== undefined) parts.push(`    <priority>${e.priority.toFixed(1)}</priority>`);
      return `  <url>\n${parts.join('\n')}\n  </url>`;
    })
    .join('\n');
  return `${XML_HEAD}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

export function xmlResponse(body: string): Response {
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, must-revalidate',
      'X-Robots-Tag': 'noindex, follow',
    },
  });
}
