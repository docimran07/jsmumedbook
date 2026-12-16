# Sound for the UBL carry-trade Vox reel: the vox-skill documentary bed (score.py) ducked under the voice, plus paper
# collage SFX on the picture's beats. Times mirror src/videos/ubl/Ubl.tsx. Output public/khokhli/mix.wav.
import os, re, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, integrated, read_wav, write_wav
import sfx_gen as G
DUR = 113.0; N = ns(DUR)
# word times straight from src/videos/ubl/timing.ts (u = spoken word starts per phrase)
U = [json.loads(m) for m in re.findall(r"u: (\[[^\]]*\])", open(os.path.join(HERE, "../../src/videos/ubl/timing.ts")).read())]
def T(p, k=0): u = U[p]; return u[k if k >= 0 else len(u) + k] if -len(u) <= k < len(u) else u[-1]
r = rng(21); out = np.zeros((2, N))
def put(x, t0, g=1.0, p=0.0):
    place(out, (pan(x, p) if np.ndim(x) == 1 else x) * g, t0)
def slide(dur=0.35, peak=0.25):   # paper sliding over paper
    t = tt(dur); x = bp(r.standard_normal(len(t)), 900, 5000, 2) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return fades(x * peak, 0.005, 0.05)
def stamp(big=1.0):
    t = tt(0.5); body = np.sin(2 * np.pi * 90 * t * np.exp(-t * 6)) * np.exp(-t / 0.06)
    clap = bp(r.standard_normal(len(t)), 400, 4000, 2) * np.exp(-t / 0.025)
    return (body * 0.9 + clap * 0.6) * big
def marker(dur=0.35):   # felt marker squeak/swipe
    t = tt(dur); f = 2400 + 600 * np.sin(2 * np.pi * 7 * t)
    x = bp(r.standard_normal(len(t)), 1500, 6000, 2) * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.04
    return fades(x * np.sin(np.pi * np.clip(t / dur, 0, 1)) * 0.35, 0.01, 0.05)
def key():   # typewriter key
    t = tt(0.07); return (bp(r.standard_normal(len(t)), 1500, 7000, 2) * np.exp(-t / 0.008) * 0.6 + np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.01) * 0.3)
def typing(t0, n, cps=22, g=0.35):
    for i in range(n): put(key(), t0 + i / cps + r.uniform(-0.01, 0.01), g * r.uniform(0.7, 1.1), r.uniform(-0.3, 0.3))
def tear(dur=1.0):
    t = tt(dur); n = len(t); x = np.zeros(n)
    for k in np.cumsum(r.exponential(0.012, int(dur / 0.012 * 1.2))):
        i = ns(k)
        if i < n - 400: m = 400; x[i:i + m] += bp(r.standard_normal(m), 1200, 7000, 2) * np.exp(-np.arange(m) / SR / 0.004) * r.uniform(0.3, 1)
    return fades(x * 0.45, 0.01, 0.1)
def snap():
    t = tt(0.15); return bp(r.standard_normal(len(t)), 800, 6000, 2) * np.exp(-t / 0.012) * 0.9 + np.sin(2 * np.pi * 300 * t) * np.exp(-t / 0.02) * 0.3
def thud():
    t = tt(0.6); return np.sin(2 * np.pi * (70 + 50 * np.exp(-t * 20)) * t) * np.exp(-t / 0.12) * 1.0 + lp(r.standard_normal(len(t)), 300, 2) * np.exp(-t / 0.05) * 0.5
def hum(dur):
    t = tt(dur); x = sum(np.sin(2 * np.pi * f * t + k) * a for k, (f, a) in enumerate(((55, .5), (110, .3), (165, .12), (220, .06))))
    x += lp(r.standard_normal(len(t)), 400, 2) * 0.3
    return fades(x * 0.25 * (0.85 + 0.15 * np.sin(2 * np.pi * 0.7 * t)), 0.8, 0.8)
def crowd(dur):
    t = tt(dur); x = bp(r.standard_normal(len(t)), 300, 3000, 2) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 0.9 * t)))
    return fades(x * 0.5 * np.clip(t / 0.6, 0, 1), 0.3, 0.02)

def tick():   # clock tick
    t = tt(0.05); return bp(r.standard_normal(len(t)), 2000, 8000, 2) * np.exp(-t / 0.004) * 0.5
