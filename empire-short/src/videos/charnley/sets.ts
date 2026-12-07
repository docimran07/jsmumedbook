// The sets of the orthopaedics reel, each a THREE.Group built at the origin (world.ts shows one per shot):
// a village lane at sunset, a modern operating theatre, a 16th-century surgeon's tent, an 1851 field camp, a WWI trench,
// a 1930s Spanish field hospital + ward, a desert medevac, a Pakistani hospital at night, a window at sunrise.
// Interiors: walls and roofs never cast shadows (the camera-relative sun would black them out).
import * as THREE from "three";
import { twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { DOOR, OT_TABLE, LIGHTBOX, CLOCK, CAULDRON, TENT_TABLE, SIDE_TABLE, STOOL, HELI, WIN, STRETCHER_Y, SetName } from "./story";

export const lam = (col: string, extra: THREE.MeshLambertMaterialParameters = {}) => twoTone(new THREE.MeshLambertMaterial({ color: col, ...extra }));
export const phong = (col: string, shin = 60, spec = "#a0a0a0") => twoTone(new THREE.MeshPhongMaterial({ color: col, shininess: shin, specular: new THREE.Color(spec) }));
/** unlit HDR emissive (bloom threshold 1.0): k > 1 glows */
export const glow = (col: string, k = 2.2) => { const c = new THREE.Color(col); c.multiplyScalar(k); return new THREE.MeshBasicMaterial({ color: c }); };
export const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
export const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export const noiseTex = (base: string, dots: string[], seed: number, rep: number, n = 900) => ctex(512, 512, (g) => {
  const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.05 + r() * 0.1; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 16, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [rep, rep]);
export const tileTex = (base: string, line: string, rep: [number, number], n = 8) => ctex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = line; g.lineWidth = 3;
  for (let i = 0; i <= n; i++) { const k = (i * 256) / n; g.beginPath(); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.stroke(); }
}, rep);
const plankTex = (base: string, rep: [number, number]) => ctex(256, 256, (g) => {
  const r = rng(7);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = `rgba(40,20,10,${0.1 + r() * 0.15})`; g.fillRect(0, y + 2, 256, 26); g.fillStyle = "rgba(30,15,8,0.8)"; g.fillRect(0, y, 256, 3); }
}, rep);
export const canvasTex = (base: string, rep: [number, number]) => ctex(256, 256, (g) => {
  const r = rng(13);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,60,30,0.06)" : "rgba(255,240,210,0.06)"; g.fillRect(r() * 256, r() * 256, 2 + r() * 30, 1 + r() * 3); }
  g.strokeStyle = "rgba(80,55,30,0.35)"; g.lineWidth = 3; for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
}, rep);

export const box = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0, cast = true) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
export const cyl = (r0: number, r1: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 14) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o;
};
/** a cylinder from a to b */
export const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, seg = 8) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg), m);
  o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  o.castShadow = true; o.receiveShadow = true; return o;
};
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** set position (and rotation) and return the object */
export const place = <T extends THREE.Object3D>(o: T, p: { position: THREE.Vector3; rotation?: THREE.Euler }) => { o.position.copy(p.position); if (p.rotation) o.rotation.copy(p.rotation); return o; };
const noShadow = (o: THREE.Object3D) => { o.traverse((m) => { (m as THREE.Mesh).castShadow = false; }); return o; };
export const tree = (s: number, leaf: THREE.Material, trunk: THREE.Material) => {
  const g = new THREE.Group();
  const t = cyl(0.12 * s, 0.18 * s, 1.8 * s, trunk, 0, 0.9 * s, 0, 6);
  const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 * s, 1), leaf); c.position.y = 2.4 * s; c.scale.set(1, 0.85, 1); c.castShadow = true;
  g.add(t, c); return g;
};
export const ground = (col: string, dots: string[], seed: number, size = 400, rep = 60) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), lam("#ffffff", { map: noiseTex(col, dots, seed, rep) }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
};

