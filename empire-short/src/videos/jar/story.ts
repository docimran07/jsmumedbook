// Timeline of "Agar Yeh Ball Gir Jaye..." (the bronze jar that warned an empire): shots timed to the voice
// (jar/voice/phrases.json: script phrases aligned to the voice's pauses), cameras, lens blur and on-screen text.
export type V3 = [number, number, number];
export const FPS = 30;
export const F = (s: number) => Math.round(s * FPS);
export const TOTAL = F(114.0);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const pop = (u: number) => { const x = clamp01(u); return x < 0.6 ? easeOut(x / 0.6) * 1.12 : 1.12 - 0.12 * smooth((x - 0.6) / 0.4); };

// ---------------- layout ----------------
export const JAR: V3 = [0, 0.22, -4];        // jar group origin (top of its stone plinth) in the palace courtyard
export const THRONE: V3 = [0, 1.8, -16];     // emperor's seat on the hall terrace
export const TABLE: V3 = [1.75, 1.8, -15.4]; // side table with the wine cup
export const GATE_Z = 90;                    // city wall (gate at x = 0)
export const HILL: V3 = [30, 0, 140];        // hill outside the walls (centre of the mound)
export const HILL_R = 34, HILL_H = 10;
export const hillY = (x: number, z: number) => { const d = Math.hypot(x - HILL[0], z - HILL[2]) / HILL_R; return d >= 1 ? 0 : HILL_H * (1 - d * d) ** 1.6; };
export const TOP: V3 = [30, hillY(30, 138), 138]; // the inventor's spot on the hilltop (jar beside the hut)
/** the path from the road up to the hilltop, u 0..1 (ground height included) */
export const pathAt = (u: number): V3 => {
  const k = clamp01(u), x = 12 + (TOP[0] - 1 - 12) * k, z = 114 + (TOP[2] - 0.5 - 114) * k + 4 * Math.sin(k * 3);
  return [x, hillY(x, z), z];
};
export const MECH: V3 = [600, 0.22, 0];      // cut-away jar set
export const QUAKE: V3 = [-430, 0, -260];    // far-away epicentre (in the western mountains)

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "studio";
export type ShotDef = { id: number; a: number; b: number; light: Light; fog?: [number, number] };
const S = (id: number, a: number, b: number, light: Light, fog?: [number, number]): ShotDef => ({ id, a: F(a), b: F(b), light, fog });
export const SHOTS: ShotDef[] = [
  S(1, 0, 3.7, "day", [30, 260]),        // hook: dragon holds the ball
  S(2, 3.7, 5.9, "day"),                 // the emperor
  S(3, 5.9, 9.9, "day"),                 // the inventor's warning
  S(4, 9.9, 13.2, "day"),                // the court laughs
  S(5, 13.2, 23.25, "day"),              // the jar: 8 dragons, 8 frogs
  S(6, 23.25, 26.7, "day", [60, 420]),   // the biggest army in the world
  S(7, 26.7, 29.35, "day"),              // why run from a jar?
  S(8, 29.35, 31.65, "day"),             // one ball falls
  S(9, 31.65, 33.15, "day"),             // ... nothing happens
  S(10, 33.15, 36.85, "day"),            // the still wine cup
  S(11, 36.85, 43.0, "day"),             // "the world's most expensive toy"
  S(12, 43.0, 46.9, "day", [40, 360]),   // thrown out of the city
  S(13, 46.9, 53.15, "golden", [60, 420]), // dragging the jar up the hill, living there
  S(14, 53.15, 59.1, "night", [20, 240]),  // one ball, two, all eight
  S(15, 59.1, 63.35, "night", [20, 240]),  // running to the gates
  S(16, 63.35, 71.15, "night", [20, 240]), // the guards laugh
  S(17, 71.15, 75.4, "golden", [50, 420]), // next morning: ruins
  S(18, 75.4, 88.0, "studio", [40, 200]),  // inside the jar: the pendulum
  S(19, 88.0, 93.0, "day", [200, 1100]),   // the tremor came from far away
  S(20, 93.0, 99.65, "golden", [60, 420]), // the quiet warning
  S(21, 99.65, 114.0, "golden"),           // end card (no 3D)
];
export const XFADE: Record<number, number> = { 5: 10, 13: 12, 18: 10, 19: 8, 20: 12, 21: 14 };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const END_CARD = F(99.65);

