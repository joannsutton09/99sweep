import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/compliance/legal-page-template';
import { legalDocuments } from '@/content/legal-documents';

export const metadata: Metadata = {
  title: 'RNG Certification (Draft) | 99sweepstakes',
  description: 'Random Number Generator testing and certification details.',
  alternates: { canonical: 'https://99sweepstakes.com/rng-certification' },
  robots: { index: false, follow: false },
};

export default function RngCertificationPage() {
  return <LegalPageTemplate document={legalDocuments['rng-certification']} />;
}
