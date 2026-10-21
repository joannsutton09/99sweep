import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/compliance/legal-page-template';
import { legalDocuments } from '@/content/legal-documents';

export const metadata: Metadata = {
  title: 'Terms of Service (Draft) | 99sweepstakes',
  description: 'Terms of Service and conditions of promotional sweepstakes play.',
  alternates: { canonical: 'https://99sweepstakes.com/terms' },
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return <LegalPageTemplate document={legalDocuments.terms} />;
}
