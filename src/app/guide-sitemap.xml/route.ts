import { getSitemapGroup, renderUrlset, xmlResponse } from '@/lib/sitemap-data';

export const dynamic = 'force-static';

export function GET() {
  return xmlResponse(renderUrlset(getSitemapGroup('guide-sitemap.xml')?.entries ?? []));
}
