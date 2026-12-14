import { describe, it, expect } from 'vitest';
import { checkLead, checkPhone, normalizePhone } from '@/lib/lead-validation';

describe('lead phone validation', () => {
  it('normalizes spaces, dashes, brackets and 00 prefix', () => {
    expect(normalizePhone('+1 (202) 555-0123')).toBe('+12025550123');
    expect(normalizePhone('0092 300 1234567')).toBe('+923001234567');
  });

  it('requires a country code', () => {
    const r = checkPhone('202 555 0123');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/country code/);
  });

  it('accepts real-format numbers from several countries', () => {
    for (const n of ['+1 202 555 0123', '+12025550123', '+92 300 1234567', '+44 20 7946 0958'])
      expect(checkPhone(n).ok, n).toBe(true);
    const us = checkPhone('+1 (202) 555-0123');
    if (us.ok) expect(us.phone).toBe('+12025550123');
  });

  it('rejects invalid, fake, sequential and +1000000000x numbers', () => {
    for (const n of [
      '+10000000000',
      '+1 000 000 0001',
      '+1 234 567 8901',
      '+1 555 555 5555',
      '+92 300 0000000',
      '+1234',
      '+1 999 123',
      'abc',
    ])
      expect(checkPhone(n).ok, n).toBe(false);
  });
});

describe('lead field validation', () => {
  const base = { name: 'TEST LEAD', whatsapp: '+12025550123' };
  it('accepts a minimal valid lead', () => {
    expect(checkLead(base).ok).toBe(true);
  });
  it('requires a name of 2-60 letters', () => {
    expect(checkLead({ ...base, name: '' }).ok).toBe(false);
    expect(checkLead({ ...base, name: 'A' }).ok).toBe(false);
    expect(checkLead({ ...base, name: 'John3' }).ok).toBe(false);
    expect(checkLead({ ...base, name: 'x'.repeat(61) }).ok).toBe(false);
    expect(checkLead({ ...base, name: "Mary Jane O'Neil-Smith" }).ok).toBe(true);
  });
  it('validates email only when filled', () => {
    expect(checkLead({ ...base, email: '' }).ok).toBe(true);
    expect(checkLead({ ...base, email: 'nope' }).ok).toBe(false);
    expect(checkLead({ ...base, email: 'test@example.com' }).ok).toBe(true);
  });
  it('limits message to 500 chars', () => {
    expect(checkLead({ ...base, message: 'a'.repeat(500) }).ok).toBe(true);
    expect(checkLead({ ...base, message: 'a'.repeat(501) }).ok).toBe(false);
  });
});
