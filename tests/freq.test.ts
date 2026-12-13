import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKUS } from '../src/data/catalog';
import { GRAPH, ZERO_Y, dbAtFreq, formatDb, formatHz, freqOfX, morphEase, splinePath, yOfDb } from '../src/freq/curve';
import { LOOPS, SKU_FOCUS, STANMORE_SPEC, bandOf, data, dbTone, focusIndex, receivers, toneSummary } from '../src/freq/data';
import { TILE_SEC, TOTAL_SEC, equalPower, fadeCurve, jumpPosition, tileAt } from '../src/freq/timeline';

const ROOT = path.resolve(__dirname, '..');

describe('freq timeline', () => {
  it('uses one seamless loop pass per tile over six tiles', () => {
    expect(TILE_SEC).toBeCloseTo(data.loopSamples / data.sampleRate, 9);
    expect(TILE_SEC).toBeGreaterThan(5);
    expect(TILE_SEC).toBeLessThan(8);
    expect(TOTAL_SEC).toBeCloseTo(TILE_SEC * 6);
    expect(tileAt(0)).toBe(0);
    expect(tileAt(TILE_SEC - 0.001)).toBe(0);
    expect(tileAt(TILE_SEC)).toBe(1);
    expect(tileAt(TOTAL_SEC - 0.01)).toBe(5);
    expect(tileAt(TOTAL_SEC)).toBe(0);
    expect(tileAt(-0.1)).toBe(5);
  });

  it('keeps the musical phase on tile jumps', () => {
    expect(jumpPosition(3, 2.5)).toBeCloseTo(3 * TILE_SEC + 2.5);
    expect(jumpPosition(0, TILE_SEC + 0.1)).toBeCloseTo(0.1);
    expect(tileAt(jumpPosition(4, TILE_SEC - 0.01))).toBe(4);
  });

  it('crossfades with constant power', () => {
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const [a, b] = equalPower(t);
      expect(a * a + b * b).toBeCloseTo(1, 10);
    }
    const up = fadeCurve(0, 1);
    const down = fadeCurve(1, 0);
    for (let i = 0; i < up.length; i++) expect(up[i] ** 2 + down[i] ** 2).toBeCloseTo(1, 5);
  });
});

describe('freq curve', () => {
  it('places the five guides 5 dB apart and clamps beyond ±11.5 dB', () => {
    expect(yOfDb(10)).toBe(GRAPH.top);
    expect(yOfDb(-10) - yOfDb(10)).toBe(260);
    expect(ZERO_Y).toBe(yOfDb(0));
    expect(yOfDb(40)).toBe(yOfDb(11.5));
  });

  it('keeps the 167 ms morph easing profile', () => {
    const measured: [number, number][] = [[0.2, 0.462], [0.4, 0.756], [0.6, 0.914], [0.8, 0.983], [1, 1]];
    for (const [t, p] of measured) expect(Math.abs(morphEase(t) - p)).toBeLessThan(0.02);
  });

  it('maps a log frequency axis and formats probe values', () => {
    expect(freqOfX(0)).toBeCloseTo(20);
    expect(freqOfX(GRAPH.w)).toBeCloseTo(20000);
    expect((splinePath([0, 5, -5, 0]).match(/C/g) ?? []).length).toBe(3);
    expect(formatHz(2500)).toBe('2.5 kHz');
    expect(formatDb(3.24)).toBe('+3.2 dB');
    expect(formatDb(-1)).toBe('−1.0 dB');
    expect(formatDb(0)).toBe('±0.0 dB');
  });
});

describe('freq measurements', () => {
  const over = data.decks.headphone.devices;
  const iem = data.decks.earphone.devices;

  it('ships the over-ear and IEM six-device decks in order', () => {
    expect(over.map((d) => d.name)).toEqual([
      'Sony WH-1000XM5', 'Beyerdynamic DT 990 Pro', 'Apple AirPods Max', 'Beats Studio3 Wireless', 'Sennheiser HD 600', 'Reference 0 dB',
    ]);
    expect(iem.map((d) => d.name)).toEqual([
      'Sony WF-1000XM5', 'Apple AirPods Pro 2', 'Bose QC Ultra Earbuds', 'Samsung Galaxy Buds2 Pro', 'Sennheiser Momentum TW 4', 'Reference 0 dB',
    ]);
  });

  it('measures against a diffuse-field (studio-neutral) target with a 500 Hz–1 kHz 0 dB anchor', () => {
    expect(data.anchorHz).toEqual([500, 1000]);
    for (const deck of Object.values(data.decks)) {
      expect(deck.target).toMatch(/Diffuse Field/);
      for (const d of deck.devices) {
        expect(d.db).toHaveLength(data.freqs.length);
        expect(d.db.every(Number.isFinite)).toBe(true);
        expect(Math.abs(d.anchorDb)).toBeLessThan(0.5);
        expect(Math.abs(dbAtFreq(d.db, 700))).toBeLessThan(2);
      }
      const ref = deck.devices.find((d) => d.id === 'reference')!;
      expect(ref.db.every((v) => v === 0)).toBe(true);
      for (const d of deck.devices.filter((x) => x.id !== 'reference')) expect(Math.max(...d.db.map(Math.abs))).toBeGreaterThan(2);
    }
  });

  it('reflects known tonal signatures', () => {
    const by = Object.fromEntries([...over, ...iem].map((d) => [d.id, d]));
    expect(by.wh1000xm5.bands.bass).toBeGreaterThan(5); // consumer bass shelf vs neutral
    expect(by.dt990pro.bands.air).toBeGreaterThan(by.hd600.bands.air); // DT 990 treble lift
    expect(by.airpodspro2.bands.presence).toBeLessThan(-3);
  });

  it('maps the four headphone/earphone SKUs to their deck and focus tile, speaker to spec mode', () => {
    expect(SKU_FOCUS['62649']).toEqual({ deck: 'headphone', deviceId: 'wh1000xm5' });
    expect(SKU_FOCUS['348143']).toEqual({ deck: 'headphone', deviceId: 'airpodsmax' });
    expect(SKU_FOCUS['178459']).toEqual({ deck: 'earphone', deviceId: 'wf1000xm5' });
    expect(SKU_FOCUS['190148']).toEqual({ deck: 'earphone', deviceId: 'airpodspro2' });
    expect(SKU_FOCUS['109976']).toBeUndefined();
    expect(focusIndex('headphone', 'airpodsmax')).toBe(2);
    expect(focusIndex('earphone', 'airpodspro2')).toBe(1);
    for (const sku of SKUS) {
      const f = SKU_FOCUS[sku.id];
      expect(f ? sku.category !== 'speaker' : sku.category === 'speaker').toBe(true);
    }
    expect(STANMORE_SPEC.rangeHz).toEqual([45, 20000]);
  });

  it('classifies the six bands', () => {
    expect([30, 100, 1000, 3000, 7000, 15000].map((f) => bandOf(f).label)).toEqual([
      '극저음', '중저음', '중음', '현장감', '치찰음', '공기감',
    ]);
  });
});

