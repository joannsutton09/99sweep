import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { env } from '@/config/env';
import { checkRateLimit } from '@/lib/rate-limit';
import { isMailgunConfigured, sendEmail } from '@/lib/mailer';
import { renderConfirmEmail } from '@/lib/email-templates';
import { isSupabaseAdminConfigured, isSupabaseConfigured, supabaseAuthFetch } from '@/lib/supabase';

const schema = z.object({
  email: z.string().trim().email(),
});

export async function POST(request: NextRequest) {
  const rl = checkRateLimit(request, 'auth-resend', 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Please wait a minute before trying again.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Valid email is required.' }, { status: 422 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ success: true, message: 'Confirmation email resent.' });
  }

  const { email } = parsed.data;
  const originHeader = request.headers.get('origin') || env.NEXT_PUBLIC_SITE_URL;
  const siteUrl = originHeader.replace(/\/+$/, '');
  const redirectTo = `${siteUrl}/verify-email`;

  if (isMailgunConfigured() && isSupabaseAdminConfigured()) {
    try {
      const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/+$/, '');
      const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY!;
      const res = await fetch(`${baseUrl}/auth/v1/admin/generate_link`, {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          type: 'magiclink',
          email,
          redirect_to: redirectTo,
        }),
        cache: 'no-store',
      });
      const json = (await res.json().catch(() => ({}))) as {
        action_link?: string;
        properties?: { action_link?: string };
        msg?: string;
        error_description?: string;
      };
      const link = json.action_link || json.properties?.action_link;
      if (res.ok && link) {
        const parsedLink = new URL(link);
        parsedLink.searchParams.set('redirect_to', redirectTo);
        const emailTpl = renderConfirmEmail({
          confirmUrl: parsedLink.toString(),
          siteUrl,
        });
        await sendEmail({ to: email, subject: emailTpl.subject, html: emailTpl.html });
        return NextResponse.json({
          success: true,
          message: 'Confirmation email sent! Please check your inbox and spam folder.',
        });
      }
      return NextResponse.json(
        {
          success: false,
          error: json.msg || json.error_description || 'Could not generate confirmation link.',
        },
        { status: res.status || 400 },
      );
    } catch (err) {
      return NextResponse.json(
        { success: false, error: (err as Error)?.message || 'Mailgun failed to send email.' },
        { status: 500 },
      );
    }
  }

  const resendRes = await supabaseAuthFetch<{ msg?: string; error_description?: string }>(
    `/resend?redirect_to=${encodeURIComponent(redirectTo)}`,
    {
      method: 'POST',
      body: { type: 'signup', email },
    },
  );

  if (!resendRes.ok) {
    return NextResponse.json(
      {
        success: false,
        error:
          resendRes.data?.error_description ||
          resendRes.data?.msg ||
          'Unable to resend confirmation email.',
      },
      { status: resendRes.status || 400 },
    );
  }

  return NextResponse.json({
    success: true,
    message: 'Confirmation email resent! Please check your inbox.',
  });
}
