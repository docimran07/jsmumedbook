# Sound for the US Shutdown Vox reel: the vox-skill documentary bed (score.py) ducked under the voice, plus paper
# collage SFX on the picture's beats. Times mirror src/videos/shutdown/Shutdown.tsx. Output public/khokhli/mix.wav.
import os, re, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, integrated, read_wav, write_wav
import sfx_gen as G
DUR = 75.5; N = ns(DUR)
W = json.load(open(os.path.join(HERE, "../voice/words.json")))
def word(pi, w, nth=0):   # real start time of a word (forced alignment), same as wordAt() in timing.ts
    seen = 0
    for x in W[pi]["words"]:
        if re.sub(r"[^a-z0-9'-]", "", x["w"].lower()).startswith(w):
            if seen == nth: return x["a"]
            seen += 1
    raise KeyError((pi, w))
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

# paper slides on every slide-in
for t0 in (0.25, word(0, "paycheck"), 8.6, 8.7, 11.1, word(3, "october") - 0.1, 19.8, 22.95, word(8, "law") - 0.4, word(8, "read") - 0.2,
           word(9, "no", 1) - 0.3, 28.9, 34.85, 56.4, word(17, "december") - 0.1, word(18, "next"), 68.9, word(21, "follow") + 0.4):
    put(slide(), t0, 0.9, r.uniform(-.3, .3))
for i in range(5): put(slide(0.22, 0.18), 8.9 + i * 0.2, 0.6, r.uniform(-.5, .5))       # year cards
for i in range(12): put(slide(0.2, 0.15), word(3, "twelve") - 0.3 + i * 0.13, 0.5, r.uniform(-.5, .5))  # folders
for t0 in (W[12]["a"], W[13]["a"], W[14]["a"], W[15]["a"], word(16, "twenty")): put(slide(0.25, 0.16), t0 - 0.1, 0.6)
# marker squeaks on highlights + hand-drawn circles
for t0 in (0.15, 8.8, word(2, "keeps"), 20.3, word(9, "no"), word(10, "leverage") + 0.1, word(19, "tool") - 0.1, word(20, "critics") + 0.1):
    put(marker(0.5), t0, 0.8, r.uniform(-.2, .2))
for t0 in (word(1, "forty") + 0.15, word(18, "march") + 0.05): put(marker(0.6), t0, 0.7)
# typewriter reveals
typing(word(7, "money"), 18); typing(word(5, "patches"), 18); typing(63.22, 10); typing(word(20, "critics"), 7)
typing(word(21, "follow") + 0.9, 36)
# counting numbers
count(word(1, "forty"), 0.5, 8)
for p, w in ((12, "twenty"), (13, "sixteen"), (14, "thirty"), (15, "forty"), (16, "seventy")): count(word(p, w), 0.8, 9 if p < 16 else 12)
# stamps
for t0 in (word(1, "without"), word(4, "never") + 0.2, word(11, "bargaining"), word(15, "longest"), word(17, "midnight") + 0.35): put(stamp(), t0, 0.9)
put(stamp(1.2), 69.1, 0.9); put(thud(), 69.12, 0.5)        # logo stamp
put(thud(), word(10, "sixty"), 0.7)                         # the 60 drops
put(tear(0.5), word(5, "short"), 0.5)                       # tape strip
# switch flips off
put(click(), word(9, "work"), 1.0); put(thud(), word(9, "work") + 0.03, 0.5)
# clock ticking to midnight
t = 56.5
while t < word(17, "midnight"): put(tick(), t, 0.5, 0.3); t += 0.5
put(G.clink(r, 1800, dur=0.4), word(17, "midnight"), 0.4)
# torn paper: both sides
put(tear(0.8), 63.0, 0.9)
# follow button press
put(click(), 71.6, 1.0); put(G.clink(r, 3000, dur=0.15), 71.62, 0.6)

v, sr = read_wav(os.path.join(HERE, "../voice/voice_full.wav")); assert sr == SR
voice = np.zeros((2, N)); vv = st(v[0]); voice[:, :min(N, vv.shape[1])] = vv[:, :N]
bed, sr2 = read_wav(os.path.join(HERE, "bed48.wav")); assert sr2 == SR
b = np.zeros((2, N)); b[:, :min(N, bed.shape[1])] = bed[:, :N] if bed.ndim == 2 else st(bed)[:, :N]
# swell at the payoff, gentle rise into the end card
tt_ = np.arange(N) / SR; b *= (1 + 0.5 * np.clip((tt_ - 68.9) / 2, 0, 1))[None, :]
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
write_wav(os.path.join(HERE, "../../public/shutdown/mix.wav"), mix)
