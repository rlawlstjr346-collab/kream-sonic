import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  AUDIO_CATEGORIES,
  DEFAULT_SKU_ID,
  SKUS,
  buildYoutubeEmbedUrl,
  formatKrw,
  getSkuById,
} from '../src/data/catalog';
import { NOTE_REFERENCE_MEDIA } from '../src/data/noteReference';

const ROOT = path.resolve(__dirname, '..');
const VERIFIED_IDS = ['62649', '348143', '178459', '190148', '109976'];
const EMOJI_RE = /\p{Extended_Pictographic}/u;

describe('SONIC. Verified 3-Category KREAM Audio Catalog', () => {
  it('covers headphone, earphone, and speaker categories with 5 verified KREAM SKUs and local WebP assets', () => {
    expect(SKUS.map((s) => s.id)).toEqual(VERIFIED_IDS);
    expect(DEFAULT_SKU_ID).toBe('62649');
    expect(AUDIO_CATEGORIES.map((c) => c.id)).toEqual(['headphone', 'earphone', 'speaker']);

    for (const cat of AUDIO_CATEGORIES) {
      expect(SKUS.some((s) => s.category === cat.id)).toBe(true);
      expect(getSkuById(cat.defaultSkuId).category).toBe(cat.id);
    }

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

  it('resolves all 5 SKUs and falls back to WH-1000XM5 (62649) for unknown IDs', () => {
    expect(getSkuById('62649').shortName).toBe('WH-1000XM5');
    expect(getSkuById('348143').shortName).toBe('AirPods Max');
    expect(getSkuById('178459').shortName).toBe('WF-1000XM5');
    expect(getSkuById('190148').shortName).toBe('AirPods Pro 2');
    expect(getSkuById('109976').shortName).toBe('Stanmore III');
    expect(getSkuById('invalid').id).toBe('62649');
    expect(formatKrw(479000)).toBe('479,000원');
    expect(formatKrw(640000)).toBe('640,000원');
  });
});

describe('Verified Field Binaural & Room Stereo YouTube Embeds', () => {
  it('maps each SKU to a unique embeddable video with non-zero defaultStart and 3 verified chapters', () => {
    const ids = new Set<string>();
    for (const sku of SKUS) {
      expect(sku.video.videoId).toMatch(/^[a-zA-Z0-9_-]{11}$/);
      expect(sku.video.watchUrl).toBe(`https://www.youtube.com/watch?v=${sku.video.videoId}`);
      expect(sku.video.defaultStart).toBeGreaterThan(0);
      expect(sku.video.chapters.length).toBeGreaterThanOrEqual(2);
      expect(sku.video.chapters.length).toBeLessThanOrEqual(3);
      ids.add(sku.video.videoId);

      expect(sku.video.chapters.some((c) => c.seconds === sku.video.defaultStart)).toBe(true);

      for (const ch of sku.video.chapters) {
        expect(ch.seconds).toBeGreaterThan(0);
        expect(ch.label).not.toMatch(/마이크|통화|인트로/);
        expect(ch.timeLabel).toMatch(/^\d{1,2}:\d{2}$/);
        expect(EMOJI_RE.test(ch.label)).toBe(false);
      }
    }
    expect(ids.size).toBe(VERIFIED_IDS.length);
  });

  it('builds official YouTube embed URLs starting directly at defaultStart and supports autoplay on chip click', () => {
    expect(buildYoutubeEmbedUrl('GDoC4uQfTQo', 163, false)).toBe(
      'https://www.youtube.com/embed/GDoC4uQfTQo?start=163&rel=0&modestbranding=1&enablejsapi=1'
    );
    expect(buildYoutubeEmbedUrl('xn6UVcgXx18', 17, true)).toBe(
      'https://www.youtube.com/embed/xn6UVcgXx18?start=17&autoplay=1&rel=0&modestbranding=1&enablejsapi=1'
    );
  });
});

describe('Concept Note (/note) Editorial Media, 4-Section Narrative & Category CTAs', () => {
  it('references an existing local WebP dummy-head photo, an official overseas binaural video, and all 4 sections with zero emojis', () => {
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
    expect(noteSrc).not.toMatch(/\uAD73\uC774/);
    expect(noteSrc).toContain('의식적으로');
    expect(noteSrc).toContain('data-note-section="01"');
    expect(noteSrc).toContain('data-note-section="02"');
    expect(noteSrc).toContain('data-note-section="03"');
    expect(noteSrc).toContain('data-note-section="04"');
    expect(noteSrc).toContain('data-note-category-cta');
  });
});
