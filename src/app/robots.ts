import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://99sweepstakes.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/login',
          '/signup',
          '/forgot-password',
          '/verify-email',
          '/account',
          '/not-available',
          '/styleguide',
          '/privacy',
          '/terms',
          '/responsible-gaming',
          '/game-fairness',
          '/rng-certification',
          '/sweepstakes-rules',
          '/contact',
          '/api/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
