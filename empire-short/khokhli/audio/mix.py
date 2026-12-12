# Sound for the Khokhli Haddi Vox reel: the vox-skill documentary bed (score.py) ducked under the voice, plus paper
# collage SFX on the picture's beats. Times mirror src/videos/khokhli/timing.ts. Output public/khokhli/mix.wav.
import os, re, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, integrated, read_wav, write_wav
import sfx_gen as G
DUR = 91.0; N = ns(DUR)
P = [(p["a"], p["b"], p["t"]) for p in json.load(open(os.path.join(HERE, "../voice/phrases.json")))]
def syl(w): return max(1, len(re.findall(r"[aeiou]+", w.lower())) + (3 if re.search(r"\d", w) else 0))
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

# scene arrivals: paper slides
for t0 in (0.1, 8.45, 16.4, 24.05, 37.0, 49.95, 63.75, 75.05, 75.3, 75.5, 82.05): put(slide(), t0, 0.9, r.uniform(-.3, .3))
put(G.whoosh(0.6, r, peak=0.2), 50.6)                          # the dive into the marrow
# hook
put(marker(), word(0, "halka") - 0.15, 0.8); put(marker(), word(0, "mazboot") - 0.1, 0.8)
typing(5.0, 20); put(stamp(), word(1, "solve"), 0.9)
# bowler: crowd roar that cuts to silence on the stamp
put(crowd(10.63 - 8.6), 8.6, 0.55); put(stamp(1.2), 10.63, 1.0)
put(marker(0.6), word(3, "poora"), 0.6); typing(word(3, "poora") + 0.4, 18)
put(G.whoosh(0.5, r, peak=0.18), 14.1)
for i in range(3): put(marker(0.3), 14.19 + i * 0.35, 0.7)
# question
put(G.whoosh(0.5, r, peak=0.22), 17.2); typing(16.9, 17, 16); typing(19.6, 21); put(marker(), 22.39, 0.8)
# physics
put(G.clink(r, 900, dur=0.3), 25.91, 0.5); put(marker(), word(10, "outer") + 0.2, 0.8); typing(31.52, 22)
put(tear(1.2), word(12, "nikaal"), 0.9)
# engineering
put(stamp(), 37.15, 0.9)
for t0 in (word(15, "bamboo"), word(15, "cycle"), word(16, "construction")): put(snap(), t0 - 0.1, 0.9)
typing(47.81, 29)
# marrow factory
put(hum(63.6 - 52.37), 52.37, 1.0); put(G.bubbles(63.4 - 56.0, r, 7.0), 56.0, 0.35)
typing(53.27, 18); put(stamp(0.8), word(20, "laakhon"), 0.8)
for t0 in (56.44, 57.39, 58.39): put(slide(0.25), t0, 0.7)
# honeycomb
put(G.whoosh(0.6, r, peak=0.2), 64.3)
for k in range(3): put(thud(), 69.95 + 0.55 * k + 0.5, 0.5)
put(thud(), 72.75, 0.9); put(G.push_thump(r), 72.9, 0.4)
# payoff + CTA
put(marker(0.5), word(26, "khokhla"), 0.7); put(marker(0.5), word(27, "smart"), 0.8)
typing(82.8, 14)
put(G.clink(r, 3000, dur=0.15), word(29, "follow") + 0.5, 0.7); put(stamp(0.7), word(29, "follow") + 0.5, 0.6)

v, sr = read_wav(os.path.join(HERE, "../voice/voice_full.wav")); assert sr == SR
voice = np.zeros((2, N)); vv = st(v[0]); voice[:, :min(N, vv.shape[1])] = vv[:, :N]
bed, sr2 = read_wav(os.path.join(HERE, "bed48.wav")); assert sr2 == SR
b = np.zeros((2, N)); b[:, :min(N, bed.shape[1])] = bed[:, :N] if bed.ndim == 2 else st(bed)[:, :N]
# swell at the payoff, gentle rise into the end card
tt_ = np.arange(N) / SR; b *= (1 + 0.6 * np.clip((tt_ - 76) / 3, 0, 1))[None, :]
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
write_wav(os.path.join(HERE, "../../public/khokhli/mix.wav"), mix)
