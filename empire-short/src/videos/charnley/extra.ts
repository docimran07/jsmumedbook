// Sets and props new in the Charnley reel, added to the war reel's sets (sets.ts):
//   window (Dada's room): a bed; the sunrise disc can be swapped for a moon at night
//   home (village lane): a masjid behind the houses, bazaar stalls, a football
//   ward: a wheelchair
//   workshop (new): Charnley's 1960s office-workshop: desk, lamp, blackboard, lathe, shelves, the Teflon cup, the 3 parts
//   ot: the clean-air enclosure ("greenhouse") + body-exhaust tubes
//   bones (new): real right hip (Z-Anatomy) with Charnley's low-friction arthroplasty fitted to it
import * as THREE from "three";
import { NOINK } from "./ink";
import { lam, phong, glow, ctex, box, cyl, rod, V, tableW, bed, noiseTex, tileTex, rng } from "./sets";
import { BED, MASJID, STALLS, PLAY, DESK, OT_TABLE, WIN, SetName } from "./story";
import { pickBones, findBone, boneAxis, hipInBone, cutaway, worldVerts, BoneAxis, toonMat, BONE } from "./anatomy";
import { twoTone } from "./shade";

const lathe = (pts: [number, number][], m: THREE.Material, seg = 28) => {
  const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
  o.castShadow = true; o.receiveShadow = true; return o;
};
/** acetabular cup: a thick hemispherical shell, dome toward +y, opening facing -y, outer radius ro, inner ri */
export const cupGeo = (ro: number, ri: number) => {
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * (Math.PI / 2); prof.push(new THREE.Vector2(ri * Math.sin(a) + 1e-4, ri * Math.cos(a))); }
  for (let i = 12; i >= 0; i--) { const a = (i / 12) * (Math.PI / 2); prof.push(new THREE.Vector2(ro * Math.sin(a) + 1e-4, ro * Math.cos(a))); }
  return new THREE.LatheGeometry(prof, 36);
};

