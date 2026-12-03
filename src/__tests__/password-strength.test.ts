import { describe, it, expect } from 'vitest';
import { calculatePasswordStrength } from '@/components/auth/password-strength';

describe('PasswordStrength Logic', () => {
  it('returns score 0 for empty password', () => {
    const result = calculatePasswordStrength('');
    expect(result.score).toBe(0);
    expect(result.label).toBe('');
  });

  it('rates short simple passwords as Weak or Fair', () => {
    const weak = calculatePasswordStrength('pass');
    expect(weak.score).toBeLessThanOrEqual(2);
  });

  it('rates complex passwords with uppercase, numbers, and symbols as Strong', () => {
    const strong = calculatePasswordStrength('P@ssw0rd2026!');
    expect(strong.score).toBe(4);
    expect(strong.label).toBe('Strong password');
  });
});
