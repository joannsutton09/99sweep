export interface WelcomeEmailGame {
  title: string;
  slug: string;
  category?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapEmailLayout(title: string, badgeText: string, bodyHtml: string, siteUrl: string): string {
  const safeSite = siteUrl.replace(/\/+$/, '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#260d54;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,Arial,sans-serif;color:#ede6ff;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:linear-gradient(180deg,#36167a 0%,#260d54 100%);padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#481c8f;border:1px solid rgba(255,255,255,0.18);border-radius:24px;overflow:hidden;box-shadow:0 20px 50px rgba(10,3,24,0.5);">
          <tr>
            <td style="padding:28px 32px 20px;background:linear-gradient(135deg,#5826a8 0%,#481c8f 65%,#36167a 100%);border-bottom:1px solid rgba(255,255,255,0.12);text-align:center;">
              <div style="display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(255,210,63,0.14);border:1px solid rgba(255,210,63,0.45);color:#ffd23f;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:14px;">
                ${escapeHtml(badgeText)}
              </div>
              <div style="font-size:26px;font-weight:900;letter-spacing:-0.5px;color:#ffffff;">
                99<span style="color:#ffd23f;">Sweepstakes</span>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:#36167a;border-top:1px solid rgba(255,255,255,0.1);text-align:center;font-size:12px;color:#d9ccff;">
              <p style="margin:0 0 6px;">You received this email from <a href="${escapeHtml(safeSite)}" style="color:#ffd23f;text-decoration:none;font-weight:700;">99Sweepstakes.com</a></p>
              <p style="margin:0;opacity:0.8;">Promotional Sweepstakes • 18+ Only • No Purchase Necessary</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderOtpEmail(params: {
  fullName?: string;
  otpCode: string;
  expiresMinutes?: number;
  siteUrl?: string;
}): { subject: string; html: string } {
  const name = escapeHtml(params.fullName || 'Player');
  const otp = escapeHtml(params.otpCode);
  const mins = params.expiresMinutes ?? 10;
  const siteUrl = params.siteUrl || 'https://99sweepstakes.com';

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:24px;font-weight:900;color:#ffffff;text-align:center;">
      Your Verification Code
    </h1>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#ede6ff;text-align:center;">
      Hi <strong style="color:#ffffff;">${name}</strong>, enter the one-time code below to verify your 99Sweepstakes player account.
    </p>
    <div style="margin:0 auto 24px;max-width:300px;padding:20px;border-radius:16px;background:linear-gradient(135deg,#36167a 0%,#5826a8 100%);border:2px solid #ffd23f;text-align:center;">
      <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:34px;font-weight:900;letter-spacing:8px;color:#ffd23f;">
        ${otp}
      </div>
    </div>
    <p style="margin:0 0 10px;font-size:13px;color:#d9ccff;text-align:center;">
      This code expires in <strong style="color:#ffffff;">${mins} minutes</strong>.
    </p>
    <p style="margin:0;font-size:12px;color:#d9ccff;opacity:0.85;text-align:center;">
      If you did not request this code, you can safely ignore this email.
    </p>
  `;

  return {
    subject: `${params.otpCode} is your 99Sweepstakes verification code`,
    html: wrapEmailLayout('Verification Code | 99Sweepstakes', 'Security Verification', bodyHtml, siteUrl),
  };
}

export function renderConfirmEmail(params: {
  fullName?: string;
  confirmUrl: string;
  siteUrl?: string;
}): { subject: string; html: string } {
  const name = escapeHtml(params.fullName || 'Player');
  const url = escapeHtml(params.confirmUrl);
  const siteUrl = params.siteUrl || 'https://99sweepstakes.com';

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:26px;font-weight:900;color:#ffffff;text-align:center;">
      Confirm Your Email Address
    </h1>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#ede6ff;text-align:center;">
      Hi <strong style="color:#ffffff;">${name}</strong>, click the button below to verify your email address and activate your 99Sweepstakes player account.
    </p>
    <div style="text-align:center;margin:0 0 24px;">
      <a href="${url}" style="display:inline-block;padding:15px 36px;border-radius:999px;background:linear-gradient(135deg,#ffd45c 0%,#ff9f1c 100%);color:#1b0d00;font-size:16px;font-weight:900;text-decoration:none;box-shadow:0 8px 24px rgba(255,210,63,0.35);">
        Confirm Email &amp; Start Playing →
      </a>
    </div>
    <p style="margin:0;font-size:12px;color:#d9ccff;opacity:0.85;text-align:center;">
      If you did not create an account on 99Sweepstakes, you can safely ignore this email.
    </p>
  `;

  return {
    subject: 'Confirm your 99Sweepstakes account',
    html: wrapEmailLayout('Confirm Your Email | 99Sweepstakes', 'Account Activation', bodyHtml, siteUrl),
  };
}

export function renderWelcomeEmail(params: {
  fullName?: string;
  siteUrl?: string;
  topGames: WelcomeEmailGame[];
}): { subject: string; html: string } {
  const name = escapeHtml(params.fullName || 'Player');
  const siteUrl = (params.siteUrl || 'https://99sweepstakes.com').replace(/\/+$/, '');
  const games = params.topGames.slice(0, 4);

  const gamesRows = games
    .map(
      (g) => `
      <tr>
        <td style="padding:12px 14px;background-color:#5826a8;border:1px solid rgba(255,255,255,0.14);border-radius:12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td style="vertical-align:middle;">
                <div style="font-size:15px;font-weight:800;color:#ffffff;">${escapeHtml(g.title)}</div>
                <div style="font-size:12px;color:#d9ccff;margin-top:2px;">${escapeHtml(g.category || 'Sweepstakes Slots & Fish')}</div>
              </td>
              <td align="right" style="vertical-align:middle;">
                <a href="${escapeHtml(`${siteUrl}/games/${g.slug}`)}" style="display:inline-block;padding:8px 14px;border-radius:999px;background:linear-gradient(135deg,#ffd45c 0%,#ff9f1c 100%);color:#1b0d00;font-size:12px;font-weight:800;text-decoration:none;">
                  Play
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr><td style="height:8px;"></td></tr>`,
    )
    .join('');

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:26px;font-weight:900;color:#ffffff;text-align:center;">
      Welcome to 99Sweepstakes, ${name}!
    </h1>
    <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#ede6ff;text-align:center;">
      Your player account is ready. Pick any of our top sweepstakes titles below, create your instant game login, and start playing!
    </p>

    <div style="margin:0 0 12px;font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#ffd23f;">
      Top Games Right Now
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:24px;">
      ${gamesRows}
    </table>

    <div style="text-align:center;">
      <a href="${escapeHtml(`${siteUrl}/games`)}" style="display:inline-block;padding:14px 32px;border-radius:999px;background:linear-gradient(135deg,#ffd45c 0%,#ff9f1c 100%);color:#1b0d00;font-size:15px;font-weight:900;text-decoration:none;box-shadow:0 8px 24px rgba(255,210,63,0.35);">
        Play Now &amp; View All Games →
      </a>
    </div>
  `;

  return {
    subject: 'Welcome to 99Sweepstakes — Top Games Waiting For You!',
    html: wrapEmailLayout('Welcome to 99Sweepstakes', 'Welcome Bonus Ready', bodyHtml, siteUrl),
  };
}
