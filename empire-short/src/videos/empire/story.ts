// Timeline of "One Empire. Five Conflicts." (Universal Chronicle): shots timed to the voice
// (~/empire-short/voice/words.json), map boards, cameras (smootherstep glides, creeping push-ins, flip kicks),
// lens blur per beat and the on-screen text cues the script asks for.
import { Board, BoardDef, V3 } from "./geo";
export type { V3 };
export const FPS = 30;
export const TOTAL = 1806; // 60.19 s of voice
export const F = (s: number) => Math.round(s * FPS);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
/** pop with overshoot: 0 -> 1.12 -> 1 */
export const pop = (u: number) => { const x = clamp01(u); return x < 0.6 ? easeOut(x / 0.6) * 1.12 : 1.12 - 0.12 * smooth((x - 0.6) / 0.4); };

// ---------------- boards ----------------
const def = (d: BoardDef) => d;
export const BOARDS = {
  world: new Board(def({ key: "world", lon: [-30, 150], lat: [-45, 65], s: 0.4, origin: [0, 0, 0], res: 110, h: 0.3, texW: 4096, wrap: 15 })),
  india: new Board(def({ key: "india", lon: [62, 98], lat: [6, 37], s: 1.0, origin: [3000, 0, 0], res: 50, h: 0.4 })),
  levant: new Board(def({ key: "levant", lon: [31, 40], lat: [28.5, 35.5], s: 3.2, origin: [6000, 0, 0], res: 50, h: 0.45 })),
  durand: new Board(def({ key: "durand", lon: [60, 76], lat: [27, 38], s: 2.0, origin: [9000, 0, 0], res: 50, h: 0.45 })),
  africa: new Board(def({ key: "africa", lon: [-20, 52], lat: [-36, 38], s: 0.45, origin: [12000, 0, 0], res: 50, h: 0.35 })),
};
export type BoardKey = keyof typeof BOARDS | "hk";
export const HK0: V3 = [15000, 0, 0]; // Hong Kong harbour set origin

/** the five conflicts on the world board (lon, lat) */
export const PINS: { lon: number; lat: number; f: number }[] = [
  { lon: 75.3, lat: 34.2, f: F(1.52) },  // Kashmir
  { lon: 35.2, lat: 31.8, f: F(1.78) },  // Palestine
  { lon: 69.6, lat: 32.4, f: F(2.02) },  // Durand Line
  { lon: 18.0, lat: 4.0, f: F(2.26) },   // Africa
  { lon: 114.2, lat: 22.4, f: F(2.5) },  // Hong Kong
];

// ---------------- shots ----------------
export type ShotDef = { id: number; a: number; b: number; board: BoardKey; fog?: [number, number] };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: F(5.43), board: "world", fog: [120, 600] },        // hook: empire glows, five pins
  { id: 2, a: F(5.43), b: F(13.05), board: "india", fog: [60, 400] },  // Kashmir / partition line
  { id: 3, a: F(13.05), b: F(15.8), board: "india", fog: [40, 300] },  // Kashmir close
  { id: 4, a: F(15.8), b: F(27.25), board: "levant", fog: [60, 400] }, // Palestine
  { id: 5, a: F(27.25), b: F(35.7), board: "durand", fog: [60, 400] }, // Durand Line
  { id: 6, a: F(35.7), b: F(39.7), board: "africa", fog: [80, 500] },  // straight borders
  { id: 7, a: F(39.7), b: F(42.83), board: "africa", fog: [60, 400] }, // Berlin: no Africans in the room
  { id: 8, a: F(42.83), b: F(45.62), board: "hk", fog: [80, 500] },    // Opium War
  { id: 9, a: F(45.62), b: F(47.66), board: "hk", fog: [80, 500] },    // 1997 handover
  { id: 10, a: F(47.66), b: F(51.0), board: "hk", fog: [80, 500] },    // today
  { id: 11, a: F(51.0), b: TOTAL, board: "world", fog: [120, 600] },   // takeaway + subscribe, loops to the opening
];
export const XFADE: Record<number, number> = { 4: 8, 5: 8, 6: 8, 8: 8, 11: 10 };
export const FLASH_AT = F(5.43);
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story beats (frames) ----------------
export const BEAT = {
  empireOn: F(0.12),
  // Kashmir / partition
  punjab: [F(10.3), F(11.45)] as [number, number],
  bengal: [F(11.45), F(12.55)] as [number, number],
  kashmir: F(13.1),
  // Palestine
  doc1915: F(19.0), doc1916: F(20.28), doc1917: F(21.7), sameLand: F(22.6), leave: F(24.15), left: F(26.05),
  // Durand
  durand: [F(28.7), F(30.2)] as [number, number], pashtun: F(31.15), never: F(33.2),
  // Africa
  lines0: F(36.7), lineGap: 9, berlin: F(39.9), noAfricans: F(40.95),
  // Hong Kong
  shots: [F(44.0), F(44.85)], handover: F(45.7), today: F(47.7), argue: F(48.45),
  // takeaway
  glowAll: F(51.0), starting: F(54.2), cta: F(55.9), sub: F(55.95), click: F(57.3),
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: Shot };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
/** glides centred on the key frame (a glide of dur frames starts dur/2 before it) */
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s), last = keys[0].f;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], d = k.dur ?? 24, start = k.cut ? k.f : k.f - d / 2;
    if (f < start) break;
    cur = k.cut ? full(k.s) : mix(cur, full(k.s), glide((f - start) / d));
    last = k.cut ? k.f : k.f + d / 2;
  }
  return { cam: cur, since: Math.max(0, f - last) };
};
/** creeping push-in: dolly toward the look point by rate per frame since the last move ended */
const creep = (c: Cam, n: number, rate: number): Cam => {
  const k = Math.max(0.55, 1 - rate * n);
  return { ...c, pos: c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * k) as V3 };
};
const W = BOARDS.world, IN = BOARDS.india, LV = BOARDS.levant, DU = BOARDS.durand, AF = BOARDS.africa;
const hk = (x: number, y: number, z: number): V3 => [HK0[0] + x, HK0[1] + y, HK0[2] + z];
/** the opening (and closing, for the loop) world framing */
export const OPEN: Shot = { pos: W.at(66, -36, 62), look: W.at(66, 18, 0), fov: 48 };
const OPEN2: Shot = { pos: W.at(66, -22, 50), look: W.at(66, 20, 0), fov: 48, roll: -0.04 };

