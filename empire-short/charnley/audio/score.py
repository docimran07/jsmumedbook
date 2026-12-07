# Soundtrack for the Charnley hip reel: an original synthesized score (D minor, cinematic and respectful: string-like
# pads, a slow plucked/piano-ish motif, military snare + timpani under the wars, a heartbeat in the trench, a lift to
# D major at sunrise) + synthesized SFX on the visual beats, ducked under the voice. Times mirror
# empire-short/src/videos/ortho/story.ts (frames / 30). Output: mix.wav (48 kHz, exact length).
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, make_ir, convolve_st, integrated, read_wav, write_wav
import instruments as I
import sfx_gen as G

FPS = 30
F = lambda s: round(s * FPS) / FPS
TOTAL = round(104.0 * FPS); DUR = TOTAL / FPS
N = ns(DUR)
def buf(): return np.zeros((2, N))
S2 = lambda x: x if x.ndim == 2 else st(x)

# ---- picture times (s), from src/videos/charnley/story.ts ----
CUTS = [2.75, 5.6, 7.05, 9.15, 12.75, 19.15, 22.1, 25.1, 28.85, 34.85, 37.6, 44.3, 47.2, 51.7, 69.65, 76.6, 79.05, 85.9, 91.3]
FAIL = [30.6, 31.2, 31.75]; FAILX = 33.3; RESULT = 37.79; REDO = 42.3
EK, DO, TEEN = 51.87, 56.56, 63.5; CUP, HEAD, CEMENT, JAMA = 52.46, 57.15, 64.08, 66.49
CLEAN, SUITS, INF = 69.81, 74.29, 76.76; DAS, BEES, PACH = 82.3, 82.8, 83.5; LANCET, CENTURY = 86.01, 89.37
CARD = 95.5; CLICK = 100.2

def env(t, a, b, att=1.0, rel=1.0):
    e = np.clip((t - a) / att, 0, 1) * np.clip((b - t) / rel, 0, 1)
    return e * e * (3 - 2 * e)

def music():
    r = rng(7); out = buf()
    # A major dream -> A minor night/struggle -> C/F build -> A major triumph
    chords = [(0.0, [57, 64, 69, 73], 0.30), (2.75, [62, 66, 69, 74], 0.28), (5.6, [64, 68, 71, 76], 0.28), (7.05, [57, 64, 69, 73], 0.3),
              (9.15, [45, 52, 57, 60], 0.30), (12.75, [48, 55, 60, 64], 0.24), (19.15, [53, 57, 60, 65], 0.26), (22.1, [45, 52, 57, 60], 0.28),
              (28.85, [50, 57, 60, 65], 0.26), (34.85, [52, 56, 59, 64], 0.26), (37.6, [45, 52, 57, 60], 0.28), (44.3, [41, 48, 57, 60], 0.30),
              (47.2, [48, 55, 60, 64], 0.30), (51.7, [53, 60, 65, 69], 0.30), (56.56, [55, 62, 67, 71], 0.30), (63.5, [57, 64, 69, 73], 0.32),
              (69.65, [50, 57, 62, 66], 0.28), (76.6, [52, 59, 64, 68], 0.30), (79.05, [57, 64, 69, 73], 0.32), (85.9, [62, 69, 74, 78], 0.34),
              (91.3, [57, 64, 69, 73], 0.32), (CARD, [57, 64, 69, 73], 0.28)]
    for i, (t0, notes, v) in enumerate(chords):
        t1 = chords[i + 1][0] if i + 1 < len(chords) else DUR
        place(out, S2(I.pad([I.m2f(m) for m in notes], t1 - t0 + 1.2, vel=v, r=r, att=1.0, rel=1.4, warm=1400)), t0 - 0.2)
    def phrase(t0, notes, vel=0.42, step=0.55):
        for i, m in enumerate(notes):
            place(out, pan(I.pluck(I.m2f(m), vel=vel * (0.9 + 0.2 * r.random()), r=r, dur=2.0, bright=0.55), 0.25 * np.sin(i)), t0 + i * step)
    phrase(0.4, [69, 73, 76, 78, 76, 73, 71, 73, 76, 81], 0.4, 0.45)       # the dream motif
    phrase(9.6, [69, 67, 64, 62, 60], 0.3, 0.7)                             # it was a dream
    phrase(19.4, [65, 69, 72, 70, 69], 0.32, 0.5)                           # Charnley
    phrase(44.6, [60, 64, 67, 65, 64, 62], 0.3, 0.6)                        # anyone else would give up
    phrase(79.3, [69, 73, 76, 78, 76, 73, 71, 73, 76, 81], 0.42, 0.45)     # motif returns: real now
    phrase(91.6, [74, 78, 81, 83, 81, 78, 76, 81], 0.44, 0.5)
    for i, m in enumerate([81, 85, 88, 85, 83, 81, 76, 81, 85, 88]):
        place(out, pan(I.glock(I.m2f(m), vel=0.22, r=r, dur=1.4), 0.35 * np.sin(i)), CARD + 0.5 + i * 0.7)
    # the build: a pulse that climbs from "1962" to the cement
    tk = 47.4; bpm = 92
    while tk < 69.4:
        k = (tk - 47.4) / (69.4 - 47.4)
        place(out, S2(I.timpani(I.m2f(45 if tk < 63.5 else 40), vel=0.32 + 0.3 * k, r=r, dur=0.8)), tk)
        if tk > 51.7: place(out, S2(I.snare(0.12 + 0.18 * k, r=r, buzz=True)), tk + 30 / bpm)
        tk += 60 / bpm
    for t0 in (9.15, FAILX, REDO, EK, DO, TEEN, CLEAN, LANCET):
        place(out, S2(I.timpani(I.m2f(45), vel=0.8, r=r, dur=2.2)), t0)
    for t0, v in ((JAMA, 0.32), (79.05, 0.28), (CENTURY, 0.38)): place(out, S2(I.cymbal(v, r=r, dur=3.2, bright=0.6)), t0)
    # night: a slow clock
    for a, b in ((9.4, 12.6), (44.4, 47.1)):
        tk = a
        while tk < b: place(out, S2(I.glock(I.m2f(88), vel=0.08, r=r, dur=0.25)), tk); tk += 0.6
    ir = make_ir(2.4, 5)
    return out * 0.7 + convolve_st(out, ir)[:, :N] * 0.36

