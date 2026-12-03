import { describe, it, expect } from 'vitest';
import { loginSchema, signupSchema, forgotPasswordSchema } from '@/lib/auth-schemas';

describe('Auth Validation Schemas', () => {
  it('validates correct login credentials', () => {
    const valid = loginSchema.safeParse({
      email: 'player@example.com',
      password: 'password123',
    });
    expect(valid.success).toBe(true);
  });

  it('rejects invalid login email or short password', () => {
    const invalidEmail = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'password123',
    });
    expect(invalidEmail.success).toBe(false);

    const shortPass = loginSchema.safeParse({
      email: 'player@example.com',
      password: '123',
    });
    expect(shortPass.success).toBe(false);
  });

  it('validates complete signup form with age verification (>= 18)', () => {
    const validSignup = signupSchema.safeParse({
      fullName: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      dateOfBirth: '01 / 15 / 1995',
      agreeTerms: true,
    });
    expect(validSignup.success).toBe(true);
  });

  it('rejects signup under 18 years of age', () => {
    const currentYear = new Date().getFullYear();
    const underageYear = currentYear - 15;
    const underageSignup = signupSchema.safeParse({
      fullName: 'Too Young',
      email: 'young@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      dateOfBirth: `01 / 01 / ${underageYear}`,
      agreeTerms: true,
    });
    expect(underageSignup.success).toBe(false);
  });

  it('rejects signup when passwords do not match', () => {
    const mismatchedSignup = signupSchema.safeParse({
      fullName: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
      confirmPassword: 'DifferentPassword123!',
      dateOfBirth: '01 / 15 / 1995',
      agreeTerms: true,
    });
    expect(mismatchedSignup.success).toBe(false);
  });

  it('validates forgot password email format', () => {
    const valid = forgotPasswordSchema.safeParse({ email: 'test@domain.com' });
    expect(valid.success).toBe(true);

    const invalid = forgotPasswordSchema.safeParse({ email: 'invalid' });
    expect(invalid.success).toBe(false);
  });
});
