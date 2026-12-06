// The bronze jar: a lathe-turned body with a domed lid, 8 dragons coiled down its shoulder (each holding a bronze ball
// in a hinged jaw), 8 open-mouthed frogs on the plinth below. The cut-away copy shows the pendulum and the 8 rods inside.
import * as THREE from "three";
import { twoTone } from "./shade";
import { dirOf, R_BALL, Y_BALL, Y_FROG, FALL_F, V3, clamp01, smooth } from "./story";

const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const bronzeTex = () => {
  const t = ctex(1024, 1024, (g) => {
    const r = rng(7);
    g.fillStyle = "#b07a36"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "90,60,25" : "220,170,90"},${0.04 + r() * 0.06})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 4 + r() * 22, 0, 7); g.fill(); }
    // verdigris patina blooms
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(70,150,120,${0.05 + r() * 0.1})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 6 + r() * 30, 0, 7); g.fill(); }
    // decorative bands (v runs base -> lid top)
    const band = (y: number, h: number) => {
      g.fillStyle = "#7a4e1e"; g.fillRect(0, y, 1024, h);
      g.strokeStyle = "#e0b062"; g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, y + 3); g.lineTo(1024, y + 3); g.moveTo(0, y + h - 3); g.lineTo(1024, y + h - 3); g.stroke();
      g.lineWidth = 6;
      for (let x = 0; x < 1024; x += 64) { // meander (key) pattern
        const a = y + 12, b = y + h - 12;
        g.beginPath(); g.moveTo(x + 8, b); g.lineTo(x + 8, a); g.lineTo(x + 48, a); g.lineTo(x + 48, b - 14); g.lineTo(x + 24, b - 14); g.lineTo(x + 24, a + 14); g.stroke();
      }
    };
    band(1024 - 300, 64); band(1024 - 560, 56); band(1024 - 900, 48);
    // triangles (mountain motif) round the belly
    g.fillStyle = "#8a5a24";
    for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 1024 - 236); g.lineTo(x + 32, 1024 - 180); g.lineTo(x + 64, 1024 - 236); g.fill(); }
  });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
  return t;
};

export type JarOpts = { cutaway?: boolean };
type Dragon = { g: THREE.Group; jaw: THREE.Group; ball: THREE.Mesh; lever?: THREE.Mesh; rod?: THREE.Mesh };

