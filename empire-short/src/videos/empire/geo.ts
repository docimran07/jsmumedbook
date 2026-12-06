// Map dioramas: real country shapes (Natural Earth via world-atlas) as thick painted slabs on a painted sea.
// Each Board is one region at its own scale (metres per degree) placed far from the others in one world, so
// every shot's camera only ever sees its own board (fog + far plane hide the rest).
// Land: one extruded geometry per board (caps = painted political map, sides = earthy cliff), so the world ink
// pass draws coasts from the cap/side crease and silhouettes. Overlays (highlighted areas) and lines (borders
// that draw themselves on) are flat unlit layers on the NOINK layer, faded / drawn per frame by world.ts.
import * as THREE from "three";
import { feature, mesh, neighbors } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import world50 from "world-atlas/countries-50m.json";
import world110 from "world-atlas/countries-110m.json";
import { twoTone, untone } from "./shade";
import { NOINK } from "./ink";

type Pos = number[];
type Ring = Pos[];
type Poly = Ring[];
export type V3 = [number, number, number];

const T50 = world50 as unknown as Topology;
const T110 = world110 as unknown as Topology;
type Feat = { name: string; polys: Poly[]; i: number };
const featsOf = (topo: Topology): Feat[] => {
  const col = topo.objects.countries as GeometryCollection<{ name: string }>;
  const fc = feature(topo, col) as unknown as { features: { properties: { name: string }; geometry: { type: string; coordinates: unknown } | null }[] };
  return fc.features.map((f, i) => {
    const g = f.geometry;
    const polys: Poly[] = !g ? [] : g.type === "Polygon" ? [g.coordinates as Poly] : g.type === "MultiPolygon" ? (g.coordinates as Poly[]) : [];
    return { name: f.properties.name, polys, i };
  });
};
const FEATS = { 50: featsOf(T50), 110: featsOf(T110) };
const NEIGH = { 50: neighbors((T50.objects.countries as GeometryCollection).geometries as never), 110: neighbors((T110.objects.countries as GeometryCollection).geometries as never) };

/** shared border between two named countries (lon/lat polylines) */
export const borderBetween = (a: string, b: string, res: 50 | 110 = 50): Pos[][] => {
  const topo = res === 50 ? T50 : T110;
  const col = topo.objects.countries as GeometryCollection<{ name: string }>;
  const m = mesh(topo, col, (x, y) => {
    const na = (x.properties as { name: string }).name, nb = (y.properties as { name: string }).name;
    return (na === a && nb === b) || (na === b && nb === a);
  }) as unknown as { coordinates: Pos[][] };
  return m.coordinates;
};
/** join polylines that share end points into longer chains (so a border draws on in one stroke) */
export const chain = (lines: Pos[][]): Pos[][] => {
  const ls = lines.map((l) => l.slice());
  const eq = (p: Pos, q: Pos) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6;
  let merged = true;
  while (merged && ls.length > 1) {
    merged = false;
    outer: for (let i = 0; i < ls.length; i++) for (let j = 0; j < ls.length; j++) {
      if (i === j) continue;
      const A = ls[i], B = ls[j];
      if (eq(A[A.length - 1], B[0])) ls[i] = A.concat(B.slice(1));
      else if (eq(A[A.length - 1], B[B.length - 1])) ls[i] = A.concat(B.slice().reverse().slice(1));
      else continue;
      ls.splice(j, 1); merged = true; break outer;
    }
  }
  return ls.sort((a, b) => b.length - a.length);
};

// ---------------- painted textures ----------------
const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
/** political-map pastels: warm paper tones, muted (never lemon, never lavender) */
export const PAPER = ["#e8d3a2", "#cfdca9", "#f0c79c", "#d9c8a8", "#bfd4a0", "#ecdcb8"];
export const SEA = { deep: "#2f86c2", shelf: "#56b0d4", line: "#a8e0ee" };

