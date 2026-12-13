import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import { pageSeo, SITE_URL } from '@/content/seo';
import { BreadcrumbJsonLd, ORGANIZATION_ID, WEBSITE_ID } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { CONTACT_EMAILS } from '@/content/contact';
import { author, AUTHOR_PATH } from '@/content/authors';
import { MK_COMPANY } from '@/content/company';

export const metadata: Metadata = buildMetadata({ ...pageSeo.contact });

const contacts = [
  {
    title: 'Player & site support (24/7)',
    text: 'Account, game login, bonus, deposit, redemption and technical questions.',
    email: CONTACT_EMAILS.support,
  },
  {
    title: 'Press, media & partnerships',
    text: 'Media requests, interviews and partnership proposals.',
    email: CONTACT_EMAILS.press,
  },
  {
    title: 'Affiliates',
    text: 'Questions about the 99Sweepstakes affiliate program.',
    email: CONTACT_EMAILS.affiliates,
  },
  {
    title: 'Editorial',
    text: `Questions or corrections about a guide or blog post go to ${author.name}.`,
    email: CONTACT_EMAILS.olivia,
  },
];

const LINK = 'font-semibold text-[var(--primary-text)] hover:underline';

export default function ContactPage() {
  const pageUrl = `${SITE_URL}/contact`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: pageSeo.contact.title,
    description: pageSeo.contact.description,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  };

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([pageSeo.contact])} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-[860px] px-4 pt-4 sm:px-6">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
      </div>

      <div className="mx-auto mt-2 max-w-[860px] px-4 sm:px-6">
        <h1 className="font-['Outfit'] text-3xl font-black tracking-tight text-white sm:text-5xl">
          Contact 99Sweepstakes
        </h1>
        <p className="mt-4 font-['Inter'] text-[17px] leading-relaxed text-[var(--text-body)]">
          Email the right team below. For the fastest game help, you can also use the Play Now form
          on any{' '}
          <Link href="/games" className={LINK}>
            game page
          </Link>
          .
        </p>

        <ul className="mt-8 grid items-start gap-4 sm:grid-cols-2">
          {contacts.map((c) => (
            <li
              key={c.email}
              className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-5"
            >
              <h2 className="font-['Outfit'] text-lg font-extrabold text-white">{c.title}</h2>
              <p className="mt-2 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
                {c.text}
              </p>
              <p className="mt-3 font-['Inter'] text-[16px]">
                <a href={`mailto:${c.email}`} className={`${LINK} break-all`}>
                  {c.email}
                </a>
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-5">
          <h2 className="font-['Outfit'] text-lg font-extrabold text-white">Phone & address</h2>
          <p className="mt-2 font-['Inter'] text-[16px] text-[var(--text-body)]">
            Phone:{' '}
            <a href={MK_COMPANY.phoneHref} className={LINK}>
              {MK_COMPANY.phoneDisplay}
            </a>
          </p>
          <address className="mt-2 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)] not-italic">
            99Sweepstakes, {MK_COMPANY.address.street}, {MK_COMPANY.address.city},{' '}
            {MK_COMPANY.address.state} {MK_COMPANY.address.postalCode}, {MK_COMPANY.address.country}
          </address>
        </div>

        <p className="mt-8 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
          Learn more{' '}
          <Link href="/about" className={LINK}>
            about 99Sweepstakes
          </Link>
          , meet our author{' '}
          <Link href={AUTHOR_PATH} className={LINK}>
            {author.name}
          </Link>
          , or read the{' '}
          <Link href="/impressum" className={LINK}>
            Impressum
          </Link>
          . 18+ only. Play responsibly.
        </p>
      </div>
    </div>
  );
}
