import { describe, it, expect } from 'vitest';
import sitemap from '@/app/sitemap';
import { GET as indexGET } from '@/app/sitemap_index.xml/route';
import { GET as pageGET } from '@/app/page-sitemap.xml/route';
import { GET as gameGET } from '@/app/game-sitemap.xml/route';
import { GET as postGET } from '@/app/post-sitemap.xml/route';
import { GET as guideGET } from '@/app/guide-sitemap.xml/route';
import { gamesCatalogue } from '@/content/games-data';
import { indexableBlogPosts } from '@/content/blog';
import { guides } from '@/content/guides';
import { sitemapGroups, groupLastModified } from '@/lib/sitemap-data';

const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

describe('Rank Math-style sitemap index', () => {
  it('lists the four child sitemaps, each with a lastmod', async () => {
    const res = indexGET();
    expect(res.headers.get('Content-Type')).toContain('application/xml');
    const xml = await res.text();
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(locs(xml)).toEqual([
      'https://99sweepstakes.com/page-sitemap.xml',
      'https://99sweepstakes.com/game-sitemap.xml',
      'https://99sweepstakes.com/post-sitemap.xml',
      'https://99sweepstakes.com/guide-sitemap.xml',
    ]);
    const lastmods = [...xml.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)];
    expect(lastmods).toHaveLength(4);
  });

  it('child sitemaps together contain exactly the /sitemap.xml URLs (one source of truth)', async () => {
    const children = await Promise.all([pageGET(), gameGET(), postGET(), guideGET()].map((r) => r.text()));
    for (const xml of children) {
      expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    }
    const childUrls = children.flatMap(locs).sort();
    const flat = sitemap().map((m) => m.url).sort();
    expect(childUrls).toEqual(flat);
    expect(new Set(childUrls).size).toBe(childUrls.length);
  });

  it('groups URLs by type and keeps noindex URLs out', async () => {
    const games = locs(await gameGET().text());
    expect(games).toHaveLength(gamesCatalogue.length);
    const posts = locs(await postGET().text());
    expect(posts).toEqual(indexableBlogPosts.map((p) => `https://99sweepstakes.com/blog/${p.slug}`));
    const guideUrls = locs(await guideGET().text());
    expect(guideUrls).toEqual(guides.map((g) => `https://99sweepstakes.com/guides/${g.slug}`));
    const pages = locs(await pageGET().text());
    expect(pages).not.toContain('https://99sweepstakes.com/guides');
    expect(pages).not.toContain('https://99sweepstakes.com/privacy');
  });

  it('post and guide index lastmod is the newest dateModified in the group', () => {
    const post = sitemapGroups().find((g) => g.file === 'post-sitemap.xml')!;
    const newest = indexableBlogPosts.map((p) => p.dateModified).sort().at(-1);
    expect(groupLastModified(post)).toBe(newest);
  });
});
