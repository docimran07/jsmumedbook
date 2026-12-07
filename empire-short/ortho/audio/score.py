# Soundtrack for the orthopaedics reel: an original synthesized score (D minor, cinematic and respectful: string-like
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
TOTAL = round(121.0 * FPS); DUR = TOTAL / FPS
N = ns(DUR)
def buf(): return np.zeros((2, N))
S2 = lambda x: x if x.ndim == 2 else st(x)

# ---- picture times (s), from story.ts ----
XF = [9.0, 12.6, 28.4, 33.7, 44.1, 66.6, 74.7, 81.9, 95.2, 103.0, 109.6, 113.3]
WAR1 = (12.6, 28.4); CAMP = (33.7, 44.1); TRENCH = (44.1, 66.6); SPAIN = (66.6, 81.9); MODERN = (81.9, 103.0)
BLASTS = [F(44.6), F(46.3), F(47.6), F(50.2), F(52.9), F(55.6), F(82.3)]
STOP = F(20.15) + 8 / FPS; LIG = F(22.33) + 8 / FPS; FLEX = F(25.6); WRAP = (F(34.6), F(43.0))
SPLINT = F(58.38) - 34 / FPS; COUNT = (F(60.7), F(63.0)); DEBRIDE = F(71.64) + 1.0
HELI = (81.6, 84.2); SIREN = (95.0, 98.8); SUNRISE = 103.0; CARD = F(113.3); CLICK = F(118.0)
RUN = (5.9, 7.5); WALK = (4.6, 7.4)

def env(t, a, b, att=1.0, rel=1.0):
    e = np.clip((t - a) / att, 0, 1) * np.clip((b - t) / rel, 0, 1)
    return e * e * (3 - 2 * e)

def music():
    r = rng(5); out = buf(); t = np.arange(N) / SR
    # 1) string-like pads following the story's harmony (D minor -> Bb -> F -> A ... -> D major at sunrise)
    chords = [(0.0, [50, 57, 62, 65], 0.30), (9.0, [46, 53, 62, 65], 0.30), (12.6, [50, 57, 60, 65], 0.26),
              (28.4, [53, 60, 65, 69], 0.26), (33.7, [48, 55, 60, 64], 0.24), (44.1, [50, 56, 62, 65], 0.28),
              (59.8, [53, 57, 62, 65], 0.30), (66.6, [46, 53, 58, 62], 0.26), (74.7, [48, 55, 60, 63], 0.26),
              (81.9, [50, 57, 62, 65], 0.28), (88.3, [46, 53, 62, 65], 0.28), (95.2, [43, 50, 58, 62], 0.3),
              (103.0, [50, 57, 62, 66], 0.34), (109.6, [55, 59, 62, 67], 0.34), (113.3, [50, 57, 62, 66], 0.3)]
    for i, (t0, notes, v) in enumerate(chords):
        t1 = chords[i + 1][0] if i + 1 < len(chords) else DUR
        place(out, S2(I.pad([I.m2f(m) for m in notes], t1 - t0 + 1.2, vel=v, r=r, att=1.2, rel=1.4, warm=1300)), t0 - 0.2)
    # 2) the motif: a slow, singing pluck line (home, the close, the end card)
    motif = [62, 65, 69, 67, 65, 64, 62]
    def phrase(t0, notes, vel=0.42, step=0.62, oct=0):
        for i, m in enumerate(notes):
            place(out, pan(I.pluck(I.m2f(m + oct), vel=vel * (0.9 + 0.2 * r.random()), r=r, dur=2.0, bright=0.5), 0.25 * np.sin(i)), t0 + i * step)
    phrase(0.5, motif); phrase(28.6, [65, 69, 72, 70, 69, 67, 65], 0.36)
    phrase(103.4, [62, 66, 69, 71, 69, 66, 74], 0.45, 0.7); phrase(109.8, [67, 71, 74, 72, 71, 67], 0.42, 0.6)
    for i, m in enumerate([74, 78, 81, 78, 76, 74, 69, 74, 78, 81]):
        place(out, pan(I.glock(I.m2f(m), vel=0.22, r=r, dur=1.4), 0.35 * np.sin(i)), CARD + 0.5 + i * 0.7)
    # 3) military snare + timpani under the wars
    def march(a, b, vel=0.45, bpm=84):
        beat = 60 / bpm; k = 0; tk = a
        while tk < b - 0.2:
            place(out, S2(I.snare(vel * (1.0 if k % 4 == 0 else 0.6), r=r)), tk)
            if k % 4 == 3: place(out, S2(I.snare(vel * 0.4, r=r)), tk + beat / 2)
            if k % 4 == 0: place(out, S2(I.timpani(I.m2f(38), vel=vel * 1.3, r=r, dur=1.4)), tk)
            tk += beat; k += 1
    march(WAR1[0] + 0.3, 17.0, 0.35); march(CAMP[0] + 0.2, CAMP[1], 0.28, 96); march(TRENCH[0] + 0.1, 54.0, 0.42, 90)
    march(SPAIN[0] + 0.3, 72.0, 0.3, 80); march(MODERN[0], 88.0, 0.38, 100)
    # 4) trench heartbeat (femur: 80 % died) and the turn on the splint
    tk = 48.6
    while tk < 58.2:
        place(out, S2(I.timpani(I.m2f(34), vel=0.55, r=r, dur=0.6)), tk); place(out, S2(I.timpani(I.m2f(34), vel=0.35, r=r, dur=0.5)), tk + 0.24)
        tk += 0.92
    for t0 in (SPLINT + 0.45, 9.0, 66.6, 95.2):
        place(out, S2(I.timpani(I.m2f(38), vel=0.85, r=r, dur=2.4)), t0)
    place(out, S2(I.cymbal(0.35, r=r, dur=3.0, bright=0.6)), SPLINT + 0.45)
    place(out, S2(I.cymbal(0.3, r=r, dur=3.5, bright=0.5)), SUNRISE)
    # 5) night: soft clock-like pulse in theatre at 3 a.m.
    tk = 98.8
    while tk < 103.0: place(out, S2(I.glock(I.m2f(81), vel=0.1, r=r, dur=0.25)), tk); tk += 0.5
    ir = make_ir(2.6, 5)
    return out * 0.7 + convolve_st(out, ir)[:, :N] * 0.38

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