// ---------------- props ----------------
/** a lying leg along +x: hip at x 0, foot at ~+0.92 (y = the leg's centre line). pants cover the thigh. */
export const makeLeg = (skin: string, pants: string) => {
  const g = new THREE.Group(), sk = lam(skin), pm = lam(pants);
  const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.36, 6, 14), pm); thigh.rotation.z = Math.PI / 2; thigh.position.x = 0.2;
  const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.38, 6, 14), sk); shin.rotation.z = Math.PI / 2; shin.position.x = 0.62;
  const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 6, 10), sk); foot.position.set(0.9, 0.06, 0); foot.rotation.z = 0.15;
  for (const m of [thigh, shin, foot]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  return g;
};
/** plaster cast around the shin of makeLeg(): n bands that show one by one (wrap progress) */
export const makeCast = (n = 12, doodles = false) => {
  const g = new THREE.Group(), segs: THREE.Mesh[] = [];
  const tex = ctex(256, 128, (c) => {
    c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, 256, 128);
    c.strokeStyle = "rgba(150,140,120,0.45)"; c.lineWidth = 3;
    for (let x = -128; x < 256; x += 22) { c.beginPath(); c.moveTo(x, 128); c.lineTo(x + 60, 0); c.stroke(); }
    if (doodles) {
      c.fillStyle = "#e2453c"; c.font = "bold 34px sans-serif"; c.fillText("♥", 30, 70);
      c.fillStyle = "#3a6fa8"; c.font = "bold 22px sans-serif"; c.fillText("Get well!", 110, 50);
      c.fillStyle = "#2b7a4b"; c.fillText("★", 70, 110); c.fillStyle = "#7a4ab0"; c.fillText("Ali", 180, 100);
    }
  });
  const mat = lam("#ffffff", { map: tex });
  for (let i = 0; i < n; i++) {
    const L = 0.5 / n, s = new THREE.Mesh(new THREE.CylinderGeometry(0.078 + (i % 2) * 0.003, 0.078, L * 1.05, 18), mat);
    s.rotation.z = Math.PI / 2; s.position.x = 0.92 - 0.06 - (i + 0.5) * L; s.castShadow = true; s.receiveShadow = true;
    g.add(s); segs.push(s);
  }
  // foot part of the cast
  const ft = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.13, 6, 12), mat); ft.position.set(0.9, 0.06, 0); ft.rotation.z = 0.15; g.add(ft);
  return { g, segs, foot: ft };
};
/** Thomas splint: padded ring at the hip, two side rods past the foot, a W end and cloth slings (along +x) */
export const makeSplint = () => {
  const g = new THREE.Group(), steel = phong("#b8bcc4", 80, "#ffffff"), leather = lam("#7a4a2a"), cloth = lam("#efe8d6");
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 10, 28), leather); ring.rotation.y = Math.PI / 2; ring.castShadow = true; g.add(ring);
  for (const z of [-0.13, 0.13]) g.add(rod(V(0, 0, z), V(1.18, 0, z * 0.7), 0.012, steel));
  g.add(rod(V(1.18, 0, -0.09), V(1.26, 0, 0), 0.012, steel), rod(V(1.26, 0, 0), V(1.18, 0, 0.09), 0.012, steel));
  for (const x of [0.25, 0.48, 0.66, 0.84]) g.add(box(0.07, 0.02, 0.26, cloth, x, -0.07, 0));
  return g;
};
/** ring (Ilizarov-style) external fixator around the shin of makeLeg() */
export const makeFixator = () => {
  const g = new THREE.Group(), steel = phong("#c4c8d0", 90, "#ffffff"), ringM = phong("#6a7a8a", 70, "#e0e0e0");
  for (const x of [0.44, 0.62, 0.8]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 32), ringM); r.rotation.y = Math.PI / 2; r.position.x = x; r.castShadow = true; g.add(r);
    g.add(rod(V(x, -0.16, -0.06), V(x, 0.16, 0.06), 0.004, steel), rod(V(x, -0.06, -0.16), V(x, 0.06, 0.16), 0.004, steel));
  }
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4, y = Math.sin(a) * 0.14, z = Math.cos(a) * 0.14; g.add(rod(V(0.42, y, z), V(0.82, y, z), 0.008, steel)); }
  return g;
};
const stretcher = (len = 2.3) => {
  const g = new THREE.Group(), wood = lam("#7a5a3a"), canvasM = lam("#c8b88a");
  for (const z of [-0.3, 0.3]) g.add(rod(V(-len / 2, 0, z), V(len / 2, 0, z), 0.025, wood));
  g.add(box(len - 0.5, 0.02, 0.58, canvasM, 0, -0.01, 0));
  return g;
};
export const tableW = (w: number, d: number, h: number, m: THREE.Material) => {
  const g = new THREE.Group();
  g.add(box(w, 0.07, d, m, 0, h - 0.035, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.07, h - 0.07, 0.07, m, sx * (w / 2 - 0.08), (h - 0.07) / 2, sz * (d / 2 - 0.08)));
  return g;
};
export const bed = (sheet: string) => {
  const g = new THREE.Group(), frame = phong("#c8ccd2", 40), mat = lam(sheet);
  g.add(box(2.0, 0.06, 0.9, frame, 0, 0.5, 0), box(1.95, 0.16, 0.86, mat, 0, 0.61, 0), box(0.4, 0.1, 0.6, lam("#ffffff"), -0.75, 0.74, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(0.025, 0.025, 0.5, frame, sx * 0.95, 0.25, sz * 0.42, 8));
  g.add(box(0.05, 0.5, 0.9, frame, -1.0, 0.75, 0));
  return g;
};
const flame = (m: THREE.Material) => { const o = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 8), m); o.layers.set(NOINK); return o; };

// ---------------- the sets ----------------
export type Sets = {
  groups: Record<SetName, THREE.Group>;
  ot: { lamp: THREE.Mesh[]; legCast: THREE.Group; legFix: THREE.Group; sheet: THREE.Mesh; drape: THREE.Mesh; castSegs: THREE.Mesh[]; ecg: THREE.CanvasTexture; ecgDraw: (t: number) => void; nightWin: THREE.Mesh };
  tent: { flames: THREE.Mesh[]; coals: THREE.Mesh; bubbles: THREE.Mesh[]; fingers: THREE.Object3D[]; loop: THREE.Mesh; vessel: THREE.Mesh; tail: THREE.Mesh };
  camp: { segs: THREE.Mesh[]; roll: THREE.Mesh; footCast: THREE.Mesh };
  trench: { stretchers: THREE.Group[]; splints: THREE.Group[]; crates: THREE.Group };
  spain: { bulb: THREE.Mesh; castLeg: THREE.Mesh };
  desert: { heli: THREE.Group; rotor: THREE.Group; tail: THREE.Group; disc: THREE.Mesh; litter: THREE.Group };
  night: { flag: THREE.Mesh; flagBase: Float32Array; lights: THREE.MeshBasicMaterial[]; trolley: THREE.Group };
};

