import React from 'react';
import Link from 'next/link';
import { AlertTriangle, FileText } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { GlassCard } from '@/components/ui/glass-card';
import { LegalDocument } from '@/content/legal-documents';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { breadcrumbItems } from '@/lib/seo';

export interface LegalPageTemplateProps {
  document: LegalDocument;
}

export const LegalPageTemplate: React.FC<LegalPageTemplateProps> = ({ document }) => {
  return (
    <div className="pb-24">
      <BreadcrumbJsonLd
        items={breadcrumbItems([
          {
            name: document.title,
            path:
              document.slug === 'responsible-play' ? '/responsible-gaming' : `/${document.slug}`,
          },
        ])}
      />
      <div className="mx-auto max-w-[900px] px-6 pt-4">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: document.title }]} />

        {/* Visible Draft Banner per Phase 6 Requirement 3 */}
        <div className="mt-6 flex items-start gap-4 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-5">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent)]" />
          <div>
            <h4 className="font-['Outfit'] text-base font-bold text-white">
              Draft – Pending Formal Legal Review
            </h4>
            <p className="mt-1 font-['Inter'] text-xs leading-relaxed text-[var(--text-body)] sm:text-[13px]">
              This document is a technical and regulatory compliance placeholder. Official terms,
              rules, and company particulars will be finalized and certified by gaming counsel prior
              to launch.
            </p>
          </div>
        </div>

        {/* Document Header */}
        <div className="mt-8 border-b border-[var(--border)] pb-8">
          <div className="flex items-center gap-2 font-['Inter'] text-sm font-semibold tracking-wider text-[var(--primary-text)] uppercase">
            <FileText className="h-4 w-4" />
            <span>Legal Document</span>
          </div>
          <h1 className="mt-3 font-['Outfit'] text-3xl font-black tracking-tight text-[var(--text-heading)] sm:text-4xl lg:text-5xl">
            {document.title}
          </h1>
          <p className="mt-2 font-['Inter'] text-sm text-[var(--text-muted)]">
            Last updated: {document.lastUpdated}
          </p>
        </div>

        {/* Document Body */}
        <div className="mt-10 space-y-10">
          {document.sections.map((section, idx) => (
            <GlassCard key={idx} radius={20} className="p-6 sm:p-8">
              <h2 className="mb-4 font-['Outfit'] text-xl font-bold text-white">
                {section.heading}
              </h2>
              <div className="space-y-4 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)] sm:text-[16px]">
                {section.body.map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Footer Quick Links */}
        <div className="mt-12 rounded-2xl border border-[var(--border)] bg-[var(--bg-card-solid)] p-6 text-center font-['Inter'] text-sm text-[var(--text-body)]">
          <span className="font-semibold text-[var(--text-body)]">Related Legal Information:</span>{' '}
          <Link
            href="/terms"
            className="mx-1 text-[var(--primary-text)] underline hover:text-white"
          >
            Terms of Service
          </Link>{' '}
          •{' '}
          <Link
            href="/privacy"
            className="mx-1 text-[var(--primary-text)] underline hover:text-white"
          >
            Privacy Policy
          </Link>{' '}
          •{' '}
          <Link
            href="/sweepstakes-rules"
            className="mx-1 text-[var(--primary-text)] underline hover:text-white"
          >
            Sweepstakes Rules
          </Link>{' '}
          •{' '}
          <Link
            href="/responsible-gaming"
            className="mx-1 text-[var(--primary-text)] underline hover:text-white"
          >
            Responsible Play
          </Link>{' '}
          •{' '}
          <Link
            href="/game-fairness"
            className="mx-1 text-[var(--primary-text)] underline hover:text-white"
          >
            Game Fairness
          </Link>{' '}
          •{' '}
          <Link
            href="/contact"
            className="mx-1 text-[var(--primary-text)] underline hover:text-white"
          >
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
};
