// Anatomy kit for the orthopaedic series: real bones (Z-Anatomy, CC BY-SA 4.0, derived from BodyParts3D),
// drawn in the series' two-tone toon look, plus fractures and implants.
//
//   public/anatomy/skeleton.glb   277 bones, one node each, named as in Terminologia Anatomica ("Femur.r", "Tibia.l",
//                                 "Hip bone.r", "Atlas (C1)", "Fifth rib.l", ...). Metres, Y up, feet at y ~ 0,
//                                 patient faces +z, patient's right = -x. Every node's origin is its bounding-box centre.
//   public/anatomy/knee_soft.glb  cruciate ligaments, menisci, collateral ligaments (".l"/".r").
//   public/anatomy/discs.glb      intervertebral discs C2-C3 .. L5-S1.
//
// Credit line for captions: "3D anatomy: Z-Anatomy / BodyParts3D (CC BY-SA 4.0)".
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile, delayRender, continueRender } from "remotion";
import { useState, useEffect } from "react";
import { twoTone } from "./shade";

export const ANATOMY_CREDIT = "3D anatomy: Z-Anatomy / BodyParts3D (CC BY-SA 4.0)";
export type AnatomyFile = "skeleton" | "knee_soft" | "discs";

// ---------------- materials ----------------
export const BONE = "#eee3c8", MARROW = "#d06a55", LIGAMENT = "#f0d9b8", MENISCUS = "#dfe6ee", DISC = "#b9d3e6", CALLUS = "#f6efd9";
const mats = new Map<string, THREE.MeshLambertMaterial>();
/** shared two-tone toon material per colour */
export const toonMat = (col: string) => {
  let m = mats.get(col);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color: col })); mats.set(col, m); }
  return m;
};
const DEFAULT_COL: Record<AnatomyFile, (name: string) => string> = {
  skeleton: (n) => (/cartilage/i.test(n) ? "#cfe0e8" : BONE),
  knee_soft: (n) => (/meniscus/i.test(n) ? MENISCUS : LIGAMENT),
  discs: () => DISC,
};

// ---------------- loading (cached, render-safe) ----------------
const cache = new Map<AnatomyFile, Promise<THREE.Group>>();
export function loadAnatomy(file: AnatomyFile): Promise<THREE.Group> {
  let p = cache.get(file);
  if (!p) {
    p = new GLTFLoader().loadAsync(staticFile(`anatomy/${file}.glb`)).then((g) => {
      const root = g.scene;
      root.traverse((o) => {
        if (typeof o.userData.name === "string") o.name = o.userData.name; // GLTFLoader strips "." from names
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.material = toonMat(DEFAULT_COL[file](m.name));
        m.castShadow = true; m.receiveShadow = true;
      });
      return root;
    });
    cache.set(file, p);
  }
  return p;
}
/** React hook: loads the files once and holds the Remotion render until they are ready. Returns null while loading.
 *  Call it OUTSIDE <ThreeCanvas> and pass the groups in: the canvas only redraws on frame changes. */
