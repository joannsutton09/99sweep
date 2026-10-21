import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/compliance/legal-page-template';
import { legalDocuments } from '@/content/legal-documents';

export const metadata: Metadata = {
  title: 'Game Fairness (Draft) | 99sweepstakes',
  description: 'Provably fair algorithms, mathematical RTP validation, and audit standards.',
  alternates: { canonical: 'https://99sweepstakes.com/game-fairness' },
  robots: { index: false, follow: false },
};

export default function GameFairnessPage() {
  return <LegalPageTemplate document={legalDocuments['game-fairness']} />;
}
