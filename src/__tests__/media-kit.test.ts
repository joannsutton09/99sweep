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
  it('is in the sitemap; tracker is not, and is disallowed', () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toContain('https://99sweepstakes.com/media-kit');
    expect(urls.some((u) => u.includes('/media-kit/tracker'))).toBe(false);
    const rules = robots().rules;
    const r = Array.isArray(rules) ? rules[0] : rules;
    expect(r.disallow).toContain('/media-kit/tracker');
  });
});
