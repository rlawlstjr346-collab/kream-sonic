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

      // Enforce zero Unicode emojis in catalog labels & titles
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

describe('Verified Overseas Binaural YouTube Embeds & Timestamps', () => {
  it('maps each SKU to a unique valid 11-character YouTube video ID with accurate chapter timestamps', () => {
    const ids = new Set<string>();
    for (const sku of SKUS) {
      expect(sku.video.videoId).toMatch(/^[a-zA-Z0-9_-]{11}$/);
      expect(sku.video.watchUrl).toBe(`https://www.youtube.com/watch?v=${sku.video.videoId}`);
      expect(sku.video.chapters.length).toBeGreaterThanOrEqual(3);
      ids.add(sku.video.videoId);

      for (const ch of sku.video.chapters) {
        expect(ch.label.length).toBeGreaterThan(1);
        expect(ch.seconds).toBeGreaterThanOrEqual(0);
        expect(ch.timeLabel).toMatch(/^\d{1,2}:\d{2}$/);
        expect(EMOJI_RE.test(ch.label)).toBe(false);
      }
    }
    expect(ids.size).toBe(4);
  });

  it('builds clean official YouTube embed URLs with optional start second and autoplay', () => {
    expect(buildYoutubeEmbedUrl('97gTzS9VFxo')).toBe(
      'https://www.youtube.com/embed/97gTzS9VFxo?rel=0&modestbranding=1'
    );
    expect(buildYoutubeEmbedUrl('97gTzS9VFxo', 354, true)).toBe(
      'https://www.youtube.com/embed/97gTzS9VFxo?rel=0&modestbranding=1&start=354&autoplay=1'
    );
    expect(buildYoutubeEmbedUrl('97gTzS9VFxo', 0, true)).toBe(
      'https://www.youtube.com/embed/97gTzS9VFxo?rel=0&modestbranding=1&autoplay=1'
    );
  });
});
