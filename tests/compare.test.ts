import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKUS } from '../src/data/catalog';
import { NOTE_REFERENCE_LINKS } from '../src/data/noteReference';
import { data, formatDelta, readingSummary } from '../src/compare/analysis';
import { LISTEN_POINTS } from '../src/compare/checkpoints';
import { GRAPH, MORPH_MS, ZERO_Y, dbAtFreq, formatHz, freqOfX, morphEase, splinePath, yOfDb } from '../src/compare/curve';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { TOP_POOL, catalogFor, groupOf, searchCatalog, topThree } from '../src/compare/catalog';
import { CompareDrawer, drawerHint } from '../src/compare/CompareSheet';
import { phoneVerdict, weightVerdict } from '../src/compare/SpecSection';
import { SKU_SPEC, SPECS, kreamSearchUrl } from '../src/compare/specs';

const ROOT = path.resolve(__dirname, '..');
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe('measured overlay data (AutoEq · B&K 5128)', () => {
  const ids = Object.keys(data.devices);

  it('ships every headphone/earbud in the picker on one rig, anchored to 0 dB at 500 Hz–1 kHz', () => {
    expect(ids.filter((id) => data.devices[id].category === 'headphone')).toHaveLength(14);
    expect(ids.filter((id) => data.devices[id].category === 'earphone')).toHaveLength(5);
    // Every non-speaker product with a spec has a measured curve and vice versa — no drawn-by-hand curves.
    const personal = Object.values(SPECS).filter((s) => s.kind === 'personal').map((s) => s.id);
    expect([...personal].sort()).toEqual([...ids].sort());
    expect(data.rig).toMatch(/5128/);
    expect(data.anchorHz).toEqual([500, 1000]);
    for (const d of Object.values(data.devices)) {
      expect(d.db).toHaveLength(data.freqs.length);
      expect(d.db.every(Number.isFinite)).toBe(true);
      expect(Math.abs(dbAtFreq(d.db, 707))).toBeLessThan(2.5);
    }
  });

  it('labels the 3 zones and 6 bands in everyday words with the engineering term kept small', () => {
    expect(data.zones.map((z) => [`${z.label} (${z.desc})`, z.lo, z.hi])).toEqual([
      ['저음 (베이스 · 드럼 타격감)', 20, 250],
      ['중음 (가수 목소리 · 악기 선명도)', 250, 4000],
      ['고음 (심벌즈 · 시원한 공간감)', 4000, 20000],
    ]);
    expect(data.bands.map((b) => `${b.label}|${b.tech}|${b.lo}-${b.hi}`)).toEqual([
      '깊은 베이스|극저음|20-60',
      '비트 타격감|중저음|60-250',
      '보컬·악기 두께|중음|250-2000',
      '목소리 선명도|중고음|2000-4000',
      '귀 찌르는 자극감|치찰음|4000-8000',
      '탁 트인 개방감|초고음|8000-20000',
    ]);
  });

  it('reflects known tonal signatures', () => {
    const d = data.devices;
    expect(d.wh1000xm5.bands.bass).toBeGreaterThan(5);
    expect(d.airpodspro2.bands.presence).toBeLessThan(-3);
    expect(d.wh1000xm5.zones.bass).toBeGreaterThan(d.airpodsmax.zones.bass);
  });
});

describe('rival picker: TOP 3 + searchable catalog', () => {
  it('pins three same-category headline rivals and never offers the page product itself', () => {
    for (const sku of SKUS) {
      const id = SKU_SPEC[sku.id];
      const top = topThree(id);
      expect(top).toHaveLength(3);
      expect(top).not.toContain(id);
      expect(top).toEqual(TOP_POOL[groupOf(id)].filter((x) => x !== id).slice(0, 3));
      for (const r of top) expect(groupOf(r)).toBe(groupOf(id));
    }
    expect(topThree('wh1000xm5')).toEqual(['airpodsmax', 'qcultrahp', 'momentum4']);
    expect(topThree('airpodsmax')).toEqual(['wh1000xm5', 'qcultrahp', 'momentum4']);
    expect(topThree('wf1000xm5')).toEqual(['airpodspro2', 'buds3pro', 'qcultraeb']);
    expect(topThree('airpodspro2')).toEqual(['buds3pro', 'wf1000xm5', 'qcultraeb']);
    expect(topThree('stanmore3')).toEqual(['acton3', 'soundlinkmax', 'charge5']);
  });

  it('lists the whole same-category catalog with TOP 3 first', () => {
    const list = catalogFor('wh1000xm5');
    expect(list).toHaveLength(13);
    expect(list.slice(0, 3)).toEqual(topThree('wh1000xm5'));
    expect(new Set(list).size).toBe(list.length);
    expect(list.every((id) => groupOf(id) === 'headphone')).toBe(true);
  });

  it('filters by Korean / English model names and brands, ignoring spaces and hyphens', () => {
    const q = (s: string, brand: string | null = null) => searchCatalog('wh1000xm5', s, brand);
    expect(q('모멘텀')).toEqual(['momentum4']);
    expect(q('px8')).toEqual(['px8']);
    expect(q('스튜디오')).toEqual(['studiopro']);
    expect(q('ch720')).toEqual(['ch720n']);
    expect(q('xm4')).toEqual(['wh1000xm4']);
    expect(q('울트')).toEqual(expect.arrayContaining(['qcultrahp', 'ultwear']));
    expect(q('젠하이저').sort()).toEqual(['accentum', 'momentum4']);
    expect(q('비츠').sort()).toEqual(['solo4', 'studiopro']);
    expect(q('', 'Bowers & Wilkins').sort()).toEqual(['px7s2', 'px8']);
    expect(q('', 'Sony')).not.toContain('wh1000xm5');
    // Not measured on the same rig → honestly absent, never drawn.
    expect(q('xm6')).toEqual([]);
    expect(q('마샬')).toEqual([]);
    expect(searchCatalog('wf1000xm5', '버즈').sort()).toEqual(['buds2pro', 'buds3pro']);
    expect(searchCatalog('stanmore3', '사운드링크')).toEqual(['soundlinkmax']);
  });

  it('cites an official https source for every product and keeps official numbers', () => {
    for (const s of Object.values(SPECS)) {
      expect(s.sources.length).toBeGreaterThan(0);
      for (const src of s.sources) {
        expect(src.url).toMatch(
          /^https:\/\/(helpguide\.sony\.net|www\.apple\.com|www\.bose\.com|www\.samsung\.com|www\.marshall\.com|support\.sennheiser-hearing\.com|www\.bowerswilkins\.com|www\.jbl\.com|support\.jbl\.com)\//,
        );
      }
    }
    const num = (id: string, k: string) => (SPECS[id] as unknown as Record<string, unknown>)[k];
    expect(num('airpodsmax', 'weightG')).toBe(386.2);
    expect(num('ch720n', 'weightG')).toBe(192);
    expect(num('ultwear', 'batteryAncH')).toBe(30);
    expect(num('momentum4', 'batteryAncH')).toBe(60);
    expect(num('momentum4', 'weightG')).toBeNull();
    expect(num('px8', 'weightG')).toBe(320);
    expect(num('px8', 'batteryAncH')).toBeNull();
    expect(num('buds3pro', 'weightG')).toBe(5.4);
    expect(num('stanmore3', 'rangeHz')).toEqual([45, 20000]);
    expect(num('woburn3', 'maxSplDb')).toBe(100.5);
    expect(num('soundlinkmax', 'rangeHz')).toBeNull();
    expect(num('charge5', 'ampTotalW')).toBe(40);
  });

  it('builds KREAM search links with an encoded keyword', () => {
    expect(kreamSearchUrl('QC 울트라 헤드폰')).toBe('https://kream.co.kr/search?keyword=QC%20%EC%9A%B8%ED%8A%B8%EB%9D%BC%20%ED%97%A4%EB%93%9C%ED%8F%B0');
  });
});

