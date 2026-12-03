import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { author, AUTHOR_PATH } from '@/content/authors';
import { MK_COMPANY } from '@/content/company';

/** Impressum / legal notice. Only details the owner has supplied (address + phone: t163u). */
export const metadata: Metadata = buildMetadata({
  path: '/impressum',
  title: 'Impressum (Legal Notice) | 99Sweepstakes',
  description:
    'Impressum and legal notice for 99sweepstakes.com: who is responsible for the website and its content, and how to contact us.',
});

const H2 = "font-['Outfit'] text-xl font-extrabold text-white sm:text-2xl";
const P = "font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]";
const LINK = 'font-semibold text-[var(--primary-text)] hover:underline';

export default function ImpressumPage() {
  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([{ name: 'Impressum', path: '/impressum' }])} />
      <div className="mx-auto max-w-[860px] px-4 pt-4 sm:px-6">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Impressum' }]} />
      </div>

      <article className="mx-auto mt-2 max-w-[860px] space-y-8 px-4 sm:px-6">
        <h1 className="font-['Outfit'] text-3xl font-black tracking-tight text-white sm:text-5xl">
          Impressum (Legal Notice)
        </h1>

        <section>
          <h2 className={H2}>Website</h2>
          <p className={`mt-2 ${P}`}>
            99Sweepstakes –{' '}
            <a href="https://99sweepstakes.com/" className={LINK}>
              99sweepstakes.com
            </a>
          </p>
        </section>

        <section>
          <h2 className={H2}>Responsible for the website and its content</h2>
          <p className={`mt-2 ${P}`}>
            <Link href={AUTHOR_PATH} className={LINK}>
              {author.name}
            </Link>
          </p>
        </section>

        <section>
          <h2 className={H2}>Address</h2>
          <address className={`mt-2 not-italic ${P}`}>
            99Sweepstakes
            <br />
            {MK_COMPANY.address.street}
            <br />
            {MK_COMPANY.address.city}, {MK_COMPANY.address.state} {MK_COMPANY.address.postalCode}
            <br />
            {MK_COMPANY.address.country}
          </address>
        </section>

        <section>
          <h2 className={H2}>Contact</h2>
          <p className={`mt-2 ${P}`}>
            Phone:{' '}
            <a href={MK_COMPANY.phoneHref} className={LINK}>
              {MK_COMPANY.phoneDisplay}
            </a>
            <br />
            Email:{' '}
            <a href="mailto:support@99sweepstakes.com" className={LINK}>
              support@99sweepstakes.com
            </a>
            <br />
            Press &amp; partnerships:{' '}
            <a href="mailto:press@99sweepstakes.com" className={LINK}>
              press@99sweepstakes.com
            </a>
            <br />
            Contact form:{' '}
            <Link href="/contact" className={LINK}>
              99sweepstakes.com/contact
            </Link>
          </p>
        </section>

        <section>
          <h2 className={H2}>Editorial responsibility</h2>
          <p className={`mt-2 ${P}`}>
            Guides and blog posts are written and reviewed by {author.name}. See our{' '}
            <Link href="/about#editorial-policy" className={LINK}>
              editorial policy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className={H2}>Disclaimer</h2>
          <p className={`mt-2 ${P}`}>
            Content on this website is general information for adults (18+) and is not legal or
            financial advice. No purchase necessary. Void where prohibited. Availability varies by
            state. External links are provided for convenience; we are not responsible for the
            content of external websites. Please play responsibly and see our{' '}
            <Link href="/responsible-gaming" className={LINK}>
              responsible gaming
            </Link>{' '}
            page.
          </p>
        </section>
      </article>
    </div>
  );
}
