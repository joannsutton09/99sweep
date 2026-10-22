import type { Metadata } from 'next';
import { SITE_URL } from '@/content/seo';

export const DEFAULT_OG_IMAGE = `${SITE_URL}/brand/99-logo-horizontal@2x.png`;

export const absoluteUrl = (path: string) => (path === '/' ? SITE_URL : `${SITE_URL}${path}`);

interface BuildMetadataInput {
  path: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  authors?: string[];
  noindex?: boolean;
}

/** Full metadata: title (absolute), description, canonical, Open Graph and Twitter. */
export function buildMetadata({
  path,
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  imageAlt = '99sweepstakes – sweepstakes games online',
  type = 'website',
  publishedTime,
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
      siteName: '99sweepstakes',
      type,
      locale: 'en_US',
      images: [{ url: image, alt: imageAlt }],
      ...(type === 'article' && publishedTime ? { publishedTime, authors } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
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
