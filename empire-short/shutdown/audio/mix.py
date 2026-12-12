# Sound for the US Shutdown Vox reel: the vox-skill documentary bed (score.py) ducked under the voice, plus paper
# collage SFX on the picture's beats. Times mirror src/videos/shutdown/Shutdown.tsx. Output public/khokhli/mix.wav.
import os, re, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, integrated, read_wav, write_wav
import sfx_gen as G
DUR = 75.5; N = ns(DUR)
P = [(p["a"], p["b"], p["t"]) for p in json.load(open(os.path.join(HERE, "../voice/phrases.json")))]
def syl(w): return max(1, len(re.findall(r"[aeiou]+", w.lower())) )
def word(pi, w, nth=0):
    a, b, t = P[pi]; ws = t.split(); tot = sum(syl(x) for x in ws); acc = 0; seen = 0
    for x in ws:
        if re.sub(r"[^a-z0-9@.]", "", x.lower()).startswith(w):
            if seen == nth: return a + (b - a) * acc / tot
            seen += 1
        acc += syl(x)
    return a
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
for t0 in (0.25, word(0, "paycheck"), 7.3, 7.4, 11.2, 17.4, word(6, "october") - 0.1, 25.95, word(10, "old") - 0.4, word(10, "nineteen") + 0.2,
           34.3, 36.3, 42.8, 56.4, word(20, "congress") - 0.2, 61.9, 69.0, word(25, "follow") + 0.4):
    put(slide(), t0, 0.9, r.uniform(-.3, .3))
for i in range(5): put(slide(0.22, 0.18), 7.8 + i * 0.22, 0.6, r.uniform(-.5, .5))       # year cards
for i in range(12): put(slide(0.2, 0.15), word(6, "twelve") - 0.3 + i * 0.13, 0.5, r.uniform(-.5, .5))  # folders
for i in range(5): put(slide(0.25, 0.16), [word(15, "nineteen"), word(16, "twenty"), word(17, "twenty"), word(18, "twenty"), word(19, "seventy")][i] - 0.1, 0.6)
# marker squeaks on highlights + hand-drawn circles
for t0 in (0.15, 8.87, 9.4, 13.75, 32.72, word(13, "leverage") + 0.1, 63.4, word(24, "critics") + 0.1): put(marker(0.5), t0, 0.8, r.uniform(-.2, .2))
for t0 in (word(1, "forty") + 0.15, word(22, "march") + 0.05): put(marker(0.6), t0, 0.7)
put(marker(0.4), 15.15, 0.5)
# typewriter reveals
typing(word(5, "unless") + 0.2, 32); typing(word(8, "short") + 0.1, 18); typing(26.1, 34); typing(63.4, 10); typing(word(24, "critics"), 7)
typing(word(25, "follow") + 0.9, 36)
# counting numbers
count(word(1, "forty"), 0.5, 8)
for i, (p, w, n) in enumerate(((15, "twenty", 1), (16, "sixteen", 0), (17, "thirty", 0), (18, "forty", 0))):
    count(word(p, w, n), 0.8, 9)
count(word(19, "seventy"), 0.8, 12)
# stamps
for t0 in (word(1, "without"), 21.97, 40.86, word(18, "longest"), 60.85): put(stamp(), t0, 0.9)
put(stamp(1.2), 69.2, 0.9); put(thud(), 69.22, 0.5)        # logo stamp
put(thud(), word(13, "sixty"), 0.7)                         # the 60 drops
put(tear(0.5), word(8, "tapes"), 0.5)                       # tape strip
# switch flips off
put(click(), word(12, "flip"), 1.0); put(thud(), word(12, "flip") + 0.03, 0.5)
# clock ticking to midnight
t = 56.5
while t < word(20, "midnight"): put(tick(), t, 0.5, 0.3); t += 0.5
put(G.clink(r, 1800, dur=0.4), word(20, "midnight"), 0.4)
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
