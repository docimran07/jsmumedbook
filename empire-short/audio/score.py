# Soundtrack for "One Empire. Five Conflicts.": original synthesized score (D minor, 96 bpm, pizzicato ostinato,
# warm pad, timpani on section changes, glockenspiel motif) + synthesized SFX on every visual beat, ducked under the
# voice. Times mirror empire-short/src/videos/empire/story.ts (frames / 30). Output: mix.wav (48 kHz, exact length),
# stems music.wav / sfx.wav, and cues.md.
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, colored, smooth_noise, phase
import instruments as I
import sfx_gen as G

FPS = 30
TOTAL = 1806
DUR = TOTAL / FPS
F = lambda s: round(s * FPS) / FPS  # snap to frame times like story.ts F()

# ---------------- picture times (s) ----------------
FLASH = F(5.43)
CUTS = [F(13.05), F(39.7), F(45.62), F(47.66)]                       # hard cuts
XFADES = [F(15.8), F(27.25), F(35.7), F(42.83), F(51.0)]             # place changes
GLIDES = [F(7.75), F(10.0), F(11.45), F(12.5), F(18.6), F(22.6), F(24.5), F(31.0), F(32.9), F(40.95), F(48.5), F(54.0)]
PINS = [F(1.52), F(1.78), F(2.02), F(2.26), F(2.5)]
PENCIL = [(F(10.3), F(11.45)), (F(11.45) + 0.12, F(12.55))]
KASHMIR = F(13.1)
DOCS = [F(19.0), F(20.28), F(21.7)]
LEAVE, LEFT = F(24.15), F(26.05)
DURAND = (F(28.7), F(30.2))
PASHTUN, NEVER = F(31.15), F(33.2)
LINES0, LINEGAP = F(36.7), 9 / FPS
BERLIN, NOAFR = F(39.9), F(40.95)
SHOTS = [F(44.0), F(44.85)]
HANDOVER, TODAY, ARGUE = F(45.7), F(47.7), F(48.45)
GLOW, STARTING, CTA, SUB, CLICK = F(51.0), F(54.2), F(55.9), F(55.95), F(57.3)
SECTIONS = [0.0, FLASH, CUTS[0], XFADES[0], XFADES[1], XFADES[2], XFADES[3], XFADES[4], CTA]

N = ns(DUR)
def buf(): return np.zeros((2, N))

# ---------------- music ----------------
BPM = 96
BEAT = 60 / BPM
m2f = I.m2f
CH = {"Dm": [50, 53, 57], "Bb": [46, 50, 53], "F": [45, 48, 53], "C": [48, 52, 55], "Gm": [43, 50, 55], "A": [45, 49, 52]}
PROG = ["Dm", "Bb", "F", "C", "Dm", "Bb", "Gm", "A"]

