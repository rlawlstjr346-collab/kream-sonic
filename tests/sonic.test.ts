import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKUS, buildYoutubeEmbedUrl, formatKrw, getSkuById } from '../src/data/catalog';

const ROOT = path.resolve(__dirname, '..');
const VERIFIED_IDS = ['348143', '539228', '699225', '508272'];
const EMOJI_RE = /\p{Extended_Pictographic}/u;

describe('SONIC. Simplified Catalog & Verified KREAM SKUs', () => {
  it('contains exactly the 4 verified KREAM headphone SKUs with real product URLs and local WebP assets', () => {
    expect(SKUS.map((s) => s.id)).toEqual(VERIFIED_IDS);

    for (const sku of SKUS) {
      expect(sku.kreamUrl).toBe(`https://kream.co.kr/products/${sku.id}`);
      expect(sku.releasePrice).toBeGreaterThan(0);

      const imgPath = path.join(ROOT, 'public', sku.imagePath.replace(/^\//, ''));
      expect(fs.existsSync(imgPath), `Missing image asset: ${imgPath}`).toBe(true);

      expect(EMOJI_RE.test(sku.koName)).toBe(false);
      expect(EMOJI_RE.test(sku.enName)).toBe(false);
      expect(EMOJI_RE.test(sku.video.title)).toBe(false);
      expect(EMOJI_RE.test(sku.video.channel)).toBe(false);
    }
  });

  it('resolves valid SKUs and falls back to AirPods Max (348143) for unknown IDs', () => {
    expect(getSkuById('539228').shortName).toBe('WH-1000XM6');
    expect(getSkuById('invalid').id).toBe('348143');
    expect(formatKrw(769000)).toBe('769,000원');
  });
});

describe('Verified Overseas Binaural Noise-Test YouTube Embeds & Intro-Skip Start', () => {
  it('maps each SKU to a unique embeddable video with non-zero defaultStart and real noise/ANC chapters', () => {
    const ids = new Set<string>();
    for (const sku of SKUS) {
      expect(sku.video.videoId).toMatch(/^[a-zA-Z0-9_-]{11}$/);
      expect(sku.video.watchUrl).toBe(`https://www.youtube.com/watch?v=${sku.video.videoId}`);
      expect(sku.video.defaultStart).toBeGreaterThan(0);
      expect(sku.video.chapters.length).toBeGreaterThanOrEqual(3);
      expect(sku.video.chapters.length).toBeLessThanOrEqual(4);
      ids.add(sku.video.videoId);

      // defaultStart must match one of the verified chapter timestamps
      expect(sku.video.chapters.some((c) => c.seconds === sku.video.defaultStart)).toBe(true);

      for (const ch of sku.video.chapters) {
        expect(ch.seconds).toBeGreaterThan(0); // No 0:00 intro filler
        expect(ch.label).not.toMatch(/마이크|통화|인트로/);
        expect(ch.timeLabel).toMatch(/^\d{1,2}:\d{2}$/);
        expect(EMOJI_RE.test(ch.label)).toBe(false);
      }
    }
    expect(ids.size).toBe(4);
  });

  it('builds official YouTube embed URLs starting directly at defaultStart and supports autoplay on chip click', () => {
    expect(buildYoutubeEmbedUrl('pzt17oKLGFM', 511, false)).toBe(
      'https://www.youtube.com/embed/pzt17oKLGFM?start=511&rel=0&modestbranding=1'
    );
    expect(buildYoutubeEmbedUrl('VWzsr2t7dHY', 439, true)).toBe(
      'https://www.youtube.com/embed/VWzsr2t7dHY?start=439&autoplay=1&rel=0&modestbranding=1'
    );
  });
});
