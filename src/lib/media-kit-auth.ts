/**
 * Media kit password gate (owner request). The password lives only in the Vercel env var
 * MEDIA_KIT_PASSWORD (production). The cookie holds HMAC-SHA256(password, COOKIE_MSG), never
 * the password. Works in the Edge middleware and in Node route handlers (Web Crypto).
 */
export const MK_COOKIE = 'mk_access';
export const MK_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
export const MK_GATE_PATH = '/media-kit-access';
const COOKIE_MSG = '99sweepstakes-media-kit-access-v1';

/** Paths behind the gate. */
export function isProtectedMediaKitPath(pathname: string) {
  return (
    pathname === '/media-kit' ||
    pathname === '/media-kit/' ||
    pathname === '/media-kit/tracker' ||
    pathname === '/media-kit.json' ||
    (pathname.startsWith('/media-kit/') && pathname.endsWith('.zip'))
  );
}

/** HTML pages get the form; data files (JSON, zip) get 401. */
export const wantsHtml = (pathname: string) =>
  !pathname.endsWith('.json') && !pathname.endsWith('.zip');

async function hmacHex(secret: string, msg: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const secret = () => process.env.MEDIA_KIT_PASSWORD ?? '';

/** Expected cookie value, or null if the gate is not configured (then everything stays locked). */
export async function expectedToken() {
  const s = secret();
  return s ? hmacHex(s, COOKIE_MSG) : null;
}

export async function isValidToken(token: string | undefined) {
  const expected = await expectedToken();
  return Boolean(token && expected && safeEqual(token, expected));
}

/** Compare a submitted password without comparing the raw strings directly. */
export async function isValidPassword(input: string) {
  const s = secret();
  if (!s || !input) return false;
  const [a, b] = await Promise.all([hmacHex('cmp', input), hmacHex('cmp', s)]);
  return safeEqual(a, b);
}

/** Only allow redirects back to protected media-kit pages. */
export function safeNext(next: string | null | undefined) {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return '/media-kit';
  return isProtectedMediaKitPath(next.split('?')[0]) && wantsHtml(next.split('?')[0])
    ? next
    : '/media-kit';
}