def music():
    b = buf(); r = rng(11)
    # pad: one chord per bar (4 beats) all the way, softer in the hook, thinner in the takeaway
    bar = 4 * BEAT
    nb = int(DUR / bar) + 1
    for k in range(nb):
        t0 = k * bar
        ch = CH[PROG[k % len(PROG)]]
        v = 0.30 if t0 < FLASH else 0.22 if t0 < GLOW else 0.30
        p = I.pad([m2f(n) for n in ch] + [m2f(ch[0] - 12)], bar, v, r, att=0.25, rel=0.6)
        place(b, p, t0)
    # pizzicato ostinato in 8ths (root-fifth-octave-fifth), out for the takeaway breath, back for the end card
    for i in range(int(DUR / (BEAT / 2))):
        t0 = i * BEAT / 2
        if GLOW - 0.2 < t0 < CTA - 0.1 or t0 > DUR - 0.4: continue
        k = int(t0 / bar)
        root = CH[PROG[k % len(PROG)]][0] - 12
        n = root + [0, 7, 12, 7][i % 4]
        v = (0.55 if i % 2 == 0 else 0.38) * (0.7 if t0 < FLASH else 1.0)
        place(b, pan(I.pluck(m2f(n), v, r, dur=0.5, bright=0.35), -0.25 + 0.5 * (i % 2)), t0 + r.uniform(0, 0.006))
    # brushes on 2 and 4 after the hook
    for i in range(int(DUR / BEAT)):
        t0 = i * BEAT
        if t0 < FLASH or GLOW - 0.2 < t0 < CTA - 0.1 or t0 > DUR - 0.4: continue
        if i % 2 == 1: place(b, pan(I.brush(0.35, r), 0.2), t0)
    # timpani + soft cymbal on every section change; a roll into the flash
    for t0 in SECTIONS[1:]:
        place(b, I.timpani(m2f(38), 0.75, r), t0)
        place(b, pan(I.cymbal(0.18, r, dur=1.8, bright=0.6), 0.3), t0)
    place(b, I.timpani(m2f(38), 0.9, r), 0.12)
    place(b, I.snare_roll(FLASH - 0.9, FLASH, 0.1, 0.5, r), FLASH - 0.9) if False else None
    # glockenspiel: one rising note per pin (the five conflicts), and the motif on the end card
    for i, t0 in enumerate(PINS):
        place(b, pan(I.glock(m2f([74, 77, 81, 84, 86][i]), 0.55, r), -0.5 + 0.25 * i), t0)
    for i, (n, d) in enumerate([(74, 0), (77, 0.5), (81, 1.0), (79, 1.5), (77, 2.0), (81, 2.25), (86, 2.5)]):
        place(b, pan(I.glock(m2f(n), 0.5, r), 0.2), CTA + d)
    # takeaway: low reflective swell
    place(b, I.pad([m2f(n) for n in [38, 45, 50, 53, 57]], CTA - GLOW, 0.3, r, att=1.2, rel=0.8), GLOW)
    # final hit and ring-out, faded by the end of the last frame (the video loops)
    place(b, I.timpani(m2f(38), 0.6, r), DUR - 1.6)
    ir = make_ir(1.6, 3, hf=0.6)
    wet = convolve_st(b, ir)[:, :N]
    b = b + 0.22 * wet
    b[:, -ns(0.35):] *= np.linspace(1, 0, ns(0.35))[None, :]
    return b

# ---------------- SFX ----------------
def thunk(r, big=1.0):
    d = 0.35; t = tt(d)
    low = np.exp(-t / 0.06) * np.sin(phase(70 * (1 + 0.6 * np.exp(-t / 0.012))))
    tap = bp(r.standard_normal(len(t)), 800, 5000, 1) * np.exp(-t / 0.006) * 0.5
    return fades((low * 1.2 + tap) * big, 0.0, 0.05)

def scratch(dur, r, pitch=1.0):
    n = ns(dur); t = np.arange(n) / SR
    nz = bp(r.standard_normal(n), 1800 * pitch, 6500, 1)
    trem = 0.55 + 0.45 * np.abs(np.sin(phase(9 + 3 * smooth_noise(n, r, 0.8))))
    return fades(nz * trem * (0.6 + 0.4 * smooth_noise(n, r, 2.0)), 0.02, 0.05)

def zap(r, f0=2400):
    d = 0.4; t = tt(d)
    s = np.sin(phase(f0 * np.exp(-t / 0.12) + 300)) * np.exp(-t / 0.1)
    return fades(s * 0.5 + hp(r.standard_normal(len(t)), 5000) * np.exp(-t / 0.02) * 0.3, 0.0, 0.05)

def boom(r):
    d = 2.2; t = tt(d)
    body = np.sin(phase(48 * (1 + 0.8 * np.exp(-t / 0.05)))) * np.exp(-t / 0.35)
    crack = lp(r.standard_normal(len(t)), 2500, 2) * np.exp(-t / 0.05) * 1.4
    rumble = lp(r.standard_normal(len(t)), 180, 2) * np.exp(-t / 0.7) * 1.2
    return fades(body * 1.4 + crack + rumble, 0.0, 0.3)