def rumble(r, dur, peak=0.5):
    t = tt(dur); x = lp(r.standard_normal(len(t)), 90, 2) * 3 + lp(r.standard_normal(len(t)), 300, 2) * 0.6
    return fades(x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 * peak, 0.05, 0.3)
def boom(r, big=1.0):
    t = tt(2.6)
    body = np.sin(2 * np.pi * 48 * t * np.exp(-t * 1.2)) * np.exp(-t / 0.35) * 1.2
    crack = bp(r.standard_normal(len(t)), 300, 5000, 2) * np.exp(-t / 0.05) * 0.9
    tail = lp(r.standard_normal(len(t)), 400, 2) * np.exp(-t / 0.9) * 1.4
    return (body + crack + tail) * 0.6 * big
def sizzle(r, dur, peak=0.12):
    t = tt(dur); x = hp(r.standard_normal(len(t)), 3500, 2) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.1 * t))) * peak
    return fades(x, 0.3, 0.4)
def hiss(r, dur=1.2):
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 2000, 9000, 2) * np.exp(-t / 0.4) * 0.5, 0.01, 0.2)
def rotor(r, dur, rate=7.0, peak=0.6):
    t = tt(dur); n = len(t); x = np.zeros(n)
    for k in np.arange(0, dur, 1 / rate):
        i = ns(k); m = min(n - i, ns(0.12))
        if m > 0: x[i:i + m] += lp(r.standard_normal(m), 260, 2) * np.exp(-np.arange(m) / SR / 0.03) * 2.2
    x += bp(r.standard_normal(n), 600, 2500, 2) * 0.15
    return fades(x * peak, 0.4, 0.6)
def siren(r, dur, peak=0.18):
    t = tt(dur); f = 760 + 340 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 0.9 * t)))
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    return fades(bp(x, 500, 3000, 2) * peak, 0.6, 0.8)
def beep(r, f=1000, dur=0.11):
    t = tt(dur); return fades(np.sin(2 * np.pi * f * t) * 0.25, 0.005, 0.02)
def wrapsound(r, dur):
    t = tt(dur); x = bp(r.standard_normal(len(t)), 500, 3000, 2) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 0.85 * t))) * 0.18
    return fades(x, 0.2, 0.3)
def tick(r, f=2600): t = tt(0.04); return bp(r.standard_normal(len(t)), f * 0.6, f * 2, 2) * np.exp(-t / 0.005) * 0.7
def ding(r):
    t = tt(1.4); return sum(a * np.sin(2 * np.pi * 1320 * k * t) * np.exp(-t / (0.5 / k)) for k, a in ((1, 0.5), (2.76, 0.2), (5.4, 0.1))) * 0.6
def pop(r):
    t = tt(0.12); return np.sin(2 * np.pi * (900 + 1400 * np.exp(-t * 40)) * t) * np.exp(-t / 0.03) * 0.5

def crash_glass(r):
    t = tt(1.2); x = sum(np.sin(2 * np.pi * f * t + r.random() * 6) * np.exp(-t / (0.05 + 0.3 * r.random())) for f in r.uniform(2500, 9000, 24)) * 0.06
    return x + hp(r.standard_normal(len(t)), 2000, 2) * np.exp(-t / 0.08) * 0.5
