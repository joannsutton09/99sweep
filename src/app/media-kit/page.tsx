import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import './media-kit.css';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import {
  BreadcrumbJsonLd,
  FaqPageJsonLd,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { CopyButton } from '@/components/media-kit/copy-button';
import { ThemeToggle } from '@/components/media-kit/theme-toggle';
import {
  absUrl,
  benefits,
  boilerplates,
  brandColors,
  brandFonts,
  brandGradient,
  brandVoice,
  cheatSheetRows,
  contact,
  differentiators,
  faqs,
  features,
  fieldById,
  hslString,
  icons,
  logoRules,
  logos,
  makerComment,
  media,
  MK_LAST_UPDATED,
  MK_LOGO_ZIP,
  MK_PATH,
  MK_URL,
  MK_ZIP,
  pressReleaseTemplate,
  pricing,
  proof,
  RESPONSIBLE_NOTE,
  rgbString,
  screenshots,
  sections,
  snapshot,
  socialImages,
  socials,
  standardSizes,
  tags,
  team,
  todoList,
  useCases,
  UTM_TEMPLATE,
  type MkAsset,
  type MkField,
  type MkListField,
} from '@/data/media-kit';

export const dynamic = 'force-static';

/** Cheat-sheet values composed from other fields (no own anchor on the page). */
const DERIVED = new Set(['logo-url', 'icon-url', 'screenshot-urls', 'social-links']);

const TITLE = '99Sweepstakes Media Kit & Press Kit – Logos, Facts, Screenshots';
const DESCRIPTION =
  'Official 99Sweepstakes media kit: company facts, descriptions, logos, brand colors, screenshots, contacts and FAQs, copy-ready for press, directories and AI agents.';

export const metadata: Metadata = buildMetadata({
  path: MK_PATH,
  title: TITLE,
  description: DESCRIPTION,
  image: absUrl('/media-kit/social/og-image-1200x630.png'),
  imageAlt: '99Sweepstakes logo on the brand purple background',
  imageWidth: 1200,
  imageHeight: 630,
  noindex: true,
});

/** File size from /public at build time (page is static). */
function fileSize(p: string | null | undefined) {
  if (!p) return null;
  try {
    const bytes = fs.statSync(path.join(process.cwd(), 'public', p)).size;
    return bytes > 1024 * 1024
      ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  } catch {
    return null;
  }
}
const fileName = (p: string) => p.split('/').pop() ?? p;

function Todo({ note }: { note?: string }) {
  return (
    <span>
      <span className="mk-todo">TODO</span>
      {note && <span className="mk-muted ml-2 text-sm">{note}</span>}
    </span>
  );
}

function FieldRow({ field }: { field: MkField }) {
  return (
    <div className="border-b border-[var(--mk-border)] py-3 last:border-0">
      <dt className="font-['Outfit'] text-[15px] font-bold">{field.label}</dt>
      <dd className="mt-1 text-[15px] leading-relaxed">
        <div className="flex items-start justify-between gap-3">
          <div id={field.id} className="mk-value min-w-0">
            {field.value ? field.value : <Todo note={field.note} />}
          </div>
          {field.value && <CopyButton text={field.value} srLabel={field.label} />}
        </div>
        {field.value && field.note && <p className="mk-muted mt-1 text-sm">{field.note}</p>}
        {field.value && field.maxChars && (
          <p className="mk-muted mt-1 text-xs">
            {field.value.length}/{field.maxChars} characters
          </p>
        )}
      </dd>
    </div>
  );
}

function Fields({ fields }: { fields: MkField[] }) {
  return (
    <dl className="mk-card px-4 sm:px-5">
      {fields.map((f) => (
        <FieldRow key={f.id} field={f} />
      ))}
    </dl>
  );
}

function ListBlock({ list }: { list: MkListField }) {
  return (
    <div className="mk-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-['Outfit'] text-[17px] font-bold">{list.label}</h3>
        {list.items && <CopyButton text={list.items.join('\n')} srLabel={list.label} />}
      </div>
      {list.items ? (
        <ul id={list.id} className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
          {list.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      ) : (
        <p id={list.id} className="mt-2">
          <Todo note={list.note} />
        </p>
      )}
    </div>
  );
}

function AssetCard({ asset }: { asset: MkAsset }) {
  if (!asset.path) {
    return (
      <li id={asset.id} className="mk-card p-4">
        <p className="font-['Outfit'] font-bold text-[var(--mk-strong)]">{asset.label}</p>
        <p className="mt-2">
          <Todo note={asset.note} />
        </p>
      </li>
    );
  }
  const url = absUrl(asset.path);
  const previewBg = asset.bg === 'dark' ? 'mk-preview-dark' : 'mk-preview-checker';
  const isIco = asset.format === 'ICO';
  return (
    <li id={asset.id} className="mk-card flex flex-col overflow-hidden">
      <div className={`${previewBg} flex h-32 items-center justify-center p-3`}>
        {isIco ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset.path} alt="" width={48} height={48} loading="lazy" />
        ) : (
          <Image
            src={asset.path}
            alt={`${asset.label} preview`}
            width={asset.width!}
            height={asset.height!}
            sizes="(max-width: 640px) 80vw, 260px"
            className="h-auto max-h-full w-auto max-w-full object-contain"
            style={asset.width! <= 64 ? { width: asset.width, height: asset.height } : undefined}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4 text-sm">
        <p className="font-['Outfit'] text-[15px] font-bold text-[var(--mk-strong)]">
          {asset.label}
        </p>
        <p className="mk-muted break-all">{fileName(asset.path)}</p>
        <p className="mk-muted">
          {asset.width}×{asset.height} px · {asset.format}
          {fileSize(asset.path) ? ` · ${fileSize(asset.path)}` : ''}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a className="mk-btn" href={asset.path} download aria-label={`Download ${asset.label}`}>
            Download
          </a>
          <CopyButton text={url} label="Copy URL" srLabel={asset.label} />
        </div>
      </div>
    </li>
  );
}

function SectionHead({
  id,
  n,
  title,
  intro,
}: {
  id: string;
  n: number;
  title: string;
  intro?: string;
}) {
  return (
    <header className="mb-4">
      <h2 id={`${id}-title`} className="font-['Outfit'] text-2xl font-black sm:text-3xl">
        <span className="mk-muted mr-2">{n}.</span>
        {title}
      </h2>
      {intro && <p className="mk-muted mt-1 text-[15px]">{intro}</p>}
    </header>
  );
}

function TextBlock({ id, label, text }: { id: string; label: string; text: string }) {
  return (
    <div className="mk-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-['Outfit'] text-[17px] font-bold">{label}</h3>
        <CopyButton text={text} srLabel={label} />
      </div>
      <p id={id} className="mk-value mt-2 text-[15px] leading-relaxed">
        {text}
      </p>
    </div>
  );
}

export default function MediaKitPage() {
  const cheatValue = (ref: string) => {
    if (ref === 'tags') return tags.items?.join(', ') ?? null;
    return fieldById(ref)?.value ?? null;
  };
  const todos = todoList();

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${MK_URL}#webpage`,
    url: MK_URL,
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: 'en-US',
    dateModified: MK_LAST_UPDATED,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
    primaryImageOfPage: absUrl('/media-kit/social/og-image-1200x630.png'),
  };

  return (
    <div className="pb-16">
      <BreadcrumbJsonLd items={breadcrumbItems([{ name: 'Media Kit', path: MK_PATH }])} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
      />
      <FaqPageJsonLd faqs={faqs.map(({ question, answer }) => ({ question, answer }))} />

      <div className="mx-auto max-w-[1180px] px-4 pt-4 sm:px-6">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Media Kit' }]} />
      </div>

      <div
        id="media-kit"
        className="mk mx-auto max-w-[1180px] rounded-none px-4 py-6 sm:rounded-3xl sm:px-6 lg:px-8"
      >
        <header className="flex flex-col gap-4 border-b border-[var(--mk-border)] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="mk-muted text-sm">
              Last updated <time dateTime={MK_LAST_UPDATED}>November 27, 2026</time>
            </p>
            <ThemeToggle />
          </div>
          <h1 className="font-['Outfit'] text-3xl leading-tight font-black sm:text-5xl">
            99Sweepstakes Media Kit
          </h1>
          <p className="max-w-[760px] text-[17px] leading-relaxed">
            Everything about 99Sweepstakes in one place, ready to copy: company facts, descriptions,
            logos, brand colors, screenshots, contacts and FAQs. Values marked{' '}
            <span className="mk-todo">TODO</span> are not provided yet; please do not fill them in
            with guesses.
          </p>
          <div className="flex flex-wrap gap-2">
            <a className="mk-btn" href={MK_ZIP} download>
              Download full kit (.zip){fileSize(MK_ZIP) ? ` · ${fileSize(MK_ZIP)}` : ''}
            </a>
            <a className="mk-btn mk-btn-ghost" href={MK_LOGO_ZIP} download>
              Logos only (.zip)
            </a>
            <a className="mk-btn mk-btn-ghost" href="/media-kit.json">
              media-kit.json
            </a>
            <a className="mk-btn mk-btn-ghost" href="/llms.txt">
              llms.txt
            </a>
          </div>
          <p className="mk-muted text-sm">{RESPONSIBLE_NOTE}</p>
        </header>

        <div className="mt-6 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="Media kit sections" className="lg:sticky lg:top-[124px] lg:self-start">
            <p className="font-['Outfit'] font-bold text-[var(--mk-strong)]">On this page</p>
            <ol className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[15px] lg:flex-col">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>
                    {s.number}. {s.title}
                  </a>
                </li>
              ))}
              <li>
                <a href="#todo">Missing details (TODO)</a>
              </li>
            </ol>
          </nav>

          <div className="min-w-0 space-y-12">
            {/* 1 */}
            <section
              id="company-snapshot"
              aria-labelledby="company-snapshot-title"
              className="space-y-4"
            >
              <SectionHead id="company-snapshot" n={1} title="Company snapshot" />
              <Fields fields={snapshot} />
              <div className="grid gap-4 md:grid-cols-2">
                <ListBlock list={tags} />
                <ListBlock list={useCases} />
                <ListBlock list={differentiators} />
              </div>
            </section>

            {/* 2 */}
            <section
              id="features-pricing"
              aria-labelledby="features-pricing-title"
              className="space-y-4"
            >
              <SectionHead
                id="features-pricing"
                n={2}
                title="Features & pricing"
                intro="99Sweepstakes is a website, not subscription software, so there are no plans."
              />
              <div className="grid gap-4 md:grid-cols-2">
                <ListBlock list={features} />
                <ListBlock list={benefits} />
              </div>
              <Fields fields={pricing} />
            </section>

            {/* 3 */}
            <section id="contact-legal" aria-labelledby="contact-legal-title" className="space-y-4">
              <SectionHead id="contact-legal" n={3} title="Contact & legal" />
              <Fields fields={contact} />
            </section>

            {/* 4 */}
            <section id="team" aria-labelledby="team-title" className="space-y-4">
              <SectionHead id="team" n={4} title="Team" />
              <div className="mk-card flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                <Image
                  id="founder-headshot"
                  src={team.headshot.path}
                  alt={team.name}
                  width={160}
                  height={160}
                  sizes="160px"
                  className="h-40 w-40 shrink-0 rounded-2xl object-cover"
                />
                <div className="min-w-0 space-y-2">
                  <h3 id="maker-name" className="font-['Outfit'] text-xl font-black">
                    {team.name}
                  </h3>
                  <p id="maker-role" className="mk-muted">
                    {team.role}
                  </p>
                  <p className="text-[15px]">
                    Profile: <a href={team.profileUrl}>{team.profileUrl}</a> · Email:{' '}
                    <a href={`mailto:${team.email}`}>{team.email}</a>
                  </p>
                  <p className="text-[15px]">
                    LinkedIn: <Todo /> · X: <Todo />
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a className="mk-btn" href={team.headshot.path} download>
                      Download headshot
                    </a>
                    <CopyButton
                      text={absUrl(team.headshot.path)}
                      label="Copy URL"
                      srLabel="headshot"
                    />
                  </div>
                </div>
              </div>
              <div className="mk-card p-4 sm:p-5">
                <p className="font-['Outfit'] font-bold text-[var(--mk-strong)]">
                  Founder(s) / maker(s)
                </p>
                <p id="founders" className="mt-1">
                  <Todo note="Not confirmed. Olivia Jane Parker is the person behind 99Sweepstakes (author and editor)." />
                </p>
              </div>
              <TextBlock id="maker-bio-50" label="Short bio (50 words)" text={team.bio50} />
              <TextBlock id="maker-bio-150" label="Bio (150 words)" text={team.bio150} />
              <TextBlock
                id="maker-first-comment"
                label="Maker “first comment” template for launch platforms"
                text={makerComment}
              />
            </section>

            {/* 5 */}
            <section id="brand-assets" aria-labelledby="brand-assets-title" className="space-y-6">
              <SectionHead
                id="brand-assets"
                n={5}
                title="Logos & brand assets"
                intro="Official logo art only, transparent PNG. Never redraw, recolor or stretch the logo."
              />
              <div>
                <h3 className="mb-3 font-['Outfit'] text-xl font-bold">Logos</h3>
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {logos.map((a) => (
                    <AssetCard key={a.id} asset={a} />
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 font-['Outfit'] text-xl font-bold">Icons & favicon</h3>
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {icons.map((a) => (
                    <AssetCard key={a.id} asset={a} />
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 font-['Outfit'] text-xl font-bold">Social & launch images</h3>
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {socialImages.map((a) => (
                    <AssetCard key={a.id} asset={a} />
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 font-['Outfit'] text-xl font-bold">Brand colors</h3>
                <div
                  className="mk-card mb-3 h-10"
                  style={{ background: brandGradient }}
                  role="img"
                  aria-label="Brand gradient: violet to magenta to gold"
                />
                <div className="mk-card overflow-x-auto">
                  <table id="brand-colors">
                    <thead>
                      <tr>
                        <th scope="col">Color</th>
                        <th scope="col">HEX</th>
                        <th scope="col">RGB</th>
                        <th scope="col">HSL</th>
                        <th scope="col">Use</th>
                      </tr>
                    </thead>
                    <tbody className="text-[14px]">
                      {brandColors.map((c) => (
                        <tr key={c.hex}>
                          <td>
                            <span className="inline-flex items-center gap-2">
                              <span
                                aria-hidden
                                className="inline-block h-5 w-5 rounded border border-[var(--mk-border)]"
                                style={{ background: c.hex }}
                              />
                              {c.name}
                            </span>
                          </td>
                          <td>
                            <span className="inline-flex items-center gap-2">
                              <code>{c.hex}</code>
                              <CopyButton text={c.hex} srLabel={`${c.name} hex`} />
                            </span>
                          </td>
                          <td>
                            <code>{rgbString(c.hex)}</code>
                          </td>
                          <td>
                            <code>{hslString(c.hex)}</code>
                          </td>
                          <td>{c.use}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <Fields fields={[...brandFonts, brandVoice]} />
              <div className="grid gap-4 md:grid-cols-2">
                {logoRules.map((l) => (
                  <ListBlock key={l.id} list={l} />
                ))}
              </div>
            </section>

            {/* 6 */}
            <section
              id="screenshots-media"
              aria-labelledby="screenshots-media-title"
              className="space-y-6"
            >
              <SectionHead
                id="screenshots-media"
                n={6}
                title="Screenshots & media"
                intro="Real captures of the live site (desktop and mobile)."
              />
              <ul className="grid gap-4 sm:grid-cols-2">
                {screenshots.map((s) => (
                  <li key={s.id} id={s.id} className="mk-card overflow-hidden">
                    <figure>
                      <Image
                        src={s.path}
                        alt={s.alt}
                        width={s.width}
                        height={s.height}
                        sizes="(max-width: 640px) 92vw, 440px"
                        className={`w-full ${s.device === 'mobile' ? 'mx-auto max-h-[420px] object-contain' : 'h-auto'}`}
                      />
                      <figcaption className="space-y-1 p-4 text-sm">
                        <p className="font-['Outfit'] text-[15px] font-bold text-[var(--mk-strong)]">
                          {s.caption}
                        </p>
                        <p className="mk-muted break-all">
                          {fileName(s.path)} · {s.width}×{s.height} · {fileSize(s.path)}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <a
                            className="mk-btn"
                            href={s.path}
                            download
                            aria-label={`Download screenshot: ${s.caption}`}
                          >
                            Download
                          </a>
                          <CopyButton text={absUrl(s.path)} label="Copy URL" srLabel={s.caption} />
                          <CopyButton text={s.alt} label="Copy alt" srLabel={s.caption} />
                        </div>
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
              <div>
                <h3 className="mb-3 font-['Outfit'] text-xl font-bold">Standard sizes</h3>
                <ul className="grid gap-4 sm:grid-cols-2">
                  {standardSizes.map((a) => (
                    <AssetCard key={a.id} asset={a} />
                  ))}
                </ul>
              </div>
              <Fields fields={media} />
            </section>

            {/* 7 */}
            <section
              id="social-profiles"
              aria-labelledby="social-profiles-title"
              className="space-y-4"
            >
              <SectionHead id="social-profiles" n={7} title="Social & profiles" />
              <Fields fields={socials} />
            </section>

            {/* 8 */}
            <section id="press-proof" aria-labelledby="press-proof-title" className="space-y-4">
              <SectionHead
                id="press-proof"
                n={8}
                title="Press & proof"
                intro="Nothing here until it is real and verifiable."
              />
              <Fields fields={proof} />
              {boilerplates.map((b) => (
                <TextBlock key={b.id} id={b.id} label={b.label} text={b.value!} />
              ))}
              <TextBlock
                id="press-release-template"
                label="Sample press release template"
                text={pressReleaseTemplate}
              />
            </section>

            {/* 9 */}
            <section
              id="listing-cheat-sheet"
              aria-labelledby="listing-cheat-sheet-title"
              className="space-y-4"
            >
              <SectionHead
                id="listing-cheat-sheet"
                n={9}
                title="Listing submission cheat sheet"
                intro="Ready answers for the most common directory form fields."
              />
              <div className="mk-card overflow-x-auto">
                <table id="cheat-sheet">
                  <thead>
                    <tr>
                      <th scope="col">Form field</th>
                      <th scope="col">Answer</th>
                      <th scope="col">
                        <span className="sr-only">Copy</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-[14px]">
                    {cheatSheetRows.map((r) => {
                      const v = cheatValue(r.ref);
                      const note =
                        r.ref === 'alternatives' ? fieldById('alternatives')?.note : undefined;
                      return (
                        <tr key={r.label} id={`cheat-${r.ref}`}>
                          <th scope="row" className="font-['Outfit'] whitespace-nowrap">
                            {r.label}
                          </th>
                          <td className="mk-value">
                            {v ?? <Todo note={note} />}
                            {!DERIVED.has(r.ref) && (
                              <>
                                {' '}
                                <a href={`#${r.ref}`} className="mk-muted text-xs">
                                  (#{r.ref})
                                </a>
                              </>
                            )}
                          </td>
                          <td>{v && <CopyButton text={v} srLabel={r.label} />}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mk-card p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-['Outfit'] text-[17px] font-bold">
                    UTM / tracking link format
                  </h3>
                  <CopyButton text={UTM_TEMPLATE} srLabel="UTM link format" />
                </div>
                <p id="utm-template" className="mk-value mt-2 text-[15px]">
                  <code>{UTM_TEMPLATE}</code>
                </p>
                <p className="mk-muted mt-2 text-sm">
                  Replace {'{directory}'} with a lowercase, hyphenated directory name, e.g.
                  product-hunt or alternativeto. Submissions are tracked privately.
                </p>
              </div>
            </section>

            {/* 10 */}
            <section id="faq" aria-labelledby="faq-title" className="space-y-4">
              <SectionHead id="faq" n={10} title="FAQ" />
              <div className="space-y-3">
                {faqs.map((f) => (
                  <div key={f.id} id={f.id} className="mk-card p-4 sm:p-5">
                    <h3 className="font-['Outfit'] text-[17px] font-bold">{f.question}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed">{f.answer}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="todo" aria-labelledby="todo-title" className="space-y-3">
              <h2 id="todo-title" className="font-['Outfit'] text-2xl font-black">
                Missing details (TODO)
              </h2>
              <p className="mk-muted text-[15px]">
                Not provided yet. Send updates to{' '}
                <a href="mailto:press@99sweepstakes.com">press@99sweepstakes.com</a>.
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {todos.map((g) => (
                  <div key={g.section} className="mk-card p-4">
                    <h3 className="font-['Outfit'] font-bold">{g.section}</h3>
                    <ul className="mt-1 list-disc pl-5 text-[14px]">
                      {g.items.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mk-muted pt-4 text-sm">
                {RESPONSIBLE_NOTE} See <Link href="/responsible-gaming">responsible gaming</Link>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
