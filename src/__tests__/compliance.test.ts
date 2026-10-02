import { describe, it, expect } from 'vitest';
import { isStateRestricted, restrictedStates } from '@/config/restricted-states';
import { legalDocuments } from '@/content/legal-documents';
import { legalClaimsRegistry } from '@/content/legal-claims';

describe('Compliance Scaffolding & Legal Registry', () => {
  it('handles state restriction checks correctly', () => {
    expect(isStateRestricted('')).toBe(false);
    expect(isStateRestricted(null)).toBe(false);

    // If a state is placed in restrictedStates, it should return true
    if (restrictedStates.length > 0) {
      expect(isStateRestricted(restrictedStates[0])).toBe(true);
      expect(isStateRestricted(restrictedStates[0].toLowerCase())).toBe(true);
    }
  });

  it('provides all 7 mandatory legal document shells', () => {
    const requiredSlugs = [
      'privacy',
      'terms',
      'responsible-play',
      'game-fairness',
      'rng-certification',
      'sweepstakes-rules',
      'contact',
    ];

    requiredSlugs.forEach((slug) => {
      expect(legalDocuments[slug]).toBeDefined();
      expect(legalDocuments[slug].title).toBeTruthy();
      expect(legalDocuments[slug].sections.length).toBeGreaterThan(0);
    });
  });

  it('contains all core claims in the claims registry', () => {
    expect(legalClaimsRegistry.length).toBeGreaterThanOrEqual(6);
    const claimTexts = legalClaimsRegistry.map((c) => c.claim);
    expect(claimTexts.some((t) => t.includes('Legal in 45+ States'))).toBe(true);
    expect(claimTexts.some((t) => t.includes('RNG'))).toBe(true);
  });
});
