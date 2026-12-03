import { renderSitemapIndex, xmlResponse } from '@/lib/sitemap-data';

export const dynamic = 'force-static';

/** Rank Math-style sitemap index. */
export function GET() {
  return xmlResponse(renderSitemapIndex());
}