def click():
    t = tt(0.12); return bp(r.standard_normal(len(t)), 1000, 6000, 2) * np.exp(-t / 0.006) * 0.8 + np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.015) * 0.3
def count(t0, dur, n, g=0.4):   # typewriter ticks while a number counts up
    for i in range(n): put(key(), t0 + dur * (i / n) ** 0.6, g * r.uniform(0.7, 1.1), r.uniform(-0.3, 0.3))

# scene changes: paper wipe (a long slide) at each boundary
for t0 in (14.2, 26.3, 43.95, 51.35, 64.25, 81.1, 100.4): put(slide(0.55, 0.3), t0 - 0.25, 1.0, r.uniform(-.3, .3))
# HOOK: three cards slide in, crossed out, stamp; counter ticks; salary slip into the bank
for k in (3, 5, 7): put(slide(), T(0, k), 0.9, r.uniform(-.4, .4))
for i in range(3): put(marker(0.25), T(0, 15) + i * 0.08, 0.6, (i - 1) * 0.4)
put(stamp(), T(0, 15) + 0.25, 0.9)
count(T(1, 5), 1.4, 14)
put(marker(0.5), T(1, 10), 0.8)
put(slide(), T(2, 5) - 0.1, 0.8); put(slide(0.4, 0.2), T(2, 8), 0.7)
# SETUP
put(stamp(1.1), T(3, 5), 0.9); put(thud(), T(3, 5), 0.4)
for i in range(4): put(slide(0.25, 0.16), T(4, 2) + 0.1 + i * 0.12, 0.6)
put(marker(0.5), T(4, 2), 0.7); put(stamp(), T(4, 10), 0.8)
put(slide(), T(5, 0), 0.6); put(marker(0.3), T(5, 7), 0.8)
put(thud(), T(6, 0), 0.8); put(slide(0.6, 0.3), T(6, 0) - 0.05, 0.9); put(marker(0.5), T(6, 0) + 0.15, 0.7)
# OMO
put(slide(), 26.55, 0.8)
for i in range(3): put(slide(0.25, 0.16), T(7, 4) - 0.2 + i * 0.12, 0.6, 0.4)
for i in range(7): put(key(), T(7, 6) + i / 7, 0.5)
for i in range(6): put(slide(0.18, 0.12), T(7, 10) - 0.3 + i * 0.14, 0.45, r.uniform(-.5, .5))   # notes flying
put(slide(), T(8, 1) - 0.15, 0.8); put(marker(0.6), T(8, 1) + 0.4, 0.6)
put(stamp(), T(9, 3), 0.9)
put(slide(), 33.95, 0.7); put(stamp(0.9), T(10, 0), 0.7); put(slide(0.3, 0.2), T(10, 8), 0.6)
typing(T(10, 5), 26)
count(T(11, 4), 1.4, 14)
put(slide(0.5, 0.25), T(12, 2) - 0.15, 0.8); put(snap(), T(12, 6), 0.8); put(marker(0.4), T(12, 6) + 0.1, 0.6)
# CARRY
for t0 in (44.15, 44.3, T(13, 5) - 0.2, T(13, 10)): put(slide(), t0, 0.7, r.uniform(-.3, .3))
for i in range(8): put(slide(0.18, 0.12), 44.5 + i * 0.2, 0.4, r.uniform(-.5, .5))
put(slide(0.3, 0.2), T(14, 0), 0.7); put(slide(0.3, 0.2), T(14, 2), 0.7)
put(thud(), T(15, 2), 0.5); put(stamp(0.9), T(15, 3), 0.8)
# IMF
put(marker(0.5), T(16, 0), 0.8); put(slide(0.5, 0.25), T(17, 1) - 0.15, 0.9); put(marker(0.8), T(17, 5), 0.7)
put(slide(), T(18, 1) - 0.1, 0.7); put(slide(), T(18, 1), 0.7)
for i in range(2): put(marker(0.2), T(18, 7) + i * 0.1, 0.8)
put(thud(), T(18, 7), 0.5)
put(slide(0.4, 0.2), T(19, 2), 0.6)
for i in range(8): put(slide(0.16, 0.1), T(20, 0) + i * 0.22, 0.4, r.uniform(-.6, .6))
put(G.clink(r, 2400, dur=0.3), T(21, 4) + 0.3, 0.6); put(G.clink(r, 3100, dur=0.25), T(21, 4) + 0.42, 0.4)
# RESULT
put(stamp(1.1), T(22, 0), 0.9)
count(T(23, 4), 2.6, 18); count(T(25, 1) - 0.3, 1.1, 10)
put(snap(), T(25, 4) + 0.6, 0.7); put(stamp(1.1), T(26, 3), 0.95)
put(slide(0.6, 0.3), 76.3, 0.9); put(G.whoosh(0.6, r, peak=0.18), T(28, 2) - 0.1); put(marker(0.5), T(28, 2), 0.7)
# RISK
put(marker(0.5), T(29, 1), 0.8); put(slide(), T(30, 0), 0.7); put(slide(), T(31, 1) - 0.1, 0.7)
put(marker(0.8), T(31, 5), 0.8); put(stamp(), T(31, 6), 0.9)
put(slide(0.4, 0.2), 89.4, 0.7); put(G.whoosh(0.5, r, peak=0.2), T(32, 6)); put(stamp(1.1), T(33, 1), 0.9)
put(marker(0.5), T(34, 1) - 0.2, 0.8); put(slide(), T(35, 1) - 0.2, 0.7); put(slide(), T(35, 2) - 0.1, 0.7)
for i in range(6): put(slide(0.16, 0.1), T(35, 5) - 0.3 + i * 0.2, 0.4, r.uniform(-.5, .5))
put(slide(), T(36, 3) - 0.2, 0.7); put(stamp(1.1), T(36, 5), 0.9); put(thud(), T(36, 5), 0.4)
# CTA
put(slide(), T(38, 0) - 0.1, 0.8); put(slide(), T(38, 3) - 0.1, 0.8); put(slide(0.3, 0.2), T(39, 0) - 0.1, 0.7)
put(stamp(1.2), 105.1, 0.9); put(thud(), 105.12, 0.5)
typing(T(41, 0) - 0.2, 14, 18)
put(slide(), T(40, 8) - 0.2, 0.7)
put(click(), 109.9, 1.0); put(G.clink(r, 3000, dur=0.15), 109.92, 0.6)

