import React from 'react';
import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import { LegalPageTemplate } from '@/components/compliance/legal-page-template';
import { legalDocuments } from '@/content/legal-documents';

export const metadata: Metadata = buildMetadata({ ...pageSeo.contact, noindex: true });

export default function ContactPage() {
  return <LegalPageTemplate document={legalDocuments.contact} />;
}
