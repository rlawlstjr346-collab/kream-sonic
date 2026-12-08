import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SKU_ID, SKUS, buildYoutubeEmbedUrl, formatKrw, getSkuById } from '../src/data/catalog';
import { NOTE_REFERENCE_MEDIA } from '../src/data/noteReference';

const ROOT = path.resolve(__dirname, '..');
const VERIFIED_IDS = ['62649', '348143'];
const EMOJI_RE = /\p{Extended_Pictographic}/u;

describe('SONIC. Verified Real-Transit Flagship KREAM SKUs', () => {
  it('contains only the frame-verified real-transit flagship KREAM SKUs with valid product URLs and local WebP assets', () => {
    expect(SKUS.map((s) => s.id)).toEqual(VERIFIED_IDS);
    expect(DEFAULT_SKU_ID).toBe('62649');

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

  it('resolves valid SKUs and falls back to WH-1000XM5 (62649) for unknown IDs', () => {
    expect(getSkuById('348143').shortName).toBe('AirPods Max');
    expect(getSkuById('62649').shortName).toBe('WH-1000XM5');
    expect(getSkuById('invalid').id).toBe('62649');
    expect(formatKrw(479000)).toBe('479,000원');
    expect(formatKrw(769000)).toBe('769,000원');
  });
});

describe('Verified Real-Subway Binaural YouTube Embeds & Intro-Skip Start', () => {
  it('maps each SKU to a unique real-transit binaural video with non-zero defaultStart and 2-3 verified field chapters', () => {
    const ids = new Set<string>();
    for (const sku of SKUS) {
      expect(sku.video.videoId).toMatch(/^[a-zA-Z0-9_-]{11}$/);
      expect(sku.video.watchUrl).toBe(`https://www.youtube.com/watch?v=${sku.video.videoId}`);
      expect(sku.video.defaultStart).toBeGreaterThan(0);
      expect(sku.video.chapters.length).toBeGreaterThanOrEqual(2);
      expect(sku.video.chapters.length).toBeLessThanOrEqual(3);
      ids.add(sku.video.videoId);

      // defaultStart must match one of the verified real-transit chapter timestamps
      expect(sku.video.chapters.some((c) => c.seconds === sku.video.defaultStart)).toBe(true);

      for (const ch of sku.video.chapters) {
        expect(ch.seconds).toBeGreaterThan(0); // No 0:00 intro filler
        expect(ch.label).not.toMatch(/마이크|통화|인트로/);
        expect(ch.timeLabel).toMatch(/^\d{1,2}:\d{2}$/);
        expect(EMOJI_RE.test(ch.label)).toBe(false);
      }
    }
    expect(ids.size).toBe(VERIFIED_IDS.length);
  });

  it('builds official YouTube embed URLs starting directly at defaultStart and supports autoplay on chip click', () => {
    expect(buildYoutubeEmbedUrl('JBFsca3MwLo', 190, false)).toBe(
      'https://www.youtube.com/embed/JBFsca3MwLo?start=190&rel=0&modestbranding=1'
    );
    expect(buildYoutubeEmbedUrl('-zE1CsM-XLE', 259, true)).toBe(
      'https://www.youtube.com/embed/-zE1CsM-XLE?start=259&autoplay=1&rel=0&modestbranding=1'
    );
  });
});

describe('Concept Note (/note) Editorial Media & 4-Section Integrity', () => {
  it('references an existing local WebP binaural dummy-head photograph and a distinct embeddable overseas video with zero emojis', () => {
    const photoPath = path.join(ROOT, 'public', NOTE_REFERENCE_MEDIA.photo.imagePath.replace(/^\//, ''));
    expect(fs.existsSync(photoPath), `Missing note photo: ${photoPath}`).toBe(true);
    expect(NOTE_REFERENCE_MEDIA.video.videoId).toMatch(/^[a-zA-Z0-9_-]{11}$/);
    expect(SKUS.some((s) => s.video.videoId === NOTE_REFERENCE_MEDIA.video.videoId)).toBe(false);
    expect(NOTE_REFERENCE_MEDIA.video.watchUrl).toBe(
      `https://www.youtube.com/watch?v=${NOTE_REFERENCE_MEDIA.video.videoId}`
    );
    expect(EMOJI_RE.test(NOTE_REFERENCE_MEDIA.photo.caption)).toBe(false);
    expect(EMOJI_RE.test(NOTE_REFERENCE_MEDIA.video.caption)).toBe(false);

    const noteSrc = fs.readFileSync(path.join(ROOT, 'src/components/PlanningNoteView.tsx'), 'utf8');
    expect(EMOJI_RE.test(noteSrc)).toBe(false);
    expect(noteSrc).toContain('data-note-section="01"');
    expect(noteSrc).toContain('data-note-section="02"');
    expect(noteSrc).toContain('data-note-section="03"');
    expect(noteSrc).toContain('data-note-section="04"');
  });
});
