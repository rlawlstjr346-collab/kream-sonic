#!/usr/bin/env python3
"""SONIC. competitor frequency-response overlay data builder (stdlib only).

Downloads AutoEq (MIT, github.com/jaakkopasanen/AutoEq) raw measurements that were all taken
on ONE rig — Rtings' Bruel & Kjaer 5128 HATS — for every headphone and earbud in the compare
sets, subtracts the B&K 5128 diffuse-field (studio-neutral) target, anchors each curve so the
500 Hz-1 kHz mean is 0 dB, smooths to 1/6 octave and writes src/compare/measurements.ts.

Usage: python3 scripts/build_compare.py
"""
from __future__ import annotations

import json
import math
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = "https://raw.githubusercontent.com/jaakkopasanen/AutoEq/master/"
TARGET = "targets/Diffuse field 5128.csv"
OVER = "measurements/rtings/data/over-ear/Bruel & Kjaer 5128/"
IN = "measurements/rtings/data/in-ear/Bruel & Kjaer 5128/"

DEVICES = {
    "wh1000xm5": ("Sony WH-1000XM5", "headphone", OVER + "Sony WH-1000XM5.csv"),
    "airpodsmax": ("Apple AirPods Max", "headphone", OVER + "Apple AirPods Max.csv"),
    "qcultrahp": ("Bose QuietComfort Ultra Headphones", "headphone", OVER + "Bose QuietComfort Ultra Headphones.csv"),
    "wh1000xm4": ("Sony WH-1000XM4", "headphone", OVER + "Sony WH-1000XM4.csv"),
    "wf1000xm5": ("Sony WF-1000XM5", "earphone", IN + "Sony WF-1000XM5.csv"),
    "airpodspro2": ("Apple AirPods Pro 2", "earphone", IN + "Apple AirPods Pro2.csv"),
    "qcultraeb": ("Bose QuietComfort Ultra Earbuds", "earphone", IN + "Bose QuietComfort Ultra Earbuds.csv"),
    "buds2pro": ("Samsung Galaxy Buds2 Pro", "earphone", IN + "Samsung Galaxy Buds2 Pro.csv"),
    # KREAM headphone picker catalog (only models measured on the same 5128 rig).
    "ultwear": ("Sony ULT WEAR", "headphone", OVER + "Sony ULT WEAR.csv"),
    "ch720n": ("Sony WH-CH720N", "headphone", OVER + "Sony WH-CH720N.csv"),
    "boseqc": ("Bose QuietComfort Headphones", "headphone", OVER + "Bose QuietComfort.csv"),
    "momentum4": ("Sennheiser Momentum 4 Wireless", "headphone", OVER + "Sennheiser Momentum 4 Wireless.csv"),
    "accentum": ("Sennheiser ACCENTUM Wireless", "headphone", OVER + "Sennheiser ACCENTUM.csv"),
    "px7s2": ("Bowers & Wilkins Px7 S2", "headphone", OVER + "Bowers & Wilkins Px7 S2.csv"),
    "px8": ("Bowers & Wilkins Px8", "headphone", OVER + "Bowers & Wilkins Px8.csv"),
    "studiopro": ("Beats Studio Pro", "headphone", OVER + "Beats Studio Pro.csv"),
    "solo4": ("Beats Solo 4", "headphone", OVER + "Beats Solo 4.csv"),
    "live770nc": ("JBL Live 770NC", "headphone", OVER + "JBL Live 770NC.csv"),
    "buds3pro": ("Samsung Galaxy Buds3 Pro", "earphone", IN + "Samsung Galaxy Buds3 Pro.csv"),
}

# (id, everyday label, engineering term, lo, hi)
BANDS = [
    ("sub", "깊은 베이스", "극저음", 20, 60), ("bass", "비트 타격감", "중저음", 60, 250),
    ("mid", "보컬·악기 두께", "중음", 250, 2000), ("presence", "목소리 선명도", "중고음", 2000, 4000),
    ("sibilance", "귀 찌르는 자극감", "치찰음", 4000, 8000), ("air", "탁 트인 개방감", "초고음", 8000, 20000),
]
ZONES = [
    ("bass", "저음", "베이스 · 드럼 타격감", "Bass", 20, 250),
    ("mid", "중음", "가수 목소리 · 악기 선명도", "Mid", 250, 4000),
    ("treble", "고음", "심벌즈 · 시원한 공간감", "Treble", 4000, 20000),
]
ANCHOR = (500.0, 1000.0)
N_DENSE = 2048
N_DISPLAY = 160


