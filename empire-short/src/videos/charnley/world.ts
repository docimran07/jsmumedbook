// The world of the Charnley reel (engine from the orthopaedics reel): ten small sets (sets.ts), one visible per shot, posed per frame from the timeline
// (story.ts). update(id, f, camera) is a pure function of id + f. Engine (sky, sun, shadow fit, card pool) as the jar reel.
import * as THREE from "three";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, CamInfo, person, personSide, blob, puff, burst, lidAt,
  DADA, POTA, SHOPKEEPER, CHARNLEY, SUIT, PATIENT60, NURSE60 } from "./cast";
import { FPS, SHOTS, BEAT, F, V3, camAt, walkX, clamp01, smooth, easeOut, pop, BED, PLAY, STALLS, DESK, Light } from "./story";
import { buildSets, Sets } from "./sets";
import { buildExtra, Extra } from "./extra";
import type { Expr, FrontOpts, SideOpts, Outfit } from "./toon";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
  private B: Sets;
  private X: Extra;

  constructor(skeleton: THREE.Group) {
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
    this.B = buildSets(R);
    this.X = buildExtra(this.B.groups, skeleton);
    for (const g of Object.values(this.B.groups)) g.visible = false;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  private shotSun(id: number, light: Light) {
    let s = this.sunCache.get(id);
    if (!s) {
      const L = LIGHTS[light], c = camAt(id, SHOTS[id - 1].a), [azD, elD] = SHOTS[id - 1].sun ?? [L.az, L.el];
      const fwd = V(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(), right = V(-fwd.z, 0, fwd.x);
      const az = THREE.MathUtils.degToRad(azD), el = THREE.MathUtils.degToRad(elD);
      s = fwd.multiplyScalar(Math.cos(az)).add(right.multiplyScalar(Math.sin(az))).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
      this.sunCache.set(id, s);
    }
    return s;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], light = s.light, L = LIGHTS[light], K = LOOK[light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    for (const [k, g] of Object.entries(this.B.groups)) g.visible = k === s.set;
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const sunDir = this.shotSun(id, light);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = s.set === "bones" ? 0.5 : THREE.MathUtils.clamp(dist * 0.9 + 6, 8, 60);
    this.sun.position.copy(focus).addScaledVector(sunDir, 300); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = s.set === "bones" ? 290 : 20; sc.far = s.set === "bones" ? 310 : 700; sc.updateProjectionMatrix();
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

    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const ci: CamInfo = { pos: cam.position, right, sun: sunDir };
    const st: Stage = { places: [], fx: [] };
    this.pose(id, f, ci, st);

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
  private pose(id: number, f: number, ci: CamInfo, st: Stage) {
    const B = this.B, X = this.X, t = f / FPS;
    let n = 0;
    const who = (o: Outfit, key: string) => ({ i: ++n, o, okey: key });
    /** standing / walking / sitting card, front view */
    const P = (o: Outfit, key: string, at: V3, fo: FrontOpts, sc = 1, mirror = false, shadow = true) => {
      const w = who(o, key);
      st.places.push(person(ci, w, at, { blink: lidAt(f, w.i), ...fo }, sc, mirror));
      if (shadow) blob(st, ci, at, sc);
    };
    /** side view card (faces screen-right; mirror = faces screen-left) */
    const PS = (o: Outfit, key: string, at: V3, so: SideOpts, sc = 1, mirror = false, shadow = true) => {
      const w = who(o, key);
      st.places.push(personSide(ci, w, at, { blink: lidAt(f, w.i), ...so }, sc, mirror));
      if (shadow) blob(st, ci, at, sc);
    };
    /** a card lying on its back along x: feet at `feet`, head toward -x */
    const lying = (o: Outfit, key: string, feet: V3, expr: Expr, sc = 1, wiggle = 0) => {
      const w = who(o, key);
      const pl = person(ci, w, feet, { mode: "stand", expr, blink: lidAt(f, w.i), look: -0.3, tilt: wiggle }, sc);
      st.places.push({ ...pl, roll: Math.PI / 2 });
    };

    // ===================== WINDOW: Dada's room =====================
    if (B.groups.window.visible) {
      const R = X.room, night = id === 5;
      if (R.sun) R.sun.visible = !night; R.moon.visible = night; R.stick.visible = night;
      if (id === 1) { // wakes, sits up, stands without pain
        const up = f >= BEAT.stand;
        if (!up) P(DADA, "dada", [BED[0] + 0.55, 0.42, BED[2] + 0.5], { mode: "sit", expr: f < F(0.7) ? "smile_closed" : "smile", look: 0.4 }, 0.95, false, false);
        else { const k = easeOut((f - BEAT.stand) / 12); P(DADA, "dada", [BED[0] + 0.7 + 0.15 * k, 0, BED[2] + 0.75], { mode: "stand", expr: "grin", look: 0.3, wave: f > BEAT.stand + 10 ? 0.35 + 0.1 * Math.sin(f * 0.2) : undefined }, 0.95); }
      }
      if (id === 5) { // the dream ends: hunched, holding a stick, pain
        P(DADA, "dada_n", [BED[0] + 0.95, 0, BED[2] + 0.75], { mode: "stand", expr: f > F(10.6) ? "pained" : "nervous", look: 0.2, tilt: 9, headTilt: 5, prop: "stick" }, 0.93);
        if ((f - F(10.6)) % 40 >= 0 && (f - F(10.6)) % 40 < 14 && f > F(10.6)) burst(st, [BED[0] + 1.15, 0.85, BED[2] + 0.9], ((f - F(10.6)) % 40) / 14, 0.35, "#ff5a4a");
      }
    }

    // ===================== HOME: the village lane =====================
    if (B.groups.home.visible) {
      const H = X.home;
      H.ball.visible = id === 4;
      if (id === 2) { // to the masjid
        const u = clamp01((f - F(2.75)) / (F(5.6) - F(2.75)));
        PS(DADA, "dada", [lerp(0.9, -1.0, u), 0, 0.9], { mode: "march", phase: f * 0.03, stride: 0.55, stomp: 0.3, expr: "smile" }, 0.95, true);
        P(PATIENT60(1), "neigh", [-4.2, 0, -2.6], { mode: "stand", expr: "smile", look: 0.5, wave: 0.5 + 0.15 * Math.sin(f * 0.25) }, 0.95);
      }
      if (id === 3) { // the bazaar
        const u = clamp01((f - F(5.6)) / (F(7.05) - F(5.6)));
        PS(DADA, "dada", [lerp(STALLS + 4.6, STALLS + 1.6, u), 0, 0.2], { mode: "march", phase: f * 0.03, stride: 0.55, stomp: 0.3, expr: "grin" }, 0.95, true);
        P(SHOPKEEPER, "shop", [STALLS + 2.3, 0, -3.15], { mode: "stand", expr: "laugh", look: 0.4, wave: 0.55 + 0.2 * Math.sin(f * 0.3) }, 0.97);
        P(PATIENT60(2), "cust", [STALLS + 0.2, 0, -1.6], { mode: "stand", expr: "smile", look: 0.4 }, 0.95);
      }
      if (id === 4) { // football with the grandson
        const ph = ((f - F(7.05)) % 32) / 32, dir = Math.floor((f - F(7.05)) / 32) % 2;
        const x0 = PLAY[0] + 0.95, x1 = PLAY[0] + 0.15, bx = dir ? lerp(x1, x0, ph) : lerp(x0, x1, ph);
        H.ball.position.set(bx, 0.11 + 0.35 * Math.sin(Math.PI * ph), PLAY[2] + 0.15); H.ball.rotation.z = -f * 0.25 * (dir ? -1 : 1);
        P(DADA, "dada", [PLAY[0] - 0.15, 0, PLAY[2] - 0.1], { mode: "stand", expr: "laugh", look: 0.5, wave: 0.4 + 0.1 * Math.sin(f * 0.2) }, 0.95);
        P(POTA, "pota", [PLAY[0] + 1.25, 0, PLAY[2] + 0.05], { mode: "stand", expr: "laugh", look: -0.6, wave: 0.6 + 0.25 * Math.sin(f * 0.35) }, 1);
      }
      if (id === 18) { // 10, 20, 25 years: Dada and his grandson walk together
        const x = walkX(18, f);
        PS(DADA, "dada", [x, 0, 0.45], { mode: "march", phase: f * 0.03, stride: 0.55, stomp: 0.3, expr: "smile" }, 0.95, true);
        PS(POTA, "pota", [x - 0.75, 0, 0.75], { mode: "march", phase: f * 0.045 + 0.3, stride: 0.5, stomp: 0.4, expr: "laugh" }, 1, true);
      }
      if (id === 20) { // into the sunset
        const x = walkX(20, f);
        PS(DADA, "dada", [x, 0, 0.3], { mode: "march", phase: f * 0.03, stride: 0.55, stomp: 0.3, expr: "smile" }, 0.95);
        PS(POTA, "pota", [x + 0.8, 0, 0.55], { mode: "march", phase: f * 0.045, stride: 0.5, stomp: 0.4, expr: "laugh" }, 1);
      }
    }

    // ===================== WARD (1962) =====================
    if (B.groups.ward.visible) {
      X.ward.chair.visible = id === 9;
      if (id === 6) { // Charnley walks in; at "sach kar diya" the patients get up
        const up = f >= BEAT.sach;
        for (let k = 0; k < 5; k++) {
          const x = -3 + k * 2.4, kk = clamp01((f - BEAT.sach - k * 5) / 10);
          if (!up || kk <= 0) P(PATIENT60(k), "p" + k, [x, 0.68, -2.35], { mode: "sit", expr: (["pained", "neutral", "pained", "nervous", "neutral"] as Expr[])[k], look: k % 2 ? -0.4 : 0.4 }, 1, false, false);
          else P(PATIENT60(k), "p" + k, [x + 0.2, 0, -1.55], { mode: "stand", expr: (["grin", "smile", "laugh", "relief", "smile"] as Expr[])[k], look: k % 2 ? -0.4 : 0.4, wave: k === 2 ? 0.5 + 0.15 * Math.sin(f * 0.3) : undefined }, 1);
        }
        const u = clamp01((f - F(12.75)) / (F(16.5) - F(12.75)));
        P(CHARNLEY, "charn", [lerp(-5.0, -0.2, u), 0, -0.4], { mode: u < 1 ? "stroll" : "stand", phase: f * 0.045, expr: "smile", look: 0.3 }, 1);
        P(NURSE60, "nurse", [3.6, 0, -0.9], { mode: "stand", expr: "smile", look: -0.4 }, 0.95);
      }
      if (id === 9) { // a stick, or a wheelchair
        P(PATIENT60(0), "wc", [-1.6, 0.5, -1.25], { mode: "sit", expr: "pained", look: 0.4 }, 0.95, false, false);
        P(PATIENT60(1), "stk", [0.35, 0, -1.4], { mode: "stand", expr: "pained", look: -0.3, tilt: 8, headTilt: 4, prop: "stick" }, 0.95);
        for (let k = 2; k < 5; k++) P(PATIENT60(k), "p" + k, [-3 + k * 2.4, 0.68, -2.35], { mode: "sit", expr: "pained", look: k % 2 ? -0.4 : 0.4 }, 1, false, false);
        P(NURSE60, "nurse", [-3.4, 0, -1.0], { mode: "stand", expr: "nervous", look: 0.5 }, 0.95);
      }
    }

    // ===================== WORKSHOP =====================
    if (B.groups.workshop.visible) {
      const W = X.shop, night = id === 13;
      W.winMat.color.setRGB(night ? 0.06 : 1.4, night ? 0.09 : 1.5, night ? 0.22 : 1.6);
      W.teflon.visible = id === 11 || id === 13;
      W.three.forEach((g, i) => {
        const at = BEAT.teen3 + i * 14, k = id === 14 ? pop((f - at) / 12) : 0;
        g.visible = id === 14 && k > 0.001; g.scale.setScalar(Math.max(0.001, k));
        if (id === 14 && f >= at && f < at + 14) burst(st, [g.position.x, g.position.y + 0.08, g.position.z], (f - at) / 14, 0.32, "#ffe27a");
      });
      if (id === 7) P(CHARNLEY, "charn", [DESK[0] + 0.5, 0, DESK[2] + 0.75], { mode: "stand", expr: "smile", look: 0.15, headTilt: -2 }, 1);
      if (id === 11) P(CHARNLEY, "charn", [DESK[0] + 0.25, 0, DESK[2] - 0.65], { mode: "stand", expr: "stern", look: -0.5, tilt: 6, headTilt: 5 }, 1);
      if (id === 13) { // anyone else would have given up... he looks up
        const upk = f > F(46.0);
        P(CHARNLEY, "charn", [DESK[0] + 0.55, 0.42, DESK[2] + 0.75], { mode: "sit", expr: upk ? "stern" : "nervous", look: upk ? 0.1 : -0.3, headTilt: upk ? 0 : 12, tilt: upk ? 0 : 6 }, 1, false, false);
      }
      if (id === 14) P(CHARNLEY, "charn", [DESK[0] + 0.6, 0, DESK[2] - 0.7], { mode: "stand", expr: f > BEAT.teen3 ? "grin" : "smile", look: -0.4, wave: f > BEAT.teen3 + 30 ? 0.55 : undefined }, 1);
    }

    // ===================== OT: clean air =====================
    if (B.groups.ot.visible) {
      const O = B.ot;
      O.legCast.visible = false; O.legFix.visible = false; O.nightWin.visible = false;
      O.sheet.scale.set(1.45, 1, 1.25); O.sheet.position.y = 1.06;
      O.ecgDraw(t);
      X.ot.enc.visible = true; X.ot.hoses.visible = true;
      X.ot.flow.forEach((l, i) => { const ph = (t * 0.9 + i * 0.37) % 1; l.position.y = 2.3 - ph * 1.3; (l.material as THREE.MeshBasicMaterial).opacity = 0.35; l.scale.y = 1; l.visible = ph < 0.95; });
      P(SUIT(0), "s0", [0.55, 0, -0.78], { mode: "stand", expr: "stern", look: -0.3, tilt: 5 }, 1);
      P(SUIT(1), "s1", [-0.6, 0, -0.85], { mode: "stand", expr: "neutral", look: 0.3, tilt: 4 }, 1);
      P(SUIT(2), "s2", [-0.2, 0, 0.75], { mode: "stand", expr: "neutral", look: 0.2 }, 1);
    }

    // ===================== BONES: the hip =====================
    if (B.groups.bones.visible) {
      const Bn = X.bones, plain = id === 8;
      Bn.plain.visible = true;
      Bn.femP.visible = plain; Bn.hipP.visible = plain;
      Bn.cut.visible = !plain;
      Bn.cup.visible = false; Bn.fc.visible = false; Bn.cement.visible = false;
      const head = Bn.head, hv: V3 = [head.x, head.y, head.z];
      const seat = (k: number) => Bn.fc.position.copy(Bn.ax.dir).multiplyScalar(-0.14 * (1 - k));
      Bn.cup.position.copy(Bn.cupHome.pos); Bn.cup.quaternion.copy(Bn.cupHome.quat); Bn.cup.scale.setScalar(1);
      Bn.ball.scale.setScalar(Bn.RS); seat(1);
      if (id === 8) { // arthritis: bone grinds on bone, pain pulses
        const k = (f - F(22.4)) % 26;
        if (f > F(22.4) && k < 16) burst(st, hv, k / 16, 0.09, "#ff5a4a");
      }
      if (id === 10) { // metal, glass, plastic: each one fails
        Bn.cup.visible = true; Bn.fc.visible = true;
        Bn.cup.material = f < BEAT.glass ? Bn.mats.metal : f < BEAT.plastic ? Bn.mats.glass : Bn.mats.plastic;
        for (const b of [BEAT.metal, BEAT.glass, BEAT.plastic]) { const k = f - (b + 9); if (k >= 0 && k < 12) burst(st, hv, k / 12, 0.08, "#ff5a4a"); }
        if (f >= BEAT.fail) { const k = f - BEAT.fail; if (k < 14) burst(st, hv, k / 14, 0.14, "#ff5a4a"); }
      }
      if (id === 12) { // Teflon: wears away, debris, failure
        Bn.cup.visible = true; Bn.fc.visible = true; Bn.cup.material = Bn.mats.teflon;
        const w = smooth((f - BEAT.ghis) / (BEAT.redo - BEAT.ghis));
        Bn.cup.scale.set(1 - 0.12 * w, 1 - 0.3 * w, 1 - 0.12 * w);
        Bn.fc.position.add(Bn.ax.dir.clone().multiplyScalar(-0.004 * w));
        if (f > BEAT.ghis) for (let k = 0; k < 4; k++) puff(st, [head.x + 0.012 * Math.cos(k * 1.7), head.y - 0.012 + 0.006 * k, head.z + 0.02], ((f - BEAT.ghis + k * 9) % 36) / 36, 0.035);
        if (f >= BEAT.redo) { const k = f - BEAT.redo; if (k < 14) burst(st, hv, k / 14, 0.16, "#ff5a4a"); }
      }
      if (id === 15 || id === 19) { // the low-friction arthroplasty is assembled (15) / shown whole (19)
        const build = id === 15;
        const kc = build ? easeOut((f - BEAT.cup) / 30) : 1;
        Bn.cup.visible = kc > 0; Bn.cup.material = Bn.mats.pe;
        if (kc < 1) Bn.cup.position.copy(head).addScaledVector(Bn.open, 0.14 * (1 - kc)).add(new THREE.Vector3(0, 0, 0.08 * (1 - kc)));
        if (build && f >= BEAT.cup + 28 && f < BEAT.cup + 42) burst(st, hv, (f - BEAT.cup - 28) / 14, 0.07, "#ffe27a");
        // femoral part: slides down the canal, the big ball shrinks to 22 mm, then seats
        const k1 = build ? easeOut((f - BEAT.head) / 22) : 1, ks = build ? smooth((f - BEAT.small) / 14) : 1, k2 = build ? easeOut((f - (BEAT.small + 16)) / 14) : 1;
        Bn.fc.visible = k1 > 0;
        Bn.fc.position.copy(Bn.ax.dir).multiplyScalar(-(0.16 * (1 - k1) + 0.03 * (1 - k2)));
        Bn.ball.scale.setScalar(Bn.RS * (1.45 - 0.45 * ks));
        if (build && f >= BEAT.lfa && f < BEAT.lfa + 16) burst(st, hv, (f - BEAT.lfa) / 16, 0.06, "#bfe8ff");
        // cement fills the canal
        const kf = build ? smooth((f - BEAT.cement) / (BEAT.jama - BEAT.cement)) : 1;
        Bn.setFill(kf);
        if (build && f >= BEAT.jama && f < BEAT.jama + 14) { const p = Bn.ax.at(0.25); burst(st, [p.x, p.y, p.z + 0.02], (f - BEAT.jama) / 14, 0.12, "#ffe27a"); }
      }
    }
  }
}
