// The world of the bronze-jar reel: a Han palace courtyard (hall on a stepped terrace, throne, wine table, the jar),
// a walled city with a gate, a hill outside the walls with a hut, far mountains, and a separate cut-away jar set.
// update(id, f, camera) poses everything for shot `id` at frame f (a pure function of id + f).
import * as THREE from "three";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, CamInfo, person, personSide, blob, puff, lidAt, EMPEROR, INVENTOR, courtier, guard } from "./cast";
import { FPS, SHOTS, BEAT, DROPS, F, V3, camAt, pathAt, dragU, clamp01, smooth, easeOut, JAR, THRONE, TABLE, GATE_Z, HILL, HILL_R, hillY, TOP, MECH, QUAKE, Light } from "./story";
import { JarModel } from "./jar";
import { Expr } from "./toon";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lam = (col: string, extra: THREE.MeshLambertMaterialParameters = {}) => twoTone(new THREE.MeshLambertMaterial({ color: col, ...extra }));
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const onHill = (x: number, z: number, dy = 0): V3 => [x, hillY(x, z) + dy, z];

// ---------------- painted textures ----------------
const noiseTex = (base: string, dots: string[], seed: number, rep: number, n = 900) => ctex(512, 512, (g) => {
  const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.05 + r() * 0.1; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 16, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [rep, rep]);
const tilesTex = (rep: number) => ctex(512, 512, (g) => {
  const r = rng(3);
  g.fillStyle = "#cbc3b2"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? -32 : 0; x < 512; x += 64) {
    const k = 0.92 + r() * 0.12; g.fillStyle = `rgb(${203 * k},${195 * k},${178 * k})`; g.fillRect(x + 3, y + 3, 58, 58);
  }
  g.strokeStyle = "#8f8676"; g.lineWidth = 4;
  for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? -32 : 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
}, [rep, rep]);
const roofTex = () => ctex(256, 256, (g) => {
  g.fillStyle = "#3d4f52"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = "#4f6466"; g.fillRect(x + 4, 0, 16, 256); g.fillStyle = "#2c3a3c"; g.fillRect(x + 24, 0, 5, 256); }
  for (let y = 0; y < 256; y += 32) { g.fillStyle = "rgba(20,28,30,0.35)"; g.fillRect(0, y, 256, 4); }
}, [6, 3]);
const hallWallTex = () => ctex(1024, 256, (g) => {
  g.fillStyle = "#a8322a"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 6; i++) { // lattice doors
    const x = 30 + i * 166; g.fillStyle = "#7a1e18"; g.fillRect(x, 30, 120, 210);
    g.strokeStyle = "#e0b062"; g.lineWidth = 5; g.strokeRect(x + 8, 38, 104, 194);
    g.lineWidth = 3; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x + 8 + k * 21, 40); g.lineTo(x + 8 + k * 21, 140); g.stroke(); }
    for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x + 10, 38 + k * 20); g.lineTo(x + 110, 38 + k * 20); g.stroke(); }
  }
});
const plasterTex = (col: string, seed: number) => noiseTex(col, ["#6a5a48", "#ffffff"], seed, 1, 260);

// ---------------- simple builders ----------------
const box = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o;
};
/** hip roof: rectangular frustum (w x d at the eaves, rising h) + ridge, upturned corner tips */
const hipRoof = (w: number, d: number, h: number, mat: THREE.Material, tipMat: THREE.Material) => {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2 * 2.1, 1, 4, 1);
  geo.rotateY(Math.PI / 4);
  const m = new THREE.Mesh(geo, mat); m.scale.set(w / 2.1, h, d / 2.1); m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true;
  const ridge = box(w / 2.1 * 1.05, 0.3, 0.35, tipMat, 0, h + 0.1, 0);
  g.add(m, ridge);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 6), tipMat);
    tip.position.set((sx * w) / 2, 0.25, (sz * d) / 2); tip.rotation.set(sz * 0.7, 0, -sx * 0.7); tip.castShadow = true;
    g.add(tip);
  }
  return g;
};
const tree = (s: number, mat: THREE.Material, trunk: THREE.Material) => {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 1.6 * s, 6), trunk); t.position.y = 0.8 * s;
  const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * s, 1), mat); c.position.y = 2.2 * s; c.scale.set(1, 0.85, 1);
  for (const m of [t, c]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  return g;
};
const mountainGeo = (r: number, h: number, seed: number) => {
  const g = new THREE.ConeGeometry(r, h, 9, 4, false);
  const R = rng(seed), P = g.attributes.position;
  const col = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + (R() - 0.5) * 0.3 * (y < h / 2 - 0.01 ? 1 : 0);
    P.setXYZ(i, x * k, y, z * k);
    const t = (y + h / 2) / h;
    const c = new THREE.Color(t > 0.72 ? "#f2f1ec" : t > 0.35 ? "#8c8a78" : "#6f8a58");
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.translate(0, h / 2, 0);
  g.computeVertexNormals();
  return g;
};

