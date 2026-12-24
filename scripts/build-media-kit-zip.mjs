#!/usr/bin/env node
/**
 * Build-time step: zips public/media-kit/** into
 *   public/media-kit/99sweepstakes-media-kit.zip  (everything)
 *   public/media-kit/99sweepstakes-logos.zip      (logos/ + icons/)
 * Runs before `next build` (see package.json "build"). No dependencies: tiny ZIP writer
 * (deflate via node:zlib, CRC-32 table). The zips are build output and are git-ignored.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'public', 'media-kit');
const FULL = '99sweepstakes-media-kit.zip';
const LOGOS = '99sweepstakes-logos.zip';

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function walk(dir, base = '') {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((e) => {
      const rel = base ? `${base}/${e.name}` : e.name;
      if (e.isDirectory()) return walk(path.join(dir, e.name), rel);
      if (e.name.endsWith('.zip') || e.name.startsWith('.')) return [];
      return [rel];
    });
}

// Fixed timestamp (2026-11-27 00:00) so the zip is reproducible.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (11 << 5) | 27;

function zip(files, extra = []) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  const entries = [
    ...files.map((rel) => ({
      name: `99sweepstakes-media-kit/${rel}`,
      data: fs.readFileSync(path.join(DIR, rel)),
    })),
    ...extra,
  ];
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const useDeflate = deflated.length < data.length;
    const body = useDeflate ? deflated : data;
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(useDeflate ? 8 : 0, 8);
    local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, nameBuf, body);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(useDeflate ? 8 : 0, 10);
    central.writeUInt16LE(DOS_TIME, 12);
    central.writeUInt16LE(DOS_DATE, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBuf);
    offset += 30 + nameBuf.length + body.length;
  }
  const cdSize = centrals.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cdSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...centrals, end]);
}

const readme = Buffer.from(
  [
    '99Sweepstakes media kit',
    '=======================',
    'Source of truth: https://99sweepstakes.com/media-kit (all fields: https://99sweepstakes.com/media-kit.json)',
    '',
    'logos/        Official logo art, transparent PNG (color). Do not redraw, recolor or stretch.',
    'icons/        Square app icons 16-1024 px, favicon.ico, Apple touch icon.',
    'social/       Open Graph 1200x630, X header 1500x500, Product Hunt thumbnail 240x240.',
    'screenshots/  Real captures of the live site: desktop/, mobile/, standard/ (1920x1080, 1280x720, 1270x760).',
    'team/         Headshot of Olivia Jane Parker (author and editor).',
    '',
    'Contact: press@99sweepstakes.com  |  Support: support@99sweepstakes.com',
    '18+ only. Play responsibly. No purchase necessary. Void where prohibited. Availability varies by state.',
    '',
  ].join('\n'),
);

const all = walk(DIR);
if (all.length === 0) throw new Error('public/media-kit is empty');
fs.writeFileSync(
  path.join(DIR, FULL),
  zip(all, [{ name: '99sweepstakes-media-kit/README.txt', data: readme }]),
);
const logoFiles = all.filter((f) => f.startsWith('logos/') || f.startsWith('icons/'));
fs.writeFileSync(
  path.join(DIR, LOGOS),
  zip(logoFiles, [{ name: '99sweepstakes-media-kit/README.txt', data: readme }]),
);
console.log(`media kit: ${FULL} (${all.length} files), ${LOGOS} (${logoFiles.length} files)`);