def geomspace(a: float, b: float, n: int) -> list[float]:
    la, lb = math.log10(a), math.log10(b)
    return [10 ** (la + (lb - la) * i / (n - 1)) for i in range(n)]


DENSE = geomspace(20, 20000, N_DENSE)
DISPLAY = geomspace(20, 20000, N_DISPLAY)


def fetch_csv(rel: str) -> tuple[list[float], list[float]]:
    req = urllib.request.Request(RAW + urllib.parse.quote(rel), headers={"User-Agent": "sonic-compare-builder/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:  # noqa: S310 - fixed host
        rows = [ln.split(",") for ln in r.read().decode().strip().splitlines()[1:]]
    return [float(x[0]) for x in rows], [float(x[1]) for x in rows]


def interp_log(f: list[float], v: list[float], grid: list[float]) -> list[float]:
    lf = [math.log10(x) for x in f]
    out, j = [], 0
    for g in grid:
        lg = math.log10(g)
        if lg <= lf[0]:
            out.append(v[0])
            continue
        if lg >= lf[-1]:
            out.append(v[-1])
            continue
        while lf[j + 1] < lg:
            j += 1
        t = (lg - lf[j]) / (lf[j + 1] - lf[j])
        out.append(v[j] * (1 - t) + v[j + 1] * t)
    return out


def smooth_octave(v: list[float], frac: float) -> list[float]:
    per_oct = (len(v) - 1) / math.log2(20000 / 20)
    half = max(1, round(per_oct / frac / 2))
    n = len(v)
    return [sum(v[min(n - 1, max(0, k))] for k in range(i - half, i + half + 1)) / (2 * half + 1) for i in range(n)]


def mean_between(grid: list[float], v: list[float], lo: float, hi: float) -> float:
    sel = [x for f, x in zip(grid, v) if lo <= f < hi]
    return round(sum(sel) / len(sel), 1)


def main() -> None:
    tf, tv = fetch_csv(TARGET)
    target = interp_log(tf, tv, DENSE)
    devices = {}
    for did, (name, cat, csv) in DEVICES.items():
        f, v = fetch_csv(csv)
        dev = [a - b for a, b in zip(interp_log(f, v, DENSE), target)]
        anchor = [x for g, x in zip(DENSE, dev) if ANCHOR[0] <= g <= ANCHOR[1]]
        off = sum(anchor) / len(anchor)
        dev = [x - off for x in dev]
        shown = interp_log(DENSE, smooth_octave(dev, 6), DISPLAY)
        devices[did] = {
            "name": name,
            "category": cat,
            "db": [round(x, 2) for x in shown],
            "bands": {b: mean_between(DENSE, dev, lo, hi) for b, _, _, lo, hi in BANDS},
            "zones": {z: mean_between(DENSE, dev, lo, hi) for z, _, _, _, lo, hi in ZONES},
        }
        print(f"  {did:12s} bands={devices[did]['bands']}")
    data = {
        "source": "AutoEq (github.com/jaakkopasanen/AutoEq, MIT) · Rtings 원시 측정값",
        "rig": "Brüel & Kjær 5128 HATS (Rtings)",
        "target": "Diffuse Field (B&K 5128) · 스튜디오 중립 0 dB",
        "anchorHz": list(ANCHOR),
        "smoothing": "1/6 옥타브",
        "freqs": [round(x, 2) for x in DISPLAY],
        "bands": [{"id": b, "label": l, "tech": t, "lo": lo, "hi": hi} for b, l, t, lo, hi in BANDS],
        "zones": [{"id": z, "label": l, "desc": d, "en": e, "lo": lo, "hi": hi} for z, l, d, e, lo, hi in ZONES],
        "devices": devices,
    }
    out = ROOT / "src/compare/measurements.ts"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(
        "// Generated by scripts/build_compare.py - do not edit by hand.\n"
        "import type { CompareData } from './types';\n\n"
        f"export const MEASUREMENTS: CompareData = {json.dumps(data, ensure_ascii=False, indent=1)};\n"
    )
    print(f"wrote {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
