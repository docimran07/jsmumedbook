// Timeline of "Charnley's Hip Replacement (1962)": shots timed to the voice (charnley/voice/phrases.json: the script's
// phrases aligned to the voice's pauses), one small 3D set per shot, cameras, lens blur and on-screen text.
import type { LightName } from "./lights";
export type V3 = [number, number, number];
export const FPS = 30;
export const F = (s: number) => Math.round(s * FPS);
export const TOTAL = F(104.0);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const pop = (u: number) => { const x = clamp01(u); return x < 0.6 ? easeOut(x / 0.6) * 1.12 : 1.12 - 0.12 * smooth((x - 0.6) / 0.4); };

// ---------------- sets ----------------
// from the war reel (sets.ts): home (village lane), ot, ward, window (room); new here (extra.ts): workshop, bones
export type SetName = "home" | "ot" | "tent" | "camp" | "trench" | "spain" | "ward" | "desert" | "night" | "window" | "workshop" | "bones";
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; fog?: [number, number]; sun?: [number, number] };
const S = (id: number, a: number, b: number, light: Light, set: SetName, fog?: [number, number], sun?: [number, number]): ShotDef => ({ id, a: F(a), b: F(b), light, set, fog, sun });
export const SHOTS: ShotDef[] = [
  S(1, 0, 2.75, "golden", "window", [60, 400], [150, 12]),  // morning: Dada gets out of bed without pain
  S(2, 2.75, 5.6, "day", "home", [40, 320]),                // walks to the masjid
  S(3, 5.6, 7.05, "day", "home", [40, 320]),                // the bazaar
  S(4, 7.05, 9.15, "day", "home", [40, 320]),               // football with his grandson
  S(5, 9.15, 12.75, "night", "window", [30, 260]),          // ...it was a dream: night, a stick, pain
  S(6, 12.75, 19.15, "studio", "ward"),                     // 1962: a British surgeon makes it real
  S(7, 19.15, 22.1, "warm", "workshop"),                    // Sir John Charnley
  S(8, 22.1, 25.1, "clinic", "bones"),                      // hip arthritis: bone on bone
  S(9, 25.1, 28.85, "studio", "ward"),                      // a stick or a wheelchair
  S(10, 28.85, 34.85, "clinic", "bones"),                   // metal, glass, plastic joints: failed
  S(11, 34.85, 37.6, "warm", "workshop"),                   // attempt 1: Teflon
  S(12, 37.6, 44.3, "clinic", "bones"),                     // Teflon wears away: failed
  S(13, 44.3, 47.2, "night", "workshop"),                   // anyone else would have given up
  S(14, 47.2, 51.7, "warm", "workshop"),                    // 1962: three game-changers
  S(15, 51.7, 69.65, "clinic", "bones"),                    // cup, small head, cement
  S(16, 69.65, 76.6, "clinic", "ot"),                       // clean-air enclosure + body-exhaust suits
  S(17, 76.6, 79.05, "clinic", "ot"),                       // infection falls
  S(18, 79.05, 85.9, "day", "home", [40, 320]),             // 10, 20, 25 years later: still walking
  S(19, 85.9, 91.3, "clinic", "bones"),                     // "The Operation of the Century"
  S(20, 91.3, 95.5, "golden", "home", [40, 300], [140, 14]),// a surgeon's stubbornness taught the world to walk again
  S(21, 95.5, 104.0, "golden", "home", undefined, [140, 14]),// end card (no 3D)
];
export const XFADE: Record<number, number> = { 5: 14, 6: 12, 8: 10, 9: 8, 10: 8, 12: 8, 13: 10, 15: 10, 16: 12, 18: 12, 19: 10, 20: 12, 21: 14 };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const END_CARD = F(95.5);
export const END_ID = 21;

