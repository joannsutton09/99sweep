import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import { BreadcrumbJsonLd, personSchema, WEBSITE_ID } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { AuthorAvatar } from '@/components/author/author-box';
import { author, AUTHOR_PATH, AUTHOR_PERSON_ID, AUTHOR_URL } from '@/content/authors';
import { editorialPolicy } from '@/content/editorial';
import { CONTACT_EMAILS } from '@/content/contact';
import { guides, GUIDES_PATH } from '@/content/guides';
import { indexableBlogPosts } from '@/content/blog';

const TITLE = 'Olivia Jane Parker – Author & Editor | 99Sweepstakes';
const DESCRIPTION =
  'Olivia Jane Parker is the person behind 99Sweepstakes. Her background in online gaming, the guides and posts she writes and reviews, and how she keeps them accurate.';

export const metadata: Metadata = buildMetadata({
  path: AUTHOR_PATH,
  title: TITLE,
  description: DESCRIPTION,
});

const H2 = "font-['Outfit'] text-2xl font-extrabold text-white sm:text-3xl";
const P = "font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)] sm:text-[17px]";
const LINK = 'font-semibold text-[var(--primary-text)] hover:underline';

export default function AuthorPage() {
  const articles = [
    ...guides.map((g) => ({
      href: `${GUIDES_PATH}/${g.slug}`,
      title: g.title,
      kind: 'Guide',
      dateModified: g.dateModified,
    })),
    ...indexableBlogPosts.map((p) => ({
      href: `/blog/${p.slug}`,
      title: p.title,
      kind: 'Blog post',
      dateModified: p.dateModified,
    })),
  ];

  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${AUTHOR_URL}#webpage`,
    url: AUTHOR_URL,
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': AUTHOR_PERSON_ID },
    mainEntity: personSchema(),
    hasPart: articles.map((a) => ({
      '@type': 'Article',
      headline: a.title,
      url: `https://99sweepstakes.com${a.href}`,
      author: { '@id': AUTHOR_PERSON_ID },
    })),
  };

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([{ name: author.name, path: AUTHOR_PATH }])} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      <div className="mx-auto max-w-[860px] px-4 pt-4 sm:px-6">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: author.name }]} />
      </div>

      <article className="mx-auto mt-2 max-w-[860px] px-4 sm:px-6">
        <header className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <AuthorAvatar size={120} lazy={false} />
          <div>
            <h1 className="font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-white sm:text-5xl">
              {author.name}
            </h1>
            <p className="mt-2 font-['Inter'] text-[17px] font-semibold text-[var(--accent)]">
              {author.jobTitle}
            </p>
          </div>
        </header>

        <section className="mt-8 space-y-4" aria-label="Biography">
          {author.bio.map((para) => (
            <p key={para} className={P}>
              {para}
            </p>
          ))}
        </section>

        <section className="mt-10">
          <h2 className={H2}>Areas of expertise</h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {author.knowsAbout.map((topic) => (
              <li
                key={topic}
                className="rounded-full border border-[var(--border)] px-4 py-1.5 font-['Inter'] text-[14px] text-[var(--text-body)]"
              >
                {topic}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className={H2}>What Olivia writes and reviews</h2>
          <p className={`mt-4 ${P}`}>
            Olivia writes and reviews every{' '}
            <Link href={GUIDES_PATH} className={LINK}>
              guide
            </Link>{' '}
            and{' '}
            <Link href="/blog" className={LINK}>
              blog post
            </Link>{' '}
            on 99Sweepstakes: how sweepstakes and fish table games work, how to get started, how
            bonuses, deposits and redemptions work under our{' '}
            <Link href="/rules" className={LINK}>
              house rules
            </Link>
            , and playing responsibly.
          </p>
        </section>

        <section className="mt-10">
          <h2 className={H2}>Experience</h2>
          <ol className="mt-4 space-y-4">
            {author.roles.map((role) => (
              <li
                key={role.organization}
                className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-4 sm:p-5"
              >
                <p className="font-['Outfit'] text-lg font-extrabold text-white">
                  {role.organization}
                </p>
                <p className="font-['Inter'] text-sm font-semibold text-[var(--accent)]">
                  {role.period}
                </p>
                <p className={`mt-2 ${P}`}>{role.summary}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10">
          <h2 className={H2}>Editorial approach</h2>
          <ul className={`mt-4 list-disc space-y-2 pl-6 ${P}`}>
            {editorialPolicy.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className={`mt-4 ${P}`}>
            Read the full{' '}
            <Link href="/about#editorial-policy" className={LINK}>
              editorial policy
            </Link>
            .
          </p>
        </section>

        <section className="mt-10">
          <h2 className={H2}>Guides and posts by Olivia</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {articles.map((a) => (
              <li key={a.href}>
                <Link
                  href={a.href}
                  className="block h-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-4 transition-colors hover:border-[var(--accent)]"
                >
                  <span className="font-['Inter'] text-xs font-bold tracking-wide text-[var(--accent)] uppercase">
                    {a.kind}
                  </span>
                  <span className="mt-1 block font-['Outfit'] text-lg font-extrabold text-white">
                    {a.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className={H2}>Contact</h2>
          <p className={`mt-4 ${P}`}>
            Email Olivia at{' '}
            <a href={`mailto:${CONTACT_EMAILS.olivia}`} className={LINK}>
              {CONTACT_EMAILS.olivia}
            </a>{' '}
            with questions or corrections about an article. For player and account help, email{' '}
            <a href={`mailto:${CONTACT_EMAILS.support}`} className={LINK}>
              {CONTACT_EMAILS.support}
            </a>{' '}
            or see the{' '}
            <Link href="/contact" className={LINK}>
              contact page
            </Link>
            . Legal details are in the{' '}
            <Link href="/impressum" className={LINK}>
              Impressum
            </Link>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