describe('freq static assets', () => {
  const readWav = (rel: string) => {
    const b = fs.readFileSync(path.join(ROOT, 'public', rel.replace(/^\//, '')));
    let o = 12;
    let fmt = { channels: 0, rate: 0, bits: 0 };
    while (o < b.length) {
      const id = b.toString('ascii', o, o + 4);
      const size = b.readUInt32LE(o + 4);
      if (id === 'fmt ') fmt = { channels: b.readUInt16LE(o + 10), rate: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) };
      if (id === 'data') return { ...fmt, frames: size / ((fmt.bits / 8) * fmt.channels), body: b.subarray(o + 8, o + 8 + size) };
      o += 8 + size + (size % 2);
    }
    throw new Error(`no data chunk in ${rel}`);
  };

  it('ships equal-length 48 kHz loops at -14 LUFS', () => {
    for (const l of LOOPS) {
      const w = readWav(l.file);
      expect(w.rate).toBe(48000);
      expect(w.frames).toBe(data.loopSamples);
    }
    for (const l of Object.values(data.loops)) {
      expect(l.lufs).toBeCloseTo(-14, 1);
      expect(l.truePeakDb).toBeLessThanOrEqual(-1);
    }
  });

  it('ships linear-phase 4097-tap FIRs centred on tap 2048', () => {
    const all = [...data.decks.headphone.devices, ...data.decks.earphone.devices, ...receivers];
    expect(all).toHaveLength(16);
    for (const { fir } of all) {
      const w = readWav(fir);
      expect(w.rate).toBe(48000);
      expect(w.frames).toBe(4097);
      const h = new Float32Array(w.body.buffer.slice(w.body.byteOffset, w.body.byteOffset + w.body.length));
      let peak = 0;
      for (let i = 1; i < h.length; i++) if (Math.abs(h[i]) > Math.abs(h[peak])) peak = i;
      expect(peak).toBe(2048);
      for (let i = 0; i < 2048; i += 97) expect(h[2048 - i]).toBeCloseTo(h[2048 + i], 6);
    }
  });
});

describe('concept note copy', () => {
  it('keeps the 의식적으로 wording, adds the dual-verification structure and never uses 굳이', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/components/PlanningNoteView.tsx'), 'utf8');
    expect(src).toContain('의식적으로');
    expect(src).toContain('이중 구조');
    expect(src).toContain('검수센터');
    expect(src.match(/data-note-section="0\d"/g)).toHaveLength(4);
    expect(src).not.toContain('굳이');
  });
});

describe('monotone remaster helpers', () => {
  it('summarises tone only from measured band averages', () => {
    const xm5 = data.decks.headphone.devices.find((d) => d.id === 'wh1000xm5')!;
    const summary = toneSummary(xm5.bands);
    expect(summary.startsWith(`극저음 ${formatDb(xm5.bands.sub)} 강조`)).toBe(true); // largest |Δ| first
    expect(summary.split(' · ').length).toBeLessThanOrEqual(2);
    const flat = { sub: 0.4, bass: -1.2, mid: 0, presence: 1.1, sibilance: -0.3, air: 0.9 };
    expect(toneSummary(flat)).toContain('±1.5 dB 이내');
  });

  it('grades band cells without signal colours', () => {
    expect(dbTone(3)).toBe('strong');
    expect(dbTone(2.9)).toBe('base');
    expect(dbTone(0)).toBe('base');
    expect(dbTone(-0.6)).toBe('neg');
  });

  it('ships no blue skin or English deck copy in the freq UI', () => {
    const css = fs.readFileSync(path.join(ROOT, 'src/freq/freq.css'), 'utf8');
    const deck = fs.readFileSync(path.join(ROOT, 'src/freq/FreqDeckSection.tsx'), 'utf8');
    expect(css).not.toMatch(/linear-gradient|#0070e8|#0a74e8|#c6e2fa/i);
    expect(deck).not.toMatch(/How other|Headphones on|Simulated from measurements/);
    expect(deck).toContain('useState(false)');
  });
});
