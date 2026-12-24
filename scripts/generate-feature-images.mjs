/**
 * Generates the blog/guide feature images (code-drawn, no stock art):
 *   public/images/feature/<slug>.webp     1200x630 hero (used with next/image)
 *   public/images/feature/<slug>-og.jpg   1200x630 Open Graph / Twitter card
 * The official 99sweepstakes logo (public/brand/99-logo-horizontal@2x.png) is composited
 * unaltered (resize only). No game logos are drawn or modified: the 'versus' and 'single' motifs composite
 * the official logo files from public/games/official unaltered (proportional resize only).
 * Run: node scripts/generate-feature-images.mjs [slug ...]   (no args = all images)
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/images/feature');
mkdirSync(outDir, { recursive: true });

const W = 1200;
const H = 630;

/** slug, kicker label, headline shown on the image, motif */
export const IMAGES = [
  [
    'complete-guide-to-sweepstakes-casinos',
    'BLOG · STEP BY STEP',
    'How to Start Playing at 99sweepstakes',
    'slots',
  ],
  [
    'top-5-strategies-for-maximizing-sweeps-coins',
    'BLOG · TIPS',
    'Top 5 Tips for Managing Your Game Balance',
    'coins',
  ],
  [
    'new-game-alert-fire-kirin-now-live',
    'BLOG · GAME SPOTLIGHT',
    'Fire Kirin on 99sweepstakes: What to Know',
    'fish',
  ],
  [
    'how-cash-app-withdrawals-work',
    'BLOG · QUICK REFERENCE',
    'Redemption Limits at 99sweepstakes',
    'coins',
  ],
  [
    'understanding-rtp-what-every-player-should-know',
    'BLOG · EDUCATION',
    'Understanding RTP: What Every Player Should Know',
    'slots',
  ],
  [
    'referral-program-tips-for-affiliates',
    'BLOG · AFFILIATES',
    'Referral Program Tips for Affiliates',
    'gift',
  ],
  [
    'weekend-promotions-double-sweeps-coins-event',
    'BLOG · BONUSES',
    'Bonuses at 99sweepstakes: What the Rules Offer',
    'coins',
  ],
  ['how-fish-table-games-work', 'GUIDE', 'How Fish Table Games Work', 'fish'],
  ['what-is-a-sweepstakes-casino', 'GUIDE', 'What Is a Sweepstakes Casino?', 'slots'],
  ['fire-kirin-how-to-add-money', 'GUIDE', 'Fire Kirin: How to Add Money', 'fishcoins'],
  [
    'juwa-777-vs-juwa-2',
    'GUIDE · COMPARISON',
    'Juwa 777 vs Juwa\u00a02.0',
    'versus',
    ['juwa', 'juwa-2'],
  ],
  [
    'game-vault-999-guide',
    'GUIDE · GETTING STARTED',
    'Game Vault 999 Guide',
    'single',
    ['game-vault'],
  ],
  [
    'ultra-panda-now-ultra-thunder',
    'GUIDE · NAME CHANGE',
    'Ultra Panda Is Now Ultra Thunder',
    'single',
    ['ultra-thunder'],
  ],
  [
    'fire-kirin-official-download',
    'GUIDE · OFFICIAL ACCESS',
    'Fire Kirin APK: The Official Way',
    'single',
    ['fire-kirin'],
  ],
  [
    'how-to-cash-out-sweepstakes-games',
    'GUIDE · CASHING OUT',
    'How to Cash Out Sweepstakes Games',
    'fishcoins',
  ],
  [
    'vblink-now-dragon-fury',
    'GUIDE · NAME CHANGE',
    'VBlink Is Now Dragon Fury',
    'single',
    ['dragon-fury'],
  ],
  [
    'sweepstakes-fish-games',
    'GUIDE · FISH GAMES',
    'Sweepstakes Fish Games',
    'fish',
  ],
  // /guides hub
  ['guides', 'GUIDES · START HERE', 'Sweepstakes Game Guides', 'slots'],
  // /blog hub
  ['blog', 'BLOG · NEWS & GUIDES', 'Sweepstakes Blog: News & Guides', 'coins'],
  // /affiliates
  ['affiliates', 'PARTNER PROGRAM', 'Sweepstakes Affiliate Program', 'gift'],
  // Game pages (Open Graph card for /games/<slug>; the page hero keeps the plain official logo).
  ['game-milky-way', 'GAME · LOGIN & ACCESS', 'Milky Way 777 on 99sweepstakes', 'single', ['milky-way']],
  ['game-fire-kirin', 'GAME · LOGIN & ACCESS', 'Fire Kirin 777 Login on 99sweepstakes', 'single', ['fire-kirin']],
  ['game-juwa', 'GAME · LOGIN & ACCESS', 'Juwa 777 Login on 99sweepstakes', 'single', ['juwa']],
  ['game-juwa2', 'GAME · APP ACCESS', 'Juwa 2.0 and the Juwa APK', 'single', ['juwa-2']],
  ['game-ultra-thunder', 'GAME · LOGIN & ACCESS', 'Ultra Panda Login: Ultra Thunder', 'single', ['ultra-thunder']],
  ['game-game-vault', 'GAME · LOGIN & ACCESS', 'Game Vault 999 Login and Online Play', 'single', ['game-vault']],
  ['game-dragon-fury', 'GAME · LOGIN & ACCESS', 'Dragon Fury Login, Formerly VBlink 777', 'single', ['dragon-fury']],
  ['game-royal-treasure', 'GAME · LOGIN & ACCESS', 'Royal Treasure 777 Login and Online Play', 'single', ['royal-treasure']],
  ['game-estar', 'GAME · LOGIN & ACCESS', 'Estar 777 Login and Online Play', 'single', ['estar']],
  ['game-orion-stars', 'GAME · PLAY ONLINE', 'Play Orion Stars Online on 99sweepstakes', 'single', ['orion-stars']],
];