// ---------------- story beats (voice) ----------------
export const BEAT = {
  wake: F(0.2), stand: F(1.4), masjid: F(2.97), bazaar: F(5.87), pote: F(7.3), khwab: F(9.37),
  y1962: F(13.3), sach: F(17.3), name: F(19.37), arth: F(22.34), dard: F(25.27), wheel: F(27.6),
  metal: F(30.6), glass: F(31.2), plastic: F(31.75), fail: F(33.3), teflon: F(35.06), result: F(37.79), ghis: F(39.6), redo: F(42.3),
  koi: F(44.53), lekin: F(47.41), teen3: F(49.4), ek: F(51.87), cup: F(52.46), doo: F(56.56), head: F(57.15), small: F(57.9),
  lfa: F(60.23), teen: F(63.5), cement: F(64.08), jama: F(66.49), clean: F(69.81), suits: F(74.29), infection: F(76.76),
  natija: F(79.18), das: F(82.3), bees: F(82.8), pachees: F(83.5), lancet: F(86.01), century: F(89.37), zid: F(91.49),
  cta: F(95.6), click: F(100.2),
};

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
export const BED: V3 = [-1.25, 0, -1.95];        // window room: Dada's bed (long axis along x), top at 0.55
export const MASJID: V3 = [-11, 0, -15];          // home: the masjid behind the houses (dome + two minarets)
export const STALLS = 7.5;                        // home: bazaar stalls from x 7.5 to 13.5 in front of the houses
export const PLAY: V3 = [-3.2, 0, 0.6];           // home: football with the grandson
export const DESK: V3 = [0, 0, -1.3];             // workshop: Charnley's desk (along x), top at 0.78
export const OT_TABLE: V3 = [0, 0, 0];            // ot: operating table, top at 0.95
export const HIP: V3 = [-0.085, 0.93, 0.0];       // bones: the right hip joint (Z-Anatomy coordinates; refined at run time)
export const DOOR: V3 = [-3, 0, -2.9];            // (war reel's lane layout)
export const LIGHTBOX: V3 = [-2.2, 1.6, -4.85];
export const CLOCK: V3 = [1.8, 2.55, -4.88];
export const CAULDRON: V3 = [1.5, 0, -0.6];
export const TENT_TABLE: V3 = [-0.6, 0, -1.1];
export const SIDE_TABLE: V3 = [-2.4, 0, 0.6];
export const STOOL: V3 = [0.4, 0, 0.6];
export const STRETCHER_Y = 0.92;
export const HELI: V3 = [3, 0, -9];
export const WIN: V3 = [0, 0, -3];

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const CAMS: Record<number, { keys: Key[]; rate: number }> = {
  1: { rate: 0.003, keys: [{ f: 0, s: { pos: [0.9, 1.35, 1.2], look: add(BED, 0.35, 0.85, 0.35), fov: 40, roll: 0.02 } }] },
  2: { rate: 0.0012, keys: [
    { f: F(2.75), s: { pos: [2.4, 1.3, 5.6], look: [-0.6, 1.75, -1.0], fov: 46 } },
    { f: F(5.0), dur: 40, s: { pos: [1.6, 1.35, 5.4], look: [-1.3, 1.85, -1.0], fov: 46, roll: 0.02 } },
  ] },
  3: { rate: 0.004, keys: [{ f: F(5.6), s: { pos: [STALLS + 3.2, 1.55, 4.4], look: [STALLS + 2.6, 1.2, -1.6], fov: 42, roll: -0.02 } }] },
  4: { rate: 0.003, keys: [{ f: F(7.05), s: { pos: add(PLAY, 0.55, 1.3, 6.0), look: add(PLAY, 0.55, 0.85, 0), fov: 42, roll: 0.02 } }] },
  5: { rate: 0.0028, keys: [{ f: F(9.15), s: { pos: [0.7, 1.4, 1.5], look: add(BED, 0.65, 0.95, 0.5), fov: 40, roll: -0.02 } }] },
  6: { rate: 0.0012, keys: [
    { f: F(12.75), s: { pos: [-4.6, 1.7, 2.6], look: [-0.6, 1.05, -2.4], fov: 44 } },
    { f: F(16.6), dur: 70, s: { pos: [-1.0, 1.6, 2.6], look: [2.2, 1.05, -2.5], fov: 42, roll: 0.02 } },
  ] },
  7: { rate: 0.003, keys: [{ f: F(19.15), s: { pos: add(DESK, 0.8, 1.45, 3.6), look: add(DESK, 0.5, 1.25, 0.75), fov: 38, roll: 0.02 } }] },
  8: { rate: 0.0012, keys: [{ f: F(22.1), s: { pos: add(HIP, -0.08, -0.02, 0.62), look: add(HIP, -0.03, -0.06, 0), fov: 38, roll: 0.03 } }] },
  9: { rate: 0.0016, keys: [
    { f: F(25.1), s: { pos: [-3.2, 1.55, 1.8], look: [-1.4, 1.0, -1.9], fov: 42 } },
    { f: F(27.3), dur: 40, s: { pos: [-1.2, 1.5, 2.0], look: [0.6, 0.9, -1.4], fov: 42, roll: 0.02 } },
  ] },
  10: { rate: 0.0012, keys: [{ f: F(28.85), s: { pos: add(HIP, -0.06, -0.03, 0.52), look: add(HIP, -0.03, -0.05, 0), fov: 38, roll: -0.02 } }] },
  11: { rate: 0.004, keys: [{ f: F(34.85), s: { pos: add(DESK, -0.25, 1.15, 0.95), look: add(DESK, -0.15, 0.86, 0), fov: 34, roll: 0.03 } }] },
  12: { rate: 0.001, keys: [
    { f: F(37.6), s: { pos: add(HIP, -0.04, -0.02, 0.4), look: add(HIP, -0.02, -0.03, 0), fov: 38 } },
    { f: F(42.3), dur: 20, s: { pos: add(HIP, -0.07, -0.02, 0.55), look: add(HIP, -0.03, -0.05, 0), fov: 38, roll: 0.03 } },
  ] },
  13: { rate: 0.003, keys: [{ f: F(44.3), s: { pos: add(DESK, 1.3, 1.75, 3.4), look: add(DESK, 0.5, 1.05, 0.7), fov: 38, roll: -0.02 } }] },
  14: { rate: 0.0022, keys: [
    { f: F(47.2), s: { pos: add(DESK, 0.4, 1.55, 2.9), look: add(DESK, 0.2, 1.1, 0.3), fov: 40 } },
    { f: F(49.4), dur: 40, s: { pos: add(DESK, -0.2, 1.3, 1.25), look: add(DESK, -0.25, 0.85, 0), fov: 36, roll: 0.02 } },
  ] },
  15: { rate: 0.0012, keys: [
    { f: F(51.7), s: { pos: add(HIP, -0.12, 0.03, 0.42), look: add(HIP, -0.04, 0.0, 0), fov: 38, roll: 0.02 } },
    { f: F(56.9), dur: 30, s: { pos: add(HIP, -0.02, -0.06, 0.5), look: add(HIP, -0.03, -0.07, 0), fov: 40, roll: 0 } },
    { f: F(60.6), dur: 50, s: { pos: add(HIP, 0.14, -0.02, 0.48), look: add(HIP, -0.03, -0.05, 0), fov: 40, roll: -0.02 } },
    { f: F(64.0), dur: 40, s: { pos: add(HIP, -0.06, -0.12, 0.42), look: add(HIP, -0.04, -0.12, 0), fov: 40, roll: 0.02 } },
  ] },
  16: { rate: 0.0018, keys: [
    { f: F(69.65), s: { pos: add(OT_TABLE, 3.4, 2.4, 5.4), look: add(OT_TABLE, 0, 1.3, 0), fov: 42 } },
    { f: F(74.29), dur: 40, s: { pos: add(OT_TABLE, 1.4, 1.75, 2.8), look: add(OT_TABLE, 0, 1.55, 0), fov: 40, roll: 0.02 } },
  ] },
  17: { rate: 0.0015, keys: [{ f: F(76.6), s: { pos: add(OT_TABLE, -2.4, 2.2, 5.2), look: add(OT_TABLE, 0, 1.2, 0), fov: 44, roll: -0.02 } }] },
  18: { rate: 0.0008, keys: [
    { f: F(79.05), s: { pos: [3.6, 1.45, 4.9], look: [3.0, 1.05, 0], fov: 42 } },
    { f: F(85.9), dur: 200, s: { pos: [-0.4, 1.45, 4.9], look: [-1.0, 1.05, 0], fov: 42, roll: 0.02 } },
  ] },
  19: { rate: 0.0, keys: [
    { f: F(85.9), s: { pos: add(HIP, -0.2, -0.04, 0.42), look: add(HIP, -0.03, -0.07, 0), fov: 40, roll: 0.03 } },
    { f: F(91.3), dur: 150, s: { pos: add(HIP, 0.16, -0.02, 0.44), look: add(HIP, -0.03, -0.07, 0), fov: 38, roll: -0.02 } },
  ] },
  20: { rate: 0.0016, keys: [{ f: F(91.3), s: { pos: [1.0, 1.7, 8.5], look: [3.5, 1.4, -1.0], fov: 44, roll: 0.02 } }] },
  21: { rate: 0.001, keys: [{ f: F(95.5), s: { pos: [1.0, 1.7, 8.5], look: [3.5, 1.4, -1.0], fov: 44 } }] },
};
export const KICKS: { f: number; amp: number }[] = [
  { f: BEAT.fail, amp: 0.003 }, { f: BEAT.redo, amp: 0.004 },
];
/** walkers' x in the lane shots (world.ts uses the same) */
export const walkX = (id: number, f: number) => id === 18 ? 5.5 + (-2.2 - 5.5) * clamp01((f - F(79.05)) / (F(85.9) - F(79.05)))
  : 1.4 + (3.6 - 1.4) * clamp01((f - F(91.3)) / (F(95.5) - F(91.3)));
