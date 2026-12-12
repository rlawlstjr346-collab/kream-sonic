#!/usr/bin/env python3
"""SONIC. frequency-response deck asset builder (ported from kream-freq).

1. Downloads AutoEq (MIT, github.com/jaakkopasanen/AutoEq) raw measurements and the
   diffuse-field (studio-neutral) targets, computes each device's deviation from the
   neutral target, anchored so the 500 Hz-1 kHz mean is 0 dB -> src/freq/measurements.ts
2. Cuts a bar-aligned seamless loop from a real full-band band recording
   (US Air Force Band "Max Impact" - "Time", public domain US-government work, via
   Wikimedia Commons) plus a periodic pink-noise loop of the same length -> public/freq/audio
3. Designs 48 kHz 4097-tap linear-phase FIR filters (centre tap 2048) per device and per
   receiver-compensation preset -> public/freq/fir.  No per-device loudness renormalisation:
   every filter keeps 0 dB in the 500 Hz-1 kHz anchor band; one shared master trim keeps
   every device/loop combination below -1 dBFS.

Requires numpy, scipy, pyloudnorm and ffmpeg.  Usage: python3 scripts/build_freq.py
"""
from __future__ import annotations

import json
import os
import subprocess
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
from scipy.io import wavfile
from scipy.signal import fftconvolve, resample_poly

ROOT = Path(__file__).resolve().parent.parent
RAW = "https://raw.githubusercontent.com/jaakkopasanen/AutoEq/master/"
CACHE = Path(os.environ.get("SONIC_FREQ_CACHE", "/tmp/sonic-freq-cache"))

SR = 48_000
TAPS = 4097
CENTER = (TAPS - 1) // 2
TARGET_LUFS = -14.0
N_DISPLAY = 160
ANCHOR = (500.0, 1000.0)
RNG = np.random.default_rng(20261212)

LOOP_SOURCE = {
    "title": "Time — Max Impact, United States Air Force Band",
    "file": "Time_-_Max_Impact_-_United_States_Air_Force_Band.mp3",
    "page": "https://commons.wikimedia.org/wiki/File:Time_-_Max_Impact_-_United_States_Air_Force_Band.mp3",
    "license": "Public domain (미 연방정부 저작물)",
    "start": 156.0,
    "approx": 6.9107,
}

DF_GRAS = "targets/Diffuse field GRAS KEMAR.csv"
DF_5128 = "targets/Diffuse field 5128.csv"
O = "measurements/oratory1990/data/over-ear/"
R5128 = "measurements/rtings/data/in-ear/Bruel & Kjaer 5128/"
R5128B = "measurements/Rtings/data/in-ear/Bruel & Kjaer 5128/"

