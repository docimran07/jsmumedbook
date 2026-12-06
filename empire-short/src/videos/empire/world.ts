// The world of "One Empire. Five Conflicts.": five map dioramas (world, India, Levant, Durand, Africa) and a
// Hong Kong harbour set, all in one three.js scene far apart. update(id, f, camera) poses everything for shot
// `id` at frame f (a pure function of id + f): camera, camera-relative frozen sun, two-tone light, fog, pins,
// border lines, overlays, documents, flags, ship, and the cast cards.
import * as THREE from "three";
import { buildBoard, Board, Overlay, Line, borderBetween, chain, alongLine } from "./geo";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, CamInfo, person, blob, puff, burst, lidAt, LAWYER, OFFICIAL, ARAB, ZIONIST, villager, delegate, SUIT, CASUAL } from "./cast";
import { FPS, SHOTS, BOARDS, HK0, PINS, BEAT, F, V3, camAt, clamp01, smooth, easeOut, pop, glide } from "./story";
import { Expr } from "./toon";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lam = (col: string, extra: THREE.MeshLambertMaterialParameters = {}) => twoTone(new THREE.MeshLambertMaterial({ color: col, ...extra }));
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------- names ----------------
const EMPIRE = ["United Kingdom", "Ireland", "Canada", "Australia", "New Zealand", "India", "Pakistan", "Bangladesh", "Myanmar", "Sri Lanka",
  "Malaysia", "Egypt", "Sudan", "S. Sudan", "Uganda", "Kenya", "Tanzania", "Zambia", "Malawi", "Zimbabwe", "Botswana", "South Africa", "Lesotho",
  "eSwatini", "Namibia", "Nigeria", "Ghana", "Sierra Leone", "Gambia", "Somaliland", "Iraq", "Jordan", "Israel", "Palestine", "Cyprus", "Kuwait",
  "Qatar", "United Arab Emirates", "Yemen", "Guyana", "Belize", "Jamaica", "Bahamas", "Trinidad and Tobago", "Papua New Guinea", "Fiji", "Brunei",
  "Hong Kong", "Singapore", "Falkland Is."];
const STRAIGHT: [string, string][] = [["Egypt", "Sudan"], ["Egypt", "Libya"], ["Libya", "Chad"], ["Algeria", "Mali"], ["Mauritania", "Mali"],
  ["W. Sahara", "Mauritania"], ["Namibia", "Botswana"], ["Algeria", "Niger"], ["Libya", "Niger"]];
const KASHMIR: number[][] = [[73.3, 33.0], [74.4, 32.4], [75.6, 32.5], [76.8, 32.9], [78.4, 32.6], [79.5, 33.2], [79.4, 35.6], [77.8, 35.9], [76.2, 36.9],
  [74.6, 37.1], [73.0, 36.6], [72.8, 35.2], [73.6, 34.6], [73.3, 33.0]];
const PASHTUN: number[][] = [[63.5, 30.5], [64.5, 32.0], [66.5, 33.5], [68.2, 34.5], [69.5, 35.2], [71.0, 35.6], [72.6, 35.0], [72.9, 33.8], [71.8, 32.6],
  [70.8, 31.4], [69.8, 30.4], [68.6, 29.6], [67.0, 29.3], [65.2, 29.6], [63.5, 30.5]];

/** keep only polyline points inside a lat band (and the chain they form) */
const band = (lines: number[][][], lat0: number, lat1: number) => chain(lines.map((l) => l.filter((p) => p[1] >= lat0 && p[1] <= lat1)).filter((l) => l.length > 1));

