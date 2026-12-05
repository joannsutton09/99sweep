import type { Metadata } from 'next';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import { HomeRoyale } from '@/components/home/royale/home-royale';
import { BreadcrumbJsonLd, FaqPageJsonLd } from '@/components/seo/json-ld';
import { homeFaqs } from '@/content/faqs';
import { homeGames, type HomeGame } from '@/content/home-games';
import { isUapiConfigured, listUapiGames, UAPI_CODE_TO_SLUG } from '@/lib/uapi';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = buildMetadata({ ...pageSeo.home });

export default async function HomePage() {
  let activeGames: HomeGame[] = homeGames;

  if (isUapiConfigured()) {
    try {
      const res = await listUapiGames();
      const localBySlug = new Map(homeGames.map((g) => [g.pageSlug, g]));
      activeGames = (res.data ?? []).map((ug) => {
        const slug = UAPI_CODE_TO_SLUG[ug.code] ?? ug.code.toLowerCase().replace(/_/g, '-');
        const local = localBySlug.get(slug);
        return {
          id: slug,
          name: ug.name,
          formerly: local?.formerly,
          logo: ug.logo_url || local?.logo || `/games/tiles/${slug}.webp`,
          tileBg: local?.tileBg ?? '#f7f7f7',
          pageSlug: slug,
          badge: local?.badge,
        };
      });
    } catch {
      activeGames = [];
    }
  }

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbItems([])} />
      <FaqPageJsonLd faqs={homeFaqs} />
      <HomeRoyale games={activeGames} />
    </>
  );
}
