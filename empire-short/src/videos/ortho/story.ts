// Timeline of "Orthopaedic Surgeons: the Real Heroes of War": shots timed to the voice (ortho/voice/phrases.json,
// script phrases aligned to the voice's pauses), one small 3D set per shot, cameras, lens blur and on-screen text.
import type { LightName } from "./lights";
export type V3 = [number, number, number];
export const FPS = 30;
export const F = (s: number) => Math.round(s * FPS);
export const TOTAL = F(121.0);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const pop = (u: number) => { const x = clamp01(u); return x < 0.6 ? easeOut(x / 0.6) * 1.12 : 1.12 - 0.12 * smooth((x - 0.6) / 0.4); };

// ---------------- sets (each built at the origin; only the shot's set is visible) ----------------
export type SetName = "home" | "ot" | "tent" | "camp" | "trench" | "spain" | "ward" | "desert" | "night" | "window";
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; fog?: [number, number]; sun?: [number, number] };
const S = (id: number, a: number, b: number, light: Light, set: SetName, fog?: [number, number], sun?: [number, number]): ShotDef => ({ id, a: F(a), b: F(b), light, set, fog, sun });
export const SHOTS: ShotDef[] = [
  S(1, 0, 4.6, "golden", "home", [40, 300], [140, 14]),     // a mother's prayer at the door
  S(2, 4.6, 7.7, "golden", "home", [40, 300], [140, 14]),   // he walks home; she runs to him
  S(3, 7.7, 9.0, "golden", "home", [40, 300], [140, 14]),   // the hug
  S(4, 9.0, 12.6, "clinic", "ot"),               // ...and behind that prayer, an orthopaedic surgeon
  S(5, 12.6, 17.0, "warm", "tent"),              // 16th century: boiling oil
  S(6, 17.0, 22.3, "warm", "tent"),              // Ambroise Pare stops it
  S(7, 22.3, 24.7, "warm", "tent"),              // ligatures
  S(8, 24.7, 28.4, "warm", "tent"),              // artificial limbs
  S(9, 28.4, 33.7, "clinic", "ot"),              // today's plaster cast
  S(10, 33.7, 39.6, "day", "camp", [60, 380]),   // 1851: Mathijsen's plaster bandage
  S(11, 39.6, 44.1, "day", "camp", [60, 380]),   // fast, strong immobilisation on the battlefield
  S(12, 44.1, 48.6, "overcast", "trench"),       // World War I
  S(13, 48.6, 54.1, "overcast", "trench"),       // femur fracture: ~80 % died
  S(14, 54.1, 59.8, "overcast", "trench"),       // Sir Robert Jones and the Thomas splint
  S(15, 59.8, 66.6, "overcast", "trench"),       // mortality 80 -> 20 %
  S(16, 66.6, 74.7, "studio", "spain"),          // Spanish Civil War: Trueta
  S(17, 74.7, 81.9, "studio", "ward"),           // fewer infections, fewer amputations
  S(18, 81.9, 84.0, "day", "desert", [80, 500]), // blast injuries: helicopter evacuation
  S(19, 84.0, 88.3, "clinic", "ot"),             // external fixator, damage control orthopaedics
  S(20, 88.3, 95.2, "clinic", "ot"),             // the surgeon's decision
  S(21, 95.2, 98.6, "night", "night", [30, 260]),// Pakistan: emergency at night
  S(22, 98.6, 103.0, "clinic", "ot"),            // awake all night in theatre
  S(23, 103.0, 109.6, "golden", "window", [60, 400], [150, 12]), // sunrise: gloves off
  S(24, 109.6, 113.3, "golden", "home", [40, 300], [140, 14]),   // back on his own feet
  S(25, 113.3, 121.0, "golden", "home", undefined, [140, 14]),          // end card (no 3D)
];
export const XFADE: Record<number, number> = { 4: 10, 5: 12, 9: 10, 10: 10, 12: 12, 16: 12, 17: 10, 18: 8, 21: 10, 23: 14, 24: 12, 25: 14 };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const END_CARD = F(113.3);