export type Extra = ReturnType<typeof buildExtra>;
export function buildExtra(groups: Record<SetName, THREE.Group>, skeleton: THREE.Group) {
  const r = rng(77), dark = lam("#2a2226"), wood = lam("#7a5232"), steel = phong("#b8c0c8", 80, "#ffffff");

  // ===== window: Dada's bed, a moon for the night shot =====
  const room = (() => {
    const G = groups.window;
    const b = bed("#e9dcc0"); b.position.set(...BED); G.add(b);
    G.add(box(0.8, 0.05, 0.9, lam("#b03a3a"), BED[0] + 0.45, 0.7, BED[2])); // a red blanket across the foot
    let sun: THREE.Mesh | null = null;
    G.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.geometry as THREE.CircleGeometry).parameters?.radius === 9) sun = m; });
    const moon = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.7, 2.0), fog: false }));
    moon.position.set(-8, 14, -170); moon.layers.set(NOINK); moon.visible = false; G.add(moon);
    // a bedside table with a glass of water + the stick leaning on it (night)
    const nt = tableW(0.45, 0.4, 0.5, wood); nt.position.set(BED[0] + 1.35, 0, BED[2] - 0.15); G.add(nt);
    G.add(cyl(0.035, 0.03, 0.12, phong("#cfe6ee", 90, "#ffffff"), BED[0] + 1.35, 0.56, BED[2] - 0.15, 12));
    const stick = new THREE.Group();
    stick.add(rod(V(0, 0, 0), V(0.12, 0.88, 0), 0.014, lam("#6a4422")));
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 12, Math.PI), lam("#6a4422")); hook.position.set(0.17, 0.88, 0); stick.add(hook);
    stick.position.set(BED[0] + 1.6, 0, BED[2] + 0.05); G.add(stick);
    return { sun: sun as THREE.Mesh | null, moon, stick };
  })();

  // ===== home: masjid, bazaar stalls, football =====
  const home = (() => {
    const G = groups.home;
    const white = lam("#f2efe6"), green = lam("#3f8f5a"), gold = phong("#e8c45a", 80, "#fff2c0");
    const m = new THREE.Group(); m.position.set(...MASJID);
    m.add(box(12, 5, 8, white, 0, 2.5, 0));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), white); dome.position.y = 6.6; dome.castShadow = true; m.add(dome);
    m.add(cyl(3.2, 3.2, 1.6, white, 0, 5.8, 0, 28), cyl(0.06, 0.06, 1.4, gold, 0, 10.4, 0, 6));
    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 6, 16, Math.PI * 1.3), gold); crescent.position.set(0, 11.2, 0); crescent.rotation.z = -0.9; m.add(crescent);
    for (const s of [-1, 1]) {
      m.add(cyl(0.55, 0.65, 15, white, s * 7.2, 7.5, 1.5, 12), cyl(0.8, 0.8, 0.35, green, s * 7.2, 11.5, 1.5, 12), cyl(0.7, 0.7, 0.35, green, s * 7.2, 14.2, 1.5, 12));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.2, 12), green); cone.position.set(s * 7.2, 16.1, 1.5); m.add(cone);
    }
    for (let k = -2; k <= 2; k++) { const a = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16, 0, Math.PI), lam("#3a5a6a")); a.position.set(k * 2.2, 2.6, 4.02); m.add(a, box(1.4, 2.6, 0.05, lam("#3a5a6a"), k * 2.2, 1.3, 4.02)); }
    G.add(m);
    // bazaar stalls: counters with fruit under striped awnings
    const stalls = new THREE.Group();
    const stripes = (a: string, b: string) => ctex(128, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 16, 0, 16, 64); } });
    const fruit = ["#e8742a", "#d8342a", "#6aa83a", "#f2c23a"];
    for (let k = 0; k < 3; k++) {
      const x = STALLS + k * 2.3, s = new THREE.Group(); s.position.set(x, 0, -2.45);
      s.add(box(1.8, 0.85, 0.7, lam("#8a5a34"), 0, 0.425, 0));
      for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), lam(fruit[(i + k) % 4])); f.position.set(-0.7 + (i % 7) * 0.23, 0.92 + Math.floor(i / 7) * 0.08, -0.12 + Math.floor(i / 7) * 0.18); f.castShadow = true; s.add(f); }
      const aw = box(2.0, 0.05, 1.3, lam("#ffffff", { map: stripes(["#c8302e", "#2f6fae", "#3f8f5a"][k], "#f4efe2") }), 0, 2.25, 0.35); aw.rotation.x = 0.28; s.add(aw);
      for (const sx of [-0.95, 0.95]) s.add(cyl(0.03, 0.03, 2.3, wood, sx, 1.15, 0.95, 6));
      stalls.add(s);
    }
    G.add(stalls);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), lam("#ffffff", { map: ctex(128, 64, (g) => {
      g.fillStyle = "#f4f4f0"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#222"; for (const [x, y] of [[20, 20], [64, 40], [108, 18], [40, 54], [90, 56]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
    }) }));
    ball.castShadow = true; ball.position.set(PLAY[0], 0.11, PLAY[2]); G.add(ball);
    return { masjid: m, stalls, ball };
  })();

  // ===== ward: a wheelchair =====
  const ward = (() => {
    const G = groups.ward, w = new THREE.Group(), frame = phong("#9aa2aa", 70, "#ffffff"), seat = lam("#3a3a44");
    for (const s of [-1, 1]) {
      const wh = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 28), frame); wh.position.set(0, 0.3, s * 0.3); wh.castShadow = true; w.add(wh);
      w.add(rod(V(-0.05, 0.3, s * 0.3), V(0.05, 0.3, s * 0.3), 0.02, frame));
      const cw = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 14), frame); cw.position.set(0.38, 0.08, s * 0.24); w.add(cw);
      w.add(rod(V(-0.18, 0.95, s * 0.25), V(-0.12, 0.45, s * 0.25), 0.015, frame), rod(V(0.38, 0.15, s * 0.24), V(0.3, 0.48, s * 0.24), 0.015, frame));
    }
    w.add(box(0.46, 0.05, 0.5, seat, 0.08, 0.48, 0), box(0.05, 0.45, 0.5, seat, -0.16, 0.72, 0));
    w.position.set(-1.6, 0, -1.25); w.rotation.y = -0.35; G.add(w);
    return { chair: w };
  })();

  // ===== workshop: Charnley's office-workshop (open front at +z) =====
  const shop = (() => {
    const G = groups.workshop;
    const panel = lam("#ffffff", { map: noiseTex("#8a5a3a", ["#5a3a24", "#a8764a"], 81, 2, 400) }), plaster = lam("#ffffff", { map: noiseTex("#e6dcc4", ["#c8bca0", "#f4ecd8"], 82, 1, 300) });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), lam("#ffffff", { map: tileTex("#6a4a32", "#4a3220", [5, 5], 4) })); fl.rotation.x = -Math.PI / 2; fl.position.z = 1.5; fl.receiveShadow = true; G.add(fl);
    G.add(box(10, 1.1, 0.12, panel, 0, 0.55, -2.6, false), box(10, 2.4, 0.12, plaster, 0, 2.3, -2.62, false), box(0.12, 3.5, 8, plaster, -3.5, 1.75, 1.4, false), box(10, 0.12, 8, lam("#efe8d8"), 0, 3.5, 1.4, false));
    // desk + chair + lamp + papers
    const dk = tableW(1.7, 0.8, 0.78, wood); dk.position.set(...DESK); G.add(dk);
    G.add(box(0.5, 0.42, 0.45, lam("#5a3a24"), DESK[0] + 0.55, 0.45, DESK[2] + 0.75), box(0.5, 0.5, 0.06, lam("#5a3a24"), DESK[0] + 0.55, 0.9, DESK[2] + 0.98));
    for (let i = 0; i < 5; i++) { const p = box(0.21, 0.004, 0.29, lam("#f4f0e4"), DESK[0] + 0.25 + i * 0.03, 0.785 + i * 0.002, DESK[2] + 0.05 - i * 0.02); p.rotation.y = (r() - 0.5) * 0.5; G.add(p); }
    const lampBase = cyl(0.09, 0.11, 0.03, lam("#2f4a3a"), DESK[0] - 0.65, 0.8, DESK[2] - 0.2, 16); G.add(lampBase);
    G.add(rod(V(DESK[0] - 0.65, 0.8, DESK[2] - 0.2), V(DESK[0] - 0.55, 1.25, DESK[2] - 0.25), 0.012, lam("#2f4a3a")), rod(V(DESK[0] - 0.55, 1.25, DESK[2] - 0.25), V(DESK[0] - 0.3, 1.32, DESK[2] - 0.05), 0.012, lam("#2f4a3a")));
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.16, 16, 1, true), phong("#2f4a3a", 40)); shade.position.set(DESK[0] - 0.28, 1.28, DESK[2] - 0.04); shade.rotation.z = 0.5; G.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), glow("#fff2c8", 3.0)); bulb.position.set(DESK[0] - 0.27, 1.22, DESK[2] - 0.03); bulb.layers.set(NOINK); G.add(bulb);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.1, 0.7), transparent: true, opacity: 0.25, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(DESK[0] - 0.15, 0.786, DESK[2] + 0.05); pool.layers.set(NOINK); G.add(pool);
    // blackboard with a chalk hip
    const bb = ctex(512, 320, (g) => {
      g.fillStyle = "#1f3a30"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "rgba(240,240,230,0.85)"; g.lineWidth = 5; g.lineCap = "round";
      g.beginPath(); g.arc(150, 120, 46, 0, 7); g.stroke();                                 // femoral head
      g.beginPath(); g.arc(150, 120, 64, Math.PI * 0.95, Math.PI * 2.05); g.stroke();      // cup
      g.beginPath(); g.moveTo(180, 150); g.lineTo(240, 200); g.lineTo(250, 310); g.stroke(); // stem
      g.beginPath(); g.moveTo(205, 120); g.lineTo(290, 140); g.lineTo(300, 310); g.stroke();
      g.font = "bold 34px serif"; g.fillStyle = "rgba(240,240,230,0.9)"; g.fillText("μ ↓", 360, 80); g.fillText("22 mm", 340, 140); g.fillText("PMMA", 350, 200); g.fillText("HDP", 360, 260);
    });
    G.add(box(2.0, 1.25, 0.05, lam("#5a3a24"), 0.2, 2.15, -2.53, false));
    const bbm = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.15), lam("#ffffff", { map: bb })); bbm.position.set(0.2, 2.15, -2.5); G.add(bbm);
    // window (day: sky; night: dark blue)
    const winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.5, 1.6) });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), winMat); win.position.set(-2.0, 2.0, -2.54); win.layers.set(NOINK); G.add(win);
    G.add(box(1.2, 0.06, 0.1, lam("#efe8d8"), -2.0, 2.0, -2.52, false), box(0.06, 1.4, 0.1, lam("#efe8d8"), -2.0, 2.0, -2.52, false), box(1.3, 0.08, 0.2, lam("#efe8d8"), -2.0, 1.33, -2.5, false));
    // shelves with books and bone models; a lathe
    const sh = new THREE.Group(); sh.position.set(2.3, 0, -2.25);
    sh.add(box(1.4, 2.2, 0.06, wood, 0, 1.1, -0.18));
    for (let k = 0; k < 4; k++) {
      sh.add(box(1.4, 0.04, 0.4, wood, 0, 0.3 + k * 0.5, 0));
      let x = -0.62; while (x < 0.6) { const w = 0.05 + r() * 0.05, h = 0.25 + r() * 0.15; sh.add(box(w, h, 0.26, lam(["#8a2a2a", "#2a4a7a", "#3a6a3a", "#c8a050", "#5a3a5a"][Math.floor(r() * 5)]), x + w / 2, 0.32 + k * 0.5 + h / 2, 0)); x += w + 0.01; }
    }
    G.add(sh);
    const lt = new THREE.Group(); lt.position.set(-2.4, 0, -1.6);
    lt.add(box(1.3, 0.85, 0.5, lam("#4a5a4a"), 0, 0.425, 0), box(1.2, 0.12, 0.25, phong("#6a7a6a", 50), 0, 0.92, 0), box(0.3, 0.3, 0.3, phong("#4f6a5a", 50), -0.45, 1.13, 0));
    const chuck = cyl(0.09, 0.09, 0.1, steel, -0.25, 1.13, 0, 16); chuck.rotation.z = Math.PI / 2; lt.add(chuck);
    G.add(lt);
    // the Teflon cup (shots 11): a white shell on the desk under the lamp
    const teflon = new THREE.Mesh(cupGeo(0.045, 0.026), twoTone(new THREE.MeshPhongMaterial({ color: "#f6f3ee", shininess: 50, specular: new THREE.Color("#ffffff"), side: THREE.DoubleSide })));
    teflon.position.set(DESK[0] - 0.15, 0.785 + 0.045, DESK[2] + 0.08); teflon.rotation.x = Math.PI; teflon.castShadow = true; G.add(teflon);
    // the three game-changers (shot 14): polyethylene cup, a small metal head, a bowl of bone cement
    const three = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
    const pe = new THREE.Mesh(cupGeo(0.045, 0.026), twoTone(new THREE.MeshPhongMaterial({ color: "#eef4f8", shininess: 70, specular: new THREE.Color("#ffffff"), side: THREE.DoubleSide })));
    pe.rotation.x = Math.PI; pe.position.y = 0.045; three[0].add(pe);
    const ballM = phong("#d8dde4", 120, "#ffffff");
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.028, 24, 16), ballM); ball.position.y = 0.075; three[1].add(ball, cyl(0.007, 0.01, 0.05, ballM, 0, 0.03, 0, 10));
    three[2].add(lathe([[0.001, 0], [0.06, 0], [0.075, 0.05], [0.07, 0.05], [0.055, 0.008], [0.001, 0.008]], lam("#c8d4dc")),
      lathe([[0.001, 0.01], [0.055, 0.01], [0.062, 0.035], [0.001, 0.04]], lam("#efe3c6")));
    three.forEach((g, i) => { g.position.set(DESK[0] - 0.5 + i * 0.25, 0.785, DESK[2] + 0.12); G.add(g); });
    return { winMat, bulb, teflon, three };
  })();

  // ===== ot: clean-air enclosure + body-exhaust tubes =====
  const ot = (() => {
    const G = groups.ot, enc = new THREE.Group();
    const fr = phong("#c8d0d8", 70, "#ffffff"), w = 3.0, d = 2.4, h = 2.45;
    const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.95, 1.0), transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) enc.add(cyl(0.025, 0.025, h, fr, sx * w / 2, h / 2, sz * d / 2, 8));
    for (const y of [h, 0.9]) {
      enc.add(rod(V(-w / 2, y, -d / 2), V(w / 2, y, -d / 2), 0.02, fr), rod(V(-w / 2, y, d / 2), V(w / 2, y, d / 2), 0.02, fr));
      enc.add(rod(V(-w / 2, y, -d / 2), V(-w / 2, y, d / 2), 0.02, fr), rod(V(w / 2, y, -d / 2), V(w / 2, y, d / 2), 0.02, fr));
    }
    const pane = (W: number, H: number, x: number, y: number, z: number, ry: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), glass); p.position.set(x, y, z); p.rotation.y = ry; p.layers.set(NOINK); enc.add(p); };
    pane(w, h, 0, h / 2, -d / 2, 0); pane(w, h, 0, h / 2, d / 2, 0); pane(d, h, -w / 2, h / 2, 0, Math.PI / 2); pane(d, h, w / 2, h / 2, 0, Math.PI / 2);
    // the filtered-air ceiling: a glowing panel over the table
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, d - 0.2), glow("#eaf6ff", 1.6)); ceil.rotation.x = Math.PI / 2; ceil.position.y = h - 0.02; ceil.layers.set(NOINK); enc.add(ceil);
    // air-flow lines falling from the ceiling (animated by world.ts)
    const flow: THREE.Mesh[] = [];
    const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.5, 1.7), transparent: true, opacity: 0.35, depthWrite: false });
    for (let i = 0; i < 18; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.35), fm); l.position.set(-1.3 + (i % 6) * 0.52 + r() * 0.1, 1.8, -0.9 + Math.floor(i / 6) * 0.9); l.layers.set(NOINK); enc.add(l); flow.push(l); }
    enc.position.set(OT_TABLE[0], 0, OT_TABLE[2]); enc.visible = false; G.add(enc);
    // exhaust hoses from the suited surgeons' helmets up to the ceiling
    const hoses = new THREE.Group(), hm = lam("#8a949e");
    for (const [x, z] of [[0.55, -0.78], [-0.6, -0.85], [-0.2, 0.75]] as const) {
      const c = new THREE.CatmullRomCurve3([V(x, 1.95, z), V(x + 0.05, 2.15, z - 0.1), V(x * 0.6, h - 0.05, z * 0.5)]);
      const t = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.035, 8), hm); t.castShadow = true; hoses.add(t);
    }
    hoses.visible = false; G.add(hoses);
    return { enc, flow, hoses };
  })();

  // ===== bones: the right hip, cut open, with the low-friction arthroplasty =====
  const bones = (() => {
    const G = groups.bones;
    const plain = pickBones(skeleton, ["Hip bone.r", "Hip bone.l", "Sacrum", "Coccyx", "Femur.r", "Femur.l"]);
    const cut = pickBones(skeleton, ["Hip bone.r", "Femur.r"]);
    G.add(plain, cut);
    const femP = findBone(plain, "Femur.r")!, hipP = findBone(plain, "Hip bone.r")!;
    const fem = findBone(cut, "Femur.r")!, hip = findBone(cut, "Hip bone.r")!;
    const ax: BoneAxis = boneAxis(fem);
    const thr = hipInBone(fem, ax, V(1, 0, 0));
    const head = thr.head.clone();
    cutaway(fem, V(0, 0, 1), head, [thr.neckCut]); cutaway(hip, V(0, 0, 1), head);
    const shaftTop = ax.at(0.1);
    // cup: thick shell, opening toward the femoral neck (down + lateral)
    const open = shaftTop.clone().sub(head).normalize().add(V(0, -0.9, 0)).normalize();
    const RS = 0.0112; // Charnley's 22.225 mm head
    const mats = {
      metal: phong("#b8c0c8", 90, "#ffffff"), glass: twoTone(new THREE.MeshPhongMaterial({ color: "#bfe8f0", shininess: 120, specular: new THREE.Color("#ffffff"), transparent: true, opacity: 0.8 })),
      plastic: lam("#f2c94c"), teflon: twoTone(new THREE.MeshPhongMaterial({ color: "#f6f3ee", shininess: 40, specular: new THREE.Color("#ffffff"), side: THREE.DoubleSide })),
      pe: twoTone(new THREE.MeshPhongMaterial({ color: "#eaf2f8", shininess: 70, specular: new THREE.Color("#ffffff"), side: THREE.DoubleSide })),
    };
    const cup = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(cupGeo(0.026, RS * 1.02), mats.pe); cup.castShadow = true;
    cup.position.copy(head); cup.quaternion.setFromUnitVectors(V(0, -1, 0), open);
    const cupHome = { pos: head.clone(), quat: cup.quaternion.clone() };
    // femoral component: ball + neck + stem down the canal (moves as one along the canal)
    const ti = phong("#c4ccd6", 110, "#ffffff"), fc = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), phong("#dfe4ea", 130, "#ffffff")); ball.position.copy(head); ball.scale.setScalar(RS); ball.castShadow = true;
    const neck = new THREE.CatmullRomCurve3([head.clone(), head.clone().lerp(shaftTop, 0.55), shaftTop.clone()]);
    const stemC = new THREE.CatmullRomCurve3([neck.getPoint(0.6), ...[0.12, 0.2, 0.3, 0.42].map((s) => ax.at(s))]);
    const neckM = new THREE.Mesh(new THREE.TubeGeometry(neck, 12, 0.005, 12), ti), stemM = new THREE.Mesh(new THREE.TubeGeometry(stemC, 40, 0.0072, 12), ti);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 12, 8), ti); tip.position.copy(stemC.getPoint(1));
    for (const o of [neckM, stemM]) o.castShadow = true;
    fc.add(ball, neckM, stemM, tip);
    // bone cement around the stem, cut open at the front, filling down the canal
    const fillPlane = new THREE.Plane(), front = new THREE.Plane().setFromNormalAndCoplanarPoint(V(0, 0, -1), head);
    const cemMat = lam("#efe0c4", { clippingPlanes: [front, fillPlane], side: THREE.DoubleSide });
    const cemC = new THREE.CatmullRomCurve3([...[0.07, 0.12, 0.2, 0.3, 0.44].map((s) => ax.at(s))]);
    const cement = new THREE.Mesh(new THREE.TubeGeometry(cemC, 40, 0.0125, 16), cemMat); cement.castShadow = true;
    const setFill = (k: number) => { const s = 0.06 + 0.4 * k, p = ax.at(s); fillPlane.setFromNormalAndCoplanarPoint(ax.dir.clone().negate(), p); cement.visible = k > 0.001; };
    setFill(1);
    G.add(cup, fc, cement);
    // the femoral head left in place before the replacement (arthritis shot shows the plain bones instead)
    return { plain, cut, femP, hipP, fem, hip, ax, head, open, cup, cupHome, fc, ball, RS, mats, cement, setFill };
  })();

  return { room, home, ward, shop, ot, bones };
}
export { worldVerts, toonMat, BONE };