export function useAnatomy(...files: AnatomyFile[]): Record<AnatomyFile, THREE.Group> | null {
  const [res, setRes] = useState<Record<AnatomyFile, THREE.Group> | null>(null);
  const key = files.join(",");
  useEffect(() => {
    const h = delayRender(`anatomy ${key}`);
    Promise.all(files.map(loadAnatomy)).then((gs) => {
      const r = {} as Record<AnatomyFile, THREE.Group>;
      files.forEach((f, i) => (r[f] = gs[i]));
      setRes(r); continueRender(h);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return res;
}

/** a fresh copy (geometry shared) of the named nodes, kept at their anatomical positions. Names may be RegExps. */
export function pickBones(src: THREE.Group, names: (string | RegExp)[]): THREE.Group {
  const g = new THREE.Group();
  src.updateMatrixWorld(true);
  src.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !names.some((n) => (typeof n === "string" ? m.name === n : n.test(m.name)))) return;
    const c = m.clone(); c.name = m.name;
    m.matrixWorld.decompose(c.position, c.quaternion, c.scale);
    g.add(c);
  });
  return g;
}
export const findBone = (g: THREE.Object3D, name: string) => g.getObjectByName(name) as THREE.Mesh | undefined;
/** whole skeleton clone */
export const skeletonCopy = (src: THREE.Group) => pickBones(src, [/./]);
export const setColour = (m: THREE.Mesh, col: string) => { m.material = toonMat(col); return m; };

// ---------------- fractures ----------------
/** two-sided material whose back faces (the inside, seen through a clipping cut) read as red marrow */
const cutMat = (col: string, plane: THREE.Plane) => {
  const m = twoTone(new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide, clippingPlanes: [plane] }));
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>",
      `#include <dithering_fragment>\n if (!gl_FrontFacing) gl_FragColor.rgb = vec3(${new THREE.Color(MARROW).toArray().map((k) => k.toFixed(3)).join(",")}) * 0.9;`);
  };
  m.customProgramCacheKey = () => "boneCut1";
  return m;
};
export type Fracture = {
  group: THREE.Group;             // add this; holds both fragments, in the bone's parent space
  prox: THREE.Mesh; dist: THREE.Mesh;
  /** t 0 = aligned, 1 = fully displaced (shift metres along the break, angle radians, shortening metres) */
  displace: (t: number) => void;
};
/**
 * Break a bone mesh (from pickBones) at height y (world/anatomical units) with a tilted plane: oblique fracture
 * when tilt != 0. Needs renderer.localClippingEnabled = true. The original mesh is hidden.
 * Clipping planes are in world space: keep the fracture group's parents at identity while it is clipped.
 */
export function fracture(bone: THREE.Mesh, y: number, opts: { tilt?: number; shift?: number; angle?: number; shorten?: number; col?: string } = {}): Fracture {
  const { tilt = 0.35, shift = 0.025, angle = 0.22, shorten = 0.02, col = BONE } = opts;
  const n = new THREE.Vector3(Math.sin(tilt), Math.cos(tilt), 0).normalize();
  const pt = new THREE.Vector3(bone.position.x, y, bone.position.z);
  const up = new THREE.Plane().setFromNormalAndCoplanarPoint(n, pt);            // keeps the part above (proximal)
  const dn = new THREE.Plane().setFromNormalAndCoplanarPoint(n.clone().negate(), pt);
  const group = new THREE.Group();
  const prox = bone.clone(); prox.material = cutMat(col, up);
  const dist = bone.clone(); dist.material = cutMat(col, dn);
  const pivot = new THREE.Group(); pivot.position.copy(pt);
  dist.position.sub(pt); pivot.add(dist);
  group.add(prox, pivot);
  bone.visible = false;
  const base = dn.constant;
  const displace = (t: number) => {
    // the distal fragment slides sideways, rides up (shortening) and angulates; its clip plane moves with it
    pivot.position.set(pt.x + shift * t, pt.y + shorten * t, pt.z + shift * 0.4 * t);
    pivot.rotation.set(0, 0, angle * t);
    pivot.updateMatrixWorld(true);
    const nW = n.clone().negate().applyQuaternion(pivot.quaternion), pW = pivot.position.clone();
    dn.setFromNormalAndCoplanarPoint(nW, pW);
    void base;
  };
  displace(0);
  return { group, prox, dist, displace };
}

/** fracture-healing callus: a spindle of new bone around the break, grown by t (0..1) */
export function makeCallus(radius = 0.03, length = 0.09) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(new THREE.Vector2(radius * (0.75 + 0.6 * Math.sin(Math.PI * s)), (s - 0.5) * length)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), toonMat(CALLUS));
  m.castShadow = true;
  const grow = (t: number) => { m.visible = t > 0.001; m.scale.set(t, 0.4 + 0.6 * t, t); };
  grow(1);
  return { mesh: m, grow };
}