// ---------------- story beats ----------------
export const BEAT = {
  place: F(1.0),                 // the ball goes into the dragon's mouth
  warn: F(6.0), bhaag: F(8.4),
  laugh1: F(10.1),
  frogs: F(18.31),
  army: F(23.5), smug: F(27.6),
  dayDrop: F(30.62),            // release; lands ~0.45 s later on "giri"
  nothing: F(31.88),
  laugh2: F(37.0), toy: F(39.47), pointOut: F(41.5),
  exile: F(43.18),
  drag: F(47.1), live: F(51.77),
  night1: F(54.35), night2: F(55.72), nightAll: F(56.9),
  run: F(59.23), shout: F(61.18), mock: F(63.45), hungry: F(65.48), sendBack: F(67.95),
  ruins: F(71.4),
  pendulum: F(75.59), rods: F(79.47), shake: F(82.28), strike: F(84.1), jaw: F(85.6), mechDrop: F(86.3),
  far: F(88.23), signal: F(90.19),
  cta: F(99.78), follow: F(109.97), click: F(111.3),
};
/** ball drops: dragon index -> release frame, per scene */
export const DROPS = {
  day: { 1: BEAT.dayDrop } as Record<number, number>,
  night: { 5: BEAT.night1, 1: BEAT.night2, 0: BEAT.nightAll, 3: BEAT.nightAll + 5, 6: BEAT.nightAll + 9, 2: BEAT.nightAll + 14, 7: BEAT.nightAll + 18, 4: BEAT.nightAll + 23 } as Record<number, number>,
  mech: { 0: BEAT.mechDrop } as Record<number, number>,
};
export const FALL_F = 14; // frames from release to landing in the frog's mouth

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: Shot };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mixc = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s), last = keys[0].f;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], d = k.dur ?? 24, start = k.cut ? k.f : k.f - d / 2;
    if (f < start) break;
    cur = k.cut ? full(k.s) : mixc(cur, full(k.s), glide((f - start) / d));
    last = k.cut ? k.f : k.f + d / 2;
  }
  return { cam: cur, since: Math.max(0, f - last) };
};
const creep = (c: Cam, n: number, rate: number): Cam => {
  const k = Math.max(0.5, 1 - rate * n);
  return { ...c, pos: c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * k) as V3 };
};
const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
/** dragon k: heads point outward at angle k * 45 deg (k = 0 faces +z, k = 2 faces +x) */
export const dirOf = (k: number): [number, number] => [Math.sin((k * Math.PI) / 4), Math.cos((k * Math.PI) / 4)];
export const R_BALL = 1.5, Y_BALL = 1.6, Y_FROG = 0.5;
export const ballAt = (base: V3, k: number): V3 => { const [sx, cz] = dirOf(k); return [base[0] + sx * R_BALL, base[1] + Y_BALL, base[2] + cz * R_BALL]; };
const ring = (c: V3, r: number, y: number, deg: number): V3 => [c[0] + r * Math.sin((deg * Math.PI) / 180), c[1] + y, c[2] + r * Math.cos((deg * Math.PI) / 180)];
const b0 = ballAt(JAR, 0), b1 = ballAt(JAR, 1);
const TP = TOP;

