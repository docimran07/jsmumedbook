# Soundtrack for the bronze-jar reel: original synthesized score (D minor pentatonic, slow, mysterious: drone, plucked
# zither motif, war drums, night tension, clockwork pulse, warm close) + synthesized SFX on every visual beat, ducked
# under the voice. Times mirror empire-short/src/videos/jar/story.ts (frames / 30). Output: mix.wav (48 kHz, exact length).
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, colored, smooth_noise
import instruments as I

FPS = 30
F = lambda s: round(s * FPS) / FPS
TOTAL = round(114.0 * FPS); DUR = TOTAL / FPS
N = ns(DUR)
def buf(): return np.zeros((2, N))
fr = lambda k: k / FPS  # frame -> s

# ---- picture times (s), from story.ts ----
XF = [F(13.2), F(46.9), F(75.4), F(88.0), F(93.0), F(99.65)]
CUTS = [F(3.7), F(5.9), F(9.9), F(23.25), F(26.7), F(29.35), F(31.65), F(33.15), F(36.85), F(43.0), F(53.15), F(59.1), F(63.35), F(71.15), F(51.6)]
PLACE = F(1.0)
FALL = 14 / FPS
DAYDROP = F(30.62)
NIGHT = [F(54.35), F(55.72)] + [F(56.9) + d / FPS for d in (0, 5, 9, 14, 18, 23)]
MECHDROP, SHAKE, STRIKE, JAW = F(86.3), F(82.28), F(84.1), F(85.6)
SILENCE = (70.9, 71.4); RUINS = F(71.4)
ARMY = F(23.25); EXILE = F(43.18); DRAG = (F(47.1), F(51.4)); RUN = (F(59.23), F(63.2)); SENDBACK = F(67.95)
FAR = F(88.0); CARD = F(99.65); CLICK = F(111.3)
SCALE = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72, 74]  # D F G A C pentatonic (midi)

def env_seg(n, a, b, att=1.0, rel=1.5):
    t = np.arange(n) / SR; e = np.clip((t - a) / att, 0, 1) * np.clip((b - t) / rel, 0, 1)
    return e * e * (3 - 2 * e)

def music():
    r = rng(3); out = buf()
    # 1) drone: D + A, swelling, absent in the silence and during the end card fade-in
    for f0, g in ((73.42, 0.5), (110.0, 0.32), (146.8, 0.18)):
        x = I.pad([f0], DUR, vel=g, r=r, att=2.0, rel=2.0, warm=500)
        out += st(x)[:, :N] if st(x).shape[1] >= N else np.pad(st(x), ((0, 0), (0, N - st(x).shape[1])))
    t = np.arange(N) / SR
    dr = 0.55 + 0.45 * np.clip((t - 53) / 4, 0, 1) * (t < 71)  # louder at night
    dr *= np.where((t > SILENCE[0] - 0.05) & (t < RUINS + 1.2), 0, 1) * 1.0
    dr = np.convolve(dr, np.ones(ns(0.08)) / ns(0.08), "same")
    out *= dr[None, :]
    # 2) zither motif: sparse pentatonic plucks, phrase every ~4 s in the calm sections
    motif = [7, 6, 4, 5, 4, 2, 3]
    def phrase(t0, root=0, vel=0.55, step=0.42, p=0.0):
        nonlocal out
        for i, k in enumerate(motif):
            m = SCALE[min(len(SCALE) - 1, k + root)]
            place(out, pan(I.pluck(I.m2f(m), vel=vel * (0.85 + 0.3 * r.random()), r=r, dur=1.6, bright=0.65), p + 0.3 * np.sin(i)), t0 + i * step + 0.02 * r.random())
    for t0 in (0.4, 13.4, 17.6, 33.4, 37.2, 41.0, 47.2, 50.6):
        phrase(t0, root=0 if t0 < 30 else -1, vel=0.5)
    for t0 in (93.2, 96.6):
        phrase(t0, root=1, vel=0.45, step=0.55)
    # 3) war drums under the army + low hits on hard cuts into big beats
    for k in range(10):
        place(out, st(I.timpani(55 if k % 4 else 49, vel=0.75 if k % 4 == 0 else 0.5, r=r, dur=1.4)), ARMY + 0.1 + k * 0.36)
    for t0 in (F(9.9), F(36.85), EXILE, F(53.15), F(59.1), RUINS):
        place(out, st(I.timpani(46, vel=0.9, r=r, dur=2.6)), t0)
    # 4) night tension: heartbeat pulse speeding up 53 -> 70.9, high tremolo string-ish pad
    tt0, k = 53.2, 0
    while tt0 < SILENCE[0] - 0.3:
        gap = 0.95 - 0.5 * (tt0 - 53.2) / 17.7
        place(out, st(I.timpani(41, vel=0.55, r=r, dur=0.6)), tt0); place(out, st(I.timpani(41, vel=0.35, r=r, dur=0.5)), tt0 + 0.22)
        tt0 += gap; k += 1
    trem = I.pad([I.m2f(74), I.m2f(77)], 17.5, vel=0.18, r=r, att=3.0, rel=0.05, warm=2500, trem=lambda t: 0.6 + 0.4 * np.sin(2 * np.pi * 7.0 * t))
    place(out, st(trem), 53.4)
    # 5) clockwork pulse under the cut-away (75.6 -> strike), then hit
    tk = 75.8
    while tk < STRIKE:
        place(out, st(I.glock(I.m2f(86 if int((tk - 75.8) / 0.5) % 2 else 81), vel=0.18, r=r, dur=0.3)), tk); tk += 0.5
    # 6) close: warm D minor -> F major pad under the reflection, bright plucks over the end card
    place(out, st(I.pad([I.m2f(50), I.m2f(57), I.m2f(62), I.m2f(65)], 7.0, vel=0.35, r=r, att=1.5, rel=1.5, warm=1400)), 92.6)
    place(out, st(I.pad([I.m2f(53), I.m2f(60), I.m2f(65), I.m2f(69)], 14.5, vel=0.32, r=r, att=1.2, rel=2.5, warm=1600)), CARD - 0.2)
    for i, k2 in enumerate([4, 5, 7, 8, 7, 5, 4, 5, 7, 9, 8, 7]):
        place(out, pan(I.pluck(I.m2f(SCALE[k2] + 12), vel=0.35, r=r, dur=1.4, bright=0.7), 0.4 * np.sin(i)), CARD + 0.6 + i * 0.9)
    ir = make_ir(2.4, 5)
    return out * 0.7 + convolve_st(out, ir)[:, :N] * 0.35