def click(r):
    d = 0.06; t = tt(d)
    return bp(r.standard_normal(len(t)), 2000, 9000, 2) * np.exp(-t / 0.004)

def paper(r):
    d = 0.5; t = tt(d)
    flap = bp(r.standard_normal(len(t)), 600, 4000, 1) * np.exp(-((t - 0.15) / 0.08) ** 2) * 0.5
    return flap

def sfx():
    b = buf(); r = rng(23)
    P = lambda x, t, g=1.0, p=0.0: place(b, pan(x, p) if np.ndim(x) == 1 else x, t, dbg(g) if g <= 0 else g)
    # cuts and glides
    P(G.whoosh(0.9, r, peak=0.75, f_lo=300, f_hi=3000, tail=0.15), FLASH - 0.75, -6)
    P(thunk(r, 0.7), FLASH, -8)
    for t0 in XFADES: P(G.whoosh(0.7, r, peak=0.35, tail=0.25), t0 - 0.35, -13, r.uniform(-0.4, 0.4))
    for t0 in GLIDES: P(G.whoosh(0.6, r, peak=0.3, tail=0.2, f_hi=1600), t0 - 0.3, -19, r.uniform(-0.5, 0.5))
    for t0 in CUTS: P(thunk(r, 0.4), t0, -16)
    # five pins
    for i, t0 in enumerate(PINS):
        P(G.whoosh(0.22, r, peak=0.18, f_lo=900, f_hi=3500, tail=0.05), t0 - 0.2, -16, -0.5 + 0.25 * i)
        P(thunk(r), t0, -9, -0.5 + 0.25 * i)
        P(G.clink(r, 2600 + 300 * i), t0 + 0.005, -16, -0.5 + 0.25 * i)
    # the pencil draws Punjab, hops, draws Bengal; the Kashmir pin
    for a, z in PENCIL: P(scratch(z - a, r), a, -15, 0.1)
    P(thunk(r, 0.8), KASHMIR + 0.05, -10)
    # three documents slap down
    for i, t0 in enumerate(DOCS):
        P(paper(r), t0 - 0.2, -10, [0.4, 0.0, -0.4][i])
        P(G.push_thump(r), t0, -6, [0.4, 0.0, -0.4][i])
    # the official walks off: steps fading
    k, t0 = 0, LEAVE
    while t0 < LEFT + 0.6:
        g = -12 - 10 * (t0 - LEAVE) / (LEFT + 0.6 - LEAVE)
        P(G.stroll_step(r, 0.6), t0, g, -0.3 - 0.4 * (t0 - LEAVE) / 2.5)
        k += 1; t0 = LEAVE + k * 0.25
    # Durand: marker line, the split, the blinking dashes
    P(scratch(DURAND[1] - DURAND[0], r, 0.8), DURAND[0], -15)
    P(G.breeze(8.4, r, 0.8), F(27.25), -24)
    for k in range(5): P(click(r), NEVER + k * 16 / FPS, -22)
    # Africa: nine straight borders, one zap each
    for i in range(9): P(zap(r, 2000 + 140 * i), LINES0 + i * LINEGAP, -17, -0.6 + 0.15 * i)
    # Berlin: ruler slides over the map, a chair creak on "no Africans"
    P(scratch(1.3, r, 0.45), BERLIN, -20, 0.2)
    P(G.creak(0.45, r, 140, 210), NOAFR + 0.1, -16, 0.3)
    # Hong Kong: water, cannon, flags, the city
    P(G.water_bed(F(51.0) - F(42.83), r, 0.6), F(42.83), -22)
    for s0 in SHOTS:
        for k in range(3): P(boom(r), s0 + k * 2 / FPS, -7 - 2 * k, -0.4 + 0.3 * k)
    P(G.flag_flutter(F(47.66) - F(45.62), r), F(45.62), -20, 0.2)
    P(G.flag_flutter(F(47.66) - F(45.62), rng(4)), F(45.62), -21, -0.2)
    P(G.babble(F(51.0) - TODAY, r, 140, 1.0), TODAY, -27)
    # takeaway + end card
    P(G.whoosh(0.8, r, peak=0.5, tail=0.3, f_hi=2000), STARTING - 0.4, -18)
    P(G.whoosh(0.4, r, peak=0.15, f_lo=600, f_hi=3200, tail=0.12), CTA - 0.12, -12)
    P(thunk(r, 0.5), CTA + 0.08, -14)
    P(thunk(r, 0.4), SUB + 0.2, -16)
    P(click(r), CLICK - 0.02, -6, 0.3)
    P(I.glock(I.m2f(88), 0.6, r), CLICK + 0.02, -12, 0.35)
    P(I.glock(I.m2f(93), 0.5, r), CLICK + 0.14, -13, 0.35)
    return b

