import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';

const FOUR_LEGACY: Array<[string, string]> = [
  ['/games/ultra-panda', '/games/ultra-thunder'],
  ['/games/v-blink', '/games/dragon-fury'],
  ['/games/golden-treasure', '/games/royal-treasure'],
  ['/games/e-game', '/games/estar'],
];

describe('legacy 301 redirects', () => {
  it('strips trailing slashes after moved-URL 301s, not before them', async () => {
    expect(nextConfig.skipTrailingSlashRedirect).toBe(true);
    const redirects = await nextConfig.redirects!();
    const slash = redirects.find((r) => r.source === '/:path+/');
    expect(slash).toMatchObject({
      destination: '/:path+',
      statusCode: 308,
    });
    const moved = FOUR_LEGACY.map(([src]) => redirects.findIndex((r) => r.source === src));
    const slashIdx = redirects.findIndex((r) => r.source === '/:path+/');
    expect(moved.every((i) => i !== -1 && i < slashIdx)).toBe(true);
  });

  it('sends the four renamed-game slugs and panda-master to the live pages', async () => {
    const redirects = await nextConfig.redirects!();
    const bySource = new Map(redirects.map((r) => [r.source, r]));
    for (const [src, dest] of FOUR_LEGACY) {
      expect(bySource.get(src)).toMatchObject({ destination: dest, statusCode: 301 });
    }
    expect(bySource.get('/games/panda-master')).toMatchObject({
      destination: '/games',
      statusCode: 301,
    });
    expect(redirects.some((r) => r.destination === '/games/panda-master')).toBe(false);
    expect(redirects.some((r) => r.destination === '/games/ultra-panda')).toBe(false);
  });
});
