// "Charnley's Hip Replacement (1962)" Instagram reel, in the flat-characters-in-a-3D-toon-world style of the series.
// Sets (sets.ts + extra.ts, incl. a real hip from Z-Anatomy) posed per frame from the timeline (story.ts); post chain
// ink -> lens blur -> bloom -> NEUTRAL tone map -> grade. On top: on-screen text, the infection graph, the years
// counter and the Instagram end card (picture, name, handle, follow).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame, Audio, Img, staticFile, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, EffectComposer, RenderPass, EffectPass } from "postprocessing";
import "@fontsource/luckiest-guy";
import "@fontsource/nunito/900.css";
import "@fontsource/nunito/700.css";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, layersAt, dofAt, TEXT, BEAT, F, pop, smooth, clamp01, SHOTS, END_CARD, END_ID, GRAPH, YEARS } from "./story";
import { useAnatomy } from "./anatomy";

export const CHARNLEY_FRAMES = TOTAL;

type PostToggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean; text: boolean; audio: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, bloom: true, grade: true, text: true, audio: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number; sk: THREE.Group }> = ({ id, sk }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl, size } = useThree();
  const world = useMemo(() => new World(sk), [sk]);
  const on = useMemo(toggles, []);
  const cam = camera as THREE.PerspectiveCamera;
  gl.localClippingEnabled = true;
  (globalThis as { __dbg?: boolean }).__dbg = !!(getInputProps() as { debug?: boolean }).debug;
  const fx = useMemo(() => {
    const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
    const grade = new GradeEffect(GRADES.day, GRADE_STRENGTH.day);
    const comp = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    comp.addPass(new RenderPass(scene, cam));
    const ink = new InkPass(scene, cam);
    if (on.ink) comp.addPass(ink);
    if (on.lens) { comp.addPass(new EffectPass(cam, lens.pre)); comp.addPass(new EffectPass(cam, lens.main)); }
    const last = [on.bloom ? makeBloom() : null, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), on.grade ? grade : null].filter(Boolean) as never[];
    comp.addPass(new EffectPass(cam, ...last));
    return { comp, lens, grade, ink };
  }, [gl, scene, cam, on]);
  useEffect(() => fx.comp.setSize(size.width, size.height), [fx, size]);
  useEffect(() => () => { fx.ink.dispose(); fx.comp.dispose(); }, [fx]);
  useFrame(() => fx.comp.render(), 1);
  const target = world.update(id, f, cam, scene);
  noInkFallback(world.root);
  const d = dofAt(id, f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const lt = SHOTS[id - 1].light;
  gradeFor(fx.grade, lt === "golden" || lt === "warm" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number; sk: THREE.Group }> = ({ id, alpha, sk }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0, preserveDrawingBuffer: true }}
      camera={{ fov: 40, near: 0.1, far: 1600 }}>
      <Inner id={id} sk={sk} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// ---------------- on-screen text ----------------
