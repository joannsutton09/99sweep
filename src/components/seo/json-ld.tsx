import React from 'react';
import { CONTACT_EMAILS } from '@/content/contact';
import { MK_COMPANY } from '@/content/company';
import {
  author,
  AUTHOR_IMAGE,
  AUTHOR_IMAGE_URL,
  AUTHOR_PERSON_ID,
  AUTHOR_URL,
} from '@/content/authors';

/** Brand-name variants people search for. */
export const BRAND_ALTERNATE_NAMES = [
  '99 Sweepstakes',
  '99sweepstakes',
  '99sweepstakes.com',
  '99 Sweeps',
];

export const SITE_ORIGIN = 'https://99sweepstakes.com';
/** One brand entity, referenced from every page by this @id. */
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;

export const BRAND_FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61596656175667';
export const BRAND_LINKEDIN_URL = 'https://www.linkedin.com/in/99sweepstakes/';

/**
 * Official brand profiles. Add a URL here only after the account actually exists
 * (X, Instagram, Pinterest, YouTube, etc.).
 */
export const BRAND_SAME_AS: string[] = [BRAND_FACEBOOK_URL, BRAND_LINKEDIN_URL];

/** Full Organization entity for 99Sweepstakes (used sitewide and on /about). */
export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: '99Sweepstakes',
    alternateName: BRAND_ALTERNATE_NAMES,
    url: SITE_ORIGIN,
    description:
      '99Sweepstakes is the official website at 99sweepstakes.com for playing popular sweepstakes games online, including Fire Kirin, Juwa, Orion Stars, Milky Way and Game Vault, with one simple set of house rules and 24/7 support.',
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_ORIGIN}/#logo`,
      url: `${SITE_ORIGIN}/brand/99-logo-horizontal@2x.webp`,
      contentUrl: `${SITE_ORIGIN}/brand/99-logo-horizontal@2x.webp`,
      width: 1594,
      height: 282,
      caption: '99Sweepstakes logo',
    },
    image: { '@id': `${SITE_ORIGIN}/#logo` },
    foundingDate: MK_COMPANY.foundedYear,
    numberOfEmployees: {
      '@type': 'QuantitativeValue',
      minValue: MK_COMPANY.employees.min,
      maxValue: MK_COMPANY.employees.max,
    },
    telephone: MK_COMPANY.phoneE164,
    email: CONTACT_EMAILS.support,
    address: {
      '@type': 'PostalAddress',
      streetAddress: MK_COMPANY.address.street,
      addressLocality: MK_COMPANY.address.city,
      addressRegion: MK_COMPANY.address.stateCode,
      postalCode: MK_COMPANY.address.postalCode,
      addressCountry: MK_COMPANY.address.countryCode,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: CONTACT_EMAILS.support,
        url: `${SITE_ORIGIN}/contact`,
        availableLanguage: ['English'],
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59',
        },
      },
      {
        '@type': 'ContactPoint',
        contactType: 'press',
        email: CONTACT_EMAILS.press,
        url: `${SITE_ORIGIN}/contact`,
        availableLanguage: ['English'],
      },
    ],
    employee: { '@id': AUTHOR_PERSON_ID },
    sameAs: BRAND_SAME_AS,
  };
}

/** Full Person entity for the site's author (rendered on the author page). */
export function personSchema() {
  return {
    '@type': 'Person',
    '@id': AUTHOR_PERSON_ID,
    name: author.name,
    givenName: author.givenName,
    familyName: author.familyName,
    url: AUTHOR_URL,
    image: {
      '@type': 'ImageObject',
      '@id': `${AUTHOR_URL}#image`,
      url: AUTHOR_IMAGE_URL,
      contentUrl: AUTHOR_IMAGE_URL,
      width: AUTHOR_IMAGE.largeSize,
      height: AUTHOR_IMAGE.largeSize,
      caption: author.name,
    },
    email: CONTACT_EMAILS.olivia,
    jobTitle: author.jobTitle,
    description: author.shortBio,
    worksFor: { '@id': ORGANIZATION_ID },
    knowsAbout: [...author.knowsAbout],
    ...(author.sameAs.length ? { sameAs: [...author.sameAs] } : {}),
  };
}

/** Reference to the author Person entity (for article author/reviewedBy). */
export const personRef = {
  '@type': 'Person',
  '@id': AUTHOR_PERSON_ID,
  name: author.name,
  url: AUTHOR_URL,
  image: AUTHOR_IMAGE_URL,
};

/** Reference to the sitewide brand entity (for publisher/about/isPartOf). */
export const organizationRef = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: '99Sweepstakes',
  url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/brand/99-logo-horizontal@2x.webp`,
};

export function OrganizationJsonLd() {
  const schema = { '@context': 'https://schema.org', ...organizationSchema() };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function WebSiteJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: '99Sweepstakes',
    alternateName: BRAND_ALTERNATE_NAMES,
    url: SITE_ORIGIN,
    inLanguage: 'en-US',
    publisher: organizationRef,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface BreadcrumbItem {
  name: string;
  item: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.item,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqPageJsonLd({ faqs }: { faqs: FaqItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface ArticleJsonLdProps {
  headline: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  image?: string;
  /** Visible byline only; schema author is the author Person entity. */
  authorName?: string;
  url: string;
}

export function ArticleJsonLd({
  headline,
  description,
  datePublished,
  dateModified,
  image = 'https://99sweepstakes.com/images/blog/blog-hero.png',
  url,
}: ArticleJsonLdProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    image,
    datePublished,
    dateModified: dateModified || datePublished,
    author: personRef,
    publisher: organizationRef,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface ItemListJsonLdProps {
  name: string;
  items: Array<{ name: string; url: string }>;
}

export function ItemListJsonLd({ name, items }: ItemListJsonLdProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
