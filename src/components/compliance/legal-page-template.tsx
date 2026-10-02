import React from 'react';
import Link from 'next/link';
import { AlertTriangle, FileText } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { GlassCard } from '@/components/ui/glass-card';
import { LegalDocument } from '@/content/legal-documents';

export interface LegalPageTemplateProps {
  document: LegalDocument;
}

export const LegalPageTemplate: React.FC<LegalPageTemplateProps> = ({ document }) => {
  return (
    <div className="pb-24">
      <div className="mx-auto max-w-[900px] px-6 pt-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: document.title },
          ]}
        />

        {/* Visible Draft Banner per Phase 6 Requirement 3 */}
        <div className="mt-6 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-5 flex items-start gap-4">
          <AlertTriangle className="h-6 w-6 text-[var(--accent)] shrink-0 mt-0.5" />
          <div>
            <h4 className="font-['Outfit'] text-base font-bold text-white">
              Draft – Pending Formal Legal Review
            </h4>
            <p className="mt-1 font-['Inter'] text-xs sm:text-[13px] leading-relaxed text-[var(--text-body)]">
              This document is a technical and regulatory compliance placeholder. Official terms,
              rules, and company particulars will be finalized and certified by gaming counsel
              prior to launch.
            </p>
          </div>
        </div>

        {/* Document Header */}
        <div className="mt-8 border-b border-[var(--border)] pb-8">
          <div className="flex items-center gap-2 text-xs font-['Inter'] font-semibold text-[var(--primary)] uppercase tracking-wider">
            <FileText className="h-4 w-4" />
            <span>Legal Document</span>
          </div>
          <h1 className="mt-3 font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[var(--text-heading)]">
            {document.title}
          </h1>
          <p className="mt-2 font-['Inter'] text-xs text-[var(--text-muted)]">
            Last updated: {document.lastUpdated}
          </p>
        </div>

        {/* Document Body */}
        <div className="mt-10 space-y-10">
          {document.sections.map((section, idx) => (
            <GlassCard key={idx} radius={20} className="p-6 sm:p-8 bg-[#10101E]/80 border border-[var(--border)]">
              <h2 className="font-['Outfit'] text-xl font-bold text-white mb-4">
                {section.heading}
              </h2>
              <div className="space-y-4 font-['Inter'] text-sm sm:text-[15px] leading-relaxed text-[var(--text-body)]">
                {section.body.map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Footer Quick Links */}
        <div className="mt-12 rounded-2xl border border-[var(--border)] bg-[#12121E] p-6 text-center text-xs font-['Inter'] text-[var(--text-muted)]">
          <span className="font-semibold text-[var(--text-body)]">Related Legal Information:</span>{' '}
          <Link href="/terms" className="underline hover:text-white mx-1">
            Terms of Service
          </Link>{' '}
          •{' '}
          <Link href="/privacy" className="underline hover:text-white mx-1">
            Privacy Policy
          </Link>{' '}
          •{' '}
          <Link href="/sweepstakes-rules" className="underline hover:text-white mx-1">
            Sweepstakes Rules
          </Link>{' '}
          •{' '}
          <Link href="/responsible-play" className="underline hover:text-white mx-1">
            Responsible Play
          </Link>{' '}
          •{' '}
          <Link href="/game-fairness" className="underline hover:text-white mx-1">
            Game Fairness
          </Link>{' '}
          •{' '}
          <Link href="/contact" className="underline hover:text-white mx-1">
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
};
