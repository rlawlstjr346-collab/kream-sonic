import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKUS } from '../src/data/catalog';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { SelfRecordingSlot } from '../src/components/SelfRecordingSlot';
import { NOTE_REFERENCE_LINKS } from '../src/data/noteReference';
import { SELF_RECORDING_LAB, selfRecordingSamples } from '../src/data/selfRecordingLab';
import { data, formatDelta, readingSummary } from '../src/compare/analysis';
import { LISTEN_POINTS } from '../src/compare/checkpoints';
import { GRAPH, MORPH_MS, ZERO_Y, dbAtFreq, formatHz, freqOfX, morphEase, splinePath, yOfDb } from '../src/compare/curve';
import { RIVALS, SKU_SPEC, SPECS, kreamSearchUrl } from '../src/compare/specs';

const ROOT = path.resolve(__dirname, '..');
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe('measured overlay data (AutoEq · B&K 5128)', () => {
  const ids = Object.keys(data.devices);

  it('ships the 8 headphones/earbuds on one rig, anchored to 0 dB at 500 Hz–1 kHz', () => {
    expect(ids.sort()).toEqual(['airpodsmax', 'airpodspro2', 'buds2pro', 'qcultraeb', 'qcultrahp', 'wf1000xm5', 'wh1000xm4', 'wh1000xm5']);
    expect(data.rig).toMatch(/5128/);
    expect(data.anchorHz).toEqual([500, 1000]);
    for (const d of Object.values(data.devices)) {
      expect(d.db).toHaveLength(data.freqs.length);
      expect(d.db.every(Number.isFinite)).toBe(true);
      expect(Math.abs(dbAtFreq(d.db, 707))).toBeLessThan(2.5);
    }
  });

  it('splits the chart into Bass 20–250 / Mid 250–4k / Treble 4k–20k and six buyer bands', () => {
    expect(data.zones.map((z) => [z.en, z.lo, z.hi])).toEqual([
      ['Bass', 20, 250],
      ['Mid', 250, 4000],
      ['Treble', 4000, 20000],
    ]);
    expect(data.bands.map((b) => b.label)).toEqual(['극저음', '중저음', '보컬 중음', '현장감', '치찰음', '공기감']);
  });

  it('reflects known tonal signatures', () => {
    const d = data.devices;
    expect(d.wh1000xm5.bands.bass).toBeGreaterThan(5);
    expect(d.airpodspro2.bands.presence).toBeLessThan(-3);
    expect(d.wh1000xm5.zones.bass).toBeGreaterThan(d.airpodsmax.zones.bass);
  });
});