# ---------------- SFX ----------------
def clang(r, big=1.0, f0=None):
    """bronze ball into a bronze frog: inharmonic bell partials + strike click"""
    f0 = f0 or (330 + 40 * r.random())
    t = tt(3.2 * big); x = np.zeros_like(t)
    for k, (ratio, a, tau) in enumerate(((1.0, 1.0, 1.4), (2.32, 0.6, 0.9), (4.25, 0.4, 0.5), (6.63, 0.25, 0.3), (9.38, 0.15, 0.18), (0.5, 0.5, 1.8))):
        x += a * np.sin(2 * np.pi * f0 * ratio * t * (1 + 0.0015 * np.sin(2 * np.pi * 3 * t))) * np.exp(-t / (tau * big))
    x += bp(r.standard_normal(len(t)), 2500, 9000, 2) * np.exp(-t / 0.006) * 1.2
    return fades(x * 0.5, 0.0, 0.2)
def click(r, f=3000):
    t = tt(0.06); return bp(r.standard_normal(len(t)), f * 0.6, f * 2.5, 2) * np.exp(-t / 0.006)
def creak(r, dur=0.25):
    t = tt(dur); f = 180 + 60 * t / dur
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3
    return fades(bp(s, 400, 3000, 2) * np.sin(np.pi * t / dur) * 0.6, 0.005, 0.02)
def rumble(r, dur, peak=0.5):
    t = tt(dur); x = lp(r.standard_normal(len(t)), 90, 2) * 3 + lp(r.standard_normal(len(t)), 300, 2) * 0.6
    return fades(x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 * peak, 0.05, 0.3)
def thud(r, big=1.0):
    t = tt(0.6); return (np.sin(2 * np.pi * 70 * t * np.exp(-t * 3)) * np.exp(-t / 0.12) + lp(r.standard_normal(len(t)), 500, 2) * np.exp(-t / 0.05)) * 0.8 * big
def whoosh(r, dur=0.6, lo=400, hi=2500, peak=0.35):
    t = tt(dur); x = bp(r.standard_normal(len(t)), lo, hi, 2) * np.sin(np.pi * t / dur) ** 2 * peak
    return fades(x, 0.01, 0.05)
def step(r): t = tt(0.12); return lp(r.standard_normal(len(t)), 900, 2) * np.exp(-t / 0.025) * 0.7
def scrape(r, dur):
    t = tt(dur); x = bp(r.standard_normal(len(t)), 300, 1800, 2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 0.75 * t))) * 0.25
    return fades(x, 0.2, 0.3)
