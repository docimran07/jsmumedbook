// The world of the orthopaedics reel: ten small sets (sets.ts), one visible per shot, posed per frame from the timeline
// (story.ts). update(id, f, camera) is a pure function of id + f. Engine (sky, sun, shadow fit, card pool) as the jar reel.
import * as THREE from "three";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, CamInfo, person, personSide, blob, puff, burst, lidAt,
  MOTHER, SON, SURGEON, SURGEON_OFF, ASSIST, NURSE, PARE, RENAIS, MATHIJSEN, DUTCH, TOMMY, JONES, TRUETA, PATIENT, KID_PATIENT, COMMANDO, MEDIC } from "./cast";
import { FPS, SHOTS, BEAT, BLASTS, F, V3, camAt, clamp01, smooth, easeOut, DOOR, CAULDRON, TENT_TABLE, SIDE_TABLE, STOOL, HELI, STRETCHER_Y, Light } from "./story";
import { buildSets, Sets } from "./sets";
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
    this.B = buildSets(R);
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
    const Rr = THREE.MathUtils.clamp(dist * 0.9 + 6, 8, 60);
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
    const B = this.B, t = f / FPS;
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
    /** a card lying on its back along x: feet at `feet`, head toward -x (centre line at feet[1]) */
    const lying = (o0: Outfit, key: string, feet: V3, expr: Expr, sc = 1, wiggle = 0) => {
      const o: Outfit = { ...o0, belt: null, ...(o0.hat === "hair" ? {} : { hat: "hair", hair: o0.hair ?? "#2a201a" }) }; // helmets + belts off when lying
      const w = who(o, key);
      const pl = person(ci, w, feet, { mode: "stand", expr, blink: lidAt(f, w.i), look: -0.3, tilt: wiggle }, sc);
      st.places.push({ ...pl, roll: Math.PI / 2 });
    };
    const g = B.groups;
    void g;

    // ===================== HOME =====================
    if (id <= 3 || id === 24 || id === 25) {
      if (id === 1) P(MOTHER, "mom", DOOR, { mode: "stand", expr: f < BEAT.beta ? "neutral" : "nervous", look: 0.7, headTilt: -3 }, 0.94);
      if (id === 2) {
        const u = clamp01((f - F(4.6)) / (F(7.4) - F(4.6)));
        const sx = lerp(3.5, 1.15, u), walking = u < 1;
        PS(SON, "son", [sx, 0, 0.35], { mode: walking ? "march" : "stand", phase: f * 0.034, stride: 0.75, stomp: 0.6, expr: f > BEAT.run ? "relief" : "smile" }, 1, true);
        if (f < BEAT.run) P(MOTHER, "mom", DOOR, { mode: "stand", expr: "shock", look: 0.7 }, 0.94);
        else {
          const k = easeOut((f - BEAT.run) / (F(7.5) - BEAT.run));
          const at: V3 = [lerp(DOOR[0], 0.35, k), 0, lerp(DOOR[2], 0.35, k)];
          PS(MOTHER, "mom", at, { mode: k < 1 ? "march" : "push", phase: f * 0.075, stride: 0.9, stomp: 0.8, pose: 0.4, expr: "relief_open" }, 0.94);
        }
      }
      if (id === 3) {
        const b = 0.01 * Math.sin(f * 0.25);
        PS(SON, "son", [1.05, b, 0.4], { mode: "push", pose: 0.35, expr: "relief" }, 1, true);
        PS(MOTHER, "mom", [0.42, 0, 0.42], { mode: "push", pose: 0.45, expr: f > BEAT.hug + 12 ? "relief" : "relief_open" }, 0.94);
      }
      if (id === 24) {
        P(SON, "son", [-0.75, 0, 0.15], { mode: "stand", expr: "smile", look: 0.4, wave: f > F(110.6) ? 0.45 + 0.15 * Math.sin(f * 0.2) : undefined }, 1);
        P(MOTHER, "mom", [0.12, 0, 0.32], { mode: "stand", expr: "relief", look: -0.5 }, 0.94);
      }
    }

    // ===================== OT (modern) =====================
    if (B.groups.ot.visible) {
      const O = B.ot;
      O.legCast.visible = id === 9;
      O.legFix.visible = id === 4 || id === 19 || id === 22;
      O.sheet.scale.set(1.45, 1, 1.25); O.sheet.position.y = 1.06;
      O.nightWin.visible = id === 22;
      O.ecgDraw(t);
      O.lamp.forEach((m) => (m.visible = true));
      if (id === 4) { // the surgeon, scrubbed, gloved hands up
        P(SURGEON, "surg", [0, 0, 1.2], { mode: "stand", expr: "neutral", look: 0, wave: 0.7 + 0.04 * Math.sin(f * 0.1) }, 1);
        P(ASSIST, "asst", [-1.2, 0, -0.85], { mode: "stand", expr: "neutral", look: 0.4 }, 1);
      }
      if (id === 9) { // a kid in bed, leg in a cast with doodles
        lying(KID_PATIENT, "kid", [-0.3, 1.24, 0], "smile");
        P(NURSE, "nurse", [-2.4, 0, -0.85], { mode: "stand", expr: "smile", look: 0.5 }, 0.95);
      }
      if (id === 19) {
        P(SURGEON, "surg", [0.55, 0, -0.78], { mode: "stand", expr: "stern", look: -0.3, tilt: 6 }, 1);
        P(ASSIST, "asst", [-0.6, 0, -0.85], { mode: "stand", expr: "neutral", look: 0.3, tilt: 4 }, 1);
      }
      if (id === 20) { // studying the x-ray: keep the leg or not
        P(SURGEON_OFF, "surgoff", [-1.3, 0, -4.2], { mode: "stand", expr: f < BEAT.leg ? "stern" : "neutral", look: -0.85, headTilt: f < BEAT.leg ? 4 : 0 }, 1);
      }
      if (id === 22) { // 3 a.m.: still operating
        P(SURGEON, "surg", [0.4, 0, -0.78], { mode: "stand", expr: "stern", look: -0.2, tilt: 7 }, 1);
        P(ASSIST, "asst", [-0.7, 0, -0.85], { mode: "stand", expr: "neutral", look: 0.3, tilt: 5, blink: lidAt(f, 40) * 0.5 + (f % 140 < 20 ? 0.5 : 0) }, 1);
      }
    }

    // ===================== TENT (16th century) =====================
    if (B.groups.tent.visible) {
      const T = B.tent;
      const out = id >= 7 ? 1 : id === 6 ? smooth((f - (BEAT.stop + 8)) / 30) : 0; // the boiling oil is put out
      T.flames.forEach((m, i) => {
        const k = (1 - out) * (1 + 0.25 * Math.sin(f * 0.9 + i * 2.1));
        m.visible = k > 0.03; m.scale.set(0.8 + 0.2 * Math.sin(f * 0.7 + i), k * (0.8 + 0.4 * Math.abs(Math.sin(f * 0.5 + i * 1.3))), 0.8);
      });
      (T.coals.material as THREE.MeshBasicMaterial).color.setRGB(2.4 * (1 - 0.7 * out), 0.9 * (1 - 0.7 * out), 0.25 * (1 - 0.7 * out));
      T.bubbles.forEach((b, i) => {
        const ph = ((f * 0.06 + i * 0.37) % 1);
        const sz = (1 - out) * Math.sin(ph * Math.PI);
        b.visible = sz > 0.05; b.scale.setScalar(0.4 + 1.2 * sz);
      });
      if (id <= 6) for (let k = 0; k < 3; k++) puff(st, [CAULDRON[0] + (k - 1) * 0.12, 1.3 + k * 0.1, CAULDRON[2]], ((f + k * 17) % 50) / 50 + 0 * out, 0.45 * (1 - out));
      // the hand's fingers flex (shot 8)
      const curl = id === 8 ? 0.9 * Math.sin(Math.PI * clamp01((f - BEAT.flex) / 40)) : 0.15;
      T.fingers.forEach((p2) => (p2.rotation.x = curl));
      // ligature thread tightens (shot 7)
      const tight = id === 7 ? smooth((f - (BEAT.ligature + 8)) / 24) : id > 7 ? 1 : 0;
      T.loop.scale.setScalar(1 - 0.48 * tight);
      const soldierExpr: Expr = id === 5 ? "pained" : id === 6 ? (f > BEAT.stop + 40 ? "relief" : "pained") : "neutral";
      if (id === 5 || id === 6) {
        lying(RENAIS(0), "sold", [TENT_TABLE[0] + 0.85, 1.12, TENT_TABLE[2]], soldierExpr, 1, id === 5 ? 3 * Math.sin(f * 0.7) : 0);
        P(RENAIS(1), "barber", [CAULDRON[0] - 0.2, 0, CAULDRON[2] - 1.0], { mode: "stand", expr: id === 6 && f > BEAT.stop ? "shock" : "stern", look: -0.5 }, 1);
      }
      if (id === 6) { // Ambroise Pare walks in and stops it
        const k = easeOut((f - F(17.0)) / 40);
        const at: V3 = [lerp(-2.6, 0.25, k), 0, 0.5];
        P(PARE, "pare", at, { mode: k < 1 ? "stroll" : "stand", phase: f * 0.05, expr: f > BEAT.stop ? "stern" : "neutral", look: 0.6, wave: f > BEAT.stop && f < BEAT.stop + 60 ? 0.85 : undefined }, 1);
      }
      if (id === 8) {
        P(PARE, "pare", [SIDE_TABLE[0] + 1.0, 0, SIDE_TABLE[2] - 0.75], { mode: "stand", expr: "smile", look: -0.6 }, 1);
        P(RENAIS(2), "amp", [SIDE_TABLE[0] - 0.75, 0, SIDE_TABLE[2] - 0.6], { mode: "stand", expr: f > F(27.2) ? "relief" : "smile", look: 0.5, wave: f > F(27.0) ? 0.5 + 0.2 * Math.sin(f * 0.25) : undefined }, 1);
      }
    }

    // ===================== CAMP 1851 =====================
    if (B.groups.camp.visible) {
      const C = B.camp;
      const u = clamp01((f - BEAT.wrap) / (F(43.0) - BEAT.wrap));
      const nShow = u * C.segs.length;
      C.segs.forEach((m, i) => { m.visible = i < nShow; m.scale.set(1, i < nShow - 1 ? 1 : Math.max(0.05, nShow - i), 1); });
      C.footCast.visible = u > 0.02;
      // the bandage roll circles the shin at the wrap front
      const i0 = Math.min(C.segs.length - 1, Math.floor(nShow));
      const seg = C.segs[i0], ang = f * 0.55;
      const local = V(seg.position.x, Math.cos(ang) * 0.1, Math.sin(ang) * 0.1);
      seg.parent!.parent!.updateMatrixWorld(true);
      C.roll.position.copy(seg.parent!.localToWorld(local)); C.roll.rotation.set(ang, 0, Math.PI / 2);
      C.roll.visible = u > 0 && u < 1;
      P(DUTCH(0), "dutch", [-0.78, 0.43, 0.3], { mode: "sit", expr: u < 0.4 ? "pained" : u < 1 ? "neutral" : "relief", look: 0.6 }, 1, false, false);
      P(MATHIJSEN, "math", [0.95, 0, -0.45], { mode: "stand", expr: u < 1 ? "stern" : "smile", look: -0.6, tilt: u < 1 ? 8 : 0, headTilt: 4 }, 1);
      if (id === 11) {
        P(DUTCH(1), "d1", [-2.6, 0, -4.5], { mode: "stand", expr: "neutral", look: 0.3 }, 1);
        P(DUTCH(2), "d2", [3.2, 0, -6.5], { mode: "stand", expr: "neutral", look: -0.3 }, 1);
        for (let k = 0; k < 3; k++) puff(st, [-6 + k * 9, 2.5 + k, -18 - k * 4], ((f + k * 23) % 90) / 90, 6);
      }
    }

    // ===================== TRENCH (WWI) =====================
    if (B.groups.trench.visible) {
      const T = B.trench;
      T.stretchers.forEach((s) => (s.visible = false));
      T.splints.forEach((s) => (s.visible = false));
      T.crates.visible = id >= 13;
      // explosions beyond the far wall
      BLASTS.forEach((b, k) => {
        const u = (f - b) / 40;
        if (u < 0 || u > 1) return;
        const at: V3 = [-8 + ((k * 7.3) % 18), 3.2, -14 - (k % 3) * 6];
        burst(st, at, u * 2.2, 7 * (1 - 0.5 * u), "#ffd27a");
        puff(st, [at[0], at[1] + 1.5 * u, at[2]], u, 6);
      });
      const team = (k: number, cx: number, z: number, splint: boolean, expr: Expr, walk: boolean) => {
        const s = T.stretchers[k]; s.visible = true; s.position.set(cx, STRETCHER_Y, z);
        for (const [dx, key] of [[-1.25, "b" + k + "r"], [1.25, "b" + k + "f"]] as const)
          PS(TOMMY(k * 2 + (dx > 0 ? 1 : 0)), key, [cx + dx, 0, z], { mode: walk ? "march" : "stand", phase: f * 0.04 + (dx > 0 ? 0.5 : 0), stride: 0.6, stomp: 0.5, expr: "stern" }, 1);
        lying(TOMMY(5 + k), "w" + k, [cx + 0.78, STRETCHER_Y + 0.2, z], expr);
        if (splint) { const sp = T.splints[k]; sp.visible = true; sp.position.set(cx + 0.78 - 0.72, STRETCHER_Y + 0.2, z + 0.08); }
      };
      if (id === 12) {
        const u = clamp01((f - F(44.1)) / (F(48.6) - F(44.1)));
        team(0, lerp(-5.0, 1.0, u), 0.15, false, "pained", true);
        [[-6.2, "shock"], [-3.6, "stern"], [3.6, "nervous"], [6.0, "stern"]].forEach(([x, e], i) =>
          P(TOMMY(i + 1), "t" + i, [x as number, 0.35, -1.15], { mode: "stand", expr: e as Expr, look: i % 2 ? -0.5 : 0.5 }, 1));
      }
      if (id >= 13) { // the stretcher rests on two crates
        const sp = id >= 14 && f >= BEAT.splint - 34;
        const s = T.stretchers[0]; s.visible = true; s.position.set(0, 0.64, 0);
        const exp: Expr = id === 15 ? (f > BEAT.drop + 20 ? "relief" : "neutral") : id === 14 && sp ? "neutral" : "pained";
        lying(TOMMY(5), "w0", [0.8, 0.86, 0], exp, 1, id === 13 ? 2 * Math.sin(f * 0.6) : 0);
        if (sp) {
          const k = easeOut((f - (BEAT.splint - 34)) / 14), spl = T.splints[0];
          spl.visible = true; spl.position.set(0.06, 0.86 + 0.4 * (1 - k), 0.1);
        }
        if (id === 13 && (f - BEAT.chances) % 30 < 16) burst(st, [0.3, 0.9, 0.12], ((f - BEAT.chances) % 30) / 16, 0.5, "#ff5a4a");
        P(TOMMY(1), "t1", [-1.5, 0, -0.95], { mode: "stand", expr: id === 15 ? "relief" : "nervous", look: 0.4 }, 1);
        if (id >= 14) {
          const k = easeOut((f - F(54.1)) / 45);
          P(JONES, "jones", [lerp(2.8, 1.45, k), 0, -0.8], { mode: k < 1 ? "stroll" : "stand", phase: f * 0.05, expr: id === 15 ? "smile" : "stern", look: -0.6,
            wave: id === 14 && f > F(55.6) && f < BEAT.splint ? 0.55 : undefined }, 1);
        }
        if (id === 15) { // more teams carry splinted men out
          const u = clamp01((f - F(59.8)) / (F(66.6) - F(59.8)));
          team(1, lerp(-9, -3.2, u), 0.15, true, "relief", true);
          team(2, lerp(-15, -9, u), 0.15, true, "smile", true);
        }
      }
    }

    // ===================== SPAIN 1930s =====================
    if (B.groups.spain.visible) {
      B.spain.castLeg.visible = f >= BEAT.debride + 30;
      if (B.spain.castLeg.visible) B.spain.castLeg.scale.setScalar(Math.min(1, 0.6 + 0.4 * easeOut((f - BEAT.debride - 30) / 10)));
      lying(PATIENT(1), "pat", [0.85, 1.17, 0], f < BEAT.debride ? "pained" : "neutral", 1);
      P(TRUETA, "trueta", [0.25, 0, -0.75], { mode: "stand", expr: "stern", look: -0.3, tilt: 7, wave: f > F(68.5) && f < F(70.5) ? 0.4 : undefined }, 1);
      P(NURSE, "nurse", [-1.3, 0, -0.65], { mode: "stand", expr: "neutral", look: 0.5 }, 0.95);
    }
    if (B.groups.ward.visible) {
      for (let k = 0; k < 5; k++) {
        const x = -3 + k * 2.4;
        P(PATIENT(k, k !== 2), "p" + k, [x, 0.68, -2.35], { mode: "sit", expr: (["relief", "smile", "smile_closed", "relief", "smile"] as Expr[])[k], look: (k % 2 ? -0.4 : 0.4), wave: k === 1 && f > F(77) ? 0.4 : undefined }, 1, false, false);
      }
      const u = clamp01((f - F(74.7)) / (F(81.9) - F(74.7)));
      P(NURSE, "nurse", [lerp(-1, 4.5, u), 0, -0.6], { mode: "stroll", phase: f * 0.04, expr: "smile", look: 0.3 }, 0.95);
    }

    // ===================== DESERT medevac =====================
    if (B.groups.desert.visible) {
      const D = B.desert, k = easeOut((f - F(81.9)) / (F(83.6) - F(81.9)));
      D.heli.position.set(HELI[0], 6.5 * (1 - k), HELI[2]); D.heli.rotation.set(0, -0.35, 0.05 * (1 - k));
      D.rotor.rotation.y = f * 0.95; D.tail.rotation.z = f * 1.4;
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + f * 0.02; puff(st, [HELI[0] + Math.cos(a) * 4, 0.6, HELI[2] + Math.sin(a) * 3], ((f + i * 9) % 40) / 40, 3.2 * (0.5 + 0.5 * k)); }
      const u = clamp01((f - F(81.9)) / 63);
      const cx = lerp(-3.5, -0.8, u), z = -5.2;
      D.litter.position.set(cx, STRETCHER_Y, z);
      for (const [dx, key] of [[-1.25, "cr"], [1.25, "cf"]] as const) PS(COMMANDO(dx > 0 ? 1 : 0), key, [cx + dx, 0, z], { mode: "march", phase: f * 0.06 + (dx > 0 ? 0.5 : 0), stride: 0.8, expr: "stern" }, 1);
      lying(COMMANDO(2), "cw", [cx + 0.78, STRETCHER_Y + 0.2, z], "pained");
      P(COMMANDO(3), "cwave", [1.2, 0, -3.5], { mode: "stand", expr: "stern", look: 0.5, wave: 0.6 + 0.3 * Math.sin(f * 0.35) }, 1);
    }

    // ===================== NIGHT: Pakistan =====================
    if (B.groups.night.visible) {
      const N = B.night, pa = N.flag.geometry.attributes.position as THREE.BufferAttribute, base = N.flagBase;
      for (let i = 0; i < pa.count; i++) {
        const x = base[i * 3] + 1.35, w = x / 2.7;
        pa.setXYZ(i, base[i * 3], base[i * 3 + 1] - 0.05 * w, base[i * 3 + 2] + 0.18 * w * Math.sin(x * 2.4 - t * 6));
      }
      pa.needsUpdate = true; N.flag.geometry.computeVertexNormals();
      const on = Math.floor(f / 5) % 2;
      N.lights[0].color.setRGB(on ? 3.2 : 0.4, 0.15, 0.15); N.lights[1].color.setRGB(0.15, 0.4, on ? 0.4 : 3.2);
      const u = clamp01((f - F(95.2)) / (F(98.6) - F(95.2)));
      const cx = lerp(-4.5, 1.8, u), z = 0.9;
      N.trolley.position.set(cx, STRETCHER_Y, z);
      PS(MEDIC(0), "m0", [cx - 1.2, 0, z], { mode: "march", phase: f * 0.07, stride: 0.9, expr: "stern" }, 1);
      PS(MEDIC(1), "m1", [cx + 1.2, 0, z], { mode: "march", phase: f * 0.07 + 0.5, stride: 0.9, expr: "stern" }, 1);
      lying(PATIENT(2), "np", [cx + 0.78, STRETCHER_Y + 0.2, z], "pained");
      P(SURGEON_OFF, "surgnight", [4.2, 0, -1.6], { mode: "stand", expr: "stern", look: -0.6, wave: f > F(96.5) ? 0.5 : undefined }, 1);
    }

    // ===================== WINDOW: sunrise =====================
    if (B.groups.window.visible) {
      const off = f >= F(106.0);
      const surg: Outfit = off ? SURGEON_OFF : { ...SURGEON_OFF, gloves: SURGEON.gloves };
      P(surg, off ? "s_off" : "s_gl", [0.2, 0, -1.65], { mode: "stand", expr: f > BEAT.hero2 ? "relief" : "neutral", look: -0.2,
        wave: f > F(104.8) && f < F(106.4) ? 0.5 + 0.2 * Math.sin(f * 0.3) : undefined, headTilt: -2 }, 1);
    }
  }
}
