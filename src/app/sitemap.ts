import type { MetadataRoute } from 'next';
import { allSitemapEntries } from '@/lib/sitemap-data';

/** /sitemap.xml: flat list. URL list and lastmod logic live in src/lib/sitemap-data.ts. */
export default function sitemap(): MetadataRoute.Sitemap {
  return allSitemapEntries();
}
