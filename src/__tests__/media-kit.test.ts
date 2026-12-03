import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  allFields,
  faqs,
  icons,
  logos,
  mediaKitJson,
  screenshots,
  socialImages,
  standardSizes,
  tags,
  UTM_TEMPLATE,
} from '@/data/media-kit';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';

describe('media kit data', () => {
  it('respects character limits', () => {
    for (const f of allFields()) {
      if (f.maxChars && f.value) expect(f.value.length, f.id).toBeLessThanOrEqual(f.maxChars);
    }
  });
  it('has unique field ids', () => {
    const ids = allFields().map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has 10+ FAQs, 8+ screenshots and at most 15 tags', () => {
    expect(faqs.length).toBeGreaterThanOrEqual(10);
    expect(screenshots.length).toBeGreaterThanOrEqual(8);
    expect(tags.items!.length).toBeLessThanOrEqual(15);
  });
  it('every referenced asset file exists in /public', () => {
    const paths = [...logos, ...icons, ...socialImages, ...standardSizes, ...screenshots]
      .map((a) => a.path)
      .filter((p): p is string => Boolean(p));
    for (const p of paths)
      expect(fs.existsSync(path.join(process.cwd(), 'public', p)), p).toBe(true);
  });
  it('contains no banned claims', () => {
    const text = JSON.stringify(mediaKitJson());
    expect(text).not.toMatch(/13 games|gold coins|sweeps coins|panda-master|panda master/i);
  });
  it('uses the .com UTM format', () => {
    expect(UTM_TEMPLATE).toBe(
      'https://99sweepstakes.com/?utm_source={directory}&utm_medium=listing&utm_campaign=directory-submission',
    );
  });
  it('is private: not in the sitemap; tracker disallowed', () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.includes('/media-kit'))).toBe(false);
    expect(urls.some((u) => u.includes('/media-kit/tracker'))).toBe(false);
    const rules = robots().rules;
    const r = Array.isArray(rules) ? rules[0] : rules;
    expect(r.disallow).toContain('/media-kit/tracker');
  });
});

describe('media kit gate', () => {
  it('protects the right paths only', async () => {
    const { isProtectedMediaKitPath, wantsHtml, safeNext } = await import('@/lib/media-kit-auth');
    for (const p of [
      '/media-kit',
      '/media-kit/tracker',
      '/media-kit.json',
      '/media-kit/99sweepstakes-media-kit.zip',
    ])
      expect(isProtectedMediaKitPath(p), p).toBe(true);
    for (const p of [
      '/brand/99-icon-512.png',
      '/authors/olivia-jane-parker-400.webp',
      '/media-kit-access',
      '/llms.txt',
    ])
      expect(isProtectedMediaKitPath(p), p).toBe(false);
    expect(wantsHtml('/media-kit.json')).toBe(false);
    expect(safeNext('https://evil.example')).toBe('/media-kit');
    expect(safeNext('//evil.example')).toBe('/media-kit');
    expect(safeNext('/media-kit/tracker')).toBe('/media-kit/tracker');
  });
  it('fails closed without the env var and accepts only the right password', async () => {
    const mod = await import('@/lib/media-kit-auth');
    const old = process.env.MEDIA_KIT_PASSWORD;
    delete process.env.MEDIA_KIT_PASSWORD;
    expect(await mod.isValidPassword('anything')).toBe(false);
    expect(await mod.isValidToken('x')).toBe(false);
    process.env.MEDIA_KIT_PASSWORD = 'test-secret';
    expect(await mod.isValidPassword('test-secret')).toBe(true);
    expect(await mod.isValidPassword('wrong')).toBe(false);
    expect(await mod.isValidToken((await mod.expectedToken())!)).toBe(true);
    if (old === undefined) delete process.env.MEDIA_KIT_PASSWORD;
    else process.env.MEDIA_KIT_PASSWORD = old;
  });
});