const CAMS: Record<number, { keys: Key[]; rate: number }> = {
  1: { rate: 0.004, keys: [
    { f: 0, s: { pos: add(b0, 1.15, 0.4, 2.0), look: add(b0, 0, -0.08, 0), fov: 36, roll: -0.04 } },
    { f: F(2.2), dur: 50, s: { pos: add(b0, 0.75, 0.28, 1.45), look: add(b0, 0, -0.04, 0), fov: 34, roll: 0.02 } },
  ] },
  2: { rate: 0.0025, keys: [{ f: F(3.7), s: { pos: [0.9, 2.15, -9.6], look: [0, 3.05, -16], fov: 34, roll: 0.03 } }] },
  3: { rate: 0.003, keys: [
    { f: F(5.9), s: { pos: [4.3, 1.75, -3.6], look: [2.5, 1.45, -7.4], fov: 38 } },
    { f: F(8.4), dur: 20, s: { pos: [3.6, 1.7, -5.0], look: [2.45, 1.55, -7.5], fov: 36, roll: -0.04 } },
  ] },
  4: { rate: 0.0022, keys: [{ f: F(9.9), s: { pos: [6.0, 4.4, 9.5], look: [0.4, 2.0, -8.0], fov: 46, roll: 0.02 } }] },
  5: { rate: 0.0012, keys: [
    { f: F(13.2), s: { pos: ring(JAR, 7.2, 2.6, 30), look: add(JAR, 0, 1.25, 0), fov: 40 } },
    { f: F(15.8), dur: 120, s: { pos: ring(JAR, 6.2, 2.0, -35), look: add(JAR, 0, 1.2, 0), fov: 40, roll: 0.03 } },
    { f: F(18.31), dur: 40, s: { pos: add(b1, 2.1, 0.15, 2.0), look: add(b1, 0, -0.5, 0), fov: 36, roll: 0 } },
    { f: F(21.2), dur: 40, s: { pos: ring(JAR, 5.6, 1.9, 60), look: add(JAR, 0, 1.25, 0), fov: 40, roll: -0.02 } },
  ] },
  6: { rate: 0.0018, keys: [{ f: F(23.25), s: { pos: [-21, 9.5, -19], look: [3, 0.5, 11], fov: 46, roll: 0.02 } }] },
  7: { rate: 0.0035, keys: [{ f: F(26.7), s: { pos: [0.55, 3.35, -12.9], look: [0, 3.15, -16], fov: 32, roll: -0.03 } }] },
  8: { rate: 0.004, keys: [{ f: F(29.35), s: { pos: add(b1, 2.3, 0.05, 1.35), look: add(b1, 0, -0.5, 0), fov: 38, roll: 0.04 } }] },
  9: { rate: 0.0015, keys: [{ f: F(31.65), s: { pos: [-6.0, 4.0, 9.0], look: [0.0, 1.9, -8.0], fov: 46 } }] },
  10: { rate: 0.0042, keys: [{ f: F(33.15), s: { pos: add(TABLE, 0.5, 1.5, 0.75), look: add(TABLE, 0.05, 0.88, 0.02), fov: 30, roll: 0.02 } }] },
  11: { rate: 0.002, keys: [
    { f: F(36.85), s: { pos: [-1.3, 4.8, 3.8], look: [0, 2.4, -14], fov: 46, roll: -0.02 } },
    { f: F(39.47), dur: 36, s: { pos: [-2.2, 2.9, -6.8], look: [0, 3.0, -15.5], fov: 38, roll: 0.03 } },
  ] },
  12: { rate: 0.002, keys: [{ f: F(43.0), s: { pos: [1.0, 2.6, GATE_Z + 16], look: [-0.4, 2.2, GATE_Z + 2], fov: 44, roll: 0.02 } }] },
  13: { rate: 0.0018, keys: [
    { f: F(46.9), s: { pos: [1, 4.5, 124], look: [22, 6, 131], fov: 44 } },
    { f: F(51.6), cut: true, s: { pos: add(TP, 7, 3.2, 12), look: add(TP, -2, 0.8, -4), fov: 44, roll: 0.02 } },
  ] },
  14: { rate: 0.003, keys: [
    { f: F(53.15), s: { pos: add(TP, 3.6, 1.6, 3.4), look: add(TP, -0.2, 1.0, -1.6), fov: 38 } },
    { f: F(56.6), dur: 26, s: { pos: add(TP, 2.6, 1.9, 4.6), look: add(TP, -0.6, 1.1, -1.4), fov: 42, roll: 0.04 } },
  ] },
  15: { rate: 0.0025, keys: [{ f: F(59.1), s: { pos: [1.8, 4.2, GATE_Z - 1.5], look: [0, 1.4, GATE_Z + 14], fov: 40, roll: -0.03 } }] },
  16: { rate: 0.002, keys: [
    { f: F(63.35), s: { pos: [1.6, 1.8, GATE_Z + 15], look: [0.3, 2.4, GATE_Z + 1.5], fov: 44, roll: 0.03 } },
    { f: F(67.95), dur: 40, s: { pos: [2.6, 2.2, GATE_Z + 19], look: [0.6, 2.0, GATE_Z + 5], fov: 44, roll: 0 } },
  ] },
  17: { rate: 0.0016, keys: [{ f: F(71.15), s: { pos: [15, 7.5, 13], look: [0, 3.0, -15], fov: 46, roll: 0.02 } }] },
  18: { rate: 0.0012, keys: [
    { f: F(75.4), s: { pos: add(MECH, 0.0, 2.9, 6.6), look: add(MECH, 0, 1.2, 0), fov: 36 } },
    { f: F(79.3), dur: 90, s: { pos: add(MECH, 3.4, 2.6, 6.2), look: add(MECH, 0, 1.4, 0), fov: 36, roll: 0.03 } },
    { f: F(84.6), dur: 30, s: { pos: add(MECH, 1.3, 1.85, 3.1), look: add(MECH, 0, 1.15, 1.2), fov: 38, roll: 0 } },
  ] },
  19: { rate: 0.0008, keys: [
    { f: F(88.0), s: { pos: [160, 150, 330], look: [-140, 0, -40], fov: 50 } },
    { f: F(91.5), dur: 60, s: { pos: [120, 110, 300], look: [-60, 0, 40], fov: 50 } },
  ] },
  20: { rate: 0.0018, keys: [{ f: F(93.0), s: { pos: add(TP, 7.5, 2.6, 9.5), look: add(TP, -5, 0.6, -12), fov: 42, roll: 0.02 } }] },
  21: { rate: 0.001, keys: [{ f: F(99.65), s: { pos: add(TP, 7.5, 2.6, 9.5), look: add(TP, -5, 0.6, -12), fov: 42 } }] },
};
export const KICKS: { f: number; amp: number }[] = [
  { f: BEAT.dayDrop + FALL_F, amp: 0.012 },
  { f: BEAT.night1 + FALL_F, amp: 0.012 }, { f: BEAT.night2 + FALL_F, amp: 0.012 },
  ...[0, 5, 9, 14, 18, 23].map((d) => ({ f: BEAT.nightAll + d + FALL_F, amp: 0.009 })),
  { f: BEAT.ruins, amp: 0.006 },
  ...[0, 3, 6, 9, 12, 15].map((d) => ({ f: BEAT.shake + d, amp: 0.008 })),
  { f: BEAT.mechDrop + FALL_F, amp: 0.012 },
];
/** shot 13 before the cut: the camera walks beside the inventor (left of the path, he moves screen-right) */
export const dragU = (f: number) => clamp01((f - F(46.9)) / (BEAT.live - 10 - F(46.9)));
const dragCam = (f: number): Cam => {
  const u = Math.min(dragU(f), 0.72), a = pathAt(u + 0.02), b = pathAt(u + 0.06), dx = b[0] - a[0], dz = b[2] - a[2], n = Math.hypot(dx, dz) || 1;
  const px = -dz / n, pz = dx / n; // left of the direction of travel
  const pos: V3 = [a[0] + px * 9.5, 0, a[2] + pz * 9.5];
  pos[1] = hillY(pos[0], pos[2]) + 2.6;
  return { pos, look: [a[0], a[1] + 1.1, a[2]], fov: 44, roll: 0.02 };
};
export const camAt = (id: number, f: number): Cam => {
  const c = CAMS[id], s = SHOTS[id - 1];
  const { cam, since } = run(c.keys, Math.max(f, s.a - 7));
  let out = id === 13 && f < F(51.6) ? dragCam(Math.max(f, s.a)) : creep(cam, since, c.rate);
  for (const k of KICKS) {
    const n = f - k.f;
    if (n >= 0 && n < 7 && f >= s.a && f < s.b) {
      const a = k.amp * (1 - n / 7) * (n % 2 ? -1 : 1);
      out = { ...out, look: [out.look[0], out.look[1] + a * 30, out.look[2]], roll: out.roll + a };
    }
  }
  return out;
};

