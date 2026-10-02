import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/compliance/legal-page-template';
import { legalDocuments } from '@/content/legal-documents';

export const metadata: Metadata = {
  title: 'Privacy Policy (Draft) | 99sweepstakes',
  description: 'Privacy Policy and data protection standards for 99sweepstakes.com.',
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return <LegalPageTemplate document={legalDocuments.privacy} />;
}
