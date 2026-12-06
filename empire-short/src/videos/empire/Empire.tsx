// "One Empire. Five Conflicts." (Universal Chronicle) in the flat-characters-in-a-3D-toon-world style.
// One three.js world (world.ts) posed per frame from the timeline (story.ts). Post chain as the bridge short:
// InkPass -> lens blur pre + main -> bloom (emissive only) -> NEUTRAL tone map -> grade, MSAA 4. Every pixel-sized
// parameter is specified at 1080x1920 and scaled with the output size. On top: the script's on-screen text and
// the subscribe end card (HTML, so the type stays crisp at any scale).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame, Audio, Img, staticFile, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, EffectComposer, RenderPass, EffectPass } from "postprocessing";
import "@fontsource/luckiest-guy";
import "@fontsource/nunito/900.css";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASH_AT, layersAt, dofAt, TEXT, BEAT, F, pop, smooth, clamp01, FPS } from "./story";

export const EMPIRE_FRAMES = TOTAL;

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
  // postprocessing composer driven by hand (the R3F wrapper draws nothing under Remotion's frame stepping here):
  // world -> ink -> lens pre -> lens main -> [bloom + NEUTRAL tone map + grade], MSAA 4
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
  gradeFor(fx.grade, "day");
  return <primitive object={world.root} dispose={null} />;
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0, preserveDrawingBuffer: true }}
      camera={{ fov: 40, near: 0.3, far: 1400 }}>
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
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 230, opacity: out }}>
      {cue.lines.map((l, i) => {
        if (f < l.at) return null;
        const u = (f - l.at) / 8, s = pop(u), y = (1 - clamp01(u * 1.4)) * 26;
        const size = l.t.length > 16 ? 70 : 92;
        return (
          <div key={i} style={{
            fontFamily: "'Luckiest Guy'", fontSize: size, lineHeight: 1.08, letterSpacing: 2, color: l.accent ? "#ffd23f" : "#ffffff",
            WebkitTextStroke: `${size * 0.16}px ${INKC}`, paintOrder: "stroke fill", textAlign: "center",
            transform: `translateY(${y}px) scale(${s})`, opacity: clamp01(u * 3), filter: "drop-shadow(0 8px 0 rgba(36,23,38,0.55))",
            padding: "0 40px", maxWidth: 1000,
          }}>{l.t}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- end card: Universal Chronicle + subscribe ----------------
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < BEAT.cta) return null;
  const a = pop((f - BEAT.cta) / 10), b = pop((f - BEAT.sub) / 10), out = 1 - smooth((f - (TOTAL - 16)) / 14);
  const click = f >= BEAT.click, press = f >= BEAT.click - 3 && f < BEAT.click + 3 ? 0.92 : 1;
  // cursor hand glides in to the button and clicks
  const cu = smooth((f - (BEAT.click - 26)) / 22), cx = interpolate(cu, [0, 1], [880, 640]), cy = interpolate(cu, [0, 1], [1700, 1300]);
  const bell = click ? Math.sin((f - BEAT.click) * 0.9) * 18 * Math.max(0, 1 - (f - BEAT.click) / 24) : 0;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: `rgba(20,14,30,${0.35 * smooth((f - BEAT.cta) / 10)})` }} />
      <AbsoluteFill style={{ alignItems: "center", top: 560 }}>
        <div style={{ transform: `scale(${a})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 560, height: 560, borderRadius: "50%", overflow: "hidden", border: `10px solid ${INKC}`, boxShadow: `0 12px 0 rgba(36,23,38,0.55)`,
            transform: `rotate(${(1 - smooth((f - BEAT.cta) / 16)) * -12}deg)` }}>
            <Img src={staticFile("empire/logo.jpg")} style={{ width: "112%", height: "112%", marginLeft: "-6%", marginTop: "-6%" }} />
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", top: 1200 }}>
        <div style={{ transform: `scale(${b * press})`, display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ background: click ? "#7d7d86" : "#e1262d", color: "#fff", fontFamily: "'Nunito'", fontWeight: 900, fontSize: 64, padding: "22px 54px", borderRadius: 60,
            border: `8px solid ${INKC}`, boxShadow: `0 10px 0 ${INKC}`, letterSpacing: 2 }}>{click ? "SUBSCRIBED" : "SUBSCRIBE"}</div>
          <svg width="96" height="96" viewBox="-50 -50 100 100" style={{ transform: `rotate(${bell}deg)` }}>
            <path d="M-28,18 L-28,-4 C-28,-24 -16,-36 0,-36 C16,-36 28,-24 28,-4 L28,18 L36,26 L-36,26 Z" fill="#ffd23f" stroke={INKC} strokeWidth="7" strokeLinejoin="round" />
            <circle cx="0" cy="34" r="8" fill="#ffd23f" stroke={INKC} strokeWidth="6" />
          </svg>
        </div>
      </AbsoluteFill>
      {f >= BEAT.click - 26 && (
        <svg width="120" height="140" viewBox="0 0 60 70" style={{ position: "absolute", left: cx, top: cy, transform: `scale(${press})` }}>
          <path d="M18,4 C22,4 24,7 24,10 L24,30 L28,30 C28,26 36,26 36,31 C37,27 45,28 45,33 C46,30 54,31 54,37 L54,50 C54,60 46,66 36,66 L28,66 C20,66 16,60 12,54 L4,40 C2,36 7,32 11,36 L14,40 L14,10 C14,7 15,4 18,4 Z"
            fill="#ffffff" stroke={INKC} strokeWidth="4" strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const EmpireShort: React.FC = () => {
  const f = useCurrentFrame();
  const on = toggles();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#b8d0ec" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {on.text && <TextLayer f={f} />}
      {on.text && <EndCard f={f} />}
      {on.audio && <Audio src={staticFile("empire/mix.wav")} />}
    </AbsoluteFill>
  );
};
export { F };