def crickets(r, dur):
    t = tt(dur); out = np.zeros_like(t)
    for c in range(3):
        f = 4200 + c * 450; rate = 2.2 + c * 0.7
        gate = (np.sin(2 * np.pi * rate * t + c) > 0.6).astype(float) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * t))
        out += np.sin(2 * np.pi * f * t) * lp(gate, 120, 1) * 0.06
    return out
def wind(r, dur, peak=0.12):
    t = tt(dur); g = 0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t)
    return fades(bp(r.standard_normal(len(t)), 250, 1200, 2) * g * peak, 1.0, 1.0)
def pop(r):
    t = tt(0.12); return np.sin(2 * np.pi * (900 + 1400 * np.exp(-t * 40)) * t) * np.exp(-t / 0.03) * 0.5

def sfx():
    r = rng(9); out = buf()
    P = lambda x, t0, g=1.0, p=0.0: place(out, pan(x * g, p), t0)
    P(click(r, 2500), PLACE + 0.02, 0.8)                                   # ball set into the jaw
    P(clang(r, 0.6, 520), PLACE + 0.04, 0.35)
    for t0 in XF: P(whoosh(r, 0.8, 300, 1800, 0.25), t0 - 0.4)
    P(creak(r), DAYDROP - 5 / FPS, 0.8, 0.2); P(clang(r, 1.3), DAYDROP + FALL, 1.0, 0.1)  # one ball
    P(thud(r), EXILE + 0.75, 0.9); P(thud(r, 1.4), EXILE + 0.3, 0.6, -0.4)  # thrown out, jar dumped
    P(scrape(r, DRAG[1] - DRAG[0]), DRAG[0], 1.0, 0.2)
    P(wind(r, 18.0), 53.0, 1.0); P(crickets(r, 17.6), 53.2, 1.0)
    for i, t0 in enumerate(NIGHT):                                          # one, two ... all eight
        P(creak(r, 0.18), t0 - 5 / FPS, 0.5, (i % 3 - 1) * 0.4)
        P(clang(r, 1.4 if i < 2 else 1.0, 300 + 35 * i), t0 + FALL, 1.0 if i < 2 else 0.8, (i % 3 - 1) * 0.5)
    for k in range(int((RUN[1] - RUN[0]) / 0.21)): P(step(r), RUN[0] + k * 0.21, 0.6, 0.1 * np.sin(k))
    P(thud(r, 0.7), 62.0, 0.5); P(thud(r, 0.7), 62.35, 0.5)                 # fists on the gate
    for k in range(10): P(step(r), SENDBACK + 0.3 + k * 0.45, 0.35)
    P(rumble(r, 6.0, 0.35), RUINS + 0.05, 1.0); P(wind(r, 4.2, 0.1), RUINS, 1.0)  # dust settling
    P(rumble(r, 3.2, 0.6), SHAKE, 1.0)                                      # the far tremor reaches the jar
    P(click(r, 1800), STRIKE, 1.0); P(clang(r, 0.4, 900), STRIKE + 0.01, 0.35)
    P(creak(r, 0.3), JAW - 0.1, 0.9); P(clang(r, 1.3), MECHDROP + FALL, 1.0)
    P(rumble(r, 5.0, 0.55), FAR - 0.2, 1.0)                                 # the quake travels
    P(whoosh(r, 0.9, 500, 3000, 0.3), CARD - 0.3)
    P(pop(r), CARD + 0.2, 0.6); P(pop(r), CLICK - 3.4, 0.4)                # picture + button pop in
    P(click(r, 3500), CLICK, 1.0); P(pop(r), CLICK + 0.04, 0.7)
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
    env = speech_env(voice[0]); env = np.pad(env, (0, N - len(env)))
    m *= dbg(-8 * env)[None, :]
    soft = lambda x, c: c * np.tanh(x / c)
    s = soft(s * dbg(vl + 2 - integrated(s.mean(0))) * dbg(-6), 0.6)
    mix = voice + soft(m + s, 0.7)
    mix = limiter(mix * dbg(-16.0 - integrated(mix.mean(0))), -1.0)
    print("voice", round(vl, 1), "mix I", round(integrated(mix.mean(0)), 1), "peak", round(20 * np.log10(np.abs(mix).max()), 2))
    write_wav(os.path.join(HERE, "mix.wav"), mix)

if __name__ == "__main__":
    main()
