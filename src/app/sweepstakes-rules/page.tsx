import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/compliance/legal-page-template';
import { legalDocuments } from '@/content/legal-documents';

export const metadata: Metadata = {
  title: 'Official Sweepstakes Rules (Draft) | 99sweepstakes',
  description: 'Official rules, alternative method of entry (AMOE), and redemption terms.',
  robots: { index: false, follow: false },
};

export default function SweepstakesRulesPage() {
  return <LegalPageTemplate document={legalDocuments['sweepstakes-rules']} />;
}
