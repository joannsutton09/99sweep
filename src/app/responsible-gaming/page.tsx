import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/compliance/legal-page-template';
import { legalDocuments } from '@/content/legal-documents';

export const metadata: Metadata = {
  title: 'Responsible Gaming (Draft) | 99sweepstakes',
  description: 'Responsible play guidelines and problem gambling resources.',
  alternates: { canonical: 'https://99sweepstakes.com/responsible-gaming' },
  robots: { index: false, follow: false },
};

export default function ResponsibleGamingPage() {
  return <LegalPageTemplate document={legalDocuments['responsible-play']} />;
}