/** Logo boxes for the 'versus' motif (square, logo fitted inside without cropping or recolouring). */
const VERSUS_BOX = 190;
const VERSUS_SLOTS = [
  { x: 690, y: 235 },
  { x: 970, y: 235 },
];

/** Logo box for the 'single' motif (one official game logo, fitted inside without cropping or recolouring). */
const SINGLE_BOX = 300;
const SINGLE_SLOT = { x: 800, y: 170 };
const LOGO_LAYOUT = {
  versus: { box: VERSUS_BOX, slots: VERSUS_SLOTS },
  single: { box: SINGLE_BOX, slots: [SINGLE_SLOT] },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function wrap(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

const fish = (x, y, s, c1, c2, flip = false, rot = 0) => `
<g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})">
  <path d="M185,0 L240,-48 C228,-18 228,18 240,48 Z" fill="${c2}"/>
  <path d="M0,0 C30,-60 140,-62 190,0 C140,62 30,60 0,0 Z" fill="url(#fish-${c1.slice(1)})"/>
  <path d="M70,-44 C95,-84 135,-78 150,-40 C125,-48 95,-48 70,-44 Z" fill="${c2}"/>
  <path d="M95,40 C105,70 135,70 140,42 C125,48 110,46 95,40 Z" fill="${c2}" opacity=".85"/>
  <path d="M120,-30 C132,-10 132,10 120,30" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>
  <circle cx="34" cy="-10" r="11" fill="#fff"/><circle cx="31" cy="-10" r="5.5" fill="#1a0b3d"/>
</g>`;

const fishGrad = (c1, c2) =>
  `<linearGradient id="fish-${c1.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;

const star = (cx, cy, r, fill) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
};

const coin = (cx, cy, r, glyph = 'star') => `
<g>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gold)" stroke="#b8730a" stroke-width="${r * 0.06}"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.78}" fill="none" stroke="#b8730a" stroke-opacity=".55" stroke-width="${r * 0.05}"/>
  ${
    glyph === 'dollar'
      ? `<text x="${cx}" y="${cy + r * 0.3}" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="${r * 0.95}" fill="#a8610a">$</text>`
      : star(cx, cy, r * 0.46, '#b8730a')
  }
  <path d="M${cx - r * 0.7},${cy - r * 0.35} A${r * 0.78},${r * 0.78} 0 0 1 ${cx + r * 0.15},${cy - r * 0.76}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${r * 0.07}" stroke-linecap="round"/>
</g>`;

const bubbles = (list) =>
  list
    .map(
      ([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`,
    )
    .join('');