const CAMS: Record<number, { keys: Key[]; rate: number }> = {
  1: { rate: 0.0022, keys: [{ f: 0, s: OPEN }, { f: F(3.3), dur: 40, s: OPEN2 }] },
  2: { rate: 0.0025, keys: [
    { f: F(5.43), s: { pos: IN.at(80, -2, 30), look: IN.at(79, 24, 0), fov: 42 } },
    // the lawyer (standing in the Bay of Bengal)
    { f: F(7.75), dur: 30, s: { pos: IN.at(92.6, 6.2, 6.2), look: IN.at(88.3, 15.9, 2.4), fov: 38, roll: 0.05 } },
    // north India: the line goes through Punjab, then Bengal
    { f: F(10.0), dur: 26, s: { pos: IN.at(76.5, 12, 22), look: IN.at(75.5, 28.5, 0), fov: 44, roll: 0 } },
    { f: F(11.45), dur: 24, s: { pos: IN.at(87.5, 9, 22), look: IN.at(87.0, 24.5, 0), fov: 44, roll: 0.03 } },
    { f: F(12.5), dur: 20, s: { pos: IN.at(81, 6, 30), look: IN.at(80.5, 27, 0), fov: 46, roll: 0 } },
  ] },
  3: { rate: 0.0035, keys: [{ f: F(13.05), cut: true, s: { pos: IN.at(76.8, 24.0, 15), look: IN.at(75.3, 33.4, 0.4), fov: 38, roll: -0.05 } }] },
  4: { rate: 0.0022, keys: [
    { f: F(15.8), s: { pos: LV.at(35.6, 24.6, 26), look: LV.at(35.4, 31.6, 0), fov: 42 } },
    { f: F(18.6), dur: 30, s: { pos: LV.at(35.4, 26.0, 15), look: LV.at(35.3, 31.4, 1.2), fov: 40 } },
    { f: F(22.6), dur: 36, s: { pos: LV.at(35.6, 24.8, 22), look: LV.at(35.4, 31.6, 0.5), fov: 42, roll: 0.05 } },
    { f: F(24.5), dur: 30, s: { pos: LV.at(34.3, 26.6, 9), look: LV.at(34.9, 30.4, 1.6), fov: 40, roll: 0 } },
  ] },
  5: { rate: 0.0024, keys: [
    { f: F(27.25), s: { pos: DU.at(73.2, 26.0, 21), look: DU.at(69.8, 32.4, 0), fov: 42, roll: 0.04 } },
    { f: F(31.0), dur: 36, s: { pos: DU.at(72.0, 27.0, 15), look: DU.at(69.6, 32.6, 0.8), fov: 42, roll: 0 } },
    // the Afghan side: "never formally recognised it"
    { f: F(32.9), dur: 30, s: { pos: DU.at(68.0, 29.4, 6.4), look: DU.at(67.0, 33.2, 2.2), fov: 38, roll: -0.05 } },
  ] },
  6: { rate: 0.0022, keys: [
    { f: F(35.7), s: { pos: AF.at(18, -50, 50), look: AF.at(18, 4, 0), fov: 46 } },
  ] },
  7: { rate: 0.003, keys: [
    { f: F(39.7), cut: true, s: { pos: AF.at(10, -40, 11), look: AF.at(14, -6, 3.0), fov: 42, roll: 0.05 } },
    { f: F(40.95), dur: 30, s: { pos: AF.at(30, -45, 6.5), look: AF.at(36.5, -39.5, 2.2), fov: 38, roll: 0 } },
  ] },
  8: { rate: 0.0025, keys: [{ f: F(42.83), s: { pos: hk(-8, 6, 30), look: hk(2, 3, -6), fov: 40, roll: 0.04 } }] },
  9: { rate: 0.003, keys: [{ f: F(45.62), cut: true, s: { pos: hk(-4.5, 2.6, 24.5), look: hk(2.2, 5.6, 9.5), fov: 40, roll: -0.04 } }] },
  10: { rate: 0.0025, keys: [
    { f: F(47.66), cut: true, s: { pos: hk(4, 3.0, 22), look: hk(0, 7, -14), fov: 42 } },
    { f: F(48.5), dur: 30, s: { pos: hk(3.2, 2.2, 15.5), look: hk(1.6, 2.4, 9.6), fov: 38, roll: 0.04 } },
  ] },
  11: { rate: 0.0016, keys: [
    { f: F(51.0), s: { pos: W.at(66, -2, 34), look: W.at(62, 26, 0), fov: 46, roll: 0.03 } },
    { f: F(54.0), dur: 40, s: { pos: W.at(66, -26, 54), look: W.at(66, 20, 0), fov: 48, roll: 0 } },
    // back to the opening framing for the loop
    { f: TOTAL - 22, dur: 40, s: OPEN },
  ] },
};
/** impact kicks: flip sign every frame, decay over 7 f */
export const KICKS: { f: number; amp: number }[] = [
  ...PINS.map((p) => ({ f: p.f + 5, amp: 0.006 })),
  { f: BEAT.doc1915 + 6, amp: 0.008 }, { f: BEAT.doc1916 + 6, amp: 0.008 }, { f: BEAT.doc1917 + 6, amp: 0.008 },
  { f: BEAT.shots[0] + 2, amp: 0.01 }, { f: BEAT.shots[1] + 2, amp: 0.01 },
];
export const camAt = (id: number, f: number): Cam => {
  const c = CAMS[id], s = SHOTS[id - 1];
  const { cam, since } = run(c.keys, Math.max(f, s.a - 6));
  let out = creep(cam, since, c.rate);
  for (const k of KICKS) {
    const n = f - k.f;
    if (n >= 0 && n < 7 && f >= s.a && f < s.b) {
      const a = k.amp * (1 - n / 7) * (n % 2 ? -1 : 1);
      out = { ...out, look: [out.look[0], out.look[1] + a * 60, out.look[2]], roll: out.roll + a };
    }
  }
  return out;
};