export class JarModel {
  g = new THREE.Group();
  dragons: Dragon[] = [];
  pend?: THREE.Group; rodMat?: THREE.MeshLambertMaterial;
  bodyMat: THREE.MeshPhongMaterial; innerMat?: THREE.MeshLambertMaterial;
  constructor(parent: THREE.Object3D, opts: JarOpts = {}) {
    const bronze = (col: string, extra: THREE.MeshPhongMaterialParameters = {}) =>
      twoTone(new THREE.MeshPhongMaterial({ color: col, shininess: 38, specular: new THREE.Color("#5a4020"), ...extra }));
    const stone = twoTone(new THREE.MeshLambertMaterial({ color: "#a9a293" }));
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.1, 0.22, 40), stone);
    plinth.position.y = -0.11;
    // body + lid profile (r, y)
    const prof: [number, number][] = [[0.001, 0], [0.72, 0], [0.92, 0.22], [1.1, 0.7], [1.15, 1.2], [1.06, 1.66], [0.86, 1.96], [0.8, 2.04], [0.88, 2.06],
      [0.86, 2.14], [0.74, 2.3], [0.52, 2.44], [0.26, 2.54], [0.14, 2.6], [0.18, 2.68], [0.1, 2.78], [0.001, 2.8]];
    const lathe = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 64);
    this.bodyMat = bronze("#ffffff", { map: bronzeTex() });
    const body = new THREE.Mesh(lathe, this.bodyMat);
    if (opts.cutaway) { // dark, soot-stained inside wall
      this.innerMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4a3218", side: THREE.BackSide }));
      const inner = new THREE.Mesh(lathe, this.innerMat); inner.receiveShadow = true; this.g.add(inner);
    }
    for (const m of [plinth, body]) { m.castShadow = true; m.receiveShadow = true; }
    this.g.add(plinth, body);
    const dmat = bronze("#c48c40"), dark = bronze("#6e4a20"), ballMat = bronze("#e8c070", { shininess: 80, specular: new THREE.Color("#a08050") });
    const white = new THREE.MeshBasicMaterial({ color: "#f4efe2" }), black = new THREE.MeshBasicMaterial({ color: "#1a1410" });
    const mouthMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a1c14" }));
    for (let k = 0; k < 8; k++) {
      const g = new THREE.Group(); g.rotation.y = (k * Math.PI) / 4;
      // coiled body down the shoulder (local +z = outward)
      const curve = new THREE.CatmullRomCurve3([V(-0.42, 2.12, 0.5), V(-0.1, 2.22, 0.78), V(0.16, 2.06, 0.95), V(0.12, 1.88, 1.08), V(0.0, 1.76, 1.18)]);
      const bodyT = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.09, 10, false), dmat);
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), dmat); tail.position.copy(V(-0.42, 2.12, 0.5));
      // ridge spikes along the back
      for (let i = 1; i < 5; i++) {
        const p = curve.getPoint(i / 5), sp = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 6), dark);
        sp.position.set(p.x, p.y + 0.1, p.z); g.add(sp);
      }
      // head: skull + upper snout, hinged lower jaw holding the ball
      const head = new THREE.Group(); head.position.set(0, Y_BALL + 0.12, 1.16);
      const skull = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.24), dmat); skull.position.set(0, 0.02, 0);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.24), dmat); snout.position.set(0, -0.02, 0.2);
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.06), dark); nose.position.set(0, 0.02, 0.33);
      const horns = [-1, 1].map((s) => { const h = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 6), dark); h.position.set(0.08 * s, 0.17, -0.08); h.rotation.x = -0.6; return h; });
      const eyes = [-1, 1].flatMap((s) => {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), white); e.position.set(0.12 * s, 0.07, 0.06);
        const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), black); p2.position.set(0.15 * s, 0.075, 0.09);
        return [e, p2];
      });
      const jaw = new THREE.Group(); jaw.position.set(0, -0.08, -0.04);
      const jawM = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.3), dmat); jawM.position.set(0, -0.03, 0.17); jaw.add(jawM);
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 0.2), mouthMat); mouth.position.set(0, -0.075, 0.17);
      head.add(skull, snout, nose, ...horns, ...eyes, mouth, jaw);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), ballMat);
      const parts = [bodyT, tail, skull, snout, nose, jawM, ball];
      for (const m of parts) { m.castShadow = true; m.receiveShadow = true; }
      g.add(bodyT, tail, head);
      this.g.add(ball); // balls live in jar space (they fall straight down)
      // frog below, mouth wide open to the sky
      const frog = new THREE.Group(); frog.position.set(0, 0, R_BALL);
      const fb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), dmat); fb.scale.set(1.05, 0.8, 1.1); fb.position.set(0, 0.24, 0.02);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 20), dmat); lip.rotation.x = -Math.PI / 2; lip.position.set(0, Y_FROG - 0.02, 0);
      const throat = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), mouthMat); throat.rotation.x = -Math.PI / 2; throat.position.set(0, Y_FROG - 0.03, 0);
      const feyes = [-1, 1].flatMap((s) => {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), dmat); e.position.set(0.17 * s, Y_FROG + 0.02, 0.15);
        const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), black); p2.position.set(0.19 * s, Y_FROG + 0.05, 0.2);
        return [e, p2];
      });
      const legs = [-1, 1].map((s) => { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 4, 8), dmat); l.position.set(0.24 * s, 0.1, 0.22); l.rotation.z = 0.5 * s; return l; });
      for (const m of [fb, lip, ...legs]) { m.castShadow = true; m.receiveShadow = true; }
      frog.add(fb, lip, throat, ...feyes, ...legs);
      g.add(frog);
      const d: Dragon = { g, jaw, ball };
      if (opts.cutaway) {
        // rod from the pendulum out to this dragon's jaw lever (inside the wall)
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 8), dark);
        rod.rotation.x = Math.PI / 2; rod.position.set(0, 1.05, 0.62);
        const lever = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.05), dark);
        lever.position.set(0, 1.33, 0.97);
        g.add(rod, lever);
        d.rod = rod; d.lever = lever;
      }
      this.g.add(g);
      this.dragons.push(d);
    }
    if (opts.cutaway) {
      this.rodMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4a20", emissive: new THREE.Color(0, 0, 0) }));
      for (const d of this.dragons) { d.rod!.material = this.rodMat; d.lever!.material = this.rodMat; }
      const pend = new THREE.Group(); pend.position.y = 2.3; // pivot under the lid
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 8), dark); string.position.y = -0.62;
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), bronze("#8a5a26")); bob.position.y = -1.25;
      const pivot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.3), dark);
      for (const m of [string, bob]) { m.castShadow = true; m.receiveShadow = true; }
      pend.add(string, bob, pivot);
      this.g.add(pend);
      this.pend = pend;
    }
    parent.add(this.g);
  }
  /** clip away the half of the body facing +z (world plane through the jar's centre) */
  setCut(worldZ: number) {
    for (const m of [this.bodyMat, this.innerMat]) if (m) { m.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), worldZ)]; m.clipShadows = true; }
  }
  /** drops: dragon -> release frame. jaws open over the 5 frames before release and stay open after. */
  pose(f: number, drops: Record<number, number>, done = false) {
    this.dragons.forEach((d, k) => {
      const r = done ? -1e9 : drops[k];
      const open = r === undefined ? 0 : smooth((f - (r - 5)) / 5);
      d.jaw.rotation.x = 0.55 * open;
      const [sx, cz] = dirOf(k);
      let y = Y_BALL;
      if (r !== undefined && f >= r) {
        const t = (f - r) / 30, fall = 0.5 * 9.8 * t * t, land = Y_FROG + 0.03;
        y = Math.max(land, Y_BALL - fall);
        if (f - r >= FALL_F && f - r < FALL_F + 4) y = land + 0.05 * Math.sin(((f - r - FALL_F) / 4) * Math.PI); // tiny bounce
      }
      d.ball.position.set(sx * R_BALL, y, cz * R_BALL);
    });
  }
  /** cut-away mechanics: pendulum swing toward dragon 0 (+z), rod 0 pushed out, its lever tipping the jaw */
  mech(f: number, shake: number, strike: number, glow: number) {
    if (!this.pend) return;
    const t = (f - shake) / 30;
    let a = 0;
    if (f >= shake) a = 0.05 * Math.sin(t * 9) * Math.exp(-t * 0.3) + 0.14 * smooth((f - (strike - 30)) / 30);
    if (f >= strike) a = 0.14 + 0.03 * Math.exp(-(f - strike) / 6) * Math.sin((f - strike) * 1.4);
    this.pend.rotation.x = -a;
    const push = smooth((f - (strike - 4)) / 8) * 0.14;
    const d0 = this.dragons[0];
    d0.rod!.position.z = 0.62 + push; d0.lever!.rotation.x = push * 1.2;
    this.rodMat!.emissive.setRGB(1.6 * glow, 0.7 * glow, 0.15 * glow);
  }
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type { V3 };
export { clamp01 };