export function buildSets(root: THREE.Object3D): Sets {
  const mk = () => { const g = new THREE.Group(); root.add(g); return g; };
  const groups = { home: mk(), ot: mk(), tent: mk(), camp: mk(), trench: mk(), spain: mk(), ward: mk(), desert: mk(), night: mk(), window: mk(), workshop: mk(), bones: mk() } as Record<SetName, THREE.Group>;
  const r = rng(5);
  const leaf = lam("#5f8f3a"), leaf2 = lam("#4f7f36"), trunk = lam("#6a4a30"), wood = lam("#7a5232"), dark = lam("#2a2226");

  // ===== HOME: a village lane at sunset (house fronts at z = -3.4, lane along x) =====
  {
    const G = groups.home;
    G.add(ground("#b8946a", ["#8a6a48", "#d4b48a", "#a07a58"], 3, 300, 50));
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(120, 5), lam("#ffffff", { map: noiseTex("#c8a678", ["#9a7a58", "#e0c49c"], 4, 6) }));
    lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.01, 0); lane.receiveShadow = true; G.add(lane);
    const walls = ["#d9b48a", "#e6cfa6", "#c98f6a", "#e0c8a0", "#b8735a"];
    let x = -26;
    let i = 0;
    while (x < 26) {
      const w = 4.6 + r() * 2.4, h = 3.0 + r() * 0.9, col = walls[i % walls.length];
      const wm = lam("#ffffff", { map: noiseTex(col, ["#7a5a40", "#ffffff"], 20 + i, 1, 220) });
      const hx = x + w / 2, g = new THREE.Group(); g.position.set(hx, 0, -3.4 - 3);
      g.add(box(w, h, 6, wm, 0, h / 2, 0), box(w + 0.1, 0.35, 6.1, lam(col), 0, h + 0.17, 0));
      const isHome = Math.abs(hx - DOOR[0]) < w / 2;
      const dx = isHome ? DOOR[0] - hx : (r() - 0.5) * (w - 2);
      g.add(box(1.1, 2.1, 0.08, lam("#1a1418"), dx, 1.05, 3.0));          // doorway (dark inside)
      const doorCol = ["#2f7a5a", "#3a5a8a", "#8a3a2a"][i % 3];
      g.add(box(0.55, 2.0, 0.05, lam(doorCol), dx - 0.78, 1.0, 3.18));     // door leaf, open
      g.add(box(1.4, 0.12, 0.25, lam(col), dx, 2.2, 3.08));                // lintel
      for (const s of [-1, 1]) if (Math.abs(dx + s * 1.6) < w / 2 - 0.6) {
        g.add(box(0.8, 0.8, 0.06, lam("#2a2a34"), dx + s * 1.6, 1.6, 3.02));
        for (let k = 0; k < 4; k++) g.add(box(0.03, 0.8, 0.03, lam("#3a3a40"), dx + s * 1.6 - 0.3 + k * 0.2, 1.6, 3.06));
      }
      if (r() < 0.5) g.add(cyl(0.45, 0.45, 0.9, lam("#3a3a44"), (r() - 0.5) * w * 0.6, h + 0.8, 0.5, 12)); // water tank
      G.add(g);
      x += w + 0.15; i++;
    }
    // poles + wires, trees behind the houses
    for (const px of [-9, 5, 18]) { G.add(cyl(0.08, 0.1, 7, lam("#8a8a86"), px, 3.5, -2.6, 8)); }
    for (const [a, b] of [[-9, 5], [5, 18]]) G.add(rod(V(a, 6.7, -2.6), V(b, 6.5, -2.6), 0.012, dark));
    for (let k = 0; k < 9; k++) { const t = tree(1.2 + r() * 0.7, k % 2 ? leaf : leaf2, trunk); t.position.set(-24 + k * 6 + r() * 2, 0, -13 - r() * 6); G.add(t); }
    G.add(place(tree(1.3, leaf, trunk), { position: V(6.5, 0, 3.2) }));
  }

  // ===== OT: operating theatre (no front wall; the camera stands at +z) =====
  const ot = (() => {
    const G = groups.ot;
    const wall = lam("#ffffff", { map: tileTex("#cfe6e2", "#a9c8c4", [6, 2], 8) }), floor = lam("#ffffff", { map: tileTex("#9fb4b0", "#7f9894", [8, 8], 6) });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), floor); fl.rotation.x = -Math.PI / 2; fl.position.z = 1; fl.receiveShadow = true; G.add(fl);
    G.add(box(10, 3.4, 0.2, wall, 0, 1.7, -5, false), box(0.2, 3.4, 12, wall, -5, 1.7, 1, false), box(0.2, 3.4, 12, wall, 5, 1.7, 1, false), box(10, 0.2, 12, lam("#e8f0f0"), 0, 3.4, 1, false));
    // table: pedestal + top + green drape
    const steel = phong("#b8c0c8", 70, "#ffffff");
    G.add(cyl(0.18, 0.28, 0.85, steel, OT_TABLE[0], 0.43, OT_TABLE[2]), box(2.0, 0.1, 0.62, phong("#5a6470", 40), OT_TABLE[0], 0.9, OT_TABLE[2]));
    const drape = box(2.1, 0.05, 0.9, lam("#2f8a6a"), OT_TABLE[0], 0.97, OT_TABLE[2]); G.add(drape);
    // patient under a sheet (for the cast and the operations): body mound + pillow
    const sheet = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.9, 6, 16), lam("#2f8a6a")); sheet.rotation.z = Math.PI / 2; sheet.scale.set(1, 1, 1.2); sheet.position.set(-0.45, 1.08, 0); sheet.castShadow = true; G.add(sheet);
    // the leg with the cast (shot 9) and with the fixator (shots 19, 22)
    const legCast = makeLeg("#c99067", "#3b5b9a"); legCast.position.set(0.05, 1.08, 0.05);
    const cst = makeCast(12, true); legCast.add(cst.g); G.add(legCast);
    const legFix = makeLeg("#c99067", "#2f8a6a"); legFix.position.set(0.05, 1.08, 0.05); legFix.add(makeFixator()); G.add(legFix);
    // lamp: arm + two domes with bright discs
    const lamp: THREE.Mesh[] = [];
    G.add(cyl(0.04, 0.04, 1.0, steel, 0, 2.9, 0, 8));
    for (const [lx, lz] of [[-0.45, 0.15], [0.55, -0.1]]) {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), phong("#e8ecf0", 60)); dome.position.set(lx, 2.35, lz); G.add(dome);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), glow("#fffdf4", 3.2)); disc.rotation.x = Math.PI / 2; disc.position.set(lx, 2.34, lz); disc.layers.set(NOINK); G.add(disc); lamp.push(disc);
      G.add(rod(V(0, 2.45, 0), V(lx, 2.6, lz), 0.03, steel));
    }
    // monitor with an ECG trace
    const ecgCv = document.createElement("canvas"); ecgCv.width = 256; ecgCv.height = 160;
    const ecg = new THREE.CanvasTexture(ecgCv); ecg.colorSpace = THREE.SRGBColorSpace;
    const ecgDraw = (t: number) => {
      const g = ecgCv.getContext("2d")!;
      g.fillStyle = "#06140f"; g.fillRect(0, 0, 256, 160);
      g.strokeStyle = "#3dff8a"; g.lineWidth = 4; g.beginPath();
      for (let x = 0; x < 256; x += 2) { const ph = ((x / 256) * 3 - t * 1.2) % 1, p = ph < 0 ? ph + 1 : ph; const y = 70 - (p > 0.4 && p < 0.45 ? 50 : p > 0.45 && p < 0.5 ? -25 : 0) - 6 * Math.sin(p * 20); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
      g.fillStyle = "#3dff8a"; g.font = "bold 34px sans-serif"; g.fillText("72", 18, 140); g.fillStyle = "#4ad0ff"; g.fillText("98%", 150, 140);
      ecg.needsUpdate = true;
    };
    ecgDraw(0);
    const mon = new THREE.Group(); mon.position.set(-1.9, 0, -0.9);
    mon.add(cyl(0.03, 0.03, 1.5, steel, 0, 0.75, 0, 8), box(0.6, 0.42, 0.08, dark, 0, 1.65, 0));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.36), new THREE.MeshBasicMaterial({ map: ecg, color: new THREE.Color(1.6, 1.6, 1.6) })); scr.position.set(0, 1.65, 0.045); scr.layers.set(NOINK); mon.add(scr);
    mon.rotation.y = 0.5; G.add(mon);
    // instrument trolley
    const tr = tableW(0.8, 0.5, 0.9, steel); tr.position.set(1.6, 0, -0.9);
    for (let k = 0; k < 5; k++) tr.add(box(0.18, 0.015, 0.025, phong("#e0e4ea", 90, "#ffffff"), -0.25 + k * 0.12, 0.91, (k % 2) * 0.08 - 0.04));
    G.add(tr);
    // x-ray viewer (a femur with a plate and screws), wall clock at 3, theatre doors
    const xray = ctex(384, 256, (g) => {
      g.fillStyle = "#0b1420"; g.fillRect(0, 0, 384, 256);
      for (const [x0, w] of [[40, 150], [200, 150]] as const) {
        g.fillStyle = "rgba(170,200,230,0.18)"; g.beginPath(); g.ellipse(x0 + w / 2, 128, 60, 118, 0, 0, 7); g.fill();
        g.fillStyle = "#dfeaf4"; g.beginPath(); g.ellipse(x0 + w / 2, 30, 30, 22, 0, 0, 7); g.fill();
        g.fillRect(x0 + w / 2 - 14, 30, 28, 200); g.beginPath(); g.ellipse(x0 + w / 2, 232, 34, 18, 0, 0, 7); g.fill();
      }
      g.strokeStyle = "#0b1420"; g.lineWidth = 6; g.beginPath(); g.moveTo(98, 120); g.lineTo(135, 140); g.stroke(); // fracture (left)
      g.fillStyle = "#9aa6b0"; g.fillRect(286, 70, 12, 120); g.fillStyle = "#c8d2da"; for (let y = 82; y < 190; y += 22) g.fillRect(270, y, 46, 5); // plated (right)
      g.fillStyle = "#ffffff"; g.font = "bold 18px sans-serif"; g.fillText("L", 16, 26); g.fillText("R", 356, 26);
    });
    const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ map: xray, color: new THREE.Color(1.9, 1.9, 1.9) }));
    lb.position.set(LIGHTBOX[0], LIGHTBOX[1], LIGHTBOX[2] + 0.06); lb.layers.set(NOINK); G.add(lb, box(1.62, 1.12, 0.08, phong("#d8dde2", 40), LIGHTBOX[0], LIGHTBOX[1], LIGHTBOX[2]));
    const face = ctex(256, 256, (g) => {
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#2a2a34"; g.stroke();
      g.fillStyle = "#2a2a34"; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 95 - 5, 128 - Math.cos(a) * 95 - 5, 10, 10); }
      g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke(); // minute at 12
      g.lineWidth = 14; g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 128); g.stroke(); // hour at 3
      g.fillStyle = "#c0353a"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
    });
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), lam("#ffffff", { map: face })); clock.position.set(CLOCK[0], CLOCK[1], CLOCK[2] + 0.12); G.add(clock);
    const doorM = phong("#9fb8c0", 30);
    for (const s of [-1, 1]) {
      G.add(box(0.9, 2.2, 0.06, doorM, 0.2 + s * 0.46, 1.1, -4.88, false));
      const w = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), lam("#3a5060")); w.position.set(0.2 + s * 0.46, 1.6, -4.84); G.add(w);
    }
    // a dark window high on the left wall (night: shows it is night outside)
    const nightWin = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ color: untone("#0e1a3a") })); nightWin.position.set(-4.88, 2.3, -1.5); nightWin.rotation.y = Math.PI / 2; G.add(nightWin);
    return { lamp, legCast, legFix, sheet, drape, castSegs: cst.segs, ecg, ecgDraw, nightWin };
  })();

  // ===== TENT: a 16th-century surgeon's tent (open front at +z) =====
  const tent = (() => {
    const G = groups.tent;
    G.add(ground("#4a3426", ["#2a1c14", "#6a4a34"], 8, 120, 30));
    const cv = lam("#ffffff", { map: canvasTex("#c8a878", [3, 1]), side: THREE.DoubleSide });
    G.add(box(9, 2.4, 0.06, cv, 0, 1.2, -3, false));
    for (const s of [-1, 1]) G.add(box(0.06, 2.4, 6, cv, s * 4.5, 1.2, 0, false));
    for (const s of [-1, 1]) { const rf = box(9.2, 0.05, 3.6, cv, 0, 0, 0, false); rf.position.set(0, 2.4 + 1.0 / 2 + 0.02, s * 1.55); rf.rotation.x = s * 0.33; G.add(rf); }
    for (const x of [-2.2, 2.2]) G.add(cyl(0.06, 0.07, 3.4, wood, x, 1.7, -0.1, 8));
    // straw on the floor, a rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.6), lam("#7a2f2a")); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.4, 0.012, -0.5); G.add(rug);
    // brazier + cauldron with boiling oil
    const iron = phong("#3a3438", 40, "#806a60");
    const br = new THREE.Group(); br.position.set(...CAULDRON);
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; br.add(rod(V(Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32), V(Math.cos(a) * 0.22, 0.55, Math.sin(a) * 0.22), 0.025, iron)); }
    br.add(place(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.14, 16), iron), { position: V(0, 0.58, 0) }));
    const coals = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), glow("#ff6a20", 2.4)); coals.rotation.x = -Math.PI / 2; coals.position.y = 0.66; coals.layers.set(NOINK); br.add(coals);
    const flames: THREE.Mesh[] = [];
    const fm = glow("#ffa040", 2.8);
    for (let k = 0; k < 6; k++) { const f = flame(fm); const a = k * 1.1; f.position.set(Math.cos(a) * 0.16, 0.78, Math.sin(a) * 0.16); br.add(f); flames.push(f); }
    const pot = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.18, 0.02], [0.3, 0.14], [0.32, 0.3], [0.28, 0.44], [0.31, 0.47]].map(([a, b]) => new THREE.Vector2(a, b)), 24), iron);
    pot.position.y = 0.72; pot.castShadow = true; br.add(pot);
    const oil = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), twoTone(new THREE.MeshPhongMaterial({ color: "#a8661a", shininess: 90, specular: new THREE.Color("#ffd080") })));
    oil.rotation.x = -Math.PI / 2; oil.position.y = 1.13; br.add(oil);
    const bubbles: THREE.Mesh[] = [];
    const bm = twoTone(new THREE.MeshPhongMaterial({ color: "#c8842a", shininess: 90, specular: new THREE.Color("#fff0c0") }));
    for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), bm); b.position.set((r() - 0.5) * 0.36, 1.13, (r() - 0.5) * 0.36); br.add(b); bubbles.push(b); }
    // a ladle leaning in the pot
    br.add(rod(V(0.05, 1.0, 0.0), V(0.42, 1.55, -0.1), 0.015, iron));
    G.add(br);
    // the wounded soldier's table + linen
    const tb = tableW(2.0, 0.8, 0.85, wood); tb.position.set(...TENT_TABLE); G.add(tb);
    G.add(box(1.9, 0.03, 0.75, lam("#e8e0cc"), TENT_TABLE[0], 0.87, TENT_TABLE[2]));
    // ligature close-up on a linen cloth at the near end of the table: artery, thread loop, needle
    const lig = new THREE.Group(); lig.position.set(TENT_TABLE[0] + 0.05, 0.9, TENT_TABLE[2] + 0.15);
    const curve = new THREE.CatmullRomCurve3([V(-0.28, 0.02, 0.05), V(-0.1, 0.03, -0.02), V(0.1, 0.03, 0.02), V(0.3, 0.02, -0.04)]);
    const vessel = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.022, 12), twoTone(new THREE.MeshPhongMaterial({ color: "#c0283a", shininess: 70, specular: new THREE.Color("#ffb0b0") })));
    vessel.castShadow = true; lig.add(vessel);
    const threadM = lam("#2a2a30");
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.005, 8, 28), threadM); loop.rotation.y = Math.PI / 2 + 0.2; loop.position.set(0.0, 0.03, 0.0); lig.add(loop);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.05, 0), V(0.06, 0.06, 0.1), V(0.15, 0.03, 0.18)]), 16, 0.004, 6), threadM); lig.add(tail);
    const needle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.004, 6, 20, Math.PI), phong("#d8dce4", 90, "#ffffff")); needle.position.set(0.17, 0.02, 0.18); needle.rotation.x = -Math.PI / 2; lig.add(needle);
    G.add(lig);
    // side table: iron hand + peg leg
    const st = tableW(1.2, 0.7, 0.9, wood); st.position.set(...SIDE_TABLE); G.add(st);
    const metal = phong("#8a8e96", 80, "#ffffff");
    const hand = new THREE.Group(); hand.position.set(SIDE_TABLE[0] - 0.1, 0.96, SIDE_TABLE[2] + 0.05); hand.rotation.set(-Math.PI / 2 + 0.25, 0, 0.3);
    hand.add(box(0.16, 0.2, 0.05, metal, 0, 0, 0), cyl(0.06, 0.07, 0.2, metal, 0, -0.18, 0));
    for (let k = 0; k < 3; k++) hand.add(place(new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), lam("#3a3a40")), { position: V(-0.05 + k * 0.05, 0.05, 0.028) }));
    const fingers: THREE.Object3D[] = [];
    for (let k = 0; k < 4; k++) {
      const piv = new THREE.Group(); piv.position.set(-0.06 + k * 0.04, 0.1, 0);
      const s1 = cyl(0.014, 0.014, 0.08, metal, 0, 0.04, 0, 8), j = new THREE.Group(); j.position.y = 0.08;
      j.add(cyl(0.013, 0.012, 0.06, metal, 0, 0.03, 0, 8)); piv.add(s1, j); hand.add(piv); fingers.push(piv, j);
    }
    const th = new THREE.Group(); th.position.set(0.08, 0.0, 0); th.rotation.z = -0.8; th.add(cyl(0.015, 0.014, 0.08, metal, 0, 0.04, 0, 8)); hand.add(th);
    G.add(hand);
    const peg = new THREE.Group(); peg.position.set(SIDE_TABLE[0] + 0.3, 0.96, SIDE_TABLE[2] - 0.1); peg.rotation.set(0, 0.4, Math.PI / 2);
    peg.add(cyl(0.1, 0.08, 0.3, lam("#6a4a2a"), 0, 0.15, 0), cyl(0.03, 0.03, 0.5, metal, 0, -0.25, 0, 8), box(0.14, 0.05, 0.08, metal, 0, -0.52, 0.03));
    G.add(peg);
    // lantern
    G.add(cyl(0.005, 0.005, 0.7, dark, 1.6, 2.6, -2.2, 4));
    const lan = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), glow("#ffc070", 2.6)); lan.position.set(1.6, 2.2, -2.2); lan.layers.set(NOINK); G.add(lan);
    return { flames, coals, bubbles, fingers, loop, vessel, tail };
  })();

  // ===== CAMP 1851: a canopy field station, the leg on a stool, cannons + tents behind =====
  const camp = (() => {
    const G = groups.camp;
    G.add(ground("#7f9a4e", ["#5a7a3a", "#a8b868", "#8a8a48"], 12, 500, 90));
    const cv = lam("#ffffff", { map: canvasTex("#e8dcc0", [2, 1]), side: THREE.DoubleSide });
    const roof = box(5.4, 0.05, 4.4, cv, -0.2, 2.6, -0.4, false); G.add(roof);
    for (const [x, z] of [[-2.8, -2.5], [2.4, -2.5], [-2.8, 1.7], [2.4, 1.7]]) G.add(cyl(0.05, 0.05, 2.6, wood, x, 1.3, z, 6));
    // crate the soldier sits on, a blanket over his lap, the stool with the leg
    G.add(box(0.7, 0.45, 0.5, lam("#8a6a44"), -0.75, 0.225, 0.35));
    G.add(box(0.6, 0.58, 0.32, lam("#6a3a3a"), -0.72, 0.29, 0.66));                          // blanket (hides his own legs)
    G.add(box(0.42, 0.42, 0.36, wood, STOOL[0] + 0.15, 0.21, STOOL[2]));
    const leg = makeLeg("#f0c8a0", "#c8c4b8"); leg.position.set(-0.55, 0.54, STOOL[2]); leg.rotation.z = -0.08; G.add(leg);
    const cst = makeCast(12); leg.add(cst.g);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 14), lam("#f4f2ea")); roll.castShadow = true; G.add(roll);
    // bucket of plaster, bandage rolls on a small table
    G.add(cyl(0.16, 0.13, 0.3, lam("#6a5a4a"), 1.2, 0.15, 0.9, 12), cyl(0.15, 0.15, 0.02, lam("#f0ece0"), 1.2, 0.3, 0.9, 12));
    const t2 = tableW(0.9, 0.6, 0.8, wood); t2.position.set(1.4, 0, -1.4); G.add(t2);
    for (let k = 0; k < 4; k++) G.add(cyl(0.05, 0.05, 0.1, lam("#f4f2ea"), 1.1 + k * 0.18, 0.86, -1.4, 10));
    // the camp beyond: tents, cannons, trees
    const tentM = lam("#ffffff", { map: canvasTex("#e2d6b8", [1, 1]) });
    for (let k = 0; k < 7; k++) {
      const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.8, 2.2, 4, 1), tentM); tt.rotation.y = Math.PI / 4; tt.scale.set(1, 1, 1.6);
      tt.position.set(-14 + k * 5 + r() * 2, 1.1, -12 - r() * 8); tt.castShadow = true; G.add(tt);
    }
    const bronze = phong("#5a4a3a", 50, "#a08060");
    for (const [cx, cz] of [[-6, -6], [6.5, -8]]) {
      const c = new THREE.Group(); c.position.set(cx, 0, cz); c.rotation.y = 0.5;
      c.add(rod(V(-0.2, 0.7, 0), V(1.6, 0.95, 0), 0.12, bronze), box(1.2, 0.2, 0.3, wood, -0.6, 0.45, 0));
      for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 6, 16), wood); w.position.set(0, 0.5, s * 0.35); w.castShadow = true; c.add(w); }
      G.add(c);
    }
    for (let k = 0; k < 10; k++) { const t = tree(1.3 + r(), k % 2 ? leaf : leaf2, trunk); t.position.set(-30 + k * 7, 0, -26 - r() * 10); G.add(t); }
    return { segs: cst.segs, roll, footCast: cst.foot };
  })();

  // ===== TRENCH (along x): far wall z = -1.6 (2.2 m), low parapet z = +1.4 (1.0 m) =====
  const trench = (() => {
    const G = groups.trench;
    const mud = lam("#ffffff", { map: noiseTex("#6a5440", ["#4a3a2a", "#8a7058", "#5a4636"], 21, 40) });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 3.0), mud); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; G.add(fl);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), mud); top.rotation.x = -Math.PI / 2; top.position.set(0, 2.2, -101.6); top.receiveShadow = true; G.add(top);
    const near = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), mud); near.rotation.x = -Math.PI / 2; near.position.set(0, 1.0, 31.4); near.receiveShadow = true; G.add(near);
    const duck = lam("#ffffff", { map: plankTex("#8a6a48", [20, 1]) });
    G.add(box(80, 0.06, 0.9, duck, 0, 0.03, 0.1));
    const sand = ["#b8a07a", "#a8906a", "#c4ac84"].map((c) => lam(c));
    const bagGeo = new THREE.CapsuleGeometry(0.17, 0.42, 4, 8); bagGeo.rotateZ(Math.PI / 2); bagGeo.scale(1, 0.62, 1.1);
    const bags = (z: number, rows: number, n: number) => {
      const meshes = sand.map((m) => new THREE.InstancedMesh(bagGeo, m, Math.ceil((rows * n) / 3) + 2));
      const cnt = [0, 0, 0], q = new THREE.Object3D();
      for (let row = 0; row < rows; row++) for (let k = 0; k < n; k++) {
        const j = (row * 7 + k) % 3; q.position.set(-40 + k * 0.78 + (row % 2) * 0.39, 0.12 + row * 0.215, z + (r() - 0.5) * 0.05); q.rotation.set(0, (r() - 0.5) * 0.15, (r() - 0.5) * 0.08); q.updateMatrix();
        meshes[j].setMatrixAt(cnt[j]++, q.matrix);
      }
      meshes.forEach((m, j) => { m.count = cnt[j]; m.castShadow = true; m.receiveShadow = true; G.add(m); });
    };
    bags(-1.65, 10, 104); bags(1.45, 5, 104);
    // revetment posts, a firestep, barbed wire on the far side, craters
    for (let x = -30; x <= 30; x += 3) G.add(box(0.12, 2.4, 0.12, wood, x, 1.2, -1.42));
    G.add(box(80, 0.35, 0.4, duck, 0, 0.18, -1.2));
    const wireM = lam("#3a3a3a");
    for (let x = -30; x <= 30; x += 4) {
      G.add(rod(V(x, 2.2, -4), V(x + 0.1, 3.1, -4), 0.03, wood));
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.008, 4, 30), wireM); coil.position.set(x + 2, 2.55, -4); coil.rotation.y = Math.PI / 2 + 0.3; G.add(coil);
    }
    for (let x = -30; x <= 30; x += 4) G.add(rod(V(x, 2.9, -4), V(x + 4, 2.85, -4), 0.006, wireM));
    for (let k = 0; k < 14; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(1.4 + r(), 0.35, 6, 16), mud); c.rotation.x = Math.PI / 2; c.scale.z = 0.4; c.position.set(-40 + r() * 80, 2.2, -8 - r() * 40); G.add(c); }
    for (let k = 0; k < 8; k++) G.add(place(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 2 + r() * 2, 5), lam("#3a2e24")), { position: V(-30 + r() * 60, 3.0, -20 - r() * 40), rotation: new THREE.Euler(r() * 0.4, 0, r() * 0.4) }));
    // stretchers (carried / resting) and splints; crates for the resting stretcher
    const stretchers = [0, 1, 2].map(() => { const s = stretcher(); G.add(s); return s; });
    const splints = [0, 1, 2].map(() => { const s = makeSplint(); G.add(s); return s; });
    const crates = new THREE.Group(); crates.add(box(0.45, 0.62, 0.5, lam("#7a5a3a"), -0.85, 0.31, 0), box(0.45, 0.62, 0.5, lam("#6a4a2e"), 0.85, 0.31, 0)); G.add(crates);
    return { stretchers, splints, crates };
  })();

  // ===== SPAIN 1930s: field hospital tent with a red cross; WARD: cots with patients in plaster =====
  const spain = (() => {
    const G = groups.spain;
    G.add(ground("#5a4a3a", ["#3a2e24", "#7a6650"], 31, 120, 30));
    const cv = lam("#ffffff", { map: ctex(512, 256, (g) => {
      g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, 512, 256);
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(256, 110, 70, 0, 7); g.fill();
      g.fillStyle = "#c8282e"; g.fillRect(236, 60, 40, 100); g.fillRect(206, 90, 100, 40);
    }) });
    const cvPlain = lam("#ffffff", { map: canvasTex("#d0c4a8", [2, 1]) });
    G.add(box(8, 2.6, 0.06, cv, 0, 1.3, -3, false));
    for (const s of [-1, 1]) G.add(box(0.06, 2.6, 7, cvPlain, s * 4, 1.3, 0.5, false));
    G.add(box(8.2, 0.06, 7, cvPlain, 0, 2.62, 0.5, false));
    const tb = new THREE.Group(); tb.add(box(1.9, 0.1, 0.65, phong("#c8ccd2", 40), 0, 0.85, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.add(cyl(0.025, 0.025, 0.85, phong("#a8acb2", 40), sx * 0.85, 0.42, sz * 0.28, 8));
    G.add(tb, box(1.95, 0.06, 0.7, lam("#e8e4d8"), 0, 0.93, 0));
    // plaster on the leg (appears on "plaster immobilisation")
    const castLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.55, 6, 14), lam("#f4f2ea")); castLeg.rotation.z = Math.PI / 2; castLeg.position.set(0.55, 1.05, 0.06); castLeg.castShadow = true; G.add(castLeg);
    G.add(cyl(0.003, 0.003, 0.9, dark, 0, 2.15, 0, 4));
    const shadeM = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 16, 1, true), phong("#2f4a3a", 30)); shadeM.position.set(0, 1.62, 0); G.add(shadeM);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), glow("#fff2c8", 3.0)); bulb.position.set(0, 1.52, 0); bulb.layers.set(NOINK); G.add(bulb);
    const tr = tableW(0.7, 0.45, 0.85, phong("#a8acb2", 40)); tr.position.set(-1.6, 0, -0.9); G.add(tr);
    for (let k = 0; k < 4; k++) G.add(box(0.16, 0.012, 0.02, phong("#e0e4ea", 90, "#ffffff"), -1.8 + k * 0.12, 0.87, -0.9));
    G.add(cyl(0.18, 0.16, 0.4, phong("#c8ccd2", 50), 1.7, 0.2, -1.2, 14));

    const W2 = groups.ward;
    W2.add(ground("#5a4a3a", ["#3a2e24", "#7a6650"], 32, 120, 30));
    W2.add(box(16, 2.8, 0.06, cvPlain, 2, 1.4, -4, false), box(16, 0.06, 9, cvPlain, 2, 2.82, 0.5, false), box(0.06, 2.8, 9, cvPlain, -6, 1.4, 0.5, false));
    for (let k = 0; k < 5; k++) { const b = bed("#e8e4d8"); b.position.set(-3 + k * 2.4, 0, -2.6); b.rotation.y = Math.PI / 2; W2.add(b); }
    for (let k = 0; k < 4; k++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), glow("#fff2c8", 2.6)); bl.position.set(-2 + k * 3, 2.3, -0.5); bl.layers.set(NOINK); W2.add(bl, cyl(0.003, 0.003, 0.5, dark, -2 + k * 3, 2.57, -0.5, 4)); }
    return { bulb, castLeg };
  })();

  // ===== DESERT: medevac helicopter =====
  const desert = (() => {
    const G = groups.desert;
    G.add(ground("#d8bc84", ["#b89a64", "#ecd4a0", "#c4a06a"], 41, 900, 120));
    for (let k = 0; k < 26; k++) {
      const a = -Math.PI * 0.9 + r() * Math.PI * 0.8, d = 200 + r() * 260, h = 30 + r() * 70;
      const m = new THREE.Mesh(new THREE.ConeGeometry(50 + h * 0.6, h, 7, 1), lam(["#c09a6a", "#a88660", "#b8946a"][k % 3]));
      m.position.set(Math.cos(a) * d, h / 2 - 1, Math.sin(a) * d); m.rotation.y = r() * 6; G.add(m);
    }
    for (let k = 0; k < 30; k++) { const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + r() * 0.6, 0), lam("#9a8060")); rk.position.set(-30 + r() * 60, 0.1, -40 + r() * 50); rk.castShadow = true; G.add(rk); }
    const olive = lam("#5a6a3c"), glass = phong("#2a3a5a", 90, "#ffffff"), dk = lam("#2e3426");
    const heli = new THREE.Group(); heli.position.set(...HELI);
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), olive); body.scale.set(2.3, 1.15, 1.1); body.position.y = 1.6; body.castShadow = true;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.8, 20, 12, 0, Math.PI), glass); nose.rotation.y = Math.PI / 2; nose.scale.set(1.2, 0.85, 1.2); nose.position.set(1.6, 1.75, 0);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.4, 4.2, 12), olive); boom.rotation.z = Math.PI / 2; boom.position.set(-3.8, 1.9, 0); boom.castShadow = true;
    const fin = box(0.8, 1.2, 0.08, olive, -5.8, 2.4, 0);
    heli.add(body, nose, boom, fin);
    const crossTex = ctex(128, 128, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#c8282e"; g.fillRect(48, 14, 32, 100); g.fillRect(14, 48, 100, 32); });
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), lam("#ffffff", { map: crossTex })); c.position.set(-0.3, 1.75, s * 1.12); c.rotation.y = s > 0 ? 0 : Math.PI; heli.add(c); }
    for (const s of [-1, 1]) { heli.add(rod(V(-1.4, 0.05, s * 0.9), V(1.4, 0.05, s * 0.9), 0.05, dk), rod(V(-0.8, 0.05, s * 0.9), V(-0.6, 0.9, s * 0.6), 0.04, dk), rod(V(0.8, 0.05, s * 0.9), V(0.6, 0.9, s * 0.6), 0.04, dk)); }
    heli.add(cyl(0.12, 0.12, 0.5, dk, 0, 2.9, 0, 10));
    const rotor = new THREE.Group(); rotor.position.set(0, 3.15, 0);
    for (let k = 0; k < 4; k++) { const b = box(5.6, 0.04, 0.28, dk, 2.8, 0, 0); const p = new THREE.Group(); p.rotation.y = (k * Math.PI) / 2; p.add(b); rotor.add(p); }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(5.6, 40), new THREE.MeshBasicMaterial({ color: untone("#3a3a30"), transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2; disc.layers.set(NOINK); rotor.add(disc);
    heli.add(rotor);
    const tail = new THREE.Group(); tail.position.set(-5.85, 2.5, 0.12);
    for (let k = 0; k < 2; k++) { const b = box(0.06, 1.1, 0.12, dk, 0, 0, 0); b.rotation.z = (k * Math.PI) / 2; tail.add(b); }
    heli.add(tail);
    G.add(heli);
    const litter = stretcher(); G.add(litter);
    return { heli, rotor, tail, disc, litter };
  })();

  // ===== NIGHT: a Pakistani hospital, emergency entrance, flag, ambulance =====
  const night = (() => {
    const G = groups.night;
    G.add(ground("#3a3a40", ["#2a2a30", "#4a4a52"], 51, 400, 60));
    const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 8), lam("#2a2a2e")); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 6); road.receiveShadow = true; G.add(road);
    for (let x = -40; x < 40; x += 4) G.add(place(new THREE.Mesh(new THREE.PlaneGeometry(2, 0.15), lam("#d8d4c0")), { position: V(x, 0.02, 6), rotation: new THREE.Euler(-Math.PI / 2, 0, 0) }));
    const facade = lam("#ffffff", { map: noiseTex("#d8d0bc", ["#a8a08c", "#ffffff"], 52, 1, 200) });
    G.add(box(30, 12, 10, facade, 2, 6, -9));
    const winOn = glow("#ffd890", 1.6), winOff = lam("#2a3040");
    for (let fl = 0; fl < 4; fl++) for (let k = 0; k < 11; k++) {
      const on = r() < 0.55;
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.4), on ? winOn : winOff); w.position.set(-11 + k * 2.6, 2.4 + fl * 2.6, -3.98); if (on) w.layers.set(NOINK); G.add(w);
    }
    // emergency canopy + sign
    G.add(box(8, 0.3, 4, lam("#e8e4dc"), 3, 3.4, -2), cyl(0.12, 0.12, 3.3, lam("#c8c4bc"), 6.6, 1.65, -0.2, 8), cyl(0.12, 0.12, 3.3, lam("#c8c4bc"), -0.6, 1.65, -0.2, 8));
    const signTex = ctex(512, 128, (g) => { g.fillStyle = "#1a0a0e"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#ff3a3a"; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.fillText("EMERGENCY", 256, 96); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: signTex, color: new THREE.Color(2.2, 2.2, 2.2) })); sign.position.set(3, 4.4, -0.02 - 1.0); sign.layers.set(NOINK);
    G.add(sign, box(5.2, 1.4, 0.15, dark, 3, 4.4, -1.12));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.8), glow("#e8f4ff", 1.4)); glass.position.set(3, 1.4, -3.97); glass.layers.set(NOINK); G.add(glass);
    // flag of Pakistan on a pole
    G.add(cyl(0.06, 0.08, 9, lam("#d8d8dc"), -3.4, 4.5, 1.6, 8));
    const flagTex = ctex(384, 256, (g) => {
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, 96, 256); g.fillStyle = "#01411c"; g.fillRect(96, 0, 288, 256);
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(240, 128, 80, 0, 7); g.fill();
      g.fillStyle = "#01411c"; g.beginPath(); g.arc(262, 108, 70, 0, 7); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5 + 0.6, rr = k % 2 ? 14 : 34; const x = 282 + Math.cos(a) * rr, y = 98 + Math.sin(a) * rr; k ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.fill();
    });
    const fg = new THREE.PlaneGeometry(2.7, 1.8, 24, 8);
    const flag = new THREE.Mesh(fg, lam("#ffffff", { map: flagTex, side: THREE.DoubleSide })); flag.position.set(-3.4 + 1.35, 8.0, 1.6); flag.castShadow = false; G.add(flag);
    const flagBase = (fg.attributes.position.array as Float32Array).slice();
    // ambulance with a light bar
    const amb = new THREE.Group(); amb.position.set(9, 0, 1.5); amb.rotation.y = -0.4;
    amb.add(box(4.6, 2.0, 2.0, lam("#f4f4f0"), 0, 1.4, 0), box(1.2, 1.3, 1.9, lam("#f4f4f0"), 2.8, 1.05, 0), box(4.6, 0.25, 2.02, lam("#c8282e"), 0, 1.1, 0));
    amb.add(box(0.05, 0.6, 1.6, phong("#2a3a5a", 90, "#ffffff"), 3.42, 1.35, 0));
    for (const [wx, wz] of [[-1.5, 1], [-1.5, -1], [2.4, 1], [2.4, -1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 14), dark); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.38, wz); amb.add(w); }
    const lights = [new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.2, 0.2) }), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.5, 3) })];
    for (const [k, z] of [[0, -0.45], [1, 0.45]] as const) { const l = box(0.4, 0.2, 0.5, lights[k], 1.9, 2.5, z, false); l.layers.set(NOINK); amb.add(l); }
    G.add(amb);
    // street lamps + trees
    for (const x of [-14, 18]) {
      G.add(cyl(0.07, 0.09, 6, lam("#6a6a70"), x, 3, 2.4, 8));
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), glow("#ffe2a0", 3.0)); b.position.set(x, 6.1, 2.4); b.layers.set(NOINK); G.add(b);
    }
    for (let k = 0; k < 6; k++) { const t = tree(1.4 + r() * 0.5, leaf2, trunk); t.position.set(-24 + k * 3 + (k > 2 ? 30 : 0), 0, -2.5); G.add(t); }
    const trolley = new THREE.Group(); trolley.add(stretcher(2.0)); G.add(trolley);
    return { flag, flagBase, lights, trolley };
  })();

  // ===== WINDOW: a room at sunrise, a big window in the wall at z = WIN[2] =====
  {
    const G = groups.window;
    const wm = lam("#ffffff", { map: noiseTex("#c8d4d4", ["#9aa8a8", "#e8f0f0"], 61, 1, 160) });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), lam("#ffffff", { map: tileTex("#a8b8b4", "#8a9a96", [6, 5], 6) })); fl.rotation.x = -Math.PI / 2; fl.position.z = 2; fl.receiveShadow = true; G.add(fl);
    const z = WIN[2], hw = 1.4, y0 = 0.9, y1 = 2.75;
    G.add(box(6 - hw, 3.2, 0.25, wm, -(hw + (6 - hw) / 2), 1.6, z, false), box(6 - hw, 3.2, 0.25, wm, hw + (6 - hw) / 2, 1.6, z, false));
    G.add(box(2 * hw, y0, 0.25, wm, 0, y0 / 2, z, false), box(2 * hw, 3.2 - y1, 0.25, wm, 0, y1 + (3.2 - y1) / 2, z, false));
    G.add(box(2 * hw + 0.2, 0.08, 0.45, lam("#e8e4dc"), 0, y0, z + 0.1, false));
    const fr = lam("#e8ecee");
    G.add(box(0.06, y1 - y0, 0.08, fr, 0, (y0 + y1) / 2, z, false), box(2 * hw, 0.06, 0.08, fr, 0, (y0 + y1) / 2 + 0.3, z, false));
    for (const s of [-1, 1]) G.add(box(0.25, 3.2, 8, wm, s * 6, 1.6, z + 4, false));
    G.add(box(12, 0.2, 8, lam("#e8ecee"), 0, 3.3, z + 4, false));
    // the city outside (silhouettes against the sunrise), a minaret
    const cityM = lam("#6a5a70");
    for (let k = 0; k < 40; k++) { const w = 4 + r() * 8, h = 4 + r() * 22; G.add(box(w, h, 6, cityM, -80 + k * 4.2 + r() * 2, h / 2 - 6, -60 - r() * 60, false)); }
    G.add(cyl(0.9, 1.2, 34, cityM, 14, 11, -70, 10), place(new THREE.Mesh(new THREE.ConeGeometry(1.3, 4, 10), cityM), { position: V(14, 30, -70) }));
    G.add(place(new THREE.Mesh(new THREE.SphereGeometry(4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), cityM), { position: V(8, 6, -72) }));
    const sunD = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 1.2), fog: false })); sunD.position.set(-4, 6, -170); sunD.layers.set(NOINK); G.add(sunD);
    // a coffee cup on the sill
    G.add(cyl(0.05, 0.04, 0.1, lam("#f4f4f0"), 0.6, y0 + 0.09, z + 0.18, 12));
  }

  for (const g of Object.values(groups)) g.visible = false;
  void noShadow;
  return { groups, ot, tent, camp, trench, spain, desert, night };
}
export { STRETCHER_Y };
