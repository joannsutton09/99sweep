import { env } from '@/config/env';

export function isMailgunConfigured(): boolean {
  return Boolean(env.MAILGUN_API_KEY && env.MAILGUN_DOMAIN);
}

// Kept as alias for any callers checking email readiness
export const isSmtpConfigured = isMailgunConfigured;

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; id?: string; reason?: string }> {
  if (!isMailgunConfigured()) {
    return { sent: false, reason: 'MAILGUN_NOT_CONFIGURED' };
  }

  const baseUrl = (env.MAILGUN_BASE_URL || 'https://api.mailgun.net').replace(/\/+$/, '');
  const domain = env.MAILGUN_DOMAIN!;
  const apiKey = env.MAILGUN_API_KEY!;
  const from = env.MAILGUN_FROM || `99Sweepstakes <no-reply@${domain}>`;

  const form = new FormData();
  form.append('from', from);
  form.append('to', params.to);
  form.append('subject', params.subject);
  form.append('html', params.html);

  const authHeader = `Basic ${Buffer.from(`api:${apiKey}`).toString('base64')}`;

  const res = await fetch(`${baseUrl}/v3/${encodeURIComponent(domain)}/messages`, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
    },
    body: form,
    cache: 'no-store',
  });

  const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok) {
    throw new Error(data.message || `Mailgun API failed with HTTP ${res.status}`);
  }

  return { sent: true, id: data.id };
}
