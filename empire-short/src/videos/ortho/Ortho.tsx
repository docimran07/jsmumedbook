// "Orthopaedic Surgeons: the Real Heroes of War" Instagram reel, in the flat-characters-in-a-3D-toon-world style.
// Ten small sets (sets.ts) posed per frame from the timeline (story.ts); post chain as the jar reel
// (ink -> lens blur -> bloom -> NEUTRAL tone map -> grade). On top: the script's on-screen text, the mortality counter
// and the Instagram end card (picture, name, handle, follow).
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
import { TOTAL, layersAt, dofAt, TEXT, BEAT, F, pop, smooth, clamp01, SHOTS, END_CARD, COUNTER } from "./story";

export const ORTHO_FRAMES = TOTAL;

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

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl, size } = useThree();
  const world = useMemo(() => new World(), []);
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

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0, preserveDrawingBuffer: true }}
      camera={{ fov: 40, near: 0.1, far: 1600 }}>
      <Inner id={id} />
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
        const size = l.t.length > 15 ? 76 : 92;
        return (
          <div key={i} style={{
            fontFamily: "'Luckiest Guy'", fontSize: size, lineHeight: 1.1, letterSpacing: 2, color: l.accent ? "#ffd23f" : "#ffffff",
            WebkitTextStroke: `${size * 0.16}px ${INKC}`, paintOrder: "stroke fill", textAlign: "center",
            transform: `translateY(${y}px) scale(${s})`, opacity: clamp01(u * 3), filter: "drop-shadow(0 8px 0 rgba(36,23,38,0.55))",
            padding: "0 40px", maxWidth: 1040,
          }}>{l.t}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- mortality counter: ~80% -> ~20% ----------------
const Counter: React.FC<{ f: number }> = ({ f }) => {
  if (f < COUNTER.a || f >= COUNTER.b) return null;
  const inA = pop((f - COUNTER.a) / 10), out = 1 - smooth((f - (COUNTER.b - 8)) / 8);
  const k = smooth((f - COUNTER.from) / (COUNTER.to - COUNTER.from)), val = Math.round(80 - 60 * k), done = f >= COUNTER.to;
  const col = done ? "#5ee07a" : k > 0 ? "#ffd23f" : "#ff5a4a", punch = done ? pop((f - COUNTER.to) / 10) : 1;
  const big: React.CSSProperties = { fontFamily: "'Luckiest Guy'", color: col, WebkitTextStroke: `28px ${INKC}`, paintOrder: "stroke fill", textAlign: "center",
    filter: "drop-shadow(0 10px 0 rgba(36,23,38,0.55))", fontSize: 230, lineHeight: 1 };
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 230, opacity: out }}>
      <div style={{ fontFamily: "'Luckiest Guy'", fontSize: 80, color: "#ffffff", WebkitTextStroke: `13px ${INKC}`, paintOrder: "stroke fill", transform: `scale(${inA})`,
        filter: "drop-shadow(0 8px 0 rgba(36,23,38,0.55))", letterSpacing: 2 }}>MORTALITY</div>
      <div style={{ ...big, transform: `scale(${inA * punch})` }}>~{val}%</div>
      {f >= COUNTER.from && <div style={{ fontFamily: "'Luckiest Guy'", fontSize: 64, color: "#ffffff", WebkitTextStroke: `11px ${INKC}`, paintOrder: "stroke fill", opacity: clamp01((f - COUNTER.from) / 8) }}>
        80% <span style={{ color: "#ffd23f" }}>➜</span> 20%</div>}
    </AbsoluteFill>
  );
};

// ---------------- end card: Instagram profile + follow ----------------
const IG = "linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)";
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < END_CARD - 8) return null;
  const bgA = smooth((f - (END_CARD - 8)) / 16);
  const at = (s: number) => pop((f - F(s)) / 10);
  const fade = (s: number) => clamp01((f - F(s)) / 6);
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
        <div style={{ transform: `scale(${at(113.5)})`, width: 480, height: 480, borderRadius: "50%", position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: IG, transform: `rotate(${ringSpin}deg)` }} />
          <div style={{ position: "absolute", inset: 14, borderRadius: "50%", background: "#14131f" }} />
          <Img src={staticFile("jar/profile.png")} style={{ position: "absolute", inset: 28, width: 424, height: 424, borderRadius: "50%" }} />
        </div>
        <div style={{ ...txt(84), marginTop: 56, transform: `scale(${at(114.0)})` }}>Dr Imran Ali Arain</div>
        <div style={{ ...txt(54, 700), marginTop: 18, color: "#c9c4dc", opacity: fade(114.6) }}>@imran.a.arain</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", top: 1260 }}>
        <div style={{ transform: `scale(${at(115.2) * press})`, ...txt(58), background: click ? "#3a3a46" : "#0095f6", padding: "26px 80px", borderRadius: 26,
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

export const OrthoReel: React.FC = () => {
  const f = useCurrentFrame();
  const on = toggles();
  const layers = layersAt(f).filter((l) => l.id !== 25);
  return (
    <AbsoluteFill style={{ background: "#14131f" }}>
      {f < END_CARD + 10 && layers.map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {on.text && <TextLayer f={f} />}
      {on.text && <Counter f={f} />}
      {on.text && <EndCard f={f} />}
      {on.audio && <Audio src={staticFile("ortho/mix.wav")} />}
    </AbsoluteFill>
  );
};
