import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/compliance/legal-page-template';
import { legalDocuments } from '@/content/legal-documents';

export const metadata: Metadata = {
  title: 'Contact Us & Corporate Info | 99sweepstakes',
  description: 'Customer support, corporate operator information, and partner inquiries.',
  alternates: { canonical: 'https://99sweepstakes.com/contact' },
  robots: { index: false, follow: false },
};

export default function ContactPage() {
  return <LegalPageTemplate document={legalDocuments.contact} />;
}