DECKS = {
    "headphone": {
        "label": "오버이어 헤드폰",
        "target": DF_GRAS,
        "targetLabel": "Diffuse Field (GRAS KEMAR) · 스튜디오 중립 0 dB",
        "rig": "oratory1990 · GRAS 43AG-7 이어 시뮬레이터",
        "devices": [
            {"id": "wh1000xm5", "label": "Sony", "name": "Sony WH-1000XM5", "csv": O + "Sony WH-1000XM5.csv",
             "housing": "밀폐형", "weight": "약 250 g", "driver": "30 mm 다이내믹 · 무선 ANC"},
            {"id": "dt990pro", "label": "Beyer", "name": "Beyerdynamic DT 990 Pro", "csv": O + "Beyerdynamic DT 990 Pro.csv",
             "housing": "오픈형", "weight": "250 g (케이블 제외)", "driver": "다이내믹 · 250 Ω 유선"},
            {"id": "airpodsmax", "label": "Apple", "name": "Apple AirPods Max", "csv": O + "Apple AirPods Max.csv",
             "housing": "밀폐형", "weight": "약 385 g", "driver": "40 mm 다이내믹 · 무선 ANC"},
            {"id": "studio3", "label": "Beats", "name": "Beats Studio3 Wireless", "csv": O + "Beats Studio3 Wireless.csv",
             "housing": "밀폐형", "weight": "약 260 g", "driver": "다이내믹 · 무선 ANC"},
            {"id": "hd600", "label": "Sennheiser", "name": "Sennheiser HD 600", "csv": O + "Sennheiser HD 600.csv",
             "housing": "오픈형", "weight": "약 260 g (케이블 제외)", "driver": "다이내믹 · 300 Ω 유선"},
            {"id": "reference", "label": "Reference", "name": "Reference 0 dB", "csv": None,
             "housing": "기준선", "weight": "—", "driver": "Diffuse Field 중립 타깃"},
        ],
    },
    "earphone": {
        "label": "인이어 (IEM)",
        "target": DF_5128,
        "targetLabel": "Diffuse Field (B&K 5128) · 스튜디오 중립 0 dB",
        "rig": "Rtings · Brüel & Kjær 5128 HATS 이어 시뮬레이터",
        "devices": [
            {"id": "wf1000xm5", "label": "Sony", "name": "Sony WF-1000XM5", "csv": R5128 + "Sony WF-1000XM5.csv",
             "housing": "커널형", "weight": "약 5.9 g (한쪽)", "driver": "8.4 mm 다이내믹 · 무선 ANC"},
            {"id": "airpodspro2", "label": "Apple", "name": "Apple AirPods Pro 2", "csv": R5128 + "Apple AirPods Pro2.csv",
             "housing": "커널형", "weight": "약 5.3 g (한쪽)", "driver": "Apple 설계 다이내믹 · 무선 ANC"},
            {"id": "qcultra", "label": "Bose", "name": "Bose QC Ultra Earbuds", "csv": R5128 + "Bose QuietComfort Ultra Earbuds.csv",
             "housing": "커널형", "weight": "약 6.2 g (한쪽)", "driver": "9.3 mm 다이내믹 · 무선 ANC"},
            {"id": "buds2pro", "label": "Galaxy", "name": "Samsung Galaxy Buds2 Pro", "csv": R5128 + "Samsung Galaxy Buds2 Pro.csv",
             "housing": "커널형", "weight": "약 5.5 g (한쪽)", "driver": "10 mm 다이내믹 · 무선 ANC"},
            {"id": "mtw4", "label": "Sennheiser", "name": "Sennheiser Momentum TW 4", "csv": R5128B + "Sennheiser MOMENTUM True Wireless 4.csv",
             "housing": "커널형", "weight": "약 6 g (한쪽)", "driver": "7 mm 다이내믹 · 무선 ANC"},
            {"id": "reference", "label": "Reference", "name": "Reference 0 dB", "csv": None,
             "housing": "기준선", "weight": "—", "driver": "Diffuse Field 중립 타깃"},
        ],
    },
}

RECEIVERS = [
    {"id": "none", "label": "없음", "name": "보정 없음", "csv": None, "target": None, "source": "—"},
    {"id": "airpods-pro-2", "label": "AirPods Pro 2", "name": "Apple AirPods Pro 2",
     "csv": R5128 + "Apple AirPods Pro2.csv", "target": DF_5128, "source": "Rtings · B&K 5128"},
    {"id": "wh-1000xm5", "label": "WH-1000XM5", "name": "Sony WH-1000XM5",
     "csv": O + "Sony WH-1000XM5.csv", "target": DF_GRAS, "source": "oratory1990 · GRAS 43AG-7"},
    {"id": "hd-600", "label": "HD 600", "name": "Sennheiser HD 600",
     "csv": O + "Sennheiser HD 600.csv", "target": DF_GRAS, "source": "oratory1990 · GRAS 43AG-7"},
]

BANDS = [
    ("sub", "극저음", 20, 60), ("bass", "중저음", 60, 250), ("mid", "중음", 250, 2000),
    ("presence", "현장감", 2000, 5000), ("sibilance", "치찰음", 5000, 10000), ("air", "공기감", 10000, 20000),
]

DENSE_F = np.geomspace(20, 20000, 2048)
DISPLAY_F = np.geomspace(20, 20000, N_DISPLAY)