export type BoardDef = {
  key: string; lon: [number, number]; lat: [number, number]; s: number; origin: V3; res: 50 | 110;
  /** land slab thickness (m) */ h: number;
  /** longitude the map is centred on for wrapping (seam = wrap + 180) */ wrap?: number;
  /** country fill overrides */ fill?: Record<string, string>;
  texW?: number;
};

export class Board {
  def: BoardDef; root = new THREE.Group(); lat0: number; lon0: number; k: number;
  land!: THREE.Mesh;
  constructor(def: BoardDef) {
    this.def = def;
    this.lon0 = (def.lon[0] + def.lon[1]) / 2; this.lat0 = (def.lat[0] + def.lat[1]) / 2;
    this.k = Math.cos((this.lat0 * Math.PI) / 180);
    this.root.position.set(...def.origin);
  }
  /** board-local x (east) / z (south) in metres */
  xz(lon: number, lat: number): [number, number] {
    return [(lon - this.lon0) * this.def.s * this.k, -(lat - this.lat0) * this.def.s];
  }
  /** world position of lon/lat at height y above the land top */
  at(lon: number, lat: number, y = 0): V3 {
    const [x, z] = this.xz(lon, lat), o = this.def.origin;
    return [o[0] + x, o[1] + this.def.h + y, o[2] + z];
  }
  get w() { return (this.def.lon[1] - this.def.lon[0]) * this.def.s * this.k; }
  get d() { return (this.def.lat[1] - this.def.lat[0]) * this.def.s; }
}