const motifs = {
  fish: () => `
    ${bubbles([
      [1090, 120, 18],
      [1130, 190, 10],
      [830, 90, 12],
      [900, 520, 16],
      [1110, 540, 22],
      [790, 330, 9],
    ])}
    ${fish(790, 150, 1.05, '#ff3db8', '#a3198b', false, 8)}
    ${fish(1130, 330, 1.35, '#ffd23f', '#e39a12', true, -6)}
    ${fish(840, 470, 0.8, '#22e3ff', '#1a8fb8', false, -10)}
    ${coin(1040, 540, 46)}`,
  fishcoins: () => `
    ${bubbles([
      [1100, 110, 16],
      [830, 80, 12],
      [1120, 450, 12],
      [760, 330, 9],
    ])}
    ${fish(800, 140, 0.95, '#ff3db8', '#a3198b', false, 8)}
    ${fish(1120, 250, 1.0, '#ffd23f', '#e39a12', true, -6)}
    ${coin(900, 420, 78, 'dollar')}
    ${coin(1040, 480, 62, 'dollar')}
    ${coin(790, 530, 44)}
    ${coin(1130, 400, 40)}`,
  coins: () => `
    <circle cx="950" cy="320" r="230" fill="#ff3db8" fill-opacity=".12"/>
    ${coin(960, 300, 120, 'star')}
    ${coin(800, 470, 70, 'dollar')}
    ${coin(1110, 450, 78, 'star')}
    ${coin(1090, 130, 50, 'dollar')}
    ${coin(790, 170, 40, 'star')}
    ${star(1160, 270, 18, '#fff1a8')}${star(760, 330, 12, '#fff1a8')}${star(900, 90, 14, '#fff1a8')}`,
  slots: () => {
    const reel = (x, sym) => `
      <rect x="${x}" y="190" width="116" height="190" rx="18" fill="#fff6ff" stroke="#ffd23f" stroke-width="6"/>
      <rect x="${x}" y="190" width="116" height="190" rx="18" fill="url(#shine)"/>
      ${sym}`;
    return `
    <rect x="765" y="150" width="410" height="270" rx="30" fill="#2a0f66" stroke="#ffd23f" stroke-width="8"/>
    <rect x="765" y="150" width="410" height="270" rx="30" fill="url(#panel)" opacity=".7"/>
    ${reel(782, `<text x="840" y="335" text-anchor="middle" font-family="Outfit" font-weight="900" font-size="120" fill="#ff2fa8">7</text>`)}
    ${reel(912, star(970, 285, 52, '#e39a12'))}
    ${reel(1042, `<polygon points="1100,230 1145,285 1100,340 1055,285" fill="#7b2ff7"/><polygon points="1100,246 1129,285 1100,324 1071,285" fill="#c4a8ff"/>`)}
    ${coin(790, 500, 52, 'star')}${coin(900, 540, 36, 'dollar')}${coin(1120, 500, 60, 'dollar')}
    ${star(1150, 120, 18, '#fff1a8')}${star(760, 110, 12, '#fff1a8')}${star(1170, 440, 12, '#fff1a8')}`;
  },
  // Two official game logos are composited on top (see VERSUS_SLOTS); this only draws the frame.
  versus: () => `
    <circle cx="950" cy="320" r="235" fill="#ff3db8" fill-opacity=".12"/>
    <rect x="${VERSUS_SLOTS[0].x - 10}" y="${VERSUS_SLOTS[0].y - 10}" width="${VERSUS_BOX + 20}" height="${VERSUS_BOX + 20}" rx="22" fill="#ffffff" stroke="#ffd23f" stroke-width="6"/>
    <rect x="${VERSUS_SLOTS[1].x - 10}" y="${VERSUS_SLOTS[1].y - 10}" width="${VERSUS_BOX + 20}" height="${VERSUS_BOX + 20}" rx="22" fill="#ffffff" stroke="#ffd23f" stroke-width="6"/>
    <circle cx="925" cy="330" r="40" fill="#ff2fa8" stroke="#ffd23f" stroke-width="5"/>
    <text x="925" y="346" text-anchor="middle" font-family="Outfit" font-weight="900" font-size="40" fill="#ffffff">VS</text>
    ${coin(800, 545, 40, 'star')}${coin(1120, 545, 46, 'dollar')}
    ${star(1150, 110, 16, '#fff1a8')}${star(770, 120, 12, '#fff1a8')}${star(960, 560, 12, '#fff1a8')}`,
  // One official game logo is composited on top (see SINGLE_SLOT); this only draws the frame.
  single: () => `
    <circle cx="950" cy="320" r="235" fill="#ff3db8" fill-opacity=".12"/>
    <rect x="${SINGLE_SLOT.x - 14}" y="${SINGLE_SLOT.y - 14}" width="${SINGLE_BOX + 28}" height="${SINGLE_BOX + 28}" rx="26" fill="#ffffff" stroke="#ffd23f" stroke-width="6"/>
    ${coin(790, 545, 40, 'star')}${coin(1120, 545, 46, 'dollar')}
    ${star(1150, 110, 16, '#fff1a8')}${star(770, 120, 12, '#fff1a8')}${star(960, 560, 12, '#fff1a8')}`,
  gift: () => `
    <circle cx="960" cy="330" r="220" fill="#7b2ff7" fill-opacity=".25"/>
    <rect x="840" y="290" width="240" height="190" rx="18" fill="#ff2fa8"/>
    <rect x="820" y="240" width="280" height="68" rx="16" fill="#ff5fc4"/>
    <rect x="936" y="240" width="48" height="240" fill="#ffd23f"/>
    <path d="M960,240 C900,170 840,190 870,225 C890,248 940,242 960,240 Z" fill="#ffd23f"/>
    <path d="M960,240 C1020,170 1080,190 1050,225 C1030,248 980,242 960,240 Z" fill="#e39a12"/>
    ${coin(800, 440, 56, 'dollar')}${coin(1130, 470, 64, 'star')}${coin(1120, 190, 40, 'dollar')}
    ${star(780, 190, 16, '#fff1a8')}${star(1170, 330, 14, '#fff1a8')}`,
};