const INKC = "#241726";
const TextLayer: React.FC<{ f: number }> = ({ f }) => {
  const cue = TEXT.find((c) => f >= c.a && f < c.b);
  if (!cue) return null;
  const out = 1 - smooth((f - (cue.b - 7)) / 7);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, opacity: out }}>
      {cue.lines.map((l, i) => {
        if (f < l.at) return null;
        const u = (f - l.at) / 8, s = pop(u), y = (1 - clamp01(u * 1.4)) * 26;
        const size = l.stamp ? 170 : l.small ? 54 : l.t.length > 20 ? 64 : l.t.length > 15 ? 76 : 92;
        const sc = l.stamp ? 1 + 1.6 * (1 - clamp01(u * 1.6)) : s;
        return (
          <div key={i} style={{
            fontFamily: "'Luckiest Guy'", fontSize: size, lineHeight: 1.1, letterSpacing: 2, color: l.col ?? (l.accent ? "#ffd23f" : "#ffffff"),
            WebkitTextStroke: `${size * 0.16}px ${INKC}`, paintOrder: "stroke fill", textAlign: "center", marginTop: l.stamp ? 40 : 0,
            transform: `translateY(${l.stamp ? 0 : y}px) scale(${sc}) rotate(${l.stamp ? -8 : 0}deg)`, opacity: clamp01(u * 3), filter: "drop-shadow(0 8px 0 rgba(36,23,38,0.55))",
            padding: "0 40px", maxWidth: 1040,
          }}>{l.t}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- infection graph: a falling line, no numbers ----------------
const Graph: React.FC<{ f: number }> = ({ f }) => {
  if (f < GRAPH.a || f >= GRAPH.b) return null;
  const inA = pop((f - GRAPH.a) / 10), out = 1 - smooth((f - (GRAPH.b - 8)) / 8), k = smooth((f - GRAPH.drop) / 30);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) { const x = i / 40, d = smooth((x - 0.25) / 0.45); if (x <= 0.25 + 0.75 * k) pts.push([60 + x * 660, 90 + d * 300 + 10 * Math.sin(i * 1.3) * (1 - d)]); }
  const last = pts[pts.length - 1];
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 260, opacity: out }}>
      <div style={{ fontFamily: "'Luckiest Guy'", fontSize: 92, color: "#ffffff", WebkitTextStroke: `15px ${INKC}`, paintOrder: "stroke fill", transform: `scale(${inA})`,
        filter: "drop-shadow(0 8px 0 rgba(36,23,38,0.55))", letterSpacing: 2 }}>INFECTION <span style={{ color: "#5ee07a" }}>↓</span></div>
      <svg width={780} height={480} viewBox="0 0 780 480" style={{ marginTop: 20, transform: `scale(${inA})` }}>
        <rect x={20} y={20} width={740} height={440} rx={30} fill="rgba(20,19,31,0.72)" stroke={INKC} strokeWidth={8} />
        <line x1={60} y1={420} x2={730} y2={420} stroke="#c9c4dc" strokeWidth={6} /><line x1={60} y1={60} x2={60} y2={420} stroke="#c9c4dc" strokeWidth={6} />
        <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={k < 0.98 ? "#ff5a4a" : "#5ee07a"} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        {last && <circle cx={last[0]} cy={last[1]} r={16} fill="#ffd23f" stroke={INKC} strokeWidth={5} />}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- years counter: 10 -> 20 -> 25 saal ----------------
const Years: React.FC<{ f: number }> = ({ f }) => {
  if (f < YEARS.a || f >= YEARS.b) return null;
  const out = 1 - smooth((f - (YEARS.b - 8)) / 8), inA = pop((f - YEARS.a) / 10);
  const cur = [...YEARS.steps].reverse().find(([at]) => f >= at);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, opacity: out }}>
      <div style={{ fontFamily: "'Luckiest Guy'", fontSize: 72, color: "#ffffff", WebkitTextStroke: `12px ${INKC}`, paintOrder: "stroke fill", transform: `scale(${inA})`,
        filter: "drop-shadow(0 8px 0 rgba(36,23,38,0.55))", letterSpacing: 2 }}>CHARNLEY HIPS</div>
      {cur && <div key={cur[1]} style={{ fontFamily: "'Luckiest Guy'", fontSize: 230, lineHeight: 1, color: cur[1] === "25" ? "#5ee07a" : "#ffd23f", WebkitTextStroke: `28px ${INKC}`,
        paintOrder: "stroke fill", filter: "drop-shadow(0 10px 0 rgba(36,23,38,0.55))", transform: `scale(${pop((f - cur[0]) / 9)})` }}>{cur[1]}</div>}
      <div style={{ fontFamily: "'Luckiest Guy'", fontSize: 72, color: "#ffffff", WebkitTextStroke: `12px ${INKC}`, paintOrder: "stroke fill", opacity: clamp01((f - YEARS.steps[0][0]) / 8),
        filter: "drop-shadow(0 8px 0 rgba(36,23,38,0.55))" }}>SAAL BAAD BHI CHAL RAHE</div>
    </AbsoluteFill>
  );
};