describe('competitor sets and official specs', () => {
  it('maps all 5 KREAM SKUs to a product with 2–3 rivals of the same kind', () => {
    for (const sku of SKUS) {
      const id = SKU_SPEC[sku.id];
      const spec = SPECS[id];
      expect(spec).toBeDefined();
      const rivals = RIVALS[id];
      expect(rivals.length).toBeGreaterThanOrEqual(2);
      for (const r of rivals) {
        expect(SPECS[r].kind).toBe(spec.kind);
        if (spec.kind === 'personal') expect(data.devices[r]).toBeDefined();
      }
    }
    expect(RIVALS.wh1000xm5).toEqual(['airpodsmax', 'qcultrahp', 'wh1000xm4']);
    expect(RIVALS.wf1000xm5).toEqual(['airpodspro2', 'qcultraeb', 'buds2pro']);
    expect(RIVALS.stanmore3).toEqual(['acton3', 'woburn3']);
  });

  it('cites an official https source for every product and keeps official numbers', () => {
    for (const s of Object.values(SPECS)) {
      expect(s.sources.length).toBeGreaterThan(0);
      for (const src of s.sources) expect(src.url).toMatch(/^https:\/\/(helpguide\.sony\.net|www\.apple\.com|www\.bose\.com|www\.samsung\.com|www\.marshall\.com)\//);
    }
    const max = SPECS.airpodsmax;
    const stanmore = SPECS.stanmore3;
    expect(max.kind === 'personal' && max.weightG).toBe(386.2);
    expect(stanmore.kind === 'speaker' && stanmore.rangeHz).toEqual([45, 20000]);
    expect(SPECS.woburn3.kind === 'speaker' && SPECS.woburn3.maxSplDb).toBe(100.5);
  });

  it('builds KREAM search links with an encoded keyword', () => {
    expect(kreamSearchUrl('QC 울트라 헤드폰')).toBe('https://kream.co.kr/search?keyword=QC%20%EC%9A%B8%ED%8A%B8%EB%9D%BC%20%ED%97%A4%EB%93%9C%ED%8F%B0');
  });
});

describe('chart geometry and buyer reading', () => {
  it('places ±10 dB guides 5 dB apart, keeps the log axis and the 160 ms morph', () => {
    expect(yOfDb(10)).toBe(GRAPH.top);
    expect(yOfDb(-10) - yOfDb(10)).toBe(260);
    expect(ZERO_Y).toBe(yOfDb(0));
    expect(yOfDb(40)).toBe(yOfDb(11.5));
    expect(freqOfX(0)).toBeCloseTo(20);
    expect(freqOfX(GRAPH.w)).toBeCloseTo(20000);
    expect((splinePath([0, 5, -5, 0]).match(/C/g) ?? []).length).toBe(3);
    expect(MORPH_MS).toBe(160);
    expect(morphEase(0)).toBe(0);
    expect(morphEase(1)).toBe(1);
    expect(formatHz(2500)).toBe('2.5 kHz');
  });

  it('formats signed deltas and reads curves only from measured numbers', () => {
    expect(formatDelta(3.24)).toBe('+3.2\u00A0dB');
    expect(formatDelta(-1, 'g')).toBe('−1.0\u00A0g');
    const d = data.devices;
    const line = readingSummary(d.wh1000xm5, d.airpodsmax, 'AirPods Max');
    expect(line).toContain(`중저음 ${formatDelta(d.wh1000xm5.bands.bass)} 부스트`);
    expect(line).toContain('AirPods Max 대비');
    expect(line).toContain(formatDelta(d.wh1000xm5.zones.bass - d.airpodsmax.zones.bass));
  });
});

describe('field recording listening points', () => {
  it('gives every verified chapter of every SKU a listening checkpoint', () => {
    for (const sku of SKUS) {
      for (const ch of sku.video.chapters) expect(LISTEN_POINTS[sku.id][ch.seconds]).toBeTruthy();
    }
  });
});

describe('concept note and source hygiene', () => {
  it('keeps 의식적으로, the neutral-platform argument and the HD 600 × MKH 416 roadmap, never uses 굳이', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/components/PlanningNoteView.tsx'), 'utf8');
    expect(src).toContain('의식적으로');
    expect(src).toContain('리퍼·중고');
    expect(src).toContain('HD 600');
    expect(src).toContain('MKH');
    expect(src).not.toMatch(/실측 필터|루프를|굳이/);
    expect(src.match(/data-note-section="0\d"/g)).toHaveLength(4);
    expect(NOTE_REFERENCE_LINKS.length).toBeGreaterThanOrEqual(3);
  });

  it('keeps the self-recording slot invisible until real recordings are registered', () => {
    expect(SELF_RECORDING_LAB).toBeNull();
    expect(renderToString(createElement(SelfRecordingSlot))).toBe('');
    const lab = {
      rig: { headphone: 'Sennheiser HD 600', microphone: 'Sennheiser MKH 416' },
      samples: [{ id: 'a', title: 'A', audioSrc: '/audio/self/a.mp3', skuId: '62649' as const }],
    };
    expect(selfRecordingSamples(lab, '62649')).toHaveLength(1);
    expect(selfRecordingSamples(lab, '348143')).toHaveLength(0);
    expect(renderToString(createElement(SelfRecordingSlot, { lab, skuId: '348143' }))).toBe('');
    expect(renderToString(createElement(SelfRecordingSlot, { lab }))).toContain('<audio');
  });

  it('ships no emoji and no leftover simulator code', () => {
    const dir = path.join(ROOT, 'src');
    const files = fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.(tsx?|css)$/.test(f));
    for (const f of files) expect(fs.readFileSync(path.join(dir, f), 'utf8')).not.toMatch(EMOJI);
    expect(fs.existsSync(path.join(dir, 'freq'))).toBe(false);
    expect(fs.existsSync(path.join(ROOT, 'public/freq'))).toBe(false);
  });
});