function svg(slug, kicker, title, motif) {
  const size = title.length > 40 ? 54 : title.length > 28 ? 62 : 70;
  const lines = wrap(title, Math.floor(650 / (size * 0.54)));
  const lh = size * 1.12;
  const titleY = 365 - ((lines.length - 1) * lh) / 2 + size * 0.1;
  const tspans = lines
    .map((l, i) => `<tspan x="64" y="${(titleY + i * lh).toFixed(0)}">${esc(l)}</tspan>`)
    .join('');
  const kw = kicker.length * 12.2 + 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0f66"/><stop offset=".55" stop-color="#36167a"/><stop offset="1" stop-color="#1a0b3d"/></linearGradient>
  <radialGradient id="g1" cx=".85" cy=".2" r=".6"><stop offset="0" stop-color="#ff3db8" stop-opacity=".45"/><stop offset="1" stop-color="#ff3db8" stop-opacity="0"/></radialGradient>
  <radialGradient id="g2" cx=".1" cy=".95" r=".55"><stop offset="0" stop-color="#7b2ff7" stop-opacity=".6"/><stop offset="1" stop-color="#7b2ff7" stop-opacity="0"/></radialGradient>
  <radialGradient id="g3" cx=".75" cy=".95" r=".4"><stop offset="0" stop-color="#ffd23f" stop-opacity=".25"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#ffc93c"/><stop offset="1" stop-color="#e39a12"/></linearGradient>
  <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7b2ff7"/><stop offset="1" stop-color="#ff2fa8"/></linearGradient>
  ${fishGrad('#ff3db8', '#a3198b')}${fishGrad('#ffd23f', '#e39a12')}${fishGrad('#22e3ff', '#1a8fb8')}
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/><rect width="${W}" height="${H}" fill="url(#g3)"/>
<g opacity=".5">${[
    [610, 60, 3],
    [700, 590, 4],
    [740, 250, 3],
    [60, 600, 3],
    [1180, 40, 3],
    [520, 120, 2],
  ]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff1a8"/>`)
    .join('')}</g>
${motifs[motif]()}
<rect x="64" y="122" width="${kw}" height="38" rx="19" fill="#ffd23f" fill-opacity=".14" stroke="#ffd23f" stroke-opacity=".6"/>
<text x="${64 + kw / 2}" y="147" text-anchor="middle" font-family="Inter" font-weight="700" font-size="17" letter-spacing="1.5" fill="#ffd23f">${esc(kicker)}</text>
<text font-family="Outfit" font-weight="800" font-size="${size}" fill="#ffffff">${tspans}</text>
<text x="64" y="580" font-family="Inter" font-weight="600" font-size="22" fill="#e6dcff" fill-opacity=".85">99sweepstakes.com</text>
</svg>`;
}

const logo = await sharp(path.join(root, 'public/brand/99-logo-horizontal@2x.png'))
  .resize({ width: 300 })
  .png()
  .toBuffer();

const only = process.argv.slice(2);

for (const [slug, kicker, title, motif, gameLogos = []] of IMAGES) {
  if (only.length && !only.includes(slug)) continue;
  const layers = [{ input: logo, left: 60, top: 44 }];
  const { box, slots } = LOGO_LAYOUT[motif] ?? LOGO_LAYOUT.versus;
  for (const [i, file] of gameLogos.entries()) {
    // Official logo file, proportional resize only (no crop, recolour or redraw).
    const buf = await sharp(path.join(root, `public/games/official/${file}.webp`))
      .resize({ width: box, height: box, fit: 'inside' })
      .png()
      .toBuffer();
    const meta = await sharp(buf).metadata();
    const slot = slots[i];
    layers.push({
      input: buf,
      left: slot.x + Math.round((box - meta.width) / 2),
      top: slot.y + Math.round((box - meta.height) / 2),
    });
  }
  const base = sharp(Buffer.from(svg(slug, kicker, title, motif))).composite(layers);
  const png = await base.png().toBuffer();
  await sharp(png)
    .webp({ quality: 80, effort: 6 })
    .toFile(path.join(outDir, `${slug}.webp`));
  await sharp(png)
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(outDir, `${slug}-og.jpg`));
  console.log('wrote', slug);
}