// ---------------- story beats ----------------
export const BEAT = {
  beta: F(2.39), walk: F(4.9), run: F(5.9), hug: F(7.9), surgeon: F(9.01),
  century: F(12.72), oil: F(14.14), pare: F(17.08), stop: F(20.15), ligature: F(22.33), limbs: F(24.72), flex: F(25.6),
  cast: F(28.44), den: F(31.2), mathijsen: F(33.84), wrap: F(34.6), immob: F(39.69),
  ww1: F(44.23), femur: F(45.37), chances: F(48.74), eighty: F(51.77),
  jones: F(54.27), splint: F(58.38), result: F(59.83), drop: F(60.55), saved: F(64.18),
  trueta: F(66.78), debride: F(71.64), fewer: F(74.87), principles: F(78.58),
  blast: F(82.08), fixator: F(84.08), dco: F(85.6), decide: F(88.46), leg: F(91.67),
  pakistan: F(95.4), night: F(96.67), hero: F(103.12), hero2: F(106.46), stand: F(109.68),
  cta: F(113.35), follow: F(114.4), click: F(118.0),
};
export const BLASTS = [F(44.6), F(46.3), F(47.6), F(50.2), F(52.9), F(55.6), F(82.3)];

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

// ---------------- layout (per set, metres) ----------------
export const DOOR: V3 = [-3, 0, -2.9];          // home: the mother's door (house front at z = -3.4, lane along x)
export const OT_TABLE: V3 = [0, 0, 0];           // ot: operating table centre (long axis along x), top at y 0.95
export const LIGHTBOX: V3 = [-2.2, 1.6, -4.85];  // ot: x-ray viewer on the back wall
export const CLOCK: V3 = [1.8, 2.55, -4.88];     // ot: wall clock
export const CAULDRON: V3 = [1.5, 0, -0.6];      // tent: brazier + cauldron
export const TENT_TABLE: V3 = [-0.6, 0, -1.1];   // tent: the wounded soldier's table (along x), top at 0.85
export const SIDE_TABLE: V3 = [-2.4, 0, 0.6];    // tent: iron hand + leg
export const STOOL: V3 = [0.4, 0, 0.6];          // camp: the leg rests on a stool
export const STRETCHER_Y = 0.92;                  // trench: stretcher height when carried
export const HELI: V3 = [3, 0, -9];               // desert: helicopter landing spot
export const WIN: V3 = [0, 0, -3];                // window: window wall at z = -3

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const CAMS: Record<number, { keys: Key[]; rate: number }> = {
  1: { rate: 0.0028, keys: [{ f: 0, s: { pos: add(DOOR, 1.5, 1.6, 3.3), look: add(DOOR, 0.1, 1.42, 0), fov: 36, roll: 0.02 } }] },
  2: { rate: 0.0012, keys: [
    { f: F(4.6), s: { pos: [0.7, 1.65, 10.2], look: [0.7, 1.2, -1.2], fov: 40 } },
    { f: F(7.0), dur: 40, s: { pos: [0.8, 1.55, 8.2], look: [0.8, 1.15, -0.8], fov: 40, roll: 0.02 } },
  ] },
  3: { rate: 0.004, keys: [{ f: F(7.7), s: { pos: [0.75, 1.5, 3.7], look: [0.75, 1.35, 0.4], fov: 36, roll: -0.02 } }] },
  4: { rate: 0.0035, keys: [{ f: F(9.0), s: { pos: [0.4, 1.55, 6.4], look: [0, 1.55, 1.2], fov: 38, roll: 0.02 } }] },
  5: { rate: 0.0025, keys: [
    { f: F(12.6), s: { pos: add(CAULDRON, 0.9, 1.7, 2.0), look: add(CAULDRON, 0, 0.95, 0), fov: 36, roll: 0.03 } },
    { f: F(15.4), dur: 36, s: { pos: add(CAULDRON, 1.4, 1.9, 3.6), look: add(CAULDRON, -1.2, 1.0, -0.4), fov: 40, roll: 0 } },
  ] },
  6: { rate: 0.0016, keys: [
    { f: F(17.0), s: { pos: [0.6, 1.75, 5.4], look: [-0.2, 1.2, -0.8], fov: 42 } },
    { f: F(20.15), dur: 30, s: { pos: [1.1, 1.65, 4.3], look: [0.4, 1.2, -0.7], fov: 40, roll: 0.02 } },
  ] },
  7: { rate: 0.004, keys: [{ f: F(22.3), s: { pos: add(TENT_TABLE, 0.5, 1.62, 1.2), look: add(TENT_TABLE, 0.05, 0.9, 0.15), fov: 36, roll: 0.03 } }] },
  8: { rate: 0.003, keys: [
    { f: F(24.7), s: { pos: add(SIDE_TABLE, 0.55, 1.45, 1.0), look: add(SIDE_TABLE, 0, 0.95, 0), fov: 34 } },
    { f: F(26.9), dur: 36, s: { pos: add(SIDE_TABLE, 1.7, 1.7, 3.2), look: add(SIDE_TABLE, 0.2, 1.1, -0.3), fov: 40, roll: 0.02 } },
  ] },
  9: { rate: 0.0028, keys: [
    { f: F(28.4), s: { pos: add(OT_TABLE, 1.6, 1.55, 1.3), look: add(OT_TABLE, 0.6, 1.0, 0), fov: 36 } },
    { f: F(31.2), dur: 40, s: { pos: add(OT_TABLE, -0.35, 1.8, 3.4), look: add(OT_TABLE, -0.95, 1.22, 0), fov: 42, roll: 0.02 } },
  ] },
  10: { rate: 0.0018, keys: [
    { f: F(33.7), s: { pos: add(STOOL, 0.0, 1.55, 4.6), look: add(STOOL, -0.45, 0.95, -0.5), fov: 44 } },
    { f: F(37.6), dur: 50, s: { pos: add(STOOL, 0.55, 1.3, 2.6), look: add(STOOL, -0.25, 0.68, 0), fov: 38, roll: 0.03 } },
  ] },
  11: { rate: 0.002, keys: [
    { f: F(39.6), s: { pos: add(STOOL, -0.5, 0.9, 1.4), look: add(STOOL, 0.3, 0.55, -0.1), fov: 36 } },
    { f: F(42.0), dur: 40, s: { pos: add(STOOL, 1.6, 1.9, 5.5), look: add(STOOL, -0.6, 1.3, -4), fov: 44, roll: 0.02 } },
  ] },
  12: { rate: 0.0016, keys: [
    { f: F(44.1), s: { pos: [-6.0, 3.8, 6.4], look: [-3.6, 0.9, -0.2], fov: 44, roll: 0.02 } },
    { f: F(46.35), dur: 130, s: { pos: [-1.6, 3.5, 6.2], look: [0.4, 0.9, -0.2], fov: 42 } },
  ] },
  13: { rate: 0.003, keys: [
    { f: F(48.6), s: { pos: [-0.2, 1.75, 3.2], look: [-0.45, 0.95, -0.05], fov: 38, roll: -0.03 } },
  ] },
  14: { rate: 0.0022, keys: [
    { f: F(54.1), s: { pos: [-0.6, 1.8, 4.6], look: [0.4, 1.3, -0.2], fov: 40 } },
    { f: F(58.38), dur: 30, s: { pos: [0.9, 1.75, 1.7], look: [0.5, 0.9, -0.05], fov: 34, roll: 0.03 } },
  ] },
  15: { rate: 0.001, keys: [
    { f: F(59.8), s: { pos: [1.0, 2.0, 3.6], look: [0.4, 1.1, -0.2], fov: 40 } },
    { f: F(63.6), dur: 70, s: { pos: [-3.5, 8.5, 9.5], look: [3.0, 0.5, -1.0], fov: 46, roll: 0.02 } },
  ] },
  16: { rate: 0.002, keys: [
    { f: F(66.6), s: { pos: [1.4, 2.0, 5.6], look: [0, 1.3, -0.4], fov: 42 } },
    { f: F(71.64), dur: 40, s: { pos: [0.7, 1.75, 3.2], look: [-0.1, 1.05, -0.2], fov: 38, roll: 0.03 } },
  ] },
  17: { rate: 0.0012, keys: [
    { f: F(74.7), s: { pos: [-4.6, 1.7, 2.6], look: [-0.6, 1.05, -2.4], fov: 44 } },
    { f: F(78.4), dur: 90, s: { pos: [-1.2, 1.6, 2.4], look: [2.6, 1.0, -2.5], fov: 42, roll: 0.02 } },
  ] },
  18: { rate: 0.0012, keys: [{ f: F(81.9), s: { pos: [-5, 2.2, 9], look: [2.0, 3.0, -9], fov: 46, roll: 0.03 } }] },
  19: { rate: 0.0028, keys: [
    { f: F(84.0), s: { pos: add(OT_TABLE, 1.2, 1.45, 1.05), look: add(OT_TABLE, 0.75, 1.05, 0), fov: 36, roll: 0.03 } },
    { f: F(86.6), dur: 40, s: { pos: add(OT_TABLE, 2.1, 1.7, 1.8), look: add(OT_TABLE, 0.6, 1.1, 0), fov: 38, roll: 0 } },
  ] },
  20: { rate: 0.0022, keys: [
    { f: F(88.3), s: { pos: [-1.0, 1.65, 0.0], look: add(LIGHTBOX, 0.5, -0.2, 0), fov: 40 } },
    { f: F(91.67), dur: 34, s: { pos: [-1.4, 1.6, -1.9], look: add(LIGHTBOX, 0.55, -0.15, 0), fov: 38, roll: 0.02 } },
  ] },
  21: { rate: 0.0016, keys: [{ f: F(95.2), s: { pos: [-6, 2.0, 15], look: [1, 4.0, -2], fov: 46, roll: 0.02 } }] },
  22: { rate: 0.0022, keys: [
    { f: F(98.6), s: { pos: [1.4, 2.0, 3.4], look: [0.6, 1.6, -3.5], fov: 44 } },
    { f: F(100.6), dur: 40, s: { pos: [1.2, 1.7, 2.6], look: [0.0, 1.25, 0], fov: 40, roll: 0.02 } },
  ] },
  23: { rate: 0.0022, keys: [
    { f: F(103.0), s: { pos: [1.3, 1.6, 2.8], look: [0.2, 1.45, -1.6], fov: 40 } },
    { f: F(106.46), dur: 40, s: { pos: [0.7, 1.55, 1.8], look: [0.15, 1.5, -1.6], fov: 36, roll: 0.02 } },
  ] },
  24: { rate: 0.0026, keys: [{ f: F(109.6), s: { pos: [0.2, 1.55, 5.4], look: [-0.3, 1.3, 0.2], fov: 38, roll: 0.02 } }] },
  25: { rate: 0.001, keys: [{ f: F(113.3), s: { pos: [0.2, 1.55, 5.4], look: [-0.3, 1.3, 0.2], fov: 38 } }] },
};
export const KICKS: { f: number; amp: number }[] = [
  ...BLASTS.map((f) => ({ f, amp: 0.008 })),
  { f: BEAT.splint, amp: 0.004 },
];
export const camAt = (id: number, f: number): Cam => {
  const c = CAMS[id], s = SHOTS[id - 1];
  const { cam, since } = run(c.keys, Math.max(f, s.a - 7));
  let out = creep(cam, since, c.rate);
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
    case 1: return { cInf: 13, focus: add(DOOR, 0.1, 1.45, 0) };
    case 3: return { cInf: 12, focus: [0.75, 1.5, 0.4] };
    case 4: return { cInf: 11, focus: [0, 1.6, 1.2] };
    case 5: return f < F(15.4) ? { cInf: 14, focus: add(CAULDRON, 0, 1.0, 0) } : { cInf: 8 };
    case 6: return { cInf: 7 };
    case 7: return { cInf: 15, focus: add(TENT_TABLE, 0.05, 0.9, 0.15) };
    case 8: return f < F(26.9) ? { cInf: 14, focus: add(SIDE_TABLE, 0, 0.95, 0) } : { cInf: 8 };
    case 9: return { cInf: 12, focus: f < F(31.2) ? add(OT_TABLE, 0.6, 1.0, 0) : add(OT_TABLE, -1.2, 1.3, 0) };
    case 10: return f < F(37.6) ? { cInf: 8 } : { cInf: 13, focus: add(STOOL, -0.1, 0.6, 0) };
    case 11: return f < F(42.0) ? { cInf: 13, focus: add(STOOL, 0.3, 0.55, -0.1) } : { cInf: 4 };
    case 13: return { cInf: 12, focus: [-0.4, 0.95, 0] };
    case 14: return f >= F(58.0) ? { cInf: 14, focus: [0.5, 0.95, 0] } : { cInf: 8 };
    case 15: return f < F(63.0) ? { cInf: 10 } : { cInf: 0 };
    case 16: return { cInf: 9 };
    case 17: return { cInf: 7 };
    case 19: return { cInf: 14, focus: add(OT_TABLE, 0.75, 1.05, 0) };
    case 20: return { cInf: 10, focus: f < F(91.67) ? add(LIGHTBOX, 0, 0, 0) : [-2.0, 1.55, -3.9] };
    case 22: return { cInf: 8 };
    case 23: return { cInf: 11, focus: [0.2, 1.5, -1.6] };
    case 24: return { cInf: 10, focus: [-0.3, 1.45, 0.2] };
    default: return { cInf: 0 };
  }
};