describe('beginner translation and collapsible 1:1 sheet', () => {
  it('turns codecs and weight into everyday verdicts', () => {
    const p = (id: string) => SPECS[id] as Parameters<typeof phoneVerdict>[0];
    expect(phoneVerdict(p('wh1000xm5'))).toBe('갤럭시 고음질 · 아이폰 기본 음질');
    expect(phoneVerdict(p('airpodsmax'))).toBe('아이폰 최적 · 갤럭시 기본 연결');
    expect(phoneVerdict(p('buds3pro'))).toBe('갤럭시 전용 고음질 · 아이폰 기본 연결');
    expect(weightVerdict(p('wh1000xm5'))?.word).toBe('가벼운 편');
    expect(weightVerdict(p('airpodsmax'))?.word).toBe('무거운 편');
    const rank = weightVerdict(p('ch720n'));
    expect(rank?.rank).toBe(1);
  });

  it('starts collapsed and previews the weight / release-price gap', () => {
    const closed = renderToString(createElement(CompareDrawer, { curId: 'wh1000xm5', rivalId: 'airpodsmax' }));
    expect(closed).toContain('aria-expanded="false"');
    expect(closed).toContain('data-open="false"');
    expect(closed).toContain('1:1 상세 비교 보기');
    const open = renderToString(createElement(CompareDrawer, { curId: 'wh1000xm5', rivalId: 'airpodsmax', defaultOpen: true }));
    expect(open).toContain('aria-expanded="true"');
    expect(open).toContain('1:1 상세 비교 접기');
    expect(drawerHint('wh1000xm5', 'airpodsmax')).toBe('136.2\u00A0g 더 가벼움 · 발매가 29만 원 차이');
    expect(drawerHint('wh1000xm5', 'momentum4')).toBe('시세는 KREAM 검색 연결');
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
    expect(line).toContain(`비트 타격감 ${formatDelta(d.wh1000xm5.bands.bass)}로 베이스·드럼이 묵직하게`);
    expect(line).toContain('AirPods Max 대비');
    expect(line).toContain(formatDelta(d.wh1000xm5.zones.bass - d.airpodsmax.zones.bass));
    expect(line).toContain('힙합·EDM·록');
    expect(line.endsWith('.')).toBe(true);
    expect(line).not.toMatch(/현장감|치찰음|공기감|극저음/);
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
  it('keeps 의식적으로, adds the three-way verification, beginner translation and TOP 3 picker, never uses 굳이', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/components/PlanningNoteView.tsx'), 'utf8');
    expect(src).toContain('의식적으로');
    expect(src).toContain('삼각 검증 구조');
    expect(src).toContain('검수센터');
    expect(src).toContain('중고·리퍼');
    expect(src).toContain('눈높이');
    expect(src).toContain('TOP 3');
    expect(src).not.toMatch(/실측 필터|루프를|굳이/);
    expect(src.match(/data-note-section="0\d"/g)).toHaveLength(4);
    expect(NOTE_REFERENCE_LINKS.length).toBeGreaterThanOrEqual(3);
  });

  it('ships no emoji and no leftover simulator code', () => {
    const dir = path.join(ROOT, 'src');
    const files = fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.(tsx?|css)$/.test(f));
    for (const f of files) expect(fs.readFileSync(path.join(dir, f), 'utf8')).not.toMatch(EMOJI);
    expect(fs.existsSync(path.join(dir, 'freq'))).toBe(false);
    expect(fs.existsSync(path.join(ROOT, 'public/freq'))).toBe(false);
  });
});