// ---------------- implants ----------------
const steel = () => twoTone(new THREE.MeshPhongMaterial({ color: "#b9c0c9", shininess: 90, specular: new THREE.Color("#ffffff") }));
const titan = () => twoTone(new THREE.MeshPhongMaterial({ color: "#8e9db0", shininess: 70, specular: new THREE.Color("#e8eef8") }));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** screw along -z (head at origin): length l, shaft radius r */
export function makeScrew(l = 0.035, r = 0.0022) {
  const g = new THREE.Group(), m = steel();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(r * 2.1, r * 1.8, r * 1.6, 16), m); head.rotation.x = Math.PI / 2;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.6, l, 10), m); shaft.rotation.x = Math.PI / 2; shaft.position.z = -l / 2;
  g.add(head, shaft);
  for (let i = 1; i < 9; i++) {
    const th = new THREE.Mesh(new THREE.TorusGeometry(r * 1.05, r * 0.28, 4, 12), m); th.position.z = -(i / 9.5) * l; g.add(th);
  }
  return g;
}
/** straight plate along y (length L), holes at hole positions; screws inserted with screwsIn(t) */
export function makePlate(L = 0.16, holes = 8) {
  const g = new THREE.Group(), m = steel();
  const w = 0.013, th = 0.0035;
  const plate = new THREE.Mesh(new THREE.BoxGeometry(w, L, th), m); plate.castShadow = true; g.add(plate);
  const screws: THREE.Group[] = [];
  for (let i = 0; i < holes; i++) {
    const y = -L / 2 + (L / holes) * (i + 0.5);
    const s = makeScrew(); s.position.set(0, y, th); g.add(s); screws.push(s);
  }
  const screwsIn = (t: number) => screws.forEach((s, i) => {
    const k = THREE.MathUtils.clamp(t * holes - i, 0, 1);
    s.visible = k > 0; s.position.z = 0.0035 + 0.03 * (1 - k); s.rotation.z = k * 12;
  });
  screwsIn(1);
  return { group: g, screws, screwsIn };
}
/** Kirschner wire from a to b */
export function makeKWire(a: THREE.Vector3, b: THREE.Vector3, r = 0.0012) {
  const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), steel());
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}

// ---------------- bone geometry helpers (for placing implants on real bones) ----------------
/** world-space vertices of a mesh */
export function worldVerts(m: THREE.Mesh): THREE.Vector3[] {
  m.updateWorldMatrix(true, false);
  const p = m.geometry.attributes.position, out: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i++) out.push(new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(m.matrixWorld));
  return out;
}
export type BoneAxis = {
  dir: THREE.Vector3;               // unit, from the top (proximal) end to the bottom
  at: (s: number) => THREE.Vector3; // centre line point, s = 0 top end .. 1 bottom end (medullary canal for long bones)
  len: number;
};
/** principal (long) axis of a bone and its centre line, measured from the shaft (bands of vertices along the axis) */
export function boneAxis(m: THREE.Mesh): BoneAxis {
  const vs = worldVerts(m), c = vs.reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / vs.length);
  // power iteration on the covariance matrix
  const C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const v of vs) { const d = [v.x - c.x, v.y - c.y, v.z - c.z]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] += d[i] * d[j]; }
  let a = new THREE.Vector3(0, -1, 0);
  for (let k = 0; k < 30; k++) a = new THREE.Vector3(C[0] * a.x + C[1] * a.y + C[2] * a.z, C[3] * a.x + C[4] * a.y + C[5] * a.z, C[6] * a.x + C[7] * a.y + C[8] * a.z).normalize();
  if (a.y > 0) a.negate();
  const ts = vs.map((v) => v.clone().sub(c).dot(a)), t0 = Math.min(...ts), t1 = Math.max(...ts), len = t1 - t0;
  // centre of the band of vertices around a given s (centre of the bounding circle, not the mean: one-sided ridges bias the mean)
  const band = (s: number) => {
    const t = t0 + s * len, w = len * 0.04, pts = vs.filter((_, i) => Math.abs(ts[i] - t) < w);
    if (pts.length < 4) return c.clone().addScaledVector(a, t);
    const mn = new THREE.Vector3(Infinity, Infinity, Infinity), mx = mn.clone().negate();
    for (const p of pts) { mn.min(p); mx.max(p); }
    const mid = mn.add(mx).multiplyScalar(0.5);
    return mid.sub(a.clone().multiplyScalar(mid.clone().sub(c).dot(a) - t)); // back onto the slice plane
  };
  const S = [0.15, 0.3, 0.5, 0.7, 0.85].map((s) => [s, band(s)] as const);
  const at = (s: number) => {
    // piecewise-linear through the measured bands, extrapolated at the ends
    let i = 0; while (i < S.length - 2 && s > S[i + 1][0]) i++;
    const [sa, pa] = S[i], [sb, pb] = S[i + 1];
    return pa.clone().lerp(pb, (s - sa) / (sb - sa));
  };
  return { dir: a, at, len };
}
/** surface point of a bone: ray from far out along `out` (perpendicular-ish to the axis) back toward `from` */
export function surfacePoint(m: THREE.Mesh, from: THREE.Vector3, out: THREE.Vector3): { p: THREE.Vector3; n: THREE.Vector3 } | null {
  const rc = new THREE.Raycaster(from.clone().addScaledVector(out, 0.2), out.clone().negate(), 0, 0.4);
  const side = (m.material as THREE.Material).side; (m.material as THREE.Material).side = THREE.DoubleSide;
  const hit = rc.intersectObject(m, false)[0];
  (m.material as THREE.Material).side = side;
  if (!hit || !hit.face) return null;
  return { p: hit.point.clone(), n: hit.face.normal.clone().transformDirection(m.matrixWorld) };
}
/**
 * plate contoured to a bone's surface on side `out`, from s0 to s1 along the axis, with screws aimed at the axis.
 * screwsIn(t) drives the screws home one by one.
 */
