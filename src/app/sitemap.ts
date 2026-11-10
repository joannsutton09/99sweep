import { MetadataRoute } from 'next';
import { gamesCatalogue } from '@/content/games-data';
import { featuredBlogPost, blogPosts } from '@/content/blog';
import { guides } from '@/content/guides';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://99sweepstakes.com';
  const currentDate = new Date().toISOString();

  // Core public static marketing routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/games`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/rules`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/free-spin`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/affiliates`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  // Dynamic game detail routes
  const gameRoutes: MetadataRoute.Sitemap = gamesCatalogue.map((game) => ({
    url: `${baseUrl}/games/${game.slug}`,
    lastModified: currentDate,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Dynamic blog post routes
  const allPosts = [featuredBlogPost, ...blogPosts];
  const blogRoutes: MetadataRoute.Sitemap = allPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: currentDate,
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
    { url: `${baseUrl}/blog`, lastModified: currentDate, changeFrequency: 'weekly', priority: 0.7 },
  ];
  return [...staticRoutes, ...gameRoutes, ...guideRoutes, ...blogIndex, ...blogRoutes];
}