// ---------------- lens blur (cInf px at 1080 wide; 0 = sharp) ----------------
export const dofAt = (id: number, f: number): { cInf: number; focus?: V3 } => {
  switch (id) {
    case 2: return f >= F(7.2) && f < F(10.0) ? { cInf: 11 } : { cInf: 0 };
    case 3: return { cInf: 12 };
    case 4: return f >= F(24.3) ? { cInf: 10 } : { cInf: 5 };
    case 5: return f >= F(32.6) ? { cInf: 11 } : { cInf: 0 };
    case 7: return { cInf: 9 };
    case 9: return { cInf: 12 };
    case 10: return f >= F(48.2) ? { cInf: 12 } : { cInf: 4 };
    default: return { cInf: 0 };
  }
};

// ---------------- on-screen text (from the script) ----------------
export type TextCue = { a: number; b: number; lines: { t: string; at: number; accent?: boolean }[] };
export const TEXT: TextCue[] = [
  { a: F(0.15), b: F(5.35), lines: [{ t: "1 EMPIRE.", at: F(0.15) }, { t: "5 CONFLICTS.", at: F(1.52), accent: true }, { t: "STILL IN THE NEWS.", at: F(3.21) }] },
  { a: F(6.45), b: F(13.0), lines: [{ t: "1947", at: F(6.45), accent: true }, { t: "5 WEEKS TO DIVIDE INDIA", at: F(6.9) }] },
  { a: F(16.0), b: F(27.1), lines: [{ t: "3 PROMISES.", at: F(16.0) }, { t: "1 LAND.", at: F(16.5), accent: true }] },
  { a: F(27.35), b: F(35.6), lines: [{ t: "1893", at: F(27.35), accent: true }, { t: "A BORDER STILL REJECTED", at: F(27.8) }] },
  { a: F(35.8), b: F(42.75), lines: [{ t: "BERLIN 1884", at: F(35.8), accent: true }, { t: "NO AFRICANS INVITED", at: F(40.5) }] },
  { a: F(42.9), b: F(50.9), lines: [{ t: "1842 →", at: F(43.84) }, { t: "1997 →", at: F(45.7) }, { t: "TODAY", at: F(47.7), accent: true }] },
  { a: F(51.05), b: F(55.8), lines: [{ t: "THE EMPIRE ENDED.", at: F(51.05) }, { t: "ITS BORDERS DIDN'T.", at: F(53.7), accent: true }] },
];
