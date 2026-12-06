// Our cast as lit flat sprites standing on the map dioramas (canvas pool, lit cards and effect cards from the bridge
// short's cast.ts, unchanged), plus who stands where in each shot of the empire short.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxPuff, fxBurst, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts, SKINS, INK } from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { FPS, V3, clamp01, smooth } from "./story";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}


// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const q = (v: number, n = 120) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
/** drawing resolution by on-screen size: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = cam.sun.dot(cam.right) * (mirror ? -1 : 1), sy = -cam.sun.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
/** eyelid 0 open .. 1 shut: 4-frame blinks every 0.5-2.3 s, plus one across each expression swap */
const LID = [0.5, 1, 1, 0.5];
export const lidAt = (f: number, i: number, swaps: number[] = []) => {
  for (const s of swaps) { const k = f - (s - 2) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const tmp = new THREE.Vector3();
export type Who = { i: number; o: Outfit; okey: string };
/** one character card (front view), sized by distance / scale, lit from the shot's sun */
export const person = (cam: CamInfo, who: Who, at: V3, fo: FrontOpts, scale = 1, mirror = false): Place => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.2 * scale, at[2])) / scale;
  const [w, h, k] = tier(d), light = light2D(cam, mirror), seed = ((who.i * 5 + 3) % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed };
  return { key: `F|${who.okey}|${fkey(f2)}`, x: at[0], y: at[1], z: at[2], scale, mirror, draw: (p) => bodyFront(p, who.o, f2), size: [w, h, k] };
};
/** one character card in side view (faces screen-right; mirror for screen-left) */
export const personSide = (cam: CamInfo, who: Who, at: V3, so: SideOpts, scale = 1, mirror = false): Place => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.2 * scale, at[2])) / scale;
  const [w, h, k] = tier(d), light = light2D(cam, mirror), seed = ((who.i * 5 + 3) % 7) + 1;
  const s2: SideOpts = { ...so, light, seed };
  return { key: `S|${who.okey}|${fkey(s2)}`, x: at[0], y: at[1], z: at[2], scale, mirror, draw: (p) => bodySide(p, who.o, s2), size: [w, h, k] };
};
/** tight contact pool under the feet + a soft tail away from the sun (day) */
const CONTACT: [number, number, number] = [0.2, 0.21, 0.33];
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
export const blob = (out: Stage, cam: CamInfo, at: V3, sc = 1, k = 1) => {
  const S = cam.sun, hl = Math.hypot(S.x, S.z) || 1, ox = -S.x / hl, oz = -S.z / hl, rot = Math.atan2(-ox, -oz);
  const el = Math.asin(Math.min(0.99, Math.max(0.1, S.y)));
  const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
  const tc = hexOf(TAIL, k), cc = hexOf(CONTACT, k);
  out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: at[0] + ox * c, y: at[1] + 0.018 * sc, z: at[2] + oz * c, w: 0.72 * sc, h, flat: true, rot });
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: at[0], y: at[1] + 0.022 * sc, z: at[2], w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};
export const puff = (out: Stage, at: V3, u: number, size: number) => {
  const t = q(clamp01(u), 30);
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `puff${t}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, t), x: at[0], y: at[1] + size * 0.15 * t, z: at[2], w: size * (1 + t), h: size * (1 + t), soft: true });
};
export const burst = (out: Stage, at: V3, u: number, size: number, col = "#fff3b0") => {
  if (u < 0 || u >= 1) return;
  const t = q(u, 30);
  out.fx.push({ key: `burst${t}${col}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, t, col), x: at[0], y: at[1], z: at[2], w: size, h: size });
};

// ---------------- our cast (Han court) ----------------
const SK = SKINS;
export const EMPEROR: Outfit = { jacket: "#d9a42a", pants: "#3a2a1a", boots: "#2a1e18", dress: "#e0b030", hat: "mian", moustache: "#1e1a18", beard: "#1e1a18", skin: SK[1], build: "stout" };
export const INVENTOR: Outfit = { jacket: "#4f6280", pants: "#2b2f3a", boots: "#2a1e18", dress: "#5a6f8f", trim: "#2a3550", hat: "guan", hair: "#8a8580", moustache: "#cfcac2", beard: "#d9d4cc", skin: SK[1] };
export const courtier = (v: number): Outfit => ({
  jacket: ["#7a2a34", "#2a5060", "#5e4280", "#3a6034", "#80542a", "#304a78"][v % 6], pants: "#2b2f3a", boots: "#2a1e18",
  dress: ["#8c2f3a", "#2f5a6a", "#6a4a8a", "#3f6a3a", "#8a5a2a", "#3a5688"][v % 6], hat: "guan", hair: "#1e1a18",
  moustache: v % 3 !== 1 ? "#1e1a18" : undefined, beard: v % 3 === 0 ? "#1e1a18" : undefined, skin: SK[[1, 2, 1, 3, 2, 1][v % 6]], build: v % 4 === 1 ? "stout" : "adult",
});
export const guard = (v: number): Outfit => ({
  jacket: ["#7a2f2a", "#6a3a2a", "#7a2f2a"][v % 3], pants: "#3a3030", boots: INK, hat: "helmet", plume: "#d03a30", rifle: true, spear: true,
  belt: "#c9a24a", moustache: v % 2 ? "#1e1a18" : undefined, skin: SK[[1, 3, 2][v % 3]], build: v % 3 === 2 ? "stout" : "adult",
});
export { smooth, FPS };