def sfx():
    r = rng(11); out = buf()
    P = lambda x, t0, g=1.0, p=0.0: place(out, pan(x * g, p) if np.ndim(x) == 1 else x * g, t0)
    for t0 in XF: P(G.whoosh(0.8, r, peak=0.22), t0 - 0.45)
    # home: evening birds, his steps, her running steps
    P(G.bird_chirps(9.0, r, density=0.4), 0.0, 0.5); P(G.breeze(9.0, r, level=0.5), 0.0, 0.6)
    for k in range(int((WALK[1] - WALK[0]) / 0.5)): P(G.stroll_step(r), WALK[0] + k * 0.5, 0.35, 0.3)
    for k in range(int((RUN[1] - RUN[0]) / 0.27)): P(G.stroll_step(r), RUN[0] + k * 0.27, 0.4, -0.3)
    # the tent: brazier crackle + boiling oil, quenched with a hiss when Pare stops it
    P(G.bubbles(STOP - 12.4, r, 9.0), 12.4, 0.7, 0.2); P(sizzle(r, STOP - 12.4), 12.4, 1.0, 0.2)
    P(hiss(r, 1.4), STOP, 0.9, 0.2)
    P(G.clink(r, 3200), LIG, 0.5); P(G.clink(r, 2600), LIG + 0.5, 0.4)
    for k in range(4): P(G.clink(r, 1500 + 300 * k, dur=0.1), FLEX + 0.12 * k, 0.6, -0.3)
    for k in range(4): P(G.clink(r, 1800 + 250 * k, dur=0.1), FLEX + 0.9 + 0.12 * k, 0.5, -0.3)
    # 1851 camp: plaster bandage wraps
    P(wrapsound(r, WRAP[1] - WRAP[0]), WRAP[0], 1.0, 0.1); P(G.breeze(10.4, r, level=0.4), CAMP[0], 0.5)
    # the trench: shells, distant rumble, splint clank, counter ticks
    P(rumble(r, TRENCH[1] - TRENCH[0], 0.2), TRENCH[0], 1.0)
    for i, b in enumerate(BLASTS[:-1]): P(boom(r, 0.9 + 0.2 * (i % 2)), b, 0.9, (i % 3 - 1) * 0.4)
    for k in range(9): P(G.boot(r, 0.6), 44.3 + k * 0.48, 0.3)
    P(G.clink(r, 1400, dur=0.2), SPLINT + 0.45, 0.9); P(G.clink(r, 2100, dur=0.15), SPLINT + 0.55, 0.6)
    n = 12
    for k in range(n): P(tick(r), COUNT[0] + k * (COUNT[1] - COUNT[0]) / n, 0.6)
    P(ding(r), COUNT[1], 0.7)
    # Spain: field-hospital instruments
    P(G.clink(r, 3000), 68.6, 0.4); P(G.clink(r, 2400), 70.2, 0.4); P(G.clink(r, 2800), DEBRIDE, 0.4)
    # modern: blast + helicopter
    P(boom(r, 1.2), BLASTS[-1], 1.0); P(rotor(r, HELI[1] - HELI[0] + 1.0), HELI[0], 1.0)
    # theatre: monitor beeps
    for a, b in ((9.0, 12.6), (28.4, 33.7), (84.0, 95.2), (98.6, 103.0)):
        tk = a + 0.2
        while tk < b - 0.2: P(beep(r), tk, 0.35, -0.4); tk += 0.83
    # Pakistan at night: siren, a gust on the flag
    P(siren(r, SIREN[1] - SIREN[0]), SIREN[0], 1.0, 0.3); P(G.flag_flutter(3.4, r), 95.2, 0.4)
    # sunrise: birds
    P(G.bird_chirps(10.3, r, density=0.6), SUNRISE, 0.6); P(G.breeze(10.3, r, level=0.5), SUNRISE, 0.5)
    # end card
    P(G.whoosh(0.9, r, peak=0.28), CARD - 0.3)
    P(pop(r), CARD + 0.25, 0.6); P(pop(r), 115.2, 0.4)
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
    write_wav(os.path.join(HERE, "mix.wav"), mix)

if __name__ == "__main__":
    main()
