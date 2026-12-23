import { z } from 'zod';

// Default minimum age (flagged TODO(PM): configurable threshold 18 or 21 per state)
export const MIN_AGE = 18;

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export function validateDobString(dob: string, minAge = MIN_AGE): { ok: true } | { ok: false; error: string } {
  const parts = dob.split('/').map((s) => s.trim());
  if (parts.length !== 3 || parts[0].length !== 2 || parts[1].length !== 2 || parts[2].length !== 4) {
    return { ok: false, error: 'Please enter date of birth in MM / DD / YYYY format' };
  }
  const [month, day, year] = parts.map(Number);
  if (!month || month < 1 || month > 12) {
    return { ok: false, error: 'Month must be between 01 and 12' };
  }
  if (!day || day < 1 || day > 31) {
    return { ok: false, error: 'Day must be between 01 and 31' };
  }
  if (!year || year < 1900) {
    return { ok: false, error: 'Please enter a valid 4-digit birth year' };
  }

  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) {
    return { ok: false, error: 'Please enter a valid calendar date' };
  }

  const today = new Date();
  if (birthDate > today) {
    return { ok: false, error: 'Date of birth cannot be in the future' };
  }

  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  if (age < minAge) {
    return { ok: false, error: `You must be at least ${minAge} years of age to register` };
  }

  return { ok: true };
}

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    dateOfBirth: z
      .string()
      .superRefine((dob, ctx) => {
        const check = validateDobString(dob, MIN_AGE);
        if (!check.ok) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: check.error });
        }
      }),
    agreeTerms: z
      .boolean()
      .refine(
        (val: boolean) => val === true,
        'You must agree to the Terms of Service and Privacy Policy',
      ),
    referralCode: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || /^[A-Za-z0-9]{7}$/.test(val),
        'Referral code must be exactly 7 alphanumeric characters',
      ),
  })
  .refine(
    (data: { password?: string; confirmPassword?: string }) =>
      data.password === data.confirmPassword,
    {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    },
  );

export type SignupFormData = z.infer<typeof signupSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