export const camAt = (id: number, f: number): Cam => {
  if (id === 18 || id === 20 || id === 21) {
    const x = walkX(id === 21 ? 20 : id, Math.min(f, id === 18 ? F(85.9) : F(95.5)));
    return id === 18 ? { pos: [x - 0.1, 1.4, 4.6], look: [x - 0.45, 1.0, 0.4], fov: 42, roll: 0.02 }
      : { pos: [x - 1.4, 1.5, 5.6], look: [x + 0.6, 1.25, -0.4], fov: 44, roll: 0.02 };
  }
  const c = CAMS[id], s = SHOTS[id - 1];
  const { cam, since } = run(c.keys, Math.max(f, s.a - 7));
  let out = creep(cam, since, c.rate);
  for (const k of KICKS) {
    const n = f - k.f;
    if (n >= 0 && n < 7 && f >= s.a && f < s.b) {
      const a = k.amp * (1 - n / 7) * (n % 2 ? -1 : 1);
      out = { ...out, look: [out.look[0], out.look[1] + a * 30 * (s.set === "bones" ? 0.02 : 1), out.look[2]], roll: out.roll + a };
    }
  }
  return out;
};

// ---------------- lens blur (cInf px at 1080 wide) ----------------
export const dofAt = (id: number, f: number): { cInf: number; focus?: V3 } => {
  switch (id) {
    case 1: return { cInf: 11, focus: add(BED, 0.35, 0.95, 0.35) };
    case 3: return { cInf: 8 };
    case 4: return { cInf: 9, focus: add(PLAY, 0.4, 1.0, 0) };
    case 5: return { cInf: 11, focus: add(BED, 0.65, 1.05, 0.5) };
    case 6: return { cInf: 6 };
    case 7: return { cInf: 13, focus: add(DESK, 0.5, 1.5, 0.75) };
    case 8: case 10: case 12: case 15: case 19: return { cInf: 6, focus: HIP };
    case 9: return { cInf: 7 };
    case 11: return { cInf: 14, focus: add(DESK, -0.15, 0.86, 0) };
    case 13: return { cInf: 12, focus: add(DESK, 0.35, 1.1, 0.55) };
    case 14: return f < F(49.4) ? { cInf: 8 } : { cInf: 13, focus: add(DESK, -0.25, 0.86, 0) };
    case 16: return { cInf: 6 };
    case 18: return { cInf: 8 };
    default: return { cInf: 0 };
  }
};