// ---------------- props ----------------
const RED = "#cf3a30";
class Pin {
  g = new THREE.Group(); head: THREE.Mesh; mat: THREE.MeshLambertMaterial;
  constructor(parent: THREE.Object3D, size: number) {
    this.mat = lam(RED, { emissive: new THREE.Color(0, 0, 0) });
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * size, 0.012 * size, 0.9 * size, 8), lam("#9aa0aa"));
    needle.position.y = 0.45 * size;
    this.head = new THREE.Mesh(new THREE.SphereGeometry(0.26 * size, 24, 16), this.mat);
    this.head.position.y = 0.95 * size;
    for (const m of [needle, this.head]) { m.castShadow = true; m.receiveShadow = true; }
    this.g.add(needle, this.head);
    parent.add(this.g);
  }
  /** drop: u 0 (high) .. 1 (stuck in); glow 0..1 */
  pose(at: V3, u: number, size: number, glow = 0) {
    const fall = u < 1 ? (1 - u * u) * 5 * size : 0;
    this.g.position.set(at[0], at[1] + fall, at[2]);
    this.g.visible = u > 0;
    this.mat.emissive.setRGB(1.8 * glow, 0.25 * glow, 0.18 * glow);
  }
}
/** expanding flat ring (pulse) */
class Ring {
  m: THREE.Mesh; mat: THREE.MeshBasicMaterial;
  constructor(parent: THREE.Object3D, col: string) {
    this.mat = new THREE.MeshBasicMaterial({ color: untone(col), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    this.m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), this.mat);
    this.m.rotation.x = -Math.PI / 2; this.m.layers.set(NOINK); this.m.renderOrder = 4;
    parent.add(this.m);
  }
  pose(at: V3, r: number, op: number) { this.m.position.set(...at); this.m.scale.setScalar(Math.max(0.01, r)); this.mat.opacity = op; this.m.visible = op > 0.01; }
}
const docTex = (year: string, seed: number) => ctex(640, 448, (g) => {
  const r = rng(seed);
  g.fillStyle = "#f3e6c4"; g.fillRect(0, 0, 640, 448);
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(140,100,50,${0.04 + r() * 0.05})`; g.beginPath(); g.arc(r() * 640, r() * 448, 6 + r() * 30, 0, 7); g.fill(); }
  g.strokeStyle = "#8a6a3a"; g.lineWidth = 6; g.strokeRect(18, 18, 604, 412);
  g.fillStyle = "#2a1c14"; g.font = "bold 150px 'DejaVu Serif', Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(year, 320, 150);
  g.strokeStyle = "rgba(42,28,20,0.75)"; g.lineWidth = 7; g.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    const y = 262 + k * 36; g.beginPath(); g.moveTo(70, y);
    for (let x = 70; x < (k === 3 ? 380 : 570); x += 24) g.lineTo(x, y + (r() - 0.5) * 7);
    g.stroke();
  }
  g.fillStyle = "#b52a26"; g.beginPath(); g.arc(520, 370, 44, 0, 7); g.fill();
  g.strokeStyle = "#7a1612"; g.lineWidth = 6; g.beginPath(); g.arc(520, 370, 30, 0, 7); g.stroke();
});
const unionTex = () => ctex(600, 300, (g) => {
  g.fillStyle = "#1f3f8a"; g.fillRect(0, 0, 600, 300);
  const diag = (w: number, col: string) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 300); g.moveTo(600, 0); g.lineTo(0, 300); g.stroke(); };
  diag(60, "#ffffff"); diag(20, "#c8102e");
  g.fillStyle = "#ffffff"; g.fillRect(250, 0, 100, 300); g.fillRect(0, 100, 600, 100);
  g.fillStyle = "#c8102e"; g.fillRect(270, 0, 60, 300); g.fillRect(0, 120, 600, 60);
});
const star = (g: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.382 : r; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
  g.closePath(); g.fill();
};
const prcTex = () => ctex(600, 400, (g) => {
  g.fillStyle = "#de2910"; g.fillRect(0, 0, 600, 400);
  g.fillStyle = "#ffde00";
  star(g, 100, 100, 60, 0);
  for (const [x, y, a] of [[200, 40, 0.9], [240, 80, 0.4], [240, 140, 0], [200, 180, -0.4]]) star(g, x, y, 20, a);
});
const windowsTex = (seed: number) => ctex(256, 512, (g) => {
  const r = rng(seed);
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 512);
  for (let y = 18; y < 500; y += 30) for (let x = 14; x < 240; x += 28) {
    g.fillStyle = r() < 0.18 ? "#ffe9a8" : "#7f9fc4"; g.fillRect(x, y, 18, 20);
  }
});
const rulerTex = () => ctex(1024, 96, (g) => {
  g.fillStyle = "#e9cf8f"; g.fillRect(0, 0, 1024, 96);
  g.fillStyle = "#3a2a1a";
  for (let i = 0; i <= 100; i++) { const x = 12 + i * 10, h = i % 10 === 0 ? 40 : i % 5 === 0 ? 28 : 16; g.fillRect(x, 0, 2.5, h); }
});

/** lumpy snowy mountain */
const mountainGeo = (r: number, h: number, seed: number) => {
  const g = new THREE.ConeGeometry(r, h, 9, 4, false);
  const R = rng(seed), P = g.attributes.position;
  const col = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + (R() - 0.5) * 0.25 * (y < h / 2 - 0.01 ? 1 : 0);
    P.setXYZ(i, x * k, y, z * k);
    const t = (y + h / 2) / h;
    const c = new THREE.Color(t > 0.68 && h > 1.6 ? "#f2f1ec" : t > 0.35 ? "#9c8b6c" : "#8d8a5c");
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.translate(0, h / 2, 0);
  g.computeVertexNormals();
  return g;
};

// ---------------- the world ----------------
type Built = {
  boards: Record<string, Board>;
  empire: Overlay; worldLines: Line[]; pins: Pin[]; worldPins: Pin[];
  punjab: Line; bengal: Line; punjabPts: number[][]; bengalPts: number[][]; loc: Line; kashmir: Overlay; kPin: Pin; kRings: Ring[];
  pencil: THREE.Group; mandate: Overlay; docs: { m: THREE.Mesh; at: V3; f: number; yaw: number }[];
  durand: Line; pashtun: Overlay; africa: Line[]; ruler: THREE.Mesh; chair: THREE.Group;
  ship: THREE.Group; poles: THREE.Group; towers: THREE.Group; huts: THREE.Group; union: THREE.Mesh; prc: THREE.Mesh; shipFlag: THREE.Mesh;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private B: Built;

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.sky, this.hemi, this.sun, this.sun.target);
    this.B = this.build();
  }

  private build(): Built {
    const boards: Record<string, Board> = {};
    // each World (one per canvas: crossfades stack two) builds its own boards: a shared Board.root would be
    // re-parented into the newest world and vanish from the other
    for (const [k, b0] of Object.entries(BOARDS)) { const b = buildBoard(new Board(b0.def)); boards[k] = b; this.root.add(b.root); }
    const W = boards.world, IN = boards.india, LV = boards.levant, DU = boards.durand, AF = boards.africa;
    // ---- world ----
    const empire = new Overlay(W, EMPIRE, "#e3261c", 0.02);
    const worldLines = [
      new Line(W, chain(borderBetween("India", "Pakistan", 110)), "#ff5a3c", 0.62),
      new Line(W, chain(borderBetween("India", "Bangladesh", 110)), "#ff5a3c", 0.62),
      new Line(W, chain(borderBetween("Afghanistan", "Pakistan", 110)), "#ff5a3c", 0.62),
      ...STRAIGHT.map(([a, b]) => new Line(W, chain(borderBetween(a, b, 110)), "#ff5a3c", 0.62)),
    ];
    const worldPins = PINS.map(() => new Pin(W.root.parent ?? this.root, 2.6));
    worldPins.forEach((p) => this.root.add(p.g));
    // ---- India: the partition lines, the pencil, Kashmir ----
    const ip = borderBetween("India", "Pakistan"), punjabPts = band(ip, 29.6, 32.9)[0], bengalPts = chain(borderBetween("India", "Bangladesh"))[0];
    const punjab = new Line(IN, [punjabPts], "#e8392c", 0.34), bengal = new Line(IN, chain(borderBetween("India", "Bangladesh")), "#e8392c", 0.34);
    const loc = new Line(IN, band(ip, 32.6, 37.5), "#e8392c", 0.3, 0.06);
    const kashmir = new Overlay(IN, KASHMIR, "#f08a24", 0.025);
    const kPin = new Pin(this.root, 1.6), kRings = [0, 1, 2].map(() => new Ring(this.root, "#ffd27a"));
    const pencil = new THREE.Group();
    {
      const L = 2.4, r = 0.13;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), lam("#f2b632"));
      body.position.y = L / 2 + 0.9;
      const wood = new THREE.Mesh(new THREE.ConeGeometry(r, 0.72, 6), lam("#e8c79a"));
      wood.rotation.x = Math.PI; wood.position.y = 0.9 - 0.36 + 0.36 - 0.0;
      const lead = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, 0.25, 6), lam("#2a2a2a"));
      lead.rotation.x = Math.PI; lead.position.y = 0.125;
      wood.position.y = 0.25 + 0.36 - 0.02;
      const band2 = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.3, 12), lam("#b9bcc2"));
      band2.position.y = L + 0.9 + 0.15;
      const eraser = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.4, 12), lam("#ef8a9a"));
      eraser.position.y = L + 0.9 + 0.5;
      for (const m of [body, wood, lead, band2, eraser]) { m.castShadow = true; pencil.add(m); }
      this.root.add(pencil);
    }
    // ---- Levant ----
    const mandate = new Overlay(LV, ["Israel", "Palestine"], "#f2a33a", 0.03);
    const docs = ([["1915", 35.85, 30.75, BEAT.doc1915, -0.2], ["1916", 35.35, 33.35, BEAT.doc1916, 0.12], ["1917", 34.15, 32.15, BEAT.doc1917, 0.28]] as const).map(([y, lon, lat, f, yaw], i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.05, 1.47), [lam("#e8d9b5"), lam("#e8d9b5"), lam("#ffffff", { map: docTex(y, 11 + i) }), lam("#e8d9b5"), lam("#e8d9b5"), lam("#e8d9b5")]);
      m.castShadow = true; m.receiveShadow = true;
      this.root.add(m);
      const sea = lon < 34.4; // the 1917 letter lands on the sea next to its reader
      const at = LV.at(lon, lat, sea ? -LV.def.h + 0.03 : 0.03);
      return { m, at, f, yaw };
    });
    // ---- Durand ----
    const durand = new Line(DU, chain(borderBetween("Afghanistan", "Pakistan")), "#e8392c", 0.3, 0.07);
    const pashtun = new Overlay(DU, PASHTUN, "#f2a33a", 0.03);
    {
      const r = rng(5), mats = lam("#ffffff", { vertexColors: true });
      const spots: [number, number][] = [];
      for (let i = 0; i < 70; i++) {
        const lon = 61 + r() * 14, lat = 30.6 + r() * 6.8;
        // keep the villages and the camera paths clear
        if (Math.hypot(lon - 67.9, lat - 33.1) < 1.1 || Math.hypot(lon - 70.9, lat - 33.0) < 1.1) continue;
        if (lat < 32 && lon > 69) continue;
        if (lon > 65.8 && lon < 69.4 && lat < 33.0) continue; // close-up camera corridor
        if (spots.some(([a, b]) => Math.hypot(a - lon, b - lat) < 0.75)) continue;
        spots.push([lon, lat]);
        const h = 0.8 + r() * 2.6 * (lat > 34 ? 1.3 : 0.8);
        const m = new THREE.Mesh(mountainGeo(0.9 + h * 0.55, h, i + 3), mats);
        m.position.set(...DU.at(lon, lat, -0.02)); m.rotation.y = r() * 6;
        m.castShadow = true; m.receiveShadow = true;
        this.root.add(m);
      }
    }
    // ---- Africa ----
    const africa = STRAIGHT.map(([a, b]) => new Line(AF, chain(borderBetween(a, b)), "#ff4a32", 0.5, 0.05));
    const ruler = new THREE.Mesh(new THREE.BoxGeometry(9, 0.1, 0.85), [lam("#c9ad72"), lam("#c9ad72"), lam("#ffffff", { map: rulerTex() }), lam("#c9ad72"), lam("#c9ad72"), lam("#c9ad72")]);
    ruler.castShadow = true; this.root.add(ruler);
    const chair = new THREE.Group();
    {
      const wood = lam("#9a6236"), seat = lam("#b5753f"), s = 2.3;
      const bx = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
        const o = new THREE.Mesh(new THREE.BoxGeometry(w * s, h * s, d * s), m); o.position.set(x * s, y * s, z * s); o.castShadow = true; o.receiveShadow = true; chair.add(o);
      };
      for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) bx(0.05, 0.45, 0.05, x, 0.225, z, wood);
      bx(0.5, 0.06, 0.5, 0, 0.47, 0, seat);
      bx(0.05, 0.5, 0.05, -0.2, 0.75, -0.22, wood); bx(0.05, 0.5, 0.05, 0.2, 0.75, -0.22, wood);
      bx(0.46, 0.14, 0.04, 0, 0.92, -0.22, seat); bx(0.46, 0.08, 0.04, 0, 0.72, -0.22, seat);
      this.root.add(chair);
    }
    // ---- Hong Kong harbour ----
    const hk = new THREE.Group(); hk.position.set(...HK0); this.root.add(hk);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), lam("#2f86c2"));
    water.rotation.x = -Math.PI / 2; water.receiveShadow = true; hk.add(water);
    const prom = new THREE.Mesh(new THREE.BoxGeometry(60, 1.2, 14), [lam("#b9ab95"), lam("#b9ab95"), lam("#cfc3ad"), lam("#b9ab95"), lam("#a89a84"), lam("#b9ab95")]);
    prom.position.set(0, 0.6, 14); prom.receiveShadow = true; prom.castShadow = true; hk.add(prom);
    const rail = lam("#4a4f5a");
    for (let x = -30; x <= 30; x += 2.5) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), rail); p.position.set(x, 1.47, 7.2); hk.add(p); }
    { const t = new THREE.Mesh(new THREE.BoxGeometry(60, 0.08, 0.1), rail); t.position.set(0, 1.74, 7.2); hk.add(t); }
    const shore = new THREE.Mesh(new THREE.BoxGeometry(220, 1.4, 40), lam("#8fae6a")); shore.position.set(0, 0.7, -38); shore.receiveShadow = true; hk.add(shore);
    { // hills behind (Victoria Peak and friends)
      const r = rng(9), m = lam("#ffffff", { vertexColors: true });
      for (let i = 0; i < 16; i++) {
        const h = 10 + r() * 14, g = mountainGeo(10 + r() * 9, h, 40 + i), c = g.attributes.color as THREE.BufferAttribute;
        for (let k = 0; k < c.count; k++) { const y = (g.attributes.position as THREE.BufferAttribute).getY(k) / h, col = new THREE.Color(y > 0.8 ? "#6f9e52" : "#5f9248"); c.setXYZ(k, col.r, col.g, col.b); }
        const o = new THREE.Mesh(g, m); o.position.set(-90 + i * 12 + r() * 6, 0.5, -46 - r() * 18); o.castShadow = true; o.receiveShadow = true; hk.add(o);
      }
    }
    const towers = new THREE.Group(); hk.add(towers);
    {
      const r = rng(21), cols = ["#d9dde3", "#c9d4de", "#e3d6c4", "#b9c7d6", "#dfe3e8", "#c4ccd8"];
      const tex = [windowsTex(1), windowsTex(2), windowsTex(3)];
      for (let i = 0; i < 26; i++) {
        const w = 2.4 + r() * 2.6, d = 2.4 + r() * 2, h = 6 + r() * (i % 5 === 2 ? 22 : 12), x = -44 + i * 3.5 + (r() - 0.5) * 1.4, z = -22 - r() * 6;
        const t = tex[i % 3].clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2.5, h / 5); t.needsUpdate = true;
        const side = lam(cols[i % cols.length], { map: t });
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, lam("#8a929e"), side, side, side]);
        b.position.set(x, 1.4 + h / 2, z); b.castShadow = true; b.receiveShadow = true; towers.add(b);
        if (i % 6 === 2) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.15, 3, 6), lam("#8a929e")); sp.position.set(x, 1.4 + h + 1.5, z); towers.add(sp); }
      }
    }
    const huts = new THREE.Group(); hk.add(huts);
    {
      const r = rng(31), wall = lam("#d9c7a0"), roof = lam("#8a4a32");
      for (let i = 0; i < 9; i++) {
        const x = -22 + i * 5 + r() * 2, z = -21 - r() * 3;
        const hw = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 2), wall); hw.position.set(x, 2.2, z); hw.castShadow = true; huts.add(hw);
        const rf = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.1, 4), roof); rf.rotation.y = Math.PI / 4; rf.position.set(x, 3.55, z); rf.scale.set(1, 1, 0.8); rf.castShadow = true; huts.add(rf);
      }
    }
    // the warship (1842): hull, gun stripe, three masts, sails, a flag
    const ship = new THREE.Group(); hk.add(ship);
    {
      const sh = new THREE.Shape([new THREE.Vector2(-5, 2.2), new THREE.Vector2(5.6, 2.2), new THREE.Vector2(4.4, 0), new THREE.Vector2(-4.4, 0), new THREE.Vector2(-5.2, 1.2)]);
      const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false }), lam("#5a3a24"));
      hull.position.set(0, -0.6, -1.2); hull.castShadow = true; ship.add(hull);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.4, 2.46), lam("#e2c25a")); stripe.position.set(0.2, 1.05, 0); ship.add(stripe);
      for (let k = 0; k < 6; k++) { const port = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.05), lam("#1a1210")); port.position.set(-3.6 + k * 1.4, 1.05, 1.25); ship.add(port); }
      const deck = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.1, 2.3), lam("#a77a4a")); deck.position.set(0.2, 1.62, 0); ship.add(deck);
      const sail = lam("#f2ece0", { side: THREE.DoubleSide }), mast = lam("#6a4a2e");
      for (const [x, h] of [[-3, 8], [0.4, 10], [3.6, 7.5]] as const) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, h, 8), mast); m.position.set(x, 1.6 + h / 2, 0); m.castShadow = true; ship.add(m);
        for (const [y, w, hh] of [[0.32, 3.4, 2.2], [0.66, 2.8, 1.8]] as const) {
          const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, hh, w), sail); s.position.set(x + 0.12, 1.6 + h * y + hh / 2, 0); s.rotation.y = Math.PI / 2; s.castShadow = true; ship.add(s);
        }
      }
    }
    const shipFlag = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8, 12, 4), new THREE.MeshLambertMaterial({ map: unionTex(), side: THREE.DoubleSide }));
    twoTone(shipFlag.material as THREE.MeshLambertMaterial); ship.add(shipFlag); shipFlag.position.set(1.2, 12.2, 0);
    // two flag poles on the promenade (1997)
    const poleM = lam("#d8dbe0"); const poles = new THREE.Group(); hk.add(poles);
    for (const x of [0, 3]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7.6, 10), poleM); p.position.set(x, 1.2 + 3.8, 9.5); p.castShadow = true; poles.add(p);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), lam("#e2c25a")); ball.position.set(x, 1.2 + 7.7, 9.5); poles.add(ball);
    }
    const flagMat = (t: THREE.Texture) => twoTone(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
    const union = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2, 16, 6), flagMat(unionTex()));
    const prc = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6, 16, 6), flagMat(prcTex()));
    for (const f of [union, prc]) { f.castShadow = true; hk.add(f); }
    return { boards, empire, worldLines, pins: [], worldPins, punjab, bengal, punjabPts, bengalPts, loc, kashmir, kPin, kRings, pencil, mandate, docs,
      durand, pashtun, africa, ruler, chair, ship, poles, towers, huts, union, prc, shipFlag };
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** camera-relative sun frozen per shot: az degrees from the shot's opening view direction, el elevation */
  private shotSun(id: number) {
    let s = this.sunCache.get(id);
    if (!s) {
      const L = LIGHTS.day, c = camAt(id, SHOTS[id - 1].a);
      const fwd = V(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(), right = V(-fwd.z, 0, fwd.x);
      const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
      s = fwd.multiplyScalar(Math.cos(az)).add(right.multiplyScalar(Math.sin(az))).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
      this.sunCache.set(id, s);
    }
    return s;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS.day, K = LOOK.day, B = this.B;
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.3; cam.far = 1400; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // ---- light rig ----
    const sunDir = this.shotSun(id);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 0.9 + 6, 10, 110);
    this.sun.position.copy(focus).addScaledVector(sunDir, 260); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 560; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky + fog ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = s.fog?.[0] ?? L.fogNear; this.fog.far = s.fog?.[1] ?? L.fogFar;
    scene.fog = this.fog; scene.background = null;

    const t = f / FPS;
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const ci: CamInfo = { pos: cam.position, right, sun: sunDir };
    const st: Stage = { places: [], fx: [] };
    this.pose(id, f, t, ci, st);

    // ---- cast + effects onto cards ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 2.5 * sc2))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = false;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e3 of fused) e3.bind();
    return focus;
  }

  /** everything that moves, per shot */
  private pose(id: number, f: number, t: number, ci: CamInfo, st: Stage) {
    const B = this.B, W = B.boards.world, IN = B.boards.india, LV = B.boards.levant, DU = B.boards.durand, AF = B.boards.africa;
    const seaY = (b: Board) => -b.def.h;
    // ---------- world (hook + takeaway) ----------
    const onWorld = id === 1 || id === 11;
    const empOp = id === 1 ? 0.78 * smooth((f - BEAT.empireOn) / 14) * (1 - 0.2 * smooth((f - 60) / 40)) : id === 11 ? 0.42 : 0;
    B.empire.set(empOp);
    PINS.forEach((p, i) => {
      const u = id === 1 ? clamp01((f - (p.f - 6)) / 6) : id === 11 ? 1 : 0;
      const glow = id === 11 ? 0.55 + 0.35 * Math.sin((f - BEAT.glowAll) * 0.22 + i * 1.3) : id === 1 ? Math.max(0, 1 - (f - p.f) / 10) * (f >= p.f ? 1 : 0) : 0;
      B.worldPins[i].pose(W.at(p.lon, p.lat), onWorld ? u : 0, 2.6, glow);
      if (id === 1 && f >= p.f && f < p.f + 9) burst(st, W.at(p.lon, p.lat, 1.0), (f - p.f) / 9, 4.5, "#ffe08a");
    });
    B.worldLines.forEach((l, i) => {
      const a = BEAT.starting + i * 3;
      l.set(id === 11 ? easeOut((f - a) / 14) : 0, 1, id === 11 ? 0.6 + 0.4 * Math.sin(f * 0.2 + i) : 0);
    });
    // ---------- India + Kashmir ----------
    const onIndia = id === 2 || id === 3;
    const pu = clamp01((f - BEAT.punjab[0]) / (BEAT.punjab[1] - BEAT.punjab[0])), be = clamp01((f - BEAT.bengal[0]) / (BEAT.bengal[1] - BEAT.bengal[0]));
    B.punjab.set(onIndia ? (id === 3 ? 1 : pu) : 0, 1, f < BEAT.bengal[1] + 10 ? 0.5 : 0.15);
    B.bengal.set(onIndia ? (id === 3 ? 1 : be) : 0, 1, 0.3);
    B.loc.set(id === 3 ? easeOut((f - BEAT.kashmir - 4) / 18) : 0, 1, 0.2, 0.45);
    B.kashmir.set(id === 3 ? (0.26 + 0.1 * Math.sin((f - BEAT.kashmir) * 0.25)) * smooth((f - BEAT.kashmir) / 10) : 0);
    const kAt = IN.at(75.2, 34.0);
    B.kPin.pose(kAt, id === 3 ? clamp01((f - BEAT.kashmir + 2) / 6) : 0, 1.6, id === 3 ? 0.4 : 0);
    B.kRings.forEach((r, i) => {
      const u = ((f - BEAT.kashmir - 6 - i * 14) / 42) % 1;
      r.pose([kAt[0], kAt[1] + 0.06, kAt[2]], 0.4 + u * 3.2, id === 3 && f > BEAT.kashmir + 6 + i * 14 ? 0.8 * (1 - u) : 0);
    });
    // pencil leads the line it is drawing; resting upright near the lawyer otherwise
    {
      const drawing = id === 2 && f >= BEAT.punjab[0] - 8 && f < BEAT.bengal[1] + 6;
      B.pencil.visible = id === 2 && f > 200;
      if (B.pencil.visible) {
        let tip: V3, lean = 0.55;
        if (drawing) tip = f < BEAT.bengal[0] ? alongLine(IN, B.punjabPts, pu) : alongLine(IN, B.bengalPts, be);
        else if (f < BEAT.punjab[0]) { tip = IN.at(87.2, 16.2, -IN.def.h + 1.6); lean = 0.25; }
        else tip = alongLine(IN, B.bengalPts, 1);
        // hop between the two lines
        if (drawing && f >= BEAT.bengal[0] - 4 && f < BEAT.bengal[0] + 4) tip = [tip[0], tip[1] + 1.2 * Math.sin(((f - BEAT.bengal[0] + 4) / 8) * Math.PI), tip[2]];
        const pre = f < BEAT.punjab[0] - 8 ? 0 : smooth((f - (BEAT.punjab[0] - 12)) / 10);
        if (pre > 0 && pre < 1 && f < BEAT.punjab[0]) tip = lerp3(IN.at(87.2, 16.2, -IN.def.h + 1.6), alongLine(IN, B.punjabPts, 0), glide(pre)) as V3;
        B.pencil.position.set(...tip);
        B.pencil.rotation.set(-lean, 0.6, lean * 0.6); B.pencil.scale.setScalar(0.9);
      }
    }
    if (id === 2) {
      const at: V3 = IN.at(88.6, 15.4, seaY(IN));
      const expr: Expr = f < F(9.0) ? "neutral" : f < F(10.2) ? "nervous" : "stern";
      const fo = { mode: "stand" as const, expr, blink: lidAt(f, 3, [F(9.0), F(10.2)]), look: f < F(10.2) ? 0 : -1, wave: f >= F(10.2) ? 0.6 : undefined };
      st.places.push(person(ci, { i: 3, o: LAWYER, okey: "lawyer" }, at, fo, 1.9));
      blob(st, ci, at, 1.9);
    }
    // ---------- Levant ----------
    const onLV = id === 4;
    B.mandate.set(onLV ? 0.3 + (f >= BEAT.sameLand ? 0.22 * smooth((f - BEAT.sameLand) / 10) * (0.8 + 0.2 * Math.sin(f * 0.3)) : 0) : 0);
    B.docs.forEach((d, i) => {
      const u = clamp01((f - (d.f - 7)) / 7);
      d.m.visible = onLV && u > 0;
      const drop = u < 1 ? (1 - u * u) * 4 : 0;
      d.m.position.set(d.at[0], d.at[1] + drop, d.at[2]);
      d.m.rotation.set(-0.08 - 0.5 * (1 - u), d.yaw + (1 - u) * 0.6 * (i % 2 ? 1 : -1), 0);
      if (onLV && f >= d.f && f < d.f + 9) puff(st, [d.at[0], d.at[1] + 0.1, d.at[2] + 0.2], (f - d.f) / 9, 2.2);
    });
    if (onLV) {
      const lid = (i: number) => lidAt(f, i, [BEAT.leave + 10]);
      // the British official stands south of the land, then walks off (1948)
      const walk = smooth((f - BEAT.leave) / (BEAT.left + 20 - BEAT.leave));
      const off: V3 = lerp3(LV.at(34.95, 29.85), LV.at(33.0, 28.0, -LV.def.h), walk);
      if (walk < 1) {
        const ph = ((f - BEAT.leave) / 15) % 1;
        st.places.push(person(ci, { i: 5, o: OFFICIAL, okey: "official" }, off, { mode: walk > 0.001 ? "stroll" : "stand", phase: walk > 0.001 ? ph : 0, expr: f < BEAT.leave ? "smile" : "neutral", blink: lid(5), look: walk > 0.001 ? -1 : 0, wave: f >= BEAT.doc1915 - 4 && f < BEAT.doc1917 + 20 ? 0.5 : undefined }, 1.9, walk > 0.001));
        blob(st, ci, off, 1.9);
      }
      const late = f >= BEAT.leave + 10;
      const aAt = LV.at(36.35, 31.55), zAt = LV.at(33.75, 32.45, seaY(LV));
      st.places.push(person(ci, { i: 6, o: ARAB, okey: "arab" }, aAt, { mode: "stand", expr: late ? "shock" : f >= BEAT.doc1915 ? "smile" : "neutral", blink: lid(6), look: late ? -1 : 0 }, 1.9, true));
      st.places.push(person(ci, { i: 7, o: ZIONIST, okey: "zionist" }, zAt, { mode: "stand", expr: late ? "shock" : f >= BEAT.doc1917 ? "smile" : "neutral", blink: lid(7), look: late ? 1 : 0 }, 1.9));
      blob(st, ci, aAt, 1.9); blob(st, ci, zAt, 1.9);
    }
    // ---------- Durand ----------
    const onDU = id === 5;
    B.durand.set(onDU ? easeOut((f - BEAT.durand[0]) / (BEAT.durand[1] - BEAT.durand[0])) : 0, 1, 0.3, f >= BEAT.never ? (Math.floor((f - BEAT.never) / 8) % 2 ? 0.5 : 0) : 0);
    B.pashtun.set(onDU ? 0.4 * smooth((f - BEAT.pashtun) / 12) : 0);
    if (onDU) {
      const west: [number, number][] = [[67.6, 33.35], [68.15, 33.0], [67.85, 32.7]], east: [number, number][] = [[70.65, 33.2], [71.15, 32.85], [70.85, 32.55]];
      [...west, ...east].forEach(([lon, lat], i) => {
        const at = DU.at(lon, lat), afghan = i < 3;
        const split = f >= BEAT.pashtun;
        let expr: Expr = split ? (i % 2 ? "nervous" : "neutral") : "smile";
        if (afghan && i === 0 && f >= BEAT.never) expr = "stern";
        const look = split ? (afghan ? 1 : -1) : 0;
        st.places.push(person(ci, { i: 20 + i, o: villager(i), okey: `v${i}` }, at, { mode: "stand", expr, blink: lidAt(f, 20 + i, [BEAT.pashtun, BEAT.never]), look }, 1.5, !afghan));
        blob(st, ci, at, 1.5);
      });
    }
    // ---------- Africa + Berlin ----------
    const onAF = id === 6 || id === 7;
    B.africa.forEach((l, i) => {
      const a = BEAT.lines0 + i * BEAT.lineGap;
      const p = id === 7 ? 1 : easeOut((f - a) / 8);
      const flash = id === 6 && f >= a && f < a + 14 ? 1.2 * (1 - (f - a) / 14) : 0;
      l.set(onAF ? p : 0, 1, flash);
    });
    B.ruler.visible = id === 7;
    B.chair.visible = id === 7;
    if (id === 7) {
      const u = smooth((f - BEAT.berlin) / 40);
      const r0 = AF.at(8, 6, 0.06), r1 = AF.at(22, -4, 0.06);
      B.ruler.position.set(...lerp3(r0, r1, u)); B.ruler.rotation.set(0, -0.5 + 0.15 * u, 0);
      B.chair.position.set(...AF.at(36.5, -39.5, seaY(AF))); B.chair.rotation.set(0, -0.35, 0);
      const spots: [number, number][] = [[2, -33], [11, -41], [21, -43.5], [48, -31], [53, -20]];
      spots.forEach(([lon, lat], i) => {
        const at = AF.at(lon, lat, seaY(AF));
        const expr: Expr = f >= BEAT.noAfricans ? (i % 2 ? "smile" : "neutral") : i === 1 ? "grin" : "smile";
        st.places.push(person(ci, { i: 40 + i, o: delegate(i), okey: `d${i}` }, at, { mode: "stand", expr, blink: lidAt(f, 40 + i), look: i < 3 ? 1 : -1, wave: i === 1 ? 0.5 : undefined }, 2.2, i >= 3));
        blob(st, ci, at, 2.2);
      });
    }
    // ---------- Hong Kong ----------
    const onHK = id >= 8 && id <= 10;
    B.ship.visible = id === 8; B.poles.visible = id === 9 || id === 10; B.huts.visible = id === 8; B.towers.visible = id === 9 || id === 10;
    if (id === 8) {
      const u = (f - SHOTS[7].a) / (SHOTS[7].b - SHOTS[7].a);
      B.ship.position.set(-7 + 9 * u, 0.15 + 0.12 * Math.sin(t * 2.2), -6);
      B.ship.rotation.set(0.02 * Math.sin(t * 1.7), 0, 0.03 * Math.sin(t * 2.2));
      this.waveFlag(B.shipFlag, t, 0.18);
      for (const s0 of BEAT.shots) for (let k = 0; k < 3; k++) {
        const sp: V3 = [HK0[0] + B.ship.position.x - 3.0 + k * 2.4, HK0[1] + 1.5, HK0[2] - 6 + 1.6];
        puff(st, sp, (f - s0 - k * 2) / 20, 2.4);
        if (f >= s0 + k * 2 && f < s0 + k * 2 + 6) burst(st, [sp[0], sp[1], sp[2] + 0.3], (f - s0 - k * 2) / 6, 1.6, "#ffcf6a");
      }
    }
    B.union.visible = B.prc.visible = id === 9 || id === 10;
    if (id === 9 || id === 10) {
      const u = id === 10 ? 1 : smooth((f - (BEAT.handover + 4)) / 48);
      const top = 1.2 + 7.2, low = 1.2 + 1.6;
      B.union.position.set(1.25, lerp(top - 0.6, low, u), 9.5);
      B.prc.position.set(3 + 1.25, lerp(low, top - 0.8, u), 9.5);
      B.union.visible = id === 9;
      this.waveFlag(B.union, t, 0.22 * (1 - 0.6 * u)); this.waveFlag(B.prc, t + 0.4, 0.24);
    }
    if (id === 10) {
      const arg = f >= BEAT.argue;
      const a: V3 = [HK0[0] + 1.0, HK0[1] + 1.2, HK0[2] + 9.9], b2: V3 = [HK0[0] + 2.25, HK0[1] + 1.2, HK0[2] + 9.7];
      st.places.push(person(ci, { i: 60, o: SUIT, okey: "suit" }, a, { mode: "stand", expr: arg ? "stern" : "neutral", blink: lidAt(f, 60, [BEAT.argue]), look: 1, wave: arg ? 0.55 + 0.2 * Math.sin(f * 0.5) : undefined }, 1.0));
      st.places.push(person(ci, { i: 61, o: CASUAL, okey: "casual" }, b2, { mode: "stand", expr: arg ? "pained" : "smile", blink: lidAt(f, 61, [BEAT.argue]), look: -1, wave: arg ? 0.6 + 0.2 * Math.sin(f * 0.5 + 2) : undefined }, 1.0, true));
      blob(st, ci, a, 1); blob(st, ci, b2, 1);
    }
    void onHK; void LV; void ci;
  }

  private waveFlag(m: THREE.Mesh, t: number, amp: number) {
    const g = m.geometry as THREE.PlaneGeometry, P = g.attributes.position as THREE.BufferAttribute;
    const w = g.parameters.width;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), k = (x + w / 2) / w;
      P.setZ(i, amp * k * Math.sin(k * 7 - t * 7));
    }
    P.needsUpdate = true; g.computeVertexNormals();
  }
}
