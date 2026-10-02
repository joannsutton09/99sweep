import { describe, it, expect } from 'vitest';

describe('Foundations Smoke Test', () => {
  it('passes basic mathematical assertions', () => {
    expect(1 + 1).toBe(2);
  });

  it('confirms test environment is configured', () => {
    expect(typeof window).toBe('object');
    expect(document).toBeDefined();
  });
});
