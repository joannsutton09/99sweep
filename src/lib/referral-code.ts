const REFERRAL_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a clean 6-character uppercase alphanumeric referral code (e.g. "FGY83G").
 * When a seed is provided, produces a deterministic 6-character code from the seed;
 * otherwise generates a cryptographically-random or Math.random 6-character code.
 */
export function generateReferralCode(seed?: string): string {
  if (seed) {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    let code = '';
    let n = hash >>> 0;
    for (let i = 0; i < 6; i++) {
      code += REFERRAL_ALPHABET[n % REFERRAL_ALPHABET.length];
      n = Math.imul(n ^ (i + 17), 2654435761) >>> 0;
    }
    return code;
  }

  let code = '';
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(Math.random() * REFERRAL_ALPHABET.length);
    code += REFERRAL_ALPHABET[idx];
  }
  return code;
}

export function isLegacyReferralCode(code?: string | null): boolean {
  if (!code) return true;
  return code.startsWith('ref_') || code.length > 10;
}
