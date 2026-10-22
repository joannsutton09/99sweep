import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import { HomeRoyale } from '@/components/home/royale/home-royale';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { breadcrumbItems } from '@/lib/seo';
import { FaqPageJsonLd } from '@/components/seo/json-ld';
import { homeFaqs } from '@/content/faqs';

export const metadata: Metadata = buildMetadata({ ...pageSeo.home });

export default function HomePage() {
  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbItems([])} />
      <FaqPageJsonLd faqs={homeFaqs} />
      <HomeRoyale />
    </>
  );
}
