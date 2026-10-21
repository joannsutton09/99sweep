import { z } from 'zod';

// Default minimum age (flagged TODO(PM): configurable threshold 18 or 21 per state)
export const MIN_AGE = 18;

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    dateOfBirth: z
      .string()
      .min(10, 'Please enter date of birth in MM / DD / YYYY format')
      .refine((dob: string) => {
        const parts = dob.split('/').map((s: string) => s.trim());
        if (parts.length !== 3) return false;
        const [month, day, year] = parts.map(Number);
        if (!month || !day || !year || month < 1 || month > 12 || day < 1 || day > 31) {
          return false;
        }

        const birthDate = new Date(year, month - 1, day);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        return age >= MIN_AGE;
      }, `You must be at least ${MIN_AGE} years of age to register`),
    agreeTerms: z
      .boolean()
      .refine(
        (val: boolean) => val === true,
        'You must agree to the Terms of Service and Privacy Policy',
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
