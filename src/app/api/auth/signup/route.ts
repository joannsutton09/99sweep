import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  cookieOptions,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
  SB_ACCESS_COOKIE,
  SB_REFRESH_COOKIE,
  supabaseAdminGenerateSignupLink,
  supabaseAdminRest,
  supabaseAuthFetch,
  SupabaseSession,
  SupabaseUser,
} from '@/lib/supabase';
import { ensurePlayerRecords, loadPlayerState } from '@/lib/player-db';
import { isMailgunConfigured, sendEmail } from '@/lib/mailer';
import { renderConfirmEmail, renderWelcomeEmail } from '@/lib/email-templates';
import { isUapiConfigured, listUapiGames, UAPI_CODE_TO_SLUG } from '@/lib/uapi';
import { gamesCatalogue } from '@/content/games-data';
import { env } from '@/config/env';
import { checkRateLimit } from '@/lib/rate-limit';

const schema = z.object({
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  dateOfBirth: z.string().min(1),
  referralCode: z.string().trim().max(64).optional(),
});

export async function POST(request: NextRequest) {
  const rl = checkRateLimit(request, 'auth-signup', 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many signup attempts. Please try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 422 },
    );
  }

  const { fullName, email, password, dateOfBirth, referralCode } = parsed.data;

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        success: true,
        source: 'local_fallback',
        user: {
          id: 'usr_' + Math.random().toString(36).slice(2, 9),
          fullName,
          email,
          dateOfBirth,
          goldCoins: 500,
          sweepsCoins: 5,
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 },
    );
  }

  const originHeader = request.headers.get('origin') || env.NEXT_PUBLIC_SITE_URL;
  const siteUrl = originHeader.replace(/\/+$/, '');
  const redirectTo = `${siteUrl}/verify-email`;

  let user: SupabaseUser | undefined;
  let accessToken: string | undefined;
  let refreshToken: string | undefined;
  let confirmLink: string | undefined;

  if (isMailgunConfigured() && isSupabaseAdminConfigured()) {
    const adminRes = await supabaseAdminGenerateSignupLink({
      email,
      password,
      data: { full_name: fullName, date_of_birth: dateOfBirth },
      redirectTo,
    });
    if (!adminRes.ok) {
      return NextResponse.json(
        { success: false, error: adminRes.error || 'Unable to create account with Supabase.' },
        { status: adminRes.status || 400 },
      );
    }
    user = adminRes.user;
    confirmLink = adminRes.actionLink;
  } else {
    const signUpRes = await supabaseAuthFetch<
      Partial<SupabaseSession> & { user?: SupabaseUser; msg?: string; error_description?: string }
    >(`/signup?redirect_to=${encodeURIComponent(redirectTo)}`, {
      method: 'POST',
      body: {
        email,
        password,
        data: { full_name: fullName, date_of_birth: dateOfBirth },
      },
    });

    if (!signUpRes.ok) {
      return NextResponse.json(
        {
          success: false,
          error:
            signUpRes.data?.msg ||
            signUpRes.data?.error_description ||
            'Unable to create account with Supabase.',
        },
        { status: signUpRes.status || 400 },
      );
    }
    user = signUpRes.data.user;
    accessToken = signUpRes.data.access_token;
    refreshToken = signUpRes.data.refresh_token;
  }

  if (user?.id) {
    const signupIp =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      undefined;
    await ensurePlayerRecords(
      user.id,
      fullName,
      dateOfBirth,
      referralCode || undefined,
      signupIp,
      email,
    );
    await supabaseAdminRest('/consents', {
      method: 'POST',
      body: ['terms', 'privacy', 'sweepstakes-rules'].map((slug) => ({
        user_id: user.id,
        document_slug: slug,
        version: '1.0',
        user_agent: request.headers.get('user-agent') || undefined,
      })),
    });
  }

  const state = user?.id ? await loadPlayerState(user.id) : null;

  if (isMailgunConfigured()) {
    try {
      if (confirmLink) {
        // Ensure redirect_to points to the live siteUrl even if Supabase Site URL was localhost
        const parsedLink = new URL(confirmLink);
        parsedLink.searchParams.set('redirect_to', redirectTo);
        const confirmEmail = renderConfirmEmail({
          fullName,
          confirmUrl: parsedLink.toString(),
          siteUrl,
        });
        await sendEmail({ to: email, subject: confirmEmail.subject, html: confirmEmail.html });
      } else {
        let topGames = gamesCatalogue.slice(0, 4).map((g) => ({
          title: g.title,
          slug: g.slug,
          category: 'Sweepstakes Slots & Fish',
        }));
        if (isUapiConfigured()) {
          const uapi = await listUapiGames().catch(() => null);
          if (uapi?.data?.length) {
            topGames = uapi.data.slice(0, 4).map((g) => ({
              title: g.name,
              slug: UAPI_CODE_TO_SLUG[g.code] ?? g.code.toLowerCase().replace(/_/g, '-'),
              category: g.category || 'Sweepstakes Slots & Fish',
            }));
          }
        }
        const welcome = renderWelcomeEmail({
          fullName,
          siteUrl,
          topGames,
        });
        await sendEmail({ to: email, subject: welcome.subject, html: welcome.html });
      }
    } catch (mailErr) {
      console.warn('[signup-email]', (mailErr as Error).message);
    }
  }

  const response = NextResponse.json(
    {
      success: true,
      source: 'supabase',
      needsEmailVerification: !accessToken,
      user: {
        id: user?.id ?? '',
        fullName,
        email,
        dateOfBirth,
        goldCoins: Number(state?.wallet?.gold_coins ?? 500),
        sweepsCoins: Number(state?.wallet?.sweeps_coins ?? 5),
        createdAt: user?.created_at ?? new Date().toISOString(),
      },
      wallet: state?.wallet ?? null,
    },
    { status: 201 },
  );

  if (accessToken) {
    response.cookies.set(SB_ACCESS_COOKIE, accessToken, cookieOptions());
  }
  if (refreshToken) {
    response.cookies.set(SB_REFRESH_COOKIE, refreshToken, cookieOptions());
  }

  return response;
}
