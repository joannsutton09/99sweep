import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://99sweepstakes.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Legal/contact drafts are crawlable so their noindex meta tag is seen.
        disallow: [
          '/login',
          '/signup',
          '/forgot-password',
          '/verify-email',
          '/account',
          '/not-available',
          '/styleguide',
          '/api/',
          '/media-kit/tracker',
        ],
      },
    ],
    sitemap: [`${baseUrl}/sitemap_index.xml`, `${baseUrl}/sitemap.xml`],
    host: baseUrl,
  };
}