# ---------------------------------------------------------------- data
def fetch(url: str, name: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    local = CACHE / name
    if not local.exists():
        req = urllib.request.Request(url, headers={"User-Agent": "sonic-freq-builder/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:  # noqa: S310 - fixed hosts
            local.write_bytes(r.read())
    return local


def fetch_csv(rel: str) -> tuple[np.ndarray, np.ndarray]:
    text = fetch(RAW + urllib.parse.quote(rel), rel.replace("/", "__")).read_text()
    rows = [ln.split(",") for ln in text.strip().splitlines()[1:]]
    return np.array([float(r[0]) for r in rows]), np.array([float(r[1]) for r in rows])


def on_grid(f: np.ndarray, v: np.ndarray, grid: np.ndarray) -> np.ndarray:
    return np.interp(np.log10(grid), np.log10(f), v)


def smooth_octave(v: np.ndarray, grid: np.ndarray, frac: float) -> np.ndarray:
    per_oct = (len(grid) - 1) / np.log2(grid[-1] / grid[0])
    half = max(1, int(round(per_oct / frac / 2)))
    pad = np.pad(v, half, mode="edge")
    return np.convolve(pad, np.ones(2 * half + 1) / (2 * half + 1), mode="valid")


ANCHOR_MASK = (DENSE_F >= ANCHOR[0]) & (DENSE_F <= ANCHOR[1])


def deviation(csv: str | None, target: str | None) -> np.ndarray:
    if csv is None:
        return np.zeros_like(DENSE_F)
    d = on_grid(*fetch_csv(csv), DENSE_F) - on_grid(*fetch_csv(target), DENSE_F)
    return d - d[ANCHOR_MASK].mean()


def band_means(d: np.ndarray) -> dict[str, float]:
    return {bid: round(float(d[(DENSE_F >= lo) & (DENSE_F < hi)].mean()), 1) for bid, _, lo, hi in BANDS}


# ---------------------------------------------------------------- loudness
METER = pyln.Meter(SR)


def lufs(x: np.ndarray) -> float:
    return float(METER.integrated_loudness(x if x.ndim == 2 else x[:, None]))


def true_peak_db(x: np.ndarray) -> float:
    return float(20 * np.log10(np.max(np.abs(resample_poly(x, 4, 1, axis=0))) + 1e-12))


# ---------------------------------------------------------------- loops
def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def cut_loop(x: np.ndarray, start: float, approx: float) -> np.ndarray:
    """Refine the loop length by waveform self-similarity, then fold a 40 ms equal-power seam."""
    s0 = int(start * SR)
    mono = x.mean(1)
    win = mono[s0:s0 + SR]
    best, best_l = -2.0, int(approx * SR)
    for n in range(int((approx - 0.03) * SR), int((approx + 0.03) * SR), 8):
        seg = mono[s0 + n:s0 + n + SR]
        r = float(np.dot(win, seg) / (np.linalg.norm(win) * np.linalg.norm(seg) + 1e-12))
        if r > best:
            best, best_l = r, n
    n = best_l
    fade = int(0.040 * SR)
    t = np.linspace(0, np.pi / 2, fade)[:, None]
    out = x[s0:s0 + n].copy()
    # playback wraps out[n-1] -> out[0]: start out[0] on the true continuation x[s0+n] and fade into the head
    out[:fade] = x[s0 + n:s0 + n + fade] * np.cos(t) + x[s0:s0 + fade] * np.sin(t)
    print(f"  loop: {n} samples ({n / SR:.4f} s), seam similarity r={best:.3f}")
    return out


def pink(n: int) -> np.ndarray:
    spec = np.zeros(n // 2 + 1, complex)
    f = np.fft.rfftfreq(n, 1 / SR)
    band = (f >= 20) & (f <= 20000)
    spec[band] = np.exp(2j * np.pi * RNG.random(band.sum())) / np.sqrt(f[band])
    y = np.fft.irfft(spec, n)
    y *= 0.1 / np.sqrt(np.mean(y**2))
    return np.stack([y, y], axis=1)


def master(x: np.ndarray) -> np.ndarray:
    x = x * 10 ** ((TARGET_LUFS - lufs(x)) / 20)
    tp = true_peak_db(x)
    if tp > -1.0:  # never clip a real recording: trade loudness for headroom instead
        x = x * 10 ** ((-1.0 - tp) / 20)
    return x


# ---------------------------------------------------------------- FIR
def design_fir(dense_db: np.ndarray) -> np.ndarray:
    nfft = 16384
    f = np.fft.rfftfreq(nfft, 1 / SR)
    mag = 10 ** (np.interp(np.log10(np.clip(f, 20, 20000)), np.log10(DENSE_F), dense_db) / 20)
    h = np.roll(np.fft.irfft(mag, nfft), CENTER)[:TAPS]
    return h * np.blackman(TAPS)


def dirac() -> np.ndarray:
    h = np.zeros(TAPS)
    h[CENTER] = 1.0
    return h


def circ_filter(x: np.ndarray, h: np.ndarray) -> np.ndarray:
    if x.ndim == 2:
        return np.stack([circ_filter(x[:, c], h) for c in range(x.shape[1])], axis=1)
    y = fftconvolve(np.concatenate([x[-TAPS:], x, x[:TAPS]]), h)
    return y[TAPS + CENTER: TAPS + CENTER + len(x)]


def write_f32(path: Path, h: np.ndarray) -> None:
    wavfile.write(path, SR, h.astype(np.float32))


def write_pcm16(path: Path, x: np.ndarray) -> None:
    wavfile.write(path, SR, np.clip(np.round(x * 32767), -32768, 32767).astype(np.int16))


def main() -> None:
    audio_dir = ROOT / "public" / "freq" / "audio"
    fir_dir = ROOT / "public" / "freq" / "fir"
    audio_dir.mkdir(parents=True, exist_ok=True)
    fir_dir.mkdir(parents=True, exist_ok=True)

    print("cutting loop ...")
    src = fetch("https://commons.wikimedia.org/wiki/Special:FilePath/" + LOOP_SOURCE["file"], "loop-source.mp3")
    band = cut_loop(decode(src), LOOP_SOURCE["start"], LOOP_SOURCE["approx"])
    loop_n = len(band)
    loops = {"band": master(band), "pink": master(pink(loop_n))}
    loop_meta = {}
    for k, x in loops.items():
        write_pcm16(audio_dir / f"{k}.wav", x)
        loop_meta[k] = {"lufs": round(lufs(x), 2), "truePeakDb": round(true_peak_db(x), 2), "samples": len(x)}
        print(f"  {k}: {loop_meta[k]}")

    peaks: list[float] = []
    decks_out = {}
    for deck_id, deck in DECKS.items():
        print(f"designing {deck_id} FIRs ...")
        devs = []
        for d in deck["devices"]:
            dev = deviation(d["csv"], deck["target"])
            h = dirac() if d["csv"] is None else design_fir(np.clip(smooth_octave(dev, DENSE_F, 12), -18, 18))
            fname = f"{deck_id}-{d['id']}.wav"
            write_f32(fir_dir / fname, h)
            peaks += [float(np.max(np.abs(circ_filter(x, h)))) for x in loops.values()]
            disp = smooth_octave(dev, DENSE_F, 6)
            devs.append({
                "id": d["id"], "label": d["label"], "name": d["name"],
                "housing": d["housing"], "weight": d["weight"], "driver": d["driver"],
                "fir": f"/freq/fir/{fname}", "bands": band_means(dev),
                "anchorDb": round(float(disp[ANCHOR_MASK].mean()), 2),
                "db": [round(float(v), 2) for v in on_grid(DENSE_F, disp, DISPLAY_F)],
            })
            print(f"  {d['name']}: {band_means(dev)}")
        decks_out[deck_id] = {"label": deck["label"], "target": deck["targetLabel"], "rig": deck["rig"], "devices": devs}

    print("designing receiver compensation FIRs ...")
    receivers_out = []
    for r in RECEIVERS:
        h = dirac() if r["csv"] is None else design_fir(np.clip(-smooth_octave(deviation(r["csv"], r["target"]), DENSE_F, 3), -12, 6))
        write_f32(fir_dir / f"receiver-{r['id']}.wav", h)
        receivers_out.append({"id": r["id"], "label": r["label"], "name": r["name"], "source": r["source"],
                              "fir": f"/freq/fir/receiver-{r['id']}.wav"})

    headroom = min(0.0, -1.0 - 20 * np.log10(max(peaks)))
    data = {
        "source": "AutoEq (github.com/jaakkopasanen/AutoEq, MIT) raw measurements",
        "anchorHz": list(ANCHOR),
        "normalization": "500 Hz–1 kHz 평균 = 0 dB, 그래프 1/6 옥타브 · FIR 1/12 옥타브 스무딩",
        "sampleRate": SR, "taps": TAPS, "centerTap": CENTER,
        "loopSamples": loop_n, "loopSec": loop_n / SR,
        "loudnessTargetLufs": TARGET_LUFS, "masterHeadroomDb": round(float(headroom), 2),
        "loopSource": {k: LOOP_SOURCE[k] for k in ("title", "page", "license")},
        "bands": [{"id": b, "label": lab, "lo": lo, "hi": hi} for b, lab, lo, hi in BANDS],
        "freqs": [round(float(f), 2) for f in DISPLAY_F],
        "decks": decks_out, "receivers": receivers_out, "loops": loop_meta,
    }
    body = json.dumps(data, ensure_ascii=False, indent=1)
    (ROOT / "src" / "freq" / "measurements.ts").write_text(
        "// Generated by scripts/build_freq.py - do not edit by hand.\n"
        "import type { FreqData } from './types';\n\n"
        f"export const MEASUREMENTS: FreqData = {body};\n"
    )
    print(f"master headroom {headroom:.2f} dB -> done")


if __name__ == "__main__":
    main()
