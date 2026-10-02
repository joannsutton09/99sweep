import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * 99sweepstakes.com - Asset Optimization Pipeline
 * Converts raw source assets from design-assets-source/ to WebP/AVIF
 * and populates public/ (brand, games, blog, home) and src/assets/icons/
 */

const SOURCE_DIR = path.resolve('design-assets-source');
const PUBLIC_DIR = path.resolve('public');
const ICONS_DIR = path.resolve('src/assets/icons');

const targetDirs = [
  path.join(PUBLIC_DIR, 'brand'),
  path.join(PUBLIC_DIR, 'games'),
  path.join(PUBLIC_DIR, 'blog'),
  path.join(PUBLIC_DIR, 'home'),
  path.join(PUBLIC_DIR, 'icons'),
  ICONS_DIR,
];

// Ensure all output directories exist
for (const dir of targetDirs) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function processFile(filePath, destDir, targetWidth = 1200) {
  const ext = path.extname(filePath).toLowerCase();
  const baseName = path.basename(filePath, ext);

  if (ext === '.svg') {
    const destPath = path.join(destDir, path.basename(filePath));
    fs.copyFileSync(filePath, destPath);
    console.log(`Copied SVG: ${path.basename(filePath)}`);
    return;
  }

  if (['.png', '.jpg', '.jpeg'].includes(ext)) {
    const outputWebp = path.join(destDir, `${baseName}.webp`);
    try {
      await sharp(filePath)
        .resize({ width: targetWidth, withoutEnlargement: true })
        .webp({ quality: 85 })
        .toFile(outputWebp);
      console.log(`Optimized: ${path.basename(filePath)} -> ${path.basename(outputWebp)}`);
    } catch (err) {
      console.error(`Error processing ${filePath}:`, err);
    }
  }
}

async function run() {
  console.log('--- 99sweepstakes Asset Optimizer ---');
  if (!fs.existsSync(SOURCE_DIR)) {
    console.log(`Source folder ${SOURCE_DIR} does not exist yet.`);
    console.log('Please place exported 99sweepstakes-assets into design-assets-source/');
    return;
  }

  const entries = fs.readdirSync(SOURCE_DIR, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isFile()) {
      const fullPath = path.join(SOURCE_DIR, entry.name);
      await processFile(fullPath, path.join(PUBLIC_DIR, 'brand'), 1080);
    }
  }

  console.log('Asset optimization complete.');
}

run();