// ---------------- on-screen text (from the script) ----------------
export type TextLine = { t: string; at: number; accent?: boolean; col?: string; stamp?: boolean; small?: boolean };
export type TextCue = { a: number; b: number; lines: TextLine[] };
export const TEXT: TextCue[] = [
  { a: F(0.4), b: F(8.9), lines: [{ t: "BINA DARD KE", at: F(0.4) }, { t: "CHALNA?", at: F(1.1), accent: true }] },
  { a: F(13.2), b: F(18.9), lines: [{ t: "1962", at: F(13.2), accent: true }, { t: "ENGLAND", at: F(14.4) }] },
  { a: F(19.4), b: F(21.95), lines: [{ t: "SIR JOHN", at: F(19.45) }, { t: "CHARNLEY", at: F(19.9), accent: true }] },
  { a: F(22.4), b: F(28.7), lines: [{ t: "HIP ARTHRITIS", at: F(22.4) }, { t: "= UMAR BHAR KA DARD", at: F(25.3), accent: true }] },
  { a: F(29.2), b: F(34.7), lines: [{ t: "METAL • GLASS • PLASTIC", at: F(30.5) }, { t: "FAIL!", at: BEAT.fail, col: "#ff5a4a", stamp: true }] },
  { a: F(35.1), b: F(37.5), lines: [{ t: "ATTEMPT 1:", at: F(35.1) }, { t: "TEFLON", at: F(35.7), accent: true }] },
  { a: F(42.3), b: F(44.2), lines: [{ t: "FAILED", at: BEAT.redo, col: "#ff5a4a", stamp: true }] },
  { a: F(47.5), b: F(51.6), lines: [{ t: "1962", at: F(47.6), accent: true }, { t: "3 GAME-CHANGERS", at: F(49.4) }] },
  { a: F(51.9), b: F(56.45), lines: [{ t: "1", at: F(51.9), accent: true }, { t: "POLYETHYLENE CUP", at: F(52.5) }] },
  { a: F(56.6), b: F(60.15), lines: [{ t: "2", at: F(56.6), accent: true }, { t: "SMALL METAL HEAD", at: F(57.2) }] },
  { a: F(60.25), b: F(63.4), lines: [{ t: "LOW FRICTION", at: F(60.3) }, { t: "ARTHROPLASTY", at: F(60.8), accent: true }] },
  { a: F(63.5), b: F(69.5), lines: [{ t: "3", at: F(63.5), accent: true }, { t: "BONE CEMENT", at: F(64.1) }] },
  { a: F(70.0), b: F(76.5), lines: [{ t: "CLEAN-AIR THEATRE", at: F(70.6) }, { t: "BODY-EXHAUST SUITS", at: F(74.3), accent: true }] },
  { a: F(86.1), b: F(91.25), lines: [{ t: "\"THE OPERATION", at: F(87.2) }, { t: "OF THE CENTURY\"", at: F(89.4), accent: true }, { t: "— THE LANCET", at: F(89.9), small: true }] },
  { a: F(91.6), b: F(95.4), lines: [{ t: "EK SURGEON KI ZID", at: F(91.6) }, { t: "DUNIYA KO CHALNA SIKHA DIYA", at: F(93.2), accent: true }] },
];
/** infection-rate graph (no numbers: sources vary) */
export const GRAPH = { a: F(76.7), b: F(79.0), drop: F(77.2) };
/** years counter: 10 -> 20 -> 25 saal */
export const YEARS = { a: F(80.0), b: F(85.8), steps: [[BEAT.das, "10"], [BEAT.bees, "20"], [BEAT.pachees, "25"]] as [number, string][] };