def scrape(r, dur):
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 1200, 4000, 2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 1.6 * t))) * 0.25, 0.1, 0.2)
def squelch(r):
    t = tt(0.5); return lp(r.standard_normal(len(t)), 600, 2) * np.exp(-t / 0.12) * 0.7

def sfx():
    r = rng(13); out = buf()
    P = lambda x, t0, g=1.0, p=0.0: place(out, pan(x * g, p) if np.ndim(x) == 1 else x * g, t0)
    for t0 in CUTS: P(G.whoosh(0.7, r, peak=0.16), t0 - 0.4)
    P(G.bird_chirps(9.1, r, density=0.5), 0.0, 0.55); P(G.breeze(9.1, r, level=0.5), 0.0, 0.5)
    for k in range(5): P(G.stroll_step(r), 3.0 + k * 0.5, 0.35, 0.2)
    P(G.babble(1.5, r, 160, 1.0), 5.6, 0.12)
    P(G.push_thump(r), 7.5, 0.6); P(G.push_thump(r), 8.4, 0.5)
    P(G.crickets(3.6, r), 9.15, 0.35)
    for k in range(3): P(G.boot(r, 0.4), 10.3 + k * 0.9, 0.3)                 # the stick
    P(G.oof(r, "oof"), 10.6, 0.25)
    for t0, f in zip(FAIL, (1500, 3500, 900)): P(G.clink(r, f, dur=0.2), t0, 0.7)
    P(crash_glass(r), FAIL[1] + 0.05, 0.6)
    P(scrape(r, 3.5), 39.4, 0.8)                                               # Teflon wearing
    P(squelch(r), 40.8, 0.4)
    P(G.clink(r, 2600, dur=0.2), CUP + 0.2, 0.8); P(G.clink(r, 3400, dur=0.15), HEAD + 0.2, 0.7)
    P(squelch(r), CEMENT + 0.5, 0.6); P(G.clink(r, 1800), JAMA, 0.6)
    P(rumble(r, 7.0, 0.08), CLEAN, 1.0)                                         # air handling
    P(G.breeze(6.0, r, level=0.3, bright=1600), CLEAN + 0.3, 0.5)
    tk = 70.0
    while tk < 79.0: P(beep(r), tk, 0.3, -0.4); tk += 0.85
    P(G.whoosh(1.2, r, peak=0.2, f_lo=1500, f_hi=300), INF + 0.4)
    P(G.bird_chirps(6.8, r, density=0.6), 79.05, 0.5)
    for k in range(12): P(G.stroll_step(r), 79.3 + k * 0.55, 0.3, 0.0)
    for t0 in (DAS, BEES, PACH): P(pop(r), t0, 0.6)
    P(ding(r), LANCET + 0.3, 0.5)
    P(G.applause(3.2, r, people=24), CENTURY, 0.25)
    P(G.bird_chirps(8.0, r, density=0.4), 91.3, 0.45)
    P(G.whoosh(0.9, r, peak=0.26), CARD - 0.3)
    P(pop(r), CARD + 0.25, 0.6); P(pop(r), CARD + 1.9, 0.4)
    P(tick(r, 3500), CLICK, 1.0); P(pop(r), CLICK + 0.04, 0.7)
    return out

def speech_env(v, thr_db=-42, att=0.07, rel=0.45):
    hop = ns(0.01)
    e = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, "same"))[::hop]
    on = (20 * np.log10(e + 1e-9) > thr_db).astype(float)
    out = np.zeros_like(on); y = 0.0
    for i, x in enumerate(on):
        k = 0.01 / (att if x > y else rel); y += (x - y) * min(1, k); out[i] = y
    return np.repeat(out, hop)[: len(v)]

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

def main():
    v, sr = read_wav(os.path.join(HERE, "../voice/voice_full.wav")); assert sr == SR
    v = st(v[0]); voice = np.zeros((2, N)); voice[:, : min(N, v.shape[1])] = v[:, :N]
    m, s = music(), sfx()
    vl = integrated(voice.mean(0))
    m *= dbg(vl - 11 - integrated(m.mean(0)))
    e = speech_env(voice[0]); e = np.pad(e, (0, N - len(e)))
    m *= dbg(-8 * e)[None, :]
    soft = lambda x, c: c * np.tanh(x / c)
    s = soft(s * dbg(vl + 2 - integrated(s.mean(0))) * dbg(-6), 0.6)
    mix = voice + soft(m + s, 0.7)
    mix = limiter(mix * dbg(-16.0 - integrated(mix.mean(0))), -1.0)
    print("voice", round(vl, 1), "mix I", round(integrated(mix.mean(0)), 1), "peak", round(20 * np.log10(np.abs(mix).max()), 2))
    write_wav(os.path.join(HERE, "../../public/charnley/mix.wav"), mix)

if __name__ == "__main__":
    main()
