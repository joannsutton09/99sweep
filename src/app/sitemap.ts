import { MetadataRoute } from 'next';
import { gamesCatalogue } from '@/content/games-data';
import { indexableBlogPosts } from '@/content/blog';
import { guides } from '@/content/guides';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://99sweepstakes.com';

  // lastModified is only set where there is a real edit date (blog posts, guides). Stamping every
  // URL with the build time teaches Google to ignore the sitemap's dates.
  // Core public static marketing routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/games`,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/rules`,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/free-spin`,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/affiliates`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  // Dynamic game detail routes
  const gameRoutes: MetadataRoute.Sitemap = gamesCatalogue.map((game) => ({
    url: `${baseUrl}/games/${game.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Dynamic blog post routes
  const blogRoutes: MetadataRoute.Sitemap = indexableBlogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.dateModified,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  // Guides: only live guide URLs. The /guides index stays noindex until the hub (week 9).
  const guideRoutes: MetadataRoute.Sitemap = guides.map((g) => ({
    url: `${baseUrl}/guides/${g.slug}`,
    lastModified: g.dateModified,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const blogIndex: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/blog`, changeFrequency: 'weekly', priority: 0.7 },
  ];
  return [...staticRoutes, ...gameRoutes, ...guideRoutes, ...blogIndex, ...blogRoutes];
}
