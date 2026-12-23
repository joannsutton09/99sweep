import nodemailer from 'nodemailer';

export type EmailProvider = 'mailgun' | 'smtp' | 'disabled';

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  provider: EmailProvider;
  messageId?: string;
  error?: string;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export function isEmailEnabled(): boolean {
  return process.env.EMAIL_ENABLED === 'true';
}

export function getEmailProvider(): EmailProvider {
  if (!isEmailEnabled()) return 'disabled';
  const raw = (process.env.EMAIL_PROVIDER ?? 'mailgun').toLowerCase().trim();
  if (raw === 'smtp') return 'smtp';
  if (raw === 'mailgun') return 'mailgun';
  return 'disabled';
}

async function sendViaMailgun(input: SendEmailInput): Promise<EmailSendResult> {
  const apiKey = process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;
  const baseUrl = (process.env.MAILGUN_BASE_URL || 'https://api.mailgun.net').replace(/\/+$/, '');
  const from = process.env.EMAIL_FROM || `99Sweepstakes <noreply@${domain || '99sweepstakes.com'}>`;

  if (!apiKey || !domain) {
    return {
      sent: false,
      provider: 'mailgun',
      error: 'MAILGUN_API_KEY or MAILGUN_DOMAIN is not configured.',
    };
  }

  const body = new URLSearchParams({
    from,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });

  const auth = Buffer.from(`api:${apiKey}`).toString('base64');
  const res = await fetch(`${baseUrl}/v3/${domain}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    return {
      sent: false,
      provider: 'mailgun',
      error: `Mailgun error (${res.status}): ${errText.slice(0, 200)}`,
    };
  }

  const data = (await res.json().catch(() => ({}))) as { id?: string };
  return { sent: true, provider: 'mailgun', messageId: data.id };
}

async function sendViaSmtp(input: SendEmailInput): Promise<EmailSendResult> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || '587');
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.EMAIL_FROM || '99Sweepstakes <noreply@99sweepstakes.com>';

  if (!host || !user || !pass) {
    return {
      sent: false,
      provider: 'smtp',
      error: 'SMTP_HOST, SMTP_USER, or SMTP_PASS is not configured.',
    };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const info = await transporter.sendMail({
    from,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });

  return { sent: true, provider: 'smtp', messageId: info.messageId };
}

export async function sendEmail(input: SendEmailInput): Promise<EmailSendResult> {
  const provider = getEmailProvider();
  if (provider === 'disabled') {
    return { sent: false, skipped: true, provider: 'disabled' };
  }

  if (provider === 'mailgun') {
    return sendViaMailgun(input);
  }
  return sendViaSmtp(input);
}

export async function sendWelcomeEmail(to: string, fullName: string): Promise<EmailSendResult> {
  const safeName = fullName.trim() || 'Player';
  return sendEmail({
    to,
    subject: 'Welcome to 99Sweepstakes — Your Account Is Ready',
    text: `Hi ${safeName},\n\nWelcome to 99Sweepstakes! Your player account is active with 500 Gold Coins and 5 Sweeps Coins.\n\nVisit https://99sweepstakes.com/account to manage your games and wallet.\n\n— 99Sweepstakes Team`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;background:#0A0A0F;color:#E5E7EB;padding:24px;border-radius:12px;">
        <h2 style="color:#FFFFFF;margin-top:0;">Welcome to 99Sweepstakes, ${safeName}!</h2>
        <p>Your player account is ready. You have received your starter balance of <strong>500 Gold Coins</strong> and <strong>5 Sweeps Coins</strong>.</p>
        <p><a href="https://99sweepstakes.com/account" style="display:inline-block;padding:10px 18px;background:#8B5CF6;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:600;">Open My Account</a></p>
        <p style="font-size:12px;color:#9CA3AF;">No Purchase Necessary. 18+ only. Void where prohibited.</p>
      </div>
    `,
  });
}

export async function sendOtpEmail(
  to: string,
  otpCode: string,
  fullName?: string,
): Promise<EmailSendResult> {
  const safeName = fullName?.trim() || 'Player';
  return sendEmail({
    to,
    subject: `Your 99Sweepstakes Verification Code: ${otpCode}`,
    text: `Hi ${safeName},\n\nYour 99Sweepstakes verification code is: ${otpCode}\nThis code expires in 10 minutes.\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;background:#0A0A0F;color:#E5E7EB;padding:24px;border-radius:12px;">
        <h2 style="color:#FFFFFF;margin-top:0;">Verify Your Email</h2>
        <p>Hi ${safeName}, use the verification code below to confirm your account:</p>
        <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#A78BFA;padding:12px 0;">${otpCode}</div>
        <p style="font-size:13px;color:#9CA3AF;">This code expires in 10 minutes. If you did not request this, please ignore this message.</p>
      </div>
    `,
  });
}