// ---------------- lens blur (cInf px at 1080 wide) ----------------
export const dofAt = (id: number, f: number): { cInf: number; focus?: V3 } => {
  switch (id) {
    case 1: return { cInf: 14, focus: b0 };
    case 2: return { cInf: 10 };
    case 3: return { cInf: 11, focus: [2.4, 1.5, -7.5] };
    case 5: return f >= F(17.6) && f < F(21.6) ? { cInf: 12, focus: add(b1, 0, -0.5, 0) } : { cInf: 6 };
    case 7: return { cInf: 12 };
    case 8: return { cInf: 13, focus: add(b1, 0, -0.5, 0) };
    case 10: return { cInf: 15, focus: add(TABLE, 0, 0.76, 0) };
    case 11: return f >= F(39.0) ? { cInf: 9 } : { cInf: 5 };
    case 14: return { cInf: 11, focus: add(TP, -0.2, 1.0, -1.6) };
    case 16: return { cInf: 8 };
    case 18: return f >= F(84.0) ? { cInf: 10 } : { cInf: 4 };
    case 20: return { cInf: 5, focus: add(TOP, 1.4, 1.4, 0.6) };
    default: return { cInf: 0 };
  }
};

// ---------------- on-screen text (from the script) ----------------
export type TextCue = { a: number; b: number; lines: { t: string; at: number; accent?: boolean }[] };
export const TEXT: TextCue[] = [
  { a: F(0.15), b: F(9.8), lines: [{ t: "AGAR YEH BALL", at: F(0.15) }, { t: "GIR JAYE...", at: F(0.6) }, { t: "TOH BHAAG JANA", at: F(8.0), accent: true }] },
  { a: F(13.5), b: F(23.1), lines: [{ t: "8 DRAGONS.", at: F(14.4) }, { t: "8 FROGS.", at: F(18.5) }, { t: "1 GIANT JAR.", at: F(19.6), accent: true }] },
  { a: F(39.47), b: F(42.9), lines: [{ t: "DUNIYA KA SAB SE", at: F(39.47) }, { t: "MEHANGA KHILONA", at: F(40.3), accent: true }] },
  { a: F(53.45), b: F(59.0), lines: [{ t: "PEHLE AIK BALL...", at: F(53.45) }, { t: "PHIR SAARI AATH", at: F(56.55), accent: true }] },
  { a: F(88.3), b: F(96.5), lines: [{ t: "AIK BALL =", at: F(88.3) }, { t: "DOOR KA KHATRA", at: F(90.2), accent: true }] },
];