/** a canvas texture of the political map for the board rectangle (plus a margin) */
const MARGIN = 0.35; // fraction of the board size added on every side
const paintMap = (b: Board, feats: Feat[], colour: Map<string, string>) => {
  const d = b.def, W = d.texW ?? 4096;
  const lonA = d.lon[0] - (d.lon[1] - d.lon[0]) * MARGIN, lonB = d.lon[1] + (d.lon[1] - d.lon[0]) * MARGIN;
  const latA = d.lat[0] - (d.lat[1] - d.lat[0]) * MARGIN, latB = d.lat[1] + (d.lat[1] - d.lat[0]) * MARGIN;
  const H = Math.min(4096, Math.round((W * (latB - latA)) / ((lonB - lonA) * b.k)));
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!, r = rng(7);
  const px = (lon: number, lat: number): [number, number] => [((lon - lonA) / (lonB - lonA)) * W, ((latB - lat) / (latB - latA)) * H];
  g.fillStyle = "#d9c49a"; g.fillRect(0, 0, W, H);
  const lw = W / 900;
  const trace = (poly: Poly) => {
    g.beginPath();
    for (const ring of poly) ring.forEach((p, i) => { const [x, y] = px(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.closePath();
  };
  for (const f of feats) {
    g.fillStyle = colour.get(f.name)!;
    for (const poly of f.polys) { trace(poly); g.fill("evenodd"); }
  }
  // paper grain: soft blotches + speckle, a little darker toward coasts is done by the inner coast stroke
  g.globalAlpha = 0.05;
  for (let i = 0; i < 2200; i++) {
    const x = r() * W, y = r() * H, rr = (8 + r() * 60) * (W / 4096);
    g.fillStyle = r() < 0.5 ? "#ffffff" : "#6b4a2a"; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  // internal borders: thin dark-brown dashes; coasts: an inner darker band (painted shoreline)
  g.lineJoin = "round"; g.lineCap = "round";
  for (const f of feats) for (const poly of f.polys) {
    trace(poly);
    g.save(); g.clip("evenodd");
    g.strokeStyle = "rgba(110,72,40,0.28)"; g.lineWidth = lw * 7; g.stroke();
    g.restore();
    g.setLineDash([lw * 5, lw * 3.2]); g.strokeStyle = "rgba(70,45,30,0.65)"; g.lineWidth = lw * 1.5; g.stroke(); g.setLineDash([]);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { tex, lonA, lonB, latA, latB };
};

const seaTex = (seed: number) => {
  const S = 1024, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d")!, r = rng(seed);
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, S, S);
  // little painted wave ticks (white-ish), sparse
  g.strokeStyle = "rgba(0,40,90,0.10)"; g.lineCap = "round";
  for (let i = 0; i < 260; i++) {
    const x = r() * S, y = r() * S, w = 10 + r() * 22;
    g.lineWidth = 3; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w / 2, y - 6, x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke();
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

const lonWrap = (ring: Ring, lon0: number) => ring.map((p) => { let x = p[0]; while (x - lon0 > 180) x -= 360; while (x - lon0 < -180) x += 360; return [x, p[1]]; });

/** build the land slab + sea for a board. `pick` limits the countries (default: all that touch the margin rect) */
export const buildBoard = (b: Board): Board => {
  const def = b.def;
  const all = FEATS[def.res];
  const lonA = def.lon[0] - (def.lon[1] - def.lon[0]) * MARGIN * 1.6, lonB = def.lon[1] + (def.lon[1] - def.lon[0]) * MARGIN * 1.6;
  const latA = def.lat[0] - (def.lat[1] - def.lat[0]) * MARGIN * 1.6, latB = def.lat[1] + (def.lat[1] - def.lat[0]) * MARGIN * 1.6;
  const lonSpan = (ring: Ring) => { let a = 999, z = -999; for (const p of ring) { a = Math.min(a, p[0]); z = Math.max(z, p[0]); } return z - a; };
  const touches = (poly: Poly) => lonSpan(poly[0]) < 180 && poly[0].some((p) => p[1] > -60) && poly[0].some((p) => p[0] > lonA && p[0] < lonB && p[1] > latA && p[1] < latB);
  const feats: Feat[] = [];
  for (const f of all) {
    const polys = f.polys.map((pl) => pl.map((ring) => lonWrap(ring, b.def.wrap ?? b.lon0))).filter(touches);
    if (polys.length) feats.push({ ...f, polys });
  }
  // greedy colouring so neighbours differ
  const colour = new Map<string, string>(), nb = NEIGH[def.res];
  const idx = new Map(all.map((f) => [f.i, f]));
  for (const f of feats) {
    const used = new Set((nb[f.i] ?? []).map((j) => colour.get(idx.get(j)!.name)).filter(Boolean));
    const c = def.fill?.[f.name] ?? PAPER.find((p, k) => !used.has(p) && (k + f.i) % 2 >= 0) ?? PAPER[f.i % PAPER.length];
    colour.set(f.name, c);
  }
  const map = paintMap(b, feats, colour);
  // ---- land slab ----
  const geos: THREE.BufferGeometry[] = [];
  for (const f of feats) for (const poly of f.polys) {
    const toV = (ring: Ring) => ring.map(([lon, lat]) => { const [x, z] = b.xz(lon, lat); return new THREE.Vector2(x, -z); });
    const outer = toV(poly[0]);
    if (outer.length < 3) continue;
    const sh = new THREE.Shape(outer);
    for (const hole of poly.slice(1)) sh.holes.push(new THREE.Path(toV(hole)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: def.h, bevelEnabled: false, curveSegments: 1 });
    g.rotateX(-Math.PI / 2);
    geos.push(g);
  }
  // merge (manually: ExtrudeGeometry groups 0 = caps, 1 = sides), planar UVs from x/z for the caps
  let nCap = 0, nSide = 0;
  for (const g of geos) for (const gr of g.groups) (gr.materialIndex === 0 ? (nCap += gr.count) : (nSide += gr.count));
  const pos = new Float32Array((nCap + nSide) * 3), nor = new Float32Array((nCap + nSide) * 3), uv = new Float32Array((nCap + nSide) * 2);
  let ic = 0, is = nCap;
  const k = b.k, s = def.s;
  for (const g of geos) {
    const P = g.attributes.position.array as Float32Array, N = g.attributes.normal.array as Float32Array;
    for (const gr of g.groups) for (let v = gr.start; v < gr.start + gr.count; v++) {
      const o = gr.materialIndex === 0 ? ic++ : is++;
      pos.set([P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], o * 3); nor.set([N[v * 3], N[v * 3 + 1], N[v * 3 + 2]], o * 3);
      const lon = P[v * 3] / (s * k) + b.lon0, lat = -P[v * 3 + 2] / s + b.lat0;
      uv.set([(lon - map.lonA) / (map.lonB - map.lonA), (lat - map.latA) / (map.latB - map.latA)], o * 2);
    }
    g.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.addGroup(0, nCap, 0); geo.addGroup(nCap, nSide, 1);
  geo.computeBoundingSphere();
  const capMat = twoTone(new THREE.MeshLambertMaterial({ map: map.tex }));
  const sideMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a6b45" }));
  b.land = new THREE.Mesh(geo, [capMat, sideMat]);
  b.land.castShadow = true; b.land.receiveShadow = true;
  b.root.add(b.land);
  // ---- sea: big plane, painted tint + wave ticks; a lighter shelf ring hugging the coast is skipped (cost) ----
  const span = Math.max(b.w, b.d) * 6;
  const st = seaTex(def.key.length * 13);
  st.repeat.set(span / 9, span / 9);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(span, span), twoTone(new THREE.MeshLambertMaterial({ color: SEA.deep, map: st })));
  sea.rotation.x = -Math.PI / 2; sea.position.y = 0.001; sea.receiveShadow = true;
  b.root.add(sea);
  // shallow shelf: same land shapes, scaled up a touch, flat at sea level, lighter blue
  const shelf = new THREE.Mesh(geo.clone(), new THREE.MeshBasicMaterial({ color: untone(SEA.shelf), fog: true }));
  shelf.scale.set(1, 0.0001, 1); shelf.position.y = 0.02;
  shelf.layers.set(NOINK);
  shelfify(shelf, def.s * 0.35);
  b.root.add(shelf);
  return b;
};

/** offset the cap outline outward a little by pushing vertices along their side normals (cheap "shelf" ring) */
const shelfify = (m: THREE.Mesh, d: number) => {
  const g = m.geometry, P = g.attributes.position.array as Float32Array, N = g.attributes.normal.array as Float32Array;
  for (let i = 0; i < P.length; i += 3) if (Math.abs(N[i + 1]) < 0.5) { P[i] += N[i] * d; P[i + 2] += N[i + 2] * d; }
  g.attributes.position.needsUpdate = true;
  g.clearGroups();
};

// ---------------- overlays + lines ----------------
/** flat translucent highlight over named countries or a lon/lat polygon */
export class Overlay {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial;
  constructor(b: Board, what: string[] | Ring, col: string, y = 0.03) {
    const shapes: THREE.Shape[] = [];
    const toV = (ring: Ring) => ring.map(([lon, lat]) => { const [x, z] = b.xz(lon, lat); return new THREE.Vector2(x, -z); });
    if (typeof what[0] === "string") {
      const feats = FEATS[b.def.res].filter((f) => (what as string[]).includes(f.name));
      for (const f of feats) for (const poly of f.polys) {
        const sh = new THREE.Shape(toV(lonWrap(poly[0], b.def.wrap ?? b.lon0)));
        for (const h of poly.slice(1)) sh.holes.push(new THREE.Path(toV(lonWrap(h, b.def.wrap ?? b.lon0))));
        shapes.push(sh);
      }
    } else shapes.push(new THREE.Shape(toV(what as Ring)));
    const geo = new THREE.ShapeGeometry(shapes);
    geo.rotateX(-Math.PI / 2);
    this.mat = new THREE.MeshBasicMaterial({ color: untone(col), transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.position.y = b.def.h + y; this.mesh.renderOrder = 2;
    this.mesh.layers.set(NOINK);
    b.root.add(this.mesh);
  }
  set(op: number, gain = 1) { this.mat.opacity = op; this.mesh.visible = op > 0.002; this.mat.color.multiplyScalar(1); void gain; }
}

const LINE_VS = /* glsl */ `
attribute float aU; attribute float aS; varying float vU; varying float vS;
void main(){ vU = aU; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LINE_FS = /* glsl */ `
uniform vec3 uCol; uniform vec3 uInk; uniform float uP; uniform float uOp; uniform float uDash; uniform float uLen; uniform float uGlow;
varying float vU; varying float vS;
void main(){
  if (vU > uP) discard;
  if (uDash > 0.0 && fract(vU * uLen / uDash) > 0.55) discard;
  float edge = abs(vS);                            // 0 centre .. 1 edge
  vec3 c = mix(uCol * (1.0 + uGlow), uInk, smoothstep(0.55, 0.72, edge));
  gl_FragColor = vec4(c, uOp);
}`;
/** a border line that draws itself on: flat ribbon with a dark rim, progress uP 0..1 along its length */
export class Line {
  mesh: THREE.Mesh; mat: THREE.ShaderMaterial; len = 0;
  constructor(b: Board, lines: Pos[][], col: string, width: number, y = 0.05) {
    const pos: number[] = [], aU: number[] = [], aS: number[] = [], idx: number[] = [];
    const pls = lines.map((l) => l.map(([lon, lat]) => b.xz(lon, lat)));
    let total = 0;
    for (const pl of pls) for (let i = 1; i < pl.length; i++) total += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]);
    let acc = 0;
    for (const pl of pls) {
      const base = pos.length / 3;
      for (let i = 0; i < pl.length; i++) {
        const a = pl[Math.max(0, i - 1)], c = pl[Math.min(pl.length - 1, i + 1)];
        let tx = c[0] - a[0], tz = c[1] - a[1]; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
        if (i) acc += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]);
        const nx = -tz * width / 2, nz = tx * width / 2;
        pos.push(pl[i][0] + nx, 0, pl[i][1] + nz, pl[i][0] - nx, 0, pl[i][1] - nz);
        aU.push(acc / total, acc / total); aS.push(1, -1);
        if (i) { const j = base + i * 2; idx.push(j - 2, j - 1, j, j - 1, j + 1, j); }
      }
    }
    this.len = total;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aU", new THREE.Float32BufferAttribute(aU, 1));
    geo.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
    geo.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: untone(col) }, uInk: { value: untone("#2a0d10") }, uP: { value: 1 }, uOp: { value: 1 }, uDash: { value: 0 }, uLen: { value: total }, uGlow: { value: 0 } },
      vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.position.y = b.def.h + y; this.mesh.renderOrder = 3; this.mesh.frustumCulled = false;
    this.mesh.layers.set(NOINK);
    b.root.add(this.mesh);
  }
  set(p: number, op = 1, glow = 0, dash = 0) {
    const u = this.mat.uniforms;
    u.uP.value = p; u.uOp.value = op; u.uGlow.value = glow; u.uDash.value = dash;
    this.mesh.visible = p > 0.001 && op > 0.002;
  }
  /** board-local point at progress p (for a pencil tip that leads the line) */
}

/** point at fraction p along a lon/lat polyline (by length in board metres) */
export const alongLine = (b: Board, pl: Pos[], p: number): V3 => {
  const xz = pl.map(([lon, lat]) => b.xz(lon, lat));
  let total = 0; const seg: number[] = [];
  for (let i = 1; i < xz.length; i++) { const d = Math.hypot(xz[i][0] - xz[i - 1][0], xz[i][1] - xz[i - 1][1]); seg.push(d); total += d; }
  let want = Math.max(0, Math.min(1, p)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i] || i === seg.length - 1) {
      const u = seg[i] ? Math.min(1, want / seg[i]) : 0, a = xz[i], c = xz[i + 1];
      const o = b.def.origin;
      return [o[0] + a[0] + (c[0] - a[0]) * u, o[1] + b.def.h, o[2] + a[1] + (c[1] - a[1]) * u];
    }
    want -= seg[i];
  }
  return b.at(pl[0][0], pl[0][1]);
};
