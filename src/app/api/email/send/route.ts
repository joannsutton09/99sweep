import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isEmailEnabled, sendOtpEmail, sendWelcomeEmail } from '@/lib/email';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const sendEmailSchema = z.object({
  type: z.enum(['welcome', 'otp']),
  to: z.string().email().optional(),
  fullName: z.string().max(100).optional(),
  otpCode: z.string().min(4).max(12).optional(),
});

/**
 * POST /api/email/send -> Sends Welcome or OTP email via Mailgun or SMTP when EMAIL_ENABLED=true.
 * When EMAIL_ENABLED is false (default), returns skipped: true so accounts auto-approve.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = sendEmailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid email request' }, { status: 400 });
  }

  if (!isEmailEnabled()) {
    return NextResponse.json({
      ok: true,
      sent: false,
      skipped: true,
      autoApproved: true,
      message: 'Email delivery is disabled (EMAIL_ENABLED=false). Account auto-approved.',
    });
  }

  const supabase = await createSupabaseServerClient();
  let targetEmail = parsed.data.to;
  let targetName = parsed.data.fullName;

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    targetEmail = user.email || targetEmail;
    targetName = targetName || (user.user_metadata?.full_name as string | undefined);
  }

  if (!targetEmail) {
    return NextResponse.json({ ok: false, error: 'Recipient email is required' }, { status: 400 });
  }

  if (parsed.data.type === 'otp') {
    const code = parsed.data.otpCode || String(Math.floor(100000 + Math.random() * 900000));
    const res = await sendOtpEmail(targetEmail, code, targetName);
    return NextResponse.json({ ok: res.sent, ...res }, { status: res.sent ? 200 : 502 });
  }

  const res = await sendWelcomeEmail(targetEmail, targetName || 'Player');
  return NextResponse.json({ ok: res.sent, ...res }, { status: res.sent ? 200 : 502 });
}