export function plateOnBone(m: THREE.Mesh, ax: BoneAxis, out: THREE.Vector3, s0: number, s1: number, holes = 8) {
  const g = new THREE.Group(), mat = steel(), screws: THREE.Group[] = [], pts: { p: THREE.Vector3; n: THREE.Vector3 }[] = [];
  const N = holes * 2 + 1;
  for (let i = 0; i < N; i++) {
    const c = ax.at(s0 + ((s1 - s0) * i) / (N - 1)), o = out.clone().addScaledVector(ax.dir, -out.dot(ax.dir)).normalize();
    const hit = surfacePoint(m, c, o);
    pts.push(hit ? { p: hit.p.addScaledVector(o, 0.0025), n: o } : { p: c.clone().addScaledVector(o, 0.015), n: o });
  }
  const w = 0.012, th = 0.0035;
  for (let i = 0; i < N - 1; i++) {
    const a = pts[i].p, b = pts[i + 1].p, d = b.clone().sub(a), seg = new THREE.Mesh(new THREE.BoxGeometry(w, d.length() * 1.04, th), mat);
    seg.position.copy(a).addScaledVector(d, 0.5);
    const yA = d.clone().normalize(), zA = pts[i].n.clone().addScaledVector(yA, -pts[i].n.dot(yA)).normalize(), xA = new THREE.Vector3().crossVectors(yA, zA);
    seg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA)); seg.castShadow = true; g.add(seg);
  }
  for (let i = 0; i < holes; i++) {
    const k = 1 + i * 2, p = pts[k].p, target = ax.at(s0 + ((s1 - s0) * k) / (N - 1));
    const s = makeScrew(p.distanceTo(target) * 1.8, 0.0021);
    s.position.copy(p); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), target.clone().sub(p).normalize());
    s.userData.home = p.clone(); s.userData.dir = target.clone().sub(p).normalize();
    g.add(s); screws.push(s);
  }
  const screwsIn = (t: number) => screws.forEach((s, i) => {
    const k = THREE.MathUtils.clamp(t * holes - i, 0, 1);
    s.visible = k > 0; s.position.copy(s.userData.home).addScaledVector(s.userData.dir, -0.03 * (1 - k));
  });
  screwsIn(1);
  return { group: g, screws, screwsIn };
}
/** intramedullary nail laid along a bone's canal from s0 (entry) to s1, with proximal + distal locking screws */
export function nailInBone(ax: BoneAxis, s0 = 0.02, s1 = 0.9, r = 0.0055) {
  const g = new THREE.Group(), m = titan(), pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i++) pts.push(ax.at(s0 + ((s1 - s0) * i) / 8));
  const curve = new THREE.CatmullRomCurve3(pts), nail = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, r, 12), m);
  nail.castShadow = true; g.add(nail);
  const side = new THREE.Vector3(1, 0, 0).addScaledVector(ax.dir, -ax.dir.x).normalize();
  const locks: THREE.Group[] = [];
  for (const u of [0.06, 0.88, 0.95]) {
    const p = curve.getPoint(u), s = makeScrew(0.06, 0.0024);
    s.position.copy(p).addScaledVector(side, 0.03); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), side.clone().negate());
    g.add(s); locks.push(s);
  }
  const L = curve.getLength();
  const insert = (t: number) => {
    nail.position.copy(ax.dir).multiplyScalar(-(1 - t) * L * 1.02);
    locks.forEach((s) => (s.visible = t > 0.98));
  };
  insert(1);
  return { group: g, curve, insert };
}

