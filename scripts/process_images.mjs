#!/usr/bin/env node
/**
 * Process Wikimedia Commons CC studio headphone photographs with sharp
 * into consistent 1000x1000 studio cards on KREAM #F4F4F4 stage.
 * For pure-white studio cutouts (AirPods Max, Bose QC), trims white borders
 * and multiplies cleanly onto #F4F4F4 so there is zero white box seam.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'assets', 'raw');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'products');
const MANIFEST_PATH = path.join(ROOT, 'sources-manifest.json');

const STAGE_BG = { r: 244, g: 244, b: 244, alpha: 1 }; // #F4F4F4

async function compositeStudioCutout(rawPath, outPath, padding = 110) {
  const inner = 1000 - padding * 2;
  const trimmedBuf = await sharp(rawPath)
    .rotate()
    .trim({ threshold: 16 })
    .resize(inner, inner, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .extend({
      top: padding,
      bottom: padding,
      left: padding,
      right: padding,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .png()
    .toBuffer();

  // Multiply onto #F4F4F4 stage so #FFFFFF becomes exact #F4F4F4 seamlessly
  await sharp({
    create: { width: 1000, height: 1000, channels: 4, background: STAGE_BG },
  })
    .composite([{ input: trimmedBuf, blend: 'multiply' }])
    .webp({ quality: 90 })
    .toFile(outPath);
}

async function processPhoto(skuId, rawPath, outPath) {
  if (skuId === '348143' || skuId === '699225') {
    await compositeStudioCutout(rawPath, outPath, 105);
    return;
  }
  if (skuId === '539228') {
    // Clean overhead light-surface studio shot -> center crop + subtle tonal match
    await sharp(rawPath)
      .rotate()
      .resize(1000, 1000, { fit: 'cover', position: 'centre' })
      .modulate({ brightness: 1.04, saturation: 0.96 })
      .webp({ quality: 90 })
      .toFile(outPath);
    return;
  }
  // 508272: Bang & Olufsen macro editorial shot
  await sharp(rawPath)
    .rotate()
    .resize(1000, 1000, { fit: 'cover', position: 'centre' })
    .webp({ quality: 90 })
    .toFile(outPath);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

  for (const item of manifest.images) {
    const rawPath = path.join(RAW_DIR, item.filename);
    const outPath = path.join(OUT_DIR, `${item.skuId}.webp`);
    await processPhoto(item.skuId, rawPath, outPath);
    item.processedWebpPath = path.relative(ROOT, outPath);
    console.log(`[Image] ${item.skuId} -> ${item.processedWebpPath}`);
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log('Updated sources-manifest.json with processed studio image paths.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