# ---------------- mix ----------------
def speech_env(v, thr_db=-38, att=0.07, rel=0.45):
    """1 where the voice speaks (smoothed), 0 in gaps"""
    hop = ns(0.01)
    e = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, "same"))[::hop]
    on = (20 * np.log10(e + 1e-9) > thr_db).astype(float)
    out = np.zeros_like(on); y = 0.0
    for i, x in enumerate(on):
        k = 0.01 / (att if x > y else rel)
        y += (x - y) * min(1, k); out[i] = y
    return np.repeat(out, hop)[: len(v)]

def main():
    (v, sr) = read_wav(os.environ.get("VOICE", os.path.join(HERE, "../voice/voice.wav")))
    assert sr == SR
    v = st(v[0])
    voice = np.zeros((2, N)); voice[:, : min(N, v.shape[1])] = v[:, :N]
    m, s = music(), sfx()
    # levels: music bed about 10 LU under the voice in the gaps, ducked a further 7 dB under speech
    # standard mix: voice unchanged, music bed +3 dB over a -10 LU bed (=-7 LU under the voice), SFX -6 dB
    m *= dbg(-18.2 - 10 + 3 - integrated(m.mean(0)))
    env = speech_env(voice[0]); env = np.pad(env, (0, N - len(env)))
    m *= dbg(-8 * env)[None, :]
    s = s * dbg(-6)
    soft = lambda x, c: c * np.tanh(x / c)
    s = soft(s, dbg(-6))
    bed = soft(m + s, dbg(-4))
    mix = voice + bed
    pk = np.max(np.abs(mix))
    if pk > dbg(-0.5):  # only if voice + bed still clip: pull the bed down where it collides, never the voice
        over = np.maximum(np.abs(mix).max(0) - dbg(-0.5), 0)
        g = np.clip(1 - over / (np.abs(bed).max(0) + 1e-9), 0, 1)
        g = np.minimum.accumulate(g[::-1])[::-1] if False else g
        bed *= g[None, :]; mix = voice + bed
    write_wav(os.path.join(HERE, "mix.wav"), mix)
    write_wav(os.path.join(HERE, "music.wav"), m); write_wav(os.path.join(HERE, "sfx.wav"), s)
    rows = [("voice", voice), ("music", m), ("sfx", s), ("mix", mix)]
    L = ["# Empire short sound cues", "", f"length {N / SR:.3f} s ({TOTAL} frames @ 30 fps)", ""]
    for n, x in rows: L.append(f"- {n}: integrated {integrated(x.mean(0)):.1f} LUFS, peak {20 * np.log10(np.max(np.abs(x)) + 1e-9):.1f} dBFS")
    L += ["", "Events (s): flash %.2f, pins %s, pencil %s, docs %s, leave %.2f-%.2f, cannon %s, click %.2f" % (FLASH, PINS, PENCIL, DOCS, LEAVE, LEFT, SHOTS, CLICK)]
    open(os.path.join(HERE, "cues.md"), "w").write("\n".join(L) + "\n")
    print("\n".join(L))

if __name__ == "__main__":
    main()