// ---------------- on-screen text (from the script) ----------------
export type TextCue = { a: number; b: number; lines: { t: string; at: number; accent?: boolean }[] };
export const TEXT: TextCue[] = [
  { a: F(4.9), b: F(8.9), lines: [{ t: "WOH GHAR WAPAS", at: F(4.9) }, { t: "CHAL KAR AAYA...", at: F(5.7), accent: true }] },
  { a: F(12.8), b: F(22.1), lines: [{ t: "16TH CENTURY", at: F(12.8) }, { t: "AMBROISE PARÉ", at: F(17.2), accent: true }] },
  { a: F(33.9), b: F(39.4), lines: [{ t: "1851", at: F(33.9), accent: true }, { t: "PLASTER OF PARIS", at: F(34.7) }] },
  { a: F(48.8), b: F(54.0), lines: [{ t: "FEMUR FRACTURE", at: F(48.8) }, { t: "MORTALITY ~80%", at: F(51.8), accent: true }] },
  { a: F(54.35), b: F(59.7), lines: [{ t: "SIR ROBERT JONES", at: F(54.35) }, { t: "THOMAS SPLINT", at: F(58.4), accent: true }] },
  { a: F(66.9), b: F(74.5), lines: [{ t: "JOSEP TRUETA", at: F(67.6) }, { t: "OPEN FRACTURES", at: F(69.6), accent: true }] },
  { a: F(85.6), b: F(88.2), lines: [{ t: "DAMAGE CONTROL", at: F(85.6) }, { t: "ORTHOPAEDICS", at: F(86.1), accent: true }] },
  { a: F(103.2), b: F(109.4), lines: [{ t: "HAR HERO", at: F(103.2) }, { t: "HATHIYAR NAHI UTHATA.", at: F(104.0), accent: true }] },
];
/** the mortality counter: 80 % counts down to 20 % on "gir kar ... 20 percent" */
export const COUNTER = { a: F(59.9), b: F(66.4), from: F(60.7), to: F(63.0) };