/** a palace piece with its standing and ruined transforms */
type Piece = { o: THREE.Object3D; p0: THREE.Vector3; r0: THREE.Euler; s0: THREE.Vector3; p1: THREE.Vector3; r1: THREE.Euler; s1?: THREE.Vector3 };

type Built = {
  jar: JarModel; mech: JarModel; pieces: Piece[]; rubble: THREE.Group; throne: THREE.Group; table: THREE.Group; wine: THREE.Mesh;
  torches: THREE.Mesh[]; doors: THREE.Group; moon: THREE.Mesh; quake: THREE.Mesh[]; quakeMat: THREE.MeshBasicMaterial[]; rope: THREE.Mesh;
  hut: THREE.Group; mechFloor: THREE.Mesh;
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
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.sky, this.hemi, this.sun, this.sun.target);
    this.B = this.build();
  }

  private build(): Built {
    const R = this.root, r = rng(11);
    const red = lam("#b8352c"), redDark = lam("#8a2620"), gold = lam("#d9a83a"), stoneM = lam("#bdb5a4", { map: tilesTex(2) }), white = lam("#e8e0cc");
    const roofM = lam("#ffffff", { map: roofTex() }), tipM = lam("#2f3d40"), wood = lam("#7a5232"), thatch = lam("#b08a4a");
    const leaf = lam("#5f8f3a"), leaf2 = lam("#4f7f36"), trunk = lam("#6a4a30");
    // ---- ground ----
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), lam("#ffffff", { map: noiseTex("#86a454", ["#5f7d3a", "#a8bf6a", "#7a8a48"], 5, 220) }));
    grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true;
    const city = new THREE.Mesh(new THREE.PlaneGeometry(180, 150), lam("#ffffff", { map: noiseTex("#c2ab84", ["#9a845e", "#e0cca4"], 6, 18) }));
    city.rotation.x = -Math.PI / 2; city.position.set(0, 0.02, 25); city.receiveShadow = true;
    const court = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), lam("#ffffff", { map: tilesTex(14) }));
    court.rotation.x = -Math.PI / 2; court.position.set(0, 0.04, 10); court.receiveShadow = true;
    // road from the gate to the hill
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 60), lam("#ffffff", { map: noiseTex("#bfa47a", ["#8a7454", "#d8c49c"], 8, 6) }));
    road.rotation.x = -Math.PI / 2; road.rotation.z = -0.62; road.position.set(10, 0.03, 112); road.receiveShadow = true;
    R.add(grass, city, court, road);
    // hill
    {
      const n = 64, g = new THREE.PlaneGeometry(HILL_R * 2.1, HILL_R * 2.1, n, n); g.rotateX(-Math.PI / 2);
      const P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i) + HILL[0], z = P.getZ(i) + HILL[2]; P.setY(i, hillY(x, z) - 0.05); }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, lam("#ffffff", { map: noiseTex("#8fa85a", ["#6a8240", "#b0c070", "#a08a58"], 9, 6) }));
      m.position.set(HILL[0], 0, HILL[2]); m.receiveShadow = true; m.castShadow = true; R.add(m);
      // the path up
      for (let i = 0; i < 26; i++) {
        const u = i / 25, x = lerp(12, TOP[0] - 1, u), z = lerp(114, TOP[2] - 0.5, u) + 4 * Math.sin(u * 3);
        const s = new THREE.Mesh(new THREE.CircleGeometry(1.3, 10), lam("#b9a074"));
        s.rotation.x = -Math.PI / 2; s.position.set(x, hillY(x, z) + 0.03, z); s.receiveShadow = true; R.add(s);
      }
    }
    // ---- palace: stepped terrace, stairs, hall ----
    const pieces: Piece[] = [];
    const piece = (o: THREE.Object3D, p1: V3, r1: V3, s1?: V3) => {
      R.add(o);
      pieces.push({ o, p0: o.position.clone(), r0: o.rotation.clone(), s0: o.scale.clone(), p1: V(...p1), r1: new THREE.Euler(...r1), s1: s1 ? V(...s1) : undefined });
    };
    for (let i = 0; i < 3; i++) R.add(box(40 - i * 2, 0.6, 18 - i * 1.4, white, 0, 0.3 + i * 0.6, -23 + i * 0.7));
    for (let i = 0; i < 6; i++) R.add(box(6, 0.3, 3.6 - i * 0.6, white, 0, 0.15 + i * 0.3, -12.2 - i * 0.3));
    // balustrade posts along the terrace edge
    for (let x = -17; x <= 17; x += 2) if (Math.abs(x) > 3.5) R.add(box(0.25, 0.7, 0.25, white, x, 2.15, -14.5));
    // columns + beams + wall + roof (ruinable)
    for (let i = 0; i < 7; i++) {
      const x = -12 + i * 4, c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5, 14), red);
      c.position.set(x, 1.8 + 2.5, -18.2); c.castShadow = true; c.receiveShadow = true;
      const fallDir = i % 2 ? 1 : -1;
      piece(c, [x + fallDir * 0.4, 2.3, -15.6 + r() * 1.2], [1.45 + r() * 0.1, r() * 0.4, fallDir * 0.15]);
    }
    const beam = box(28, 0.8, 0.9, redDark, 0, 7.0, -18.2); piece(beam, [2, 2.4, -15.8], [0.1, 0.12, 0.08]);
    const wallM = lam("#ffffff", { map: hallWallTex() });
    const wall = box(26, 5, 0.6, [red, red, red, red, wallM, red], 0, 4.3, -21); piece(wall, [0, 2.3, -21], [0.12, 0, 0], [1, 0.32, 1]);
    const sides = [-1, 1].map((s) => box(0.6, 5, 7, red, s * 13, 4.3, -24.4));
    sides.forEach((o, i) => piece(o, [o.position.x, 2.6, -24.4], [0, 0, (i ? -1 : 1) * 0.3], [1, 0.45, 1]));
    const roof = hipRoof(32, 14, 4.2, roofM, tipM); roof.position.set(0, 7.3, -22.5);
    piece(roof, [0.8, 3.0, -21.5], [0.22, 0.06, -0.12]);
    // gold ridge ornaments
    for (const s of [-1, 1]) { const o = box(0.6, 1.1, 0.4, gold, s * 7.4, 11.9, -22.5); piece(o, [s * 7 + 1, 6.3 - s * 0.6, -21.6], [0.3, 0, s * 0.8]); }
    // rubble (ruins only)
    const rubble = new THREE.Group();
    for (let i = 0; i < 60; i++) {
      const m = box(0.3 + r() * 1.3, 0.2 + r() * 0.6, 0.3 + r() * 1.1, [red, white, roofM, wood][i % 4], -15 + r() * 30, 1.9, -24 + r() * 10);
      m.rotation.set(r() * 1.5, r() * 3, r() * 1.5); rubble.add(m);
    }
    for (let i = 0; i < 18; i++) { const m = box(0.3 + r() * 0.8, 0.2 + r() * 0.4, 0.3 + r() * 0.8, [red, white][i % 2], -14 + r() * 28, 0.2, -13.5 + r() * 2); m.rotation.set(r(), r() * 3, r()); rubble.add(m); }
    R.add(rubble);
    // throne + screen + table with wine cup
    const throne = new THREE.Group();
    throne.add(box(1.7, 0.55, 1.1, redDark, 0, 0.28, -0.1), box(1.9, 1.9, 0.22, gold, 0, 1.2, -0.6), box(2.3, 0.25, 0.3, redDark, 0, 2.2, -0.6),
      box(0.2, 0.8, 1.0, gold, -0.85, 0.75, -0.1), box(0.2, 0.8, 1.0, gold, 0.85, 0.75, -0.1));
    const screen = box(5.2, 3.4, 0.25, [redDark, redDark, redDark, redDark, lam("#ffffff", { map: ctex(512, 256, (g) => {
      g.fillStyle = "#c79a3c"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#7a2a1a"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 236);
      g.strokeStyle = "#8a5a24"; g.lineWidth = 8; g.beginPath(); // a gold dragon coil
      for (let t = 0; t < 12; t += 0.05) { const x = 60 + t * 33, y = 128 + Math.sin(t * 1.4) * 70; t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.fillStyle = "#8a5a24"; g.beginPath(); g.arc(452, 128 + Math.sin(12 * 1.4) * 70, 22, 0, 7); g.fill();
    }) }), redDark], 0, 1.75, -1.5);
    throne.add(screen);
    throne.position.set(THRONE[0], THRONE[1], THRONE[2]);
    piece(throne, [THRONE[0] - 0.6, THRONE[1] + 0.3, THRONE[2] + 0.4], [-0.5, 0.4, 0.2]);
    const table = new THREE.Group();
    table.add(box(0.9, 0.08, 0.6, redDark, 0, 0.68, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.add(box(0.08, 0.66, 0.08, redDark, sx * 0.38, 0.33, sz * 0.24));
    const cupM = twoTone(new THREE.MeshPhongMaterial({ color: "#c49a4a", shininess: 60, specular: new THREE.Color("#806030") }));
    const cupG = new THREE.LatheGeometry([[0.001, 0], [0.06, 0], [0.04, 0.03], [0.03, 0.08], [0.09, 0.1], [0.11, 0.2], [0.115, 0.22], [0.1, 0.22]].map(([a, b]) => new THREE.Vector2(a, b)), 32);
    const cup = new THREE.Mesh(cupG, cupM); cup.position.set(0.05, 0.72, 0.02); cup.castShadow = true;
    const wine = new THREE.Mesh(new THREE.CircleGeometry(0.103, 32), new THREE.MeshPhongMaterial({ color: "#5a0e22", shininess: 120, specular: new THREE.Color("#ffffff") }));
    wine.rotation.x = -Math.PI / 2; wine.position.set(0.05, 0.72 + 0.19, 0.02);
    const jug = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.1, 0], [0.15, 0.1], [0.14, 0.22], [0.06, 0.32], [0.07, 0.4], [0.001, 0.4]].map(([a, b]) => new THREE.Vector2(a, b)), 24), cupM);
    jug.position.set(-0.25, 0.72, -0.1); jug.castShadow = true;
    table.add(cup, wine, jug);
    table.position.set(...TABLE);
    piece(table, [TABLE[0] + 0.5, TABLE[1], TABLE[2] + 0.8], [1.2, 0.3, 0.6]);
    // ---- courtyard walls ----
    for (const s of [-1, 1]) { R.add(box(1.0, 4, 48, red, s * 30, 2, 10)); R.add(box(1.6, 0.4, 48.4, tipM, s * 30, 4.2, 10)); }
    for (const s of [-1, 1]) { R.add(box(26, 4, 1.0, red, s * 17, 2, 34)); R.add(box(26.4, 0.4, 1.6, tipM, s * 17, 4.2, 34)); }
    // ---- city houses ----
    const walls = ["#e6dcc4", "#d9c8a4", "#e0d2b8", "#cdb894"].map((c, i) => lam("#ffffff", { map: plasterTex(c, 20 + i) }));
    for (let i = 0; i < 40; i++) {
      const x = (i % 2 ? 1 : -1) * (8 + r() * 50), z = 40 + r() * 44;
      if (Math.abs(x) < 7) continue;
      const w = 5 + r() * 3, d = 4 + r() * 2, h = 2.6 + r() * 1.4;
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = (r() - 0.5) * 0.2;
      g.add(box(w, h, d, walls[i % 4], 0, h / 2, 0), box(0.9, 1.6, 0.1, wood, 0, 0.8, d / 2 + 0.05));
      const rf = hipRoof(w + 1.2, d + 1.2, 1.6, roofM, tipM); rf.position.y = h; g.add(rf);
      R.add(g);
    }
    // ---- city wall + gate ----
    const wallC = lam("#ffffff", { map: noiseTex("#a89a84", ["#6a5e50", "#cfc4b0"], 12, 8) });
    for (const s of [-1, 1]) {
      R.add(box(80, 7, 4, wallC, s * 42.5, 3.5, GATE_Z));
      for (let x = 3.5; x < 82; x += 2.4) R.add(box(1.2, 1.0, 4.2, wallC, s * x, 7.5, GATE_Z));
    }
    R.add(box(5, 2.5, 4, wallC, 0, 5.75, GATE_Z));
    const tower = new THREE.Group(); tower.position.set(0, 7, GATE_Z);
    tower.add(box(9, 3.2, 5, red, 0, 1.6, 0), box(9.4, 0.3, 5.4, redDark, 0, 0.1, 0));
    const trf = hipRoof(11, 7, 2.4, roofM, tipM); trf.position.y = 3.2; tower.add(trf);
    R.add(tower);
    const doors = new THREE.Group(); doors.position.set(0, 0, GATE_Z - 1.2);
    const doorM = lam("#ffffff", { map: ctex(256, 256, (g) => {
      g.fillStyle = "#6a3a20"; g.fillRect(0, 0, 256, 256);
      g.fillStyle = "#4a2614"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 4, 256);
      g.fillStyle = "#d9b04a"; for (let y = 30; y < 256; y += 48) for (let x = 20; x < 256; x += 48) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
    }) });
    for (const s of [-1, 1]) doors.add(box(2.5, 4.5, 0.3, doorM, s * 1.25, 2.25, 0));
    R.add(doors);
    // torches by the gate
    const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.4, 0.35) });
    const torches: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      R.add(box(0.15, 2.6, 0.15, wood, s * 3.4, 1.3, GATE_Z + 2.4));
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8), flameM); fl.position.set(s * 3.4, 2.95, GATE_Z + 2.4); fl.layers.set(NOINK);
      R.add(fl); torches.push(fl);
    }
    // ---- trees ----
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = 20 + r() * 160;
      const x = HILL[0] - 10 + Math.cos(a) * d, z = 150 + Math.sin(a) * d * 0.6;
      if (z < GATE_Z + 12 || Math.hypot(x - TOP[0], z - TOP[2]) < 14 || (Math.abs(x - 10) < 9 && z < 140)) continue;
      const t = tree(1 + r() * 0.8, i % 2 ? leaf : leaf2, trunk); t.position.set(x, hillY(x, z), z); R.add(t);
    }
    for (const [x, z] of [[-24, 20], [24, 22], [-24, 2], [24, 0]] as const) { const t = tree(1.3, leaf, trunk); t.position.set(x, 0, z); R.add(t); }
    // ---- hut on the hill ----
    const hut = new THREE.Group();
    hut.add(box(3.2, 2.2, 2.8, lam("#ffffff", { map: plasterTex("#c8b48c", 31) }), 0, 1.1, 0), box(0.8, 1.4, 0.1, wood, 0.6, 0.7, 1.45));
    const hr = hipRoof(4.2, 3.8, 1.5, thatch, lam("#8a6a38")); hr.position.y = 2.2; hut.add(hr);
    hut.position.set(TOP[0] - 4.2, hillY(TOP[0] - 4.2, TOP[2] - 3.6), TOP[2] - 3.6); hut.rotation.y = 0.4;
    R.add(hut);
    // ---- far mountains (west / north) ----
    const mm = lam("#ffffff", { vertexColors: true });
    for (let i = 0; i < 46; i++) {
      const a = -Math.PI * 0.95 + r() * Math.PI * 0.75, d = 420 + r() * 260;
      const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.9 + 60;
      const h = 50 + r() * 120, m = new THREE.Mesh(mountainGeo(40 + h * 0.5, h, i + 3), mm);
      m.position.set(x, -1, z); m.rotation.y = r() * 6; m.receiveShadow = true; R.add(m);
    }
    // ---- moon (night) ----
    const moon = new THREE.Mesh(new THREE.CircleGeometry(26, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.1), fog: false }));
    moon.layers.set(NOINK); R.add(moon);
    // ---- quake rings (aerial) ----
    const quakeMat = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: untone("#ff8a3a"), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    const quake = quakeMat.map((m) => { const q = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 96), m); q.rotation.x = -Math.PI / 2; q.layers.set(NOINK); q.renderOrder = 4; R.add(q); return q; });
    // ---- the jars ----
    const jar = new JarModel(R);
    const mech = new JarModel(R, { cutaway: true });
    mech.g.position.set(...MECH); mech.setCut(MECH[2] + 0.02);
    const mechFloor = new THREE.Mesh(new THREE.CircleGeometry(9, 48), lam("#3a3240"));
    mechFloor.rotation.x = -Math.PI / 2; mechFloor.position.set(MECH[0], 0.0, MECH[2]); mechFloor.receiveShadow = true; R.add(mechFloor);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), lam("#8a6a3a")); rope.castShadow = true; R.add(rope);
    return { jar, mech, pieces, rubble, throne, table, wine, torches, doors, moon, quake, quakeMat, rope, hut, mechFloor };
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  private shotSun(id: number, light: Light) {
    let s = this.sunCache.get(id);
    if (!s) {
      const L = LIGHTS[light], c = camAt(id, SHOTS[id - 1].a);
      const fwd = V(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(), right = V(-fwd.z, 0, fwd.x);
      const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
      s = fwd.multiplyScalar(Math.cos(az)).add(right.multiplyScalar(Math.sin(az))).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
      this.sunCache.set(id, s);
    }
    return s;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], light = s.light, L = LIGHTS[light], K = LOOK[light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const sunDir = this.shotSun(id, light);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 0.9 + 6, 8, id === 19 ? 400 : 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 300); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 700; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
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
    this.pose(id, f, t, ci, st, cam);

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
    if ((globalThis as { __dbg?: boolean }).__dbg) console.log('DBG places', st.places.length, 'drawn', ai, JSON.stringify(st.places.map((p) => [p.key.slice(0, 14), +p.x.toFixed(1), +p.y.toFixed(2), +p.z.toFixed(1), p.size])));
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
  private pose(id: number, f: number, t: number, ci: CamInfo, st: Stage, cam: THREE.PerspectiveCamera) {
    const B = this.B;
    const P = (i: number, o: Parameters<typeof person>[1]["o"], key: string, at: V3, fo: Parameters<typeof person>[3], sc = 1, mirror = false, shadow = true) => {
      st.places.push(person(ci, { i, o, okey: key }, at, fo, sc, mirror));
      if (shadow) blob(st, ci, at, sc);
    };
    const laughBob = (i: number, k = 1): number => 0.04 * k * Math.abs(Math.sin(f * 0.55 + i * 1.7));
    // ---- palace: standing or ruined ----
    const ruined = id === 17 || id >= 19;
    for (const p of B.pieces) {
      if (ruined) { p.o.position.copy(p.p1); p.o.rotation.copy(p.r1); if (p.s1) p.o.scale.copy(p.s1); else p.o.scale.copy(p.s0); }
      else { p.o.position.copy(p.p0); p.o.rotation.copy(p.r0); p.o.scale.copy(p.s0); }
    }
    B.rubble.visible = ruined;
    // wine: perfectly still (a slow sheen drift only)
    (B.wine.material as THREE.MeshPhongMaterial).shininess = 120;
    // ---- night props ----
    const night = id >= 14 && id <= 16;
    B.torches.forEach((m, i) => { m.visible = night; m.scale.set(1 + 0.12 * Math.sin(f * 0.9 + i), 1 + 0.2 * Math.sin(f * 1.3 + i * 2), 1); });
    B.doors.visible = night;
    B.moon.visible = night;
    if (night) {
      const d = V(-0.55, 0.42, -0.72).normalize();
      B.moon.position.copy(cam.position).addScaledVector(d, 1000); B.moon.lookAt(cam.position);
    }
    // ---- quake rings ----
    B.quake.forEach((q, i) => {
      const u = (f - (BEAT.far - 6 + i * 22)) / F(4.6);
      const on = id === 19 && u > 0 && u < 1.15;
      q.visible = on;
      if (on) { const rr = 20 + u * 640; q.position.set(QUAKE[0], 0.6, QUAKE[2]); q.scale.set(rr, rr, 1); B.quakeMat[i].opacity = 0.85 * (1 - clamp01((u - 0.85) / 0.3)); }
    });
    // ---- the jar: where it is in this shot ----
    const J = B.jar, rope = B.rope;
    rope.visible = false;
    J.g.rotation.set(0, 0, 0);
    const JHILL: V3 = onHill(TOP[0], TOP[2] - 1.6, 0.22);
    let drops: Record<number, number> = {}, done = false;
    if (id <= 11) { J.g.position.set(...JAR); if (id >= 8) drops = DROPS.day; }
    else if (id === 12) { J.g.position.set(-2.6, 0.22, GATE_Z + 8.6); J.g.rotation.set(0, 0.6, 0.06); }
    else if (id === 13) {
      if (f < BEAT.live - 6) {
        const u = dragU(f);
        const at = this.path(u - 0.05);
        J.g.position.set(at[0], at[1] + 0.22, at[2]); J.g.rotation.set(0.05, -0.6, 0.12 * Math.sin(f * 0.25));
        const hand = this.path(u + 0.02), hv = V(hand[0], hand[1] + 1.0, hand[2]), jv = V(at[0], at[1] + 1.2, at[2]);
        rope.visible = true; rope.position.copy(hv).add(jv).multiplyScalar(0.5); rope.scale.set(1, hv.distanceTo(jv), 1);
        rope.quaternion.setFromUnitVectors(V(0, 1, 0), hv.clone().sub(jv).normalize());
      } else J.g.position.set(...JHILL);
    }
    else if (id === 14) { J.g.position.set(...JHILL); drops = DROPS.night; }
    else if (id >= 15) { J.g.position.set(...JHILL); done = true; }
    J.pose(f, drops, done);
    // cut-away jar
    const M = B.mech;
    M.g.visible = B.mechFloor.visible = id === 18;
    if (id === 18) {
      M.pose(f, DROPS.mech);
      const glow = f >= BEAT.rods ? 0.8 * smooth((f - BEAT.rods) / 10) * (1 - 0.6 * smooth((f - BEAT.rods - 70) / 30)) : 0;
      M.mech(f, BEAT.shake, BEAT.strike, glow);
    }
    J.g.visible = id !== 18 && id !== 19;

    // ---------------- the cast ----------------
    const EMP = (i: number, expr: Expr, opts: Record<string, unknown> = {}, sitBob = 0) =>
      P(1, EMPEROR, "emp", [THRONE[0], THRONE[1] + sitBob, THRONE[2] + 0.85], { mode: "sit", expr, blink: lidAt(f, 1, [BEAT.laugh1, BEAT.smug, BEAT.nothing, BEAT.laugh2]), ...opts }, 1.15, false, false);
    const INV_COURT: V3 = [2.5, 0, -7.4];
    const COURT: [number, number][] = [[-3.6, -10.2], [-5.4, -9.4], [-3.9, -8.2], [-5.8, -7.4], [-4.3, -6.2], [-6.2, -5.4], [4.0, -10.2], [5.8, -9.4], [4.6, -8.4], [6.4, -7.4]];
    const court = (mode: "calm" | "laugh" | "still" | "laughHard") => COURT.forEach(([x, z], i) => {
      const lg = mode === "laugh" || mode === "laughHard";
      const expr: Expr = lg ? (i % 3 === 2 ? "grin" : "laugh") : mode === "still" ? (i % 2 ? "nervous" : "neutral") : (i % 3 ? "neutral" : "smile");
      const look = mode === "still" ? Math.sin(f * 0.05 + i) : x < 0 ? 0.6 : -0.6;
      const bob = lg ? laughBob(i, mode === "laughHard" ? 1.5 : 1) : 0;
      P(10 + i, courtier(i), `c${i}`, [x, bob, z], { mode: "stand", expr, blink: lidAt(f, 10 + i), look, tilt: lg ? 3 * Math.sin(f * 0.5 + i) : 0, wave: mode === "laughHard" && i % 3 === 0 ? 0.3 + 0.3 * Math.abs(Math.sin(f * 0.4 + i)) : undefined }, 1, x > 0);
    });
    if (id <= 11 && id !== 6) {
      // emperor
      const lg = (id === 4 || id === 7 || id === 11);
      const expr: Expr = id === 4 || id === 11 ? "laugh" : id === 7 ? (f >= BEAT.smug ? "laugh" : "smile") : id === 9 ? "stern" : id === 10 ? "neutral" : "smile";
      EMP(1, expr, { wave: id === 11 && f >= BEAT.pointOut - 20 ? 0.6 : id === 7 && f >= BEAT.smug ? 0.4 : undefined, look: id === 9 ? -0.5 : 0, tilt: lg ? 2 * Math.sin(f * 0.45) : 0 }, lg ? laughBob(1, 0.8) : 0);
      court(id === 4 ? "laugh" : id === 11 ? "laughHard" : id === 9 ? "still" : "calm");
      // inventor beside the jar
      const iexpr: Expr = id === 3 ? (f >= BEAT.bhaag ? "stern" : "neutral") : id === 4 || id === 11 ? "pained" : id === 9 ? "stern" : "neutral";
      P(2, INVENTOR, "inv", INV_COURT, { mode: "stand", expr: iexpr, blink: lidAt(f, 2, [BEAT.bhaag, BEAT.laugh1]), look: id === 3 ? -0.8 : -0.4, wave: id === 3 && f >= BEAT.warn + 10 ? 0.15 + 0.1 * Math.sin(f * 0.2) : undefined }, 1);
      // the hook: the ball is set into the dragon's mouth
      if (id === 1) {
        const b = B.jar.dragons[0].ball, u = smooth((f - (BEAT.place - 22)) / 22);
        b.position.y = lerp(b.position.y + 0.55, b.position.y, u);
      }
    }
    if (id === 6) { // the army fills the courtyard, the emperor watches from the terrace
      EMP(1, "smile", { look: 0.6 });
      for (let row = 0; row < 7; row++) for (let col = 0; col < 11; col++) {
        const x = -12 + col * 2.4 + (row % 2) * 0.6, z = 3 + row * 2.8;
        P(100 + row * 11 + col, guard(row + col), `g${(row + col) % 3}`, [x, 0, z], { mode: "stand", expr: "stern", blink: 0, look: -0.4 }, 1, false, row < 2);
      }
    }
    if (id === 12) { // thrown out of the gate, the jar dumped beside him
      const u = easeOut((f - BEAT.exile) / 26);
      const at: V3 = [0.6, 0, GATE_Z + 2.8 + 3.0 * u];
      P(2, INVENTOR, "inv", at, { mode: f < BEAT.exile + 26 ? "stroll" : "stand", phase: f * 0.06, expr: f > BEAT.exile + 30 ? "pained" : "shock", blink: lidAt(f, 2), tilt: f < BEAT.exile + 26 ? -10 * (1 - u) : 0, look: -0.5 }, 1);
      [-1.6, 1.8].forEach((x, i) => P(30 + i, guard(i), `g${i}`, [x, 0, GATE_Z + 2.2], { mode: "stand", expr: i ? "laugh" : "stern", blink: lidAt(f, 30 + i), look: 0.3, tilt: i ? 3 * Math.sin(f * 0.5) : 0 }, 1, x > 0));
    }
    if (id === 13) {
      if (f < BEAT.live - 6) { // dragging the jar up the hill path (side view, leaning into the rope)
        const u = dragU(f), at = this.path(u + 0.05);
        st.places.push(personSide(ci, { i: 2, o: INVENTOR, okey: "inv" }, at, { mode: "march", phase: f * 0.045, expr: "pained", blink: lidAt(f, 2), stride: 0.5, stomp: 0.6 }, 1));
        blob(st, ci, at, 1);
      } else {
        const at = onHill(TOP[0] + 1.5, TOP[2] + 0.4);
        P(2, INVENTOR, "inv", at, { mode: "sit", expr: "neutral", blink: lidAt(f, 2), look: -0.6 }, 1);
      }
    }
    if (id === 14) { // asleep by the jar; the clangs wake him
      const at = onHill(TOP[0] + 1.6, TOP[2] + 0.5), awake = f >= BEAT.night2 + 14;
      const expr: Expr = awake ? "shock" : f >= BEAT.night1 + 14 ? "nervous" : "whistle";
      P(2, INVENTOR, "inv", at, { mode: awake && f > BEAT.nightAll + 20 ? "stand" : "sit", expr, blink: awake ? 0 : f < BEAT.night1 + 14 ? 1 : lidAt(f, 2), look: -0.8 }, 1);
    }
    if (id === 15) { // running to the gates, shouting
      const u = clamp01((f - SHOTS[14].a) / (SHOTS[14].b - SHOTS[14].a));
      const at: V3 = [0.4, 0, GATE_Z + 16 - 10.5 * easeOut(u * 1.2)];
      const shout = f >= BEAT.shout;
      P(2, INVENTOR, "inv", at, { mode: u < 0.8 ? "march" : "stand", phase: f * 0.11, lift: 80, expr: "shock", blink: 0, wave: shout ? 0.5 + 0.5 * Math.abs(Math.sin(f * 0.45)) : undefined, tilt: u < 0.8 ? -4 : 0 }, 1);
      [-2.6, 2.6].forEach((x, i) => P(30 + i, guard(i), `g${i}`, [x, 0, GATE_Z + 1.4], { mode: "stand", expr: "stern", blink: lidAt(f, 30 + i), look: i ? -0.5 : 0.5 }, 1, x > 0));
    }
    if (id === 16) { // the guards laugh and send him back
      const laughing = f >= BEAT.mock;
      [-2.1, 2.3, -0.2].forEach((x, i) => P(30 + i, guard(i), `g${i}`, [x, laughBob(i, laughing ? 1 : 0), GATE_Z + (i === 2 ? 0.9 : 1.8)], {
        mode: "stand", expr: laughing ? (i === 1 ? "grin" : "laugh") : "stern", blink: lidAt(f, 30 + i, [BEAT.mock]), look: -0.3,
        tilt: laughing ? 3 * Math.sin(f * 0.5 + i) : 0, wave: f >= BEAT.sendBack && i === 0 ? 0.4 + 0.3 * Math.sin(f * 0.3) : undefined,
      }, 1, x > 0));
      const back = f >= BEAT.sendBack, u = easeOut((f - BEAT.sendBack) / 60);
      const at: V3 = [lerp(0.9, 1.6, back ? u : 0), 0, GATE_Z + 5.2 + (back ? 7.5 * u : 0)];
      P(2, INVENTOR, "inv", at, { mode: back ? "stroll" : "stand", phase: f * 0.05, expr: back ? "pained" : f >= BEAT.mock ? "nervous" : "shock", blink: lidAt(f, 2, [BEAT.mock]), look: 0.6, wave: !back ? 0.35 + 0.25 * Math.abs(Math.sin(f * 0.4)) : undefined }, 1);
    }
    if (id === 17) { // the morning after: dust over the ruins, survivors dazed
      [[-4.0, -9.5], [3.4, -8.2], [7.0, -11.0]].forEach(([x, z], i) => P(10 + i, courtier(i), `c${i}`, [x, 0, z], { mode: i === 1 ? "sit" : "stand", expr: "dazed", blink: lidAt(f, 10 + i), look: 0 }, 1, i === 2));
      for (let k = 0; k < 7; k++) puff(st, [-12 + k * 4, 2.6 + (k % 2), -17 + (k % 3)], ((f - BEAT.ruins + k * 9) % 80) / 80, 5 + (k % 3) * 1.5);
    }
    if (id === 20 || id === 21) { // standing by the jar, all eight balls down, looking at the ruined palace
      const at = onHill(TOP[0] + 1.4, TOP[2] + 0.6);
      P(2, INVENTOR, "inv", at, { mode: "stand", expr: "neutral", blink: lidAt(f, 2), look: -0.7 }, 1);
    }
  }

  /** the path from the road up to the hilltop, u 0..1 (ground height included) */
  private path(u: number): V3 { return pathAt(u); }
}
void add;