v, sr = read_wav(os.path.join(HERE, "../voice/voice_full.wav")); assert sr == SR
voice = np.zeros((2, N)); vv = st(v[0]); voice[:, :min(N, vv.shape[1])] = vv[:, :N]
bed, sr2 = read_wav(os.path.join(HERE, "bed48.wav")); assert sr2 == SR
b = np.zeros((2, N)); b[:, :min(N, bed.shape[1])] = bed[:, :N] if bed.ndim == 2 else st(bed)[:, :N]
# swell at the payoff, gentle rise into the end card
tt_ = np.arange(N) / SR; b *= (1 + 0.5 * np.clip((tt_ - 100.4) / 3, 0, 1))[None, :]
vl = integrated(voice.mean(0))
b *= dbg(vl - 12 - integrated(b.mean(0)))
hop = ns(0.01); e = np.sqrt(np.convolve(voice[0] ** 2, np.ones(hop) / hop, "same"))[::hop]
on = (20 * np.log10(e + 1e-9) > -42).astype(float); g = np.zeros_like(on); y = 0.0
for i, x in enumerate(on): y += (x - y) * min(1, 0.01 / (0.07 if x > y else 0.45)); g[i] = y
g = np.repeat(g, hop)[:N]; g = np.pad(g, (0, N - len(g)))
b *= dbg(-6 * g)[None, :]
soft = lambda x, c: c * np.tanh(x / c)
s = soft(out * dbg(vl + 1 - integrated(out.mean(0))) * dbg(-6), 0.6)
mix = voice + soft(b + s, 0.7)
def limiter(x, ceil_db=-1.0, look=0.005, rel=0.08):
    c = dbg(ceil_db); pk = np.abs(x).max(0); need = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    L = ns(look)
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(need, 2 * L + 1)
    a = np.exp(-1 / (rel * SR)); y = np.empty_like(g); cur = 1.0
    for i, v in enumerate(g):
        cur = v if v < cur else a * cur + (1 - a) * v; y[i] = cur
    y = np.convolve(y, np.ones(L) / L, "same")
    return x * np.minimum(y, need)[None, :]

mix = limiter(mix * dbg(-16.0 - integrated(mix.mean(0))), -1.0)
print("voice", round(vl, 1), "mix", round(integrated(mix.mean(0)), 1), "peak", round(20 * np.log10(np.abs(mix).max()), 2))
write_wav(os.path.join(HERE, "../../public/ubl/mix.wav"), mix)
