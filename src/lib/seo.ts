import type { Metadata } from 'next';
import { SITE_URL } from '@/content/seo';

export const DEFAULT_OG_IMAGE = `${SITE_URL}/brand/99-logo-horizontal@2x.webp`;

export const absoluteUrl = (path: string) => (path === '/' ? SITE_URL : `${SITE_URL}${path}`);

interface BuildMetadataInput {
  path: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  noindex?: boolean;
}

/** Full metadata: title (absolute), description, canonical, Open Graph and Twitter. */
export function buildMetadata({
  path,
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  imageAlt = '99Sweepstakes',
  imageWidth,
  imageHeight,
  type = 'website',
  publishedTime,
  modifiedTime,
  authors,
  noindex,
}: BuildMetadataInput): Metadata {
  const url = absoluteUrl(path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: '99Sweepstakes',
      type,
      locale: 'en_US',
      images: [
        {
          url: image,
          alt: imageAlt,
          ...(imageWidth && imageHeight ? { width: imageWidth, height: imageHeight } : {}),
        },
      ],
      ...(type === 'article' && publishedTime
        ? { publishedTime, ...(modifiedTime ? { modifiedTime } : {}), authors }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** BreadcrumbList items: Home is always first. */
export function breadcrumbItems(trail: Array<{ name: string; path: string }>) {
  return [
    { name: 'Home', item: SITE_URL },
    ...trail.map((t) => ({ name: t.name, item: absoluteUrl(t.path) })),
  ];
}

/** Feature image (hero WebP + 1200x630 Open Graph JPEG) for a blog post or guide slug. */
export function featureImage(slug: string) {
  return {
    hero: `/images/feature/${slug}.webp`,
    og: `${SITE_URL}/images/feature/${slug}-og.jpg`,
    width: 1200,
    height: 630,
  };
}

/** "Nov 4, 2026" from an ISO date (UTC, so it never shifts a day). */
export function formatDate(iso: string, style: 'short' | 'long' = 'short') {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: style === 'short' ? 'short' : 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
