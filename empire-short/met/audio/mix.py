# Sound for the Metformin ka taaj Vox reel: the vox-skill documentary bed (score.py) ducked under the voice, plus paper
# collage SFX on the picture's beats. Times mirror src/videos/met/Met.tsx. Output public/khokhli/mix.wav.
import os, re, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, integrated, read_wav, write_wav
import sfx_gen as G
DUR = 146.5; N = ns(DUR)
# word times straight from src/videos/met/timing.ts (u = spoken word starts per phrase)
U = [json.loads(m) for m in re.findall(r"u: (\[[^\]]*\])", open(os.path.join(HERE, "../../src/videos/met/timing.ts")).read())]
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

def scratch():   # vinyl record scratch: a fast pitch sweep down then up
    t = tt(0.55); f0 = np.where(t < 0.25, 1800 - 5200 * t, 500 + 3200 * (t - 0.25))
    tone = np.sin(2 * np.pi * np.cumsum(np.maximum(f0, 80)) / SR) * 0.35
    noise = bp(r.standard_normal(len(t)), 800, 6000, 2) * 0.5
    return fades((tone + noise) * np.exp(-t / 0.4) * 0.9, 0.005, 0.05)
def chime():   # soft bright ping for check tags
    t = tt(0.6); return (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * np.exp(-t / 0.15) * 0.35
def beep():   # glucometer beep
    t = tt(0.12); return np.sin(2 * np.pi * 2600 * t) * fades(np.ones(len(t)), 0.005, 0.02) * 0.3

# scene changes: paper wipe
for t0 in (20.6, 34.9, 49.65, 70.85, 86.75, 114.9, 132.4): put(slide(0.55, 0.3), t0 - 0.25, 1.0, r.uniform(-.3, .3))
# HOOK
put(marker(0.5), 0.3, 0.8); put(slide(), 0.4, 0.8); count(T(0, 5), 1.3, 12); put(beep(), T(0, 5) + 1.35, 0.8)
put(chime(), T(0, 8), 0.6); put(marker(0.5), T(1, 3), 0.8)
put(slide(), T(1, 3) - 0.1, 0.7, -0.4); put(slide(), T(1, 5) - 0.1, 0.7, 0.4)
put(slide(0.5, 0.25), T(2, 0) - 0.1, 0.9); put(stamp(0.7), T(2, 2), 0.6)
count(T(3, 1), 1.0, 10); put(slide(), T(3, 5) - 0.15, 0.7); put(G.clink(r, 2800, dur=0.2), T(3, 8), 0.5); put(slide(0.3, 0.2), T(4, 5), 0.6)
put(slide(), T(5, 1) - 0.1, 0.8); put(stamp(1.2), T(6, 0), 1.0); put(thud(), T(6, 0), 0.5); put(tear(0.6), T(6, 6), 0.7)
# OLD RULE
put(slide(), 20.8, 0.6); typing(20.9, 20, 8)
put(slide(0.6, 0.3), T(7, 3) - 0.2, 0.9); put(marker(0.8), T(8, 0), 0.8)
for k in (1, 3, 6): put(chime(), T(9, k), 0.6)
put(slide(), 31.75, 0.8); put(G.whoosh(0.6, r, peak=0.2), T(10, 6) - 0.4); put(G.clink(r, 1600, dur=0.5), T(10, 6) + 0.15, 0.7); put(marker(0.5), T(10, 6), 0.7)
# CHANGE: the crown falls with a record scratch
put(slide(0.6, 0.3), T(11, 1) - 0.15, 0.9); put(slide(), T(11, 1) + 0.3, 0.6)
put(marker(0.8), T(12, 7), 0.7); put(scratch(), T(12, 7), 1.0); put(thud(), T(12, 7) + 0.7, 0.6); put(stamp(), T(12, 7) + 0.4, 0.9)
for t0 in (42.95 + 0.15, T(14, 0), T(14, 7)): put(slide(0.35, 0.22), t0 - 0.05, 0.8); put(thud(), t0 + 0.2, 0.35)
# SGLT2
put(marker(0.5), 49.9, 0.8); put(slide(0.5, 0.25), T(16, 3), 0.8)
typing(T(17, 1), 13); typing(T(17, 3), 13); put(slide(0.3, 0.2), T(18, 1), 0.6)
put(slide(), T(19, 4) - 0.15, 0.7, -0.4); put(slide(), T(19, 6) - 0.15, 0.7, 0.4)
put(G.whoosh(0.5, r, peak=0.15), T(19, 4) + 0.1); put(G.whoosh(0.5, r, peak=0.15), T(19, 6) + 0.1)
put(stamp(), T(19, 10), 0.9); put(G.whoosh(0.6, r, peak=0.18), T(21, 4)); put(chime(), T(21, 4) + 0.2, 0.5)
put(slide(0.3, 0.2), T(22, 3), 0.6); put(slide(0.3, 0.2), T(22, 8), 0.6)
# GLP-1
put(marker(0.5), T(23, 3) - 0.3, 0.8); put(slide(0.5, 0.25), T(23, 3), 0.8); typing(T(25, 1), 11); typing(T(25, 3), 11)
put(slide(), T(26, 1) - 0.2, 0.6); put(G.clink(r, 900, dur=0.4), T(26, 1) + 0.5, 0.4); put(slide(0.3, 0.2), T(26, 1) + 0.2, 0.6)
for t0 in (T(27, 0), T(28, 1), T(29, 5)): put(G.whoosh(0.4, r, peak=0.15), t0); put(chime(), t0 + 0.3, 0.45)
for i in range(3): put(beep(), T(28, 1) + 0.15 + i * 0.35, 0.35)
put(stamp(1.1), T(30, 0), 0.95)
# STILL USEFUL
put(slide(), T(31, 1) - 0.1, 0.6); put(stamp(1.3), T(32, 0), 1.0); put(thud(), T(32, 0), 0.5)
put(chime(), T(34, 3), 0.6); put(chime(), T(35, 1), 0.6)
put(slide(0.5, 0.25), T(36, 0) - 0.1, 0.8)
for t0 in (T(38, 1), T(39, 0), T(40, 4)): put(slide(0.3, 0.2), t0, 0.7); put(marker(0.2), t0 + 0.05, 0.5)
put(slide(), T(41, 2) - 0.6, 0.6); put(slide(0.3, 0.2), T(41, 2), 0.7)
put(slide(0.5, 0.25), T(42, 0) - 0.1, 0.8); put(slide(0.3, 0.2), T(42, 2), 0.6); put(chime(), T(43, 2), 0.6)
put(slide(0.3, 0.2), T(44, 3), 0.6); put(stamp(), T(45, 3), 0.9)
# LESSON
put(marker(0.5), T(46, 0), 0.8); put(slide(), T(48, 2) - 0.1, 0.7); put(G.whoosh(0.5, r, peak=0.15), T(48, 7))
for i in range(4): put(G.clink(r, 1400 + 300 * i, dur=0.3), T(49, 2) + i * 0.25, 0.3)
put(slide(0.3, 0.2), T(50, 2), 0.6); put(tear(0.5), T(52, 0), 0.7); put(thud(), T(52, 0) + 0.3, 0.5)
put(slide(0.5, 0.25), T(53, 3) - 0.6, 0.8); put(slide(0.3, 0.2), T(53, 3) + 0.2, 0.6)
# CTA
put(slide(0.5, 0.25), 132.6, 0.8); put(slide(0.3, 0.2), T(54, 3), 0.6); put(G.whoosh(0.6, r, peak=0.18), T(55, 4)); put(G.clink(r, 1700, dur=0.4), T(55, 4) + 0.75, 0.6)
put(stamp(1.2), 136.65, 0.9); put(thud(), 136.67, 0.5)
typing(T(59, 0) - 0.2, 14, 18); put(slide(), T(58, 6) - 0.2, 0.7)
put(click(), 143.4, 1.0); put(G.clink(r, 3000, dur=0.15), 143.42, 0.6)

v, sr = read_wav(os.path.join(HERE, "../voice/voice_full.wav")); assert sr == SR
voice = np.zeros((2, N)); vv = st(v[0]); voice[:, :min(N, vv.shape[1])] = vv[:, :N]
bed, sr2 = read_wav(os.path.join(HERE, "bed48.wav")); assert sr2 == SR
b = np.zeros((2, N)); b[:, :min(N, bed.shape[1])] = bed[:, :N] if bed.ndim == 2 else st(bed)[:, :N]
# swell at the payoff, gentle rise into the end card
tt_ = np.arange(N) / SR; b *= (1 + 0.5 * np.clip((tt_ - 132.4) / 3, 0, 1))[None, :]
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
write_wav(os.path.join(HERE, "../../public/met/mix.wav"), mix)