/** cut a bone open: everything on the +normal side of a plane through `at` (default: the mesh centre) is removed and
 *  the inside reads as marrow. extra planes (normal = side to KEEP) cut more (e.g. the femoral neck osteotomy). */
export function cutaway(m: THREE.Mesh, normal: THREE.Vector3, at?: THREE.Vector3, extra: THREE.Plane[] = [], col = BONE) {
  const p = new THREE.Plane().setFromNormalAndCoplanarPoint(normal.clone().normalize().negate(), at ?? m.getWorldPosition(new THREE.Vector3()));
  const mat = cutMat(col, p); mat.clippingPlanes = [p, ...extra]; m.material = mat;
  return mat;
}
/** total hip replacement fitted to a femur: neck cut, ball on a neck, stem down the canal, cup facing the ball.
 *  assemble(t): 0 = femoral part pulled out along the canal, 1 = seated. */
export function hipInBone(fem: THREE.Mesh, ax: BoneAxis, medial: THREE.Vector3) {
  // femoral head centre: the top cap of vertices on the medial side, pushed down by the head radius
  const vs = worldVerts(fem), c = fem.getWorldPosition(new THREE.Vector3());
  const med = vs.filter((v) => v.clone().sub(c).dot(medial) > 0).sort((a, b) => b.y - a.y);
  const cap = med.slice(0, Math.max(4, Math.floor(med.length * 0.02)));
  const R = 0.022, head = cap.reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / cap.length).add(new THREE.Vector3(0, -R * 0.9, 0));
  const ti = titan(), ce = twoTone(new THREE.MeshPhongMaterial({ color: "#f5f6f8", shininess: 120, specular: new THREE.Color("#ffffff") }));
  const g = new THREE.Group(), femoral = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R * 0.72, 28, 18), ce); ball.position.copy(head);
  const shaftTop = ax.at(0.1), neck = new THREE.CatmullRomCurve3([head.clone(), head.clone().lerp(shaftTop, 0.5), shaftTop]);
  const stemPts = [0.1, 0.18, 0.28, 0.38].map((s) => ax.at(s));
  const stem = new THREE.CatmullRomCurve3([neck.getPoint(0.55), ...stemPts]);
  const neckM = new THREE.Mesh(new THREE.TubeGeometry(neck, 12, 0.0055, 12), ti);
  const stemM = new THREE.Mesh(new THREE.TubeGeometry(stem, 30, 0.0075, 12), ti);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 8), ti); tip.position.copy(stemPts[3]);
  femoral.add(ball, neckM, stemM, tip);
  const cupMat = twoTone(new THREE.MeshPhongMaterial({ color: "#a9b6c6", shininess: 80, specular: new THREE.Color("#ffffff"), side: THREE.DoubleSide }));
  const cup = new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), cupMat);
  cup.position.copy(head); cup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), head.clone().sub(shaftTop).normalize().add(new THREE.Vector3(0, 0.6, 0)).normalize());
  g.add(femoral, cup);
  for (const o of [ball, neckM, stemM, cup]) o.castShadow = true;
  // neck osteotomy plane for the femur: keeps the side away from the head
  const cutP = head.clone().lerp(shaftTop, 0.5), nKeep = shaftTop.clone().sub(head).normalize();
  const neckCut = new THREE.Plane().setFromNormalAndCoplanarPoint(nKeep, cutP);
  const assemble = (t: number) => femoral.position.copy(ax.dir).multiplyScalar(-0.12 * (1 - t)).addScaledVector(nKeep, 0.02 * (1 - t));
  assemble(1);
  return { group: g, femoral, cup, head, neckCut, assemble };
}
