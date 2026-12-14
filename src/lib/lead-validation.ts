import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

/**
 * Shared lead-form validation, used by the form (client) and /api/lead (server),
 * so both apply exactly the same rules.
 */

export const PHONE_COUNTRY_CODE_ERROR =
  'Start with your country code, e.g. +1 202 555 0123';
export const PHONE_INVALID_ERROR =
  'Please enter a valid WhatsApp number with country code, e.g. +1 202 555 0123';
export const PHONE_FAKE_ERROR =
  'This looks like a placeholder number. Please enter your real WhatsApp number with country code.';
export const NAME_ERROR = 'Please enter your name (2-60 letters).';
export const EMAIL_ERROR = 'Please enter a valid email address, or leave it empty.';
export const MESSAGE_ERROR = 'Please keep your message under 500 characters.';

export const MESSAGE_MAX = 500;

export type LeadInput = {
  name?: unknown;
  whatsapp?: unknown;
  email?: unknown;
  message?: unknown;
  game?: unknown;
};

export type LeadClean = {
  name: string;
  /** Normalized E.164, e.g. +12025550123 */
  phone: string;
  email: string;
  message: string;
};

export type LeadField = 'name' | 'whatsapp' | 'email' | 'message';

export type LeadCheck =
  | { ok: true; data: LeadClean }
  | { ok: false; field: LeadField; error: string };

/** Strip spaces, dashes, dots, brackets; turn a leading 00 into +. */
export function normalizePhone(raw: string): string {
  let s = raw.trim().replace(/[\s\-().\u00a0]/g, '');
  if (s.startsWith('00')) s = '+' + s.slice(2);
  return s;
}

function isSequential(digits: string): boolean {
  if (digits.length < 6) return false;
  let up = true;
  let down = true;
  for (let i = 1; i < digits.length; i++) {
    const a = digits.charCodeAt(i - 1) - 48;
    const b = digits.charCodeAt(i) - 48;
    if ((a + 1) % 10 !== b) up = false;
    if ((a + 9) % 10 !== b) down = false;
  }
  return up || down;
}

/** Obvious fakes: all same digit, sequential runs, numbers made almost only of zeros. */
export function isObviousFake(e164: string, national: string): boolean {
  const all = e164.replace(/\D/g, '');
  if (/^(\d)\1+$/.test(national) || /^(\d)\1+$/.test(all)) return true;
  if (isSequential(national) || isSequential(all)) return true;
  // +1 000 000 000x and similar: national part is mostly zeros.
  const zeros = (national.match(/0/g) ?? []).length;
  if (national.length >= 7 && zeros / national.length >= 0.7) return true;
  // One digit repeated for most of the national number, e.g. 5555555551.
  const counts = new Map<string, number>();
  for (const c of national) counts.set(c, (counts.get(c) ?? 0) + 1);
  const top = Math.max(...counts.values());
  if (national.length >= 7 && top / national.length >= 0.85) return true;
  return false;
}

export function checkPhone(raw: unknown): { ok: true; phone: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') return { ok: false, error: PHONE_INVALID_ERROR };
  const n = normalizePhone(raw);
  if (!n) return { ok: false, error: PHONE_INVALID_ERROR };
  if (!n.startsWith('+')) return { ok: false, error: PHONE_COUNTRY_CODE_ERROR };
  if (!/^\+\d+$/.test(n)) return { ok: false, error: PHONE_INVALID_ERROR };
  const digits = n.slice(1);
  if (digits.length < 8 || digits.length > 15) return { ok: false, error: PHONE_INVALID_ERROR };
  const parsed = parsePhoneNumberFromString(n);
  if (!parsed || !parsed.countryCallingCode || !parsed.isValid())
    return { ok: false, error: PHONE_INVALID_ERROR };
  if (isObviousFake(parsed.number, parsed.nationalNumber))
    return { ok: false, error: PHONE_FAKE_ERROR };
  return { ok: true, phone: parsed.number };
}

const NAME_RE = /^\p{L}[\p{L}\p{M} .'’-]*$/u;

export function checkName(raw: unknown): { ok: true; name: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') return { ok: false, error: NAME_ERROR };
  const name = raw.trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 60 || !NAME_RE.test(name))
    return { ok: false, error: NAME_ERROR };
  return { ok: true, name };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function checkEmail(
  raw: unknown,
): { ok: true; email: string } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === '') return { ok: true, email: '' };
  if (typeof raw !== 'string') return { ok: false, error: EMAIL_ERROR };
  const email = raw.trim();
  if (!email) return { ok: true, email: '' };
  if (email.length > 120 || !EMAIL_RE.test(email)) return { ok: false, error: EMAIL_ERROR };
  return { ok: true, email };
}

export function checkMessage(
  raw: unknown,
): { ok: true; message: string } | { ok: false; error: string } {
  if (raw === undefined || raw === null) return { ok: true, message: '' };
  if (typeof raw !== 'string') return { ok: false, error: MESSAGE_ERROR };
  const message = raw.trim();
  if (message.length > MESSAGE_MAX) return { ok: false, error: MESSAGE_ERROR };
  return { ok: true, message };
}

/** Full lead check. Order: name, phone, email, message (first error wins). */
export function checkLead(input: LeadInput): LeadCheck {
  const name = checkName(input.name);
  if (!name.ok) return { ok: false, field: 'name', error: name.error };
  const phone = checkPhone(input.whatsapp);
  if (!phone.ok) return { ok: false, field: 'whatsapp', error: phone.error };
  const email = checkEmail(input.email);
  if (!email.ok) return { ok: false, field: 'email', error: email.error };
  const message = checkMessage(input.message);
  if (!message.ok) return { ok: false, field: 'message', error: message.error };
  return {
    ok: true,
    data: { name: name.name, phone: phone.phone, email: email.email, message: message.message },
  };
}
