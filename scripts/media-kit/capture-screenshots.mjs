import { chromium } from '@playwright/test';
const OUT = '/workspace/99sweepstakes-repo/public/media-kit/screenshots';
const B = 'https://99sweepstakes.com';
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--host-resolver-rules=MAP 99sweepstakes.com 216.198.79.1'],
});
async function shot(path, file, viewport, dpr = 1, full = false) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dpr, isMobile: viewport.width < 600, hasTouch: viewport.width < 600 });
  const p = await ctx.newPage();
  await p.goto(B + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  await p.screenshot({ path: file, type: 'jpeg', quality: 82, fullPage: full });
  await ctx.close();
  console.log(file);
}
const desktop = [['/', 'home'], ['/games', 'games'], ['/games/fire-kirin', 'game-fire-kirin'], ['/guides/how-fish-table-games-work', 'guide-fish-table-games'], ['/rules', 'game-rules'], ['/author/olivia-jane-parker', 'author-olivia-jane-parker']];
for (const [p, n] of desktop) await shot(p, `${OUT}/desktop/99sweepstakes-desktop-${n}-1440x900.jpg`, { width: 1440, height: 900 });
const mobile = [['/', 'home'], ['/games', 'games'], ['/guides/what-is-a-sweepstakes-casino', 'guide-sweepstakes-casino'], ['/blog', 'blog']];
for (const [p, n] of mobile) await shot(p, `${OUT}/mobile/99sweepstakes-mobile-${n}-390x844.jpg`, { width: 390, height: 844 });
await shot('/', `${OUT}/standard/99sweepstakes-home-1920x1080.jpg`, { width: 1920, height: 1080 });
await shot('/', `${OUT}/standard/99sweepstakes-home-1280x720.jpg`, { width: 1280, height: 720 });
await shot('/', `${OUT}/standard/99sweepstakes-home-1270x760.jpg`, { width: 1270, height: 760 });
await shot('/games', `${OUT}/standard/99sweepstakes-games-1270x760.jpg`, { width: 1270, height: 760 });
await browser.close();