// ---------------- end card: Instagram profile + follow ----------------
const IG = "linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)";
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < END_CARD - 8) return null;
  const bgA = smooth((f - (END_CARD - 8)) / 16);
  const at = (fs: number) => pop((f - fs) / 10);
  const fade = (fs: number) => clamp01((f - fs) / 6);
  const click = f >= BEAT.click, press = f >= BEAT.click - 3 && f < BEAT.click + 3 ? 0.92 : 1;
  const cu = smooth((f - (BEAT.click - 28)) / 24), cx = interpolate(cu, [0, 1], [900, 640]), cy = interpolate(cu, [0, 1], [1780, 1340]);
  const ringSpin = (f - END_CARD) * 1.2;
  const txt = (size: number, weight = 900): React.CSSProperties => ({ fontFamily: "'Nunito'", fontWeight: weight, fontSize: size, color: "#ffffff", textAlign: "center" });
  return (
    <AbsoluteFill style={{ opacity: bgA }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 30%, #3b3550 0%, #1b1a2c 55%, #0e0d18 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 80% 20%, rgba(214,160,70,0.28), rgba(0,0,0,0) 70%)" }} />
      <AbsoluteFill style={{ alignItems: "center", top: 380 }}>
        {/* profile picture in an Instagram story ring */}
        <div style={{ transform: `scale(${at(END_CARD + F(0.2))})`, width: 480, height: 480, borderRadius: "50%", position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: IG, transform: `rotate(${ringSpin}deg)` }} />
          <div style={{ position: "absolute", inset: 14, borderRadius: "50%", background: "#14131f" }} />
          <Img src={staticFile("jar/profile.png")} style={{ position: "absolute", inset: 28, width: 424, height: 424, borderRadius: "50%" }} />
        </div>
        <div style={{ ...txt(84), marginTop: 56, transform: `scale(${at(END_CARD + F(0.7))})` }}>Dr Imran Ali Arain</div>
        <div style={{ ...txt(54, 700), marginTop: 18, color: "#c9c4dc", opacity: fade(END_CARD + F(1.3)) }}>@imran.a.arain</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", top: 1260 }}>
        <div style={{ transform: `scale(${at(END_CARD + F(1.9)) * press})`, ...txt(58), background: click ? "#3a3a46" : "#0095f6", padding: "26px 80px", borderRadius: 26,
          boxShadow: click ? "none" : "0 10px 30px rgba(0,149,246,0.45)", display: "flex", alignItems: "center", gap: 20 }}>
          {click ? <><span>Following</span><span style={{ fontSize: 50 }}>✓</span></> : <span>Follow @imran.a.arain</span>}
        </div>
      </AbsoluteFill>
      {f >= BEAT.click - 28 && (
        <svg width="120" height="140" viewBox="0 0 60 70" style={{ position: "absolute", left: cx, top: cy, transform: `scale(${press})` }}>
          <path d="M18,4 C22,4 24,7 24,10 L24,30 L28,30 C28,26 36,26 36,31 C37,27 45,28 45,33 C46,30 54,31 54,37 L54,50 C54,60 46,66 36,66 L28,66 C20,66 16,60 12,54 L4,40 C2,36 7,32 11,36 L14,40 L14,10 C14,7 15,4 18,4 Z"
            fill="#ffffff" stroke={INKC} strokeWidth="4" strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

// the hip model loads OUTSIDE the canvases (they only redraw on frame changes)
export const CharnleyReel: React.FC = () => {
  const f = useCurrentFrame();
  const on = toggles();
  const A = useAnatomy("skeleton");
  const layers = layersAt(f).filter((l) => l.id !== END_ID);
  return (
    <AbsoluteFill style={{ background: "#14131f" }}>
      {A && f < END_CARD + 10 && layers.map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} sk={A.skeleton} />)}
      {on.text && <TextLayer f={f} />}
      {on.text && <Graph f={f} />}
      {on.text && <Years f={f} />}
      {on.text && <EndCard f={f} />}
      {on.audio && <Audio src={staticFile("charnley/mix.wav")} />}
    </AbsoluteFill>
  );
};
