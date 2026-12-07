// BoneLab: test bench for the anatomy kit (anatomy.ts) in the series look (two-tone + ink + grade).
// One view per frame: 0 skeleton, 1 displaced femur fracture, 2 femoral nail (cutaway), 3 knee ligaments (ACL red),
// 4 total hip replacement (cutaway), 5 tibia plate + screws. Render: COMP=BoneLab node scripts/stills.mjs out/bones/v 0,1,2,3,4,5 0.5
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, EffectComposer, RenderPass, EffectPass } from "postprocessing";
import { InkPass } from "./ink";
import { GradeEffect, GRADES } from "./grade";
import { LIGHTS, LOOK } from "./lights";
import { TONE, untone } from "./shade";
import { useAnatomy, pickBones, findBone, fracture, setColour, boneAxis, cutaway, nailInBone, hipInBone, plateOnBone } from "./anatomy";

export const BONELAB_FRAMES = 6;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

type View = { root: THREE.Group; cam: { pos: THREE.Vector3; look: THREE.Vector3; fov: number } };

const buildViews = (sk: THREE.Group, knee: THREE.Group): View[] => {
  const views: View[] = [];
  // 0: full skeleton, three-quarter
  { const r = pickBones(sk, [/./]); r.rotation.y = -0.35; views.push({ root: r, cam: { pos: V(0.55, 1.0, 2.75), look: V(0, 0.9, 0), fov: 40 } }); }
  // 1: right lower limb, femur shaft fracture, displaced
  {
    const r = pickBones(sk, ["Hip bone.r", "Femur.r", "Patella.r", "Tibia.r", "Fibula.r", "Sacrum"]);
    const fem = findBone(r, "Femur.r")!, ax = boneAxis(fem), mid = ax.at(0.5);
    const f = fracture(fem, mid.y, { tilt: 0.45, shift: -0.03, angle: -0.18, shorten: -0.012 }); r.add(f.group); f.displace(1);
    views.push({ root: r, cam: { pos: mid.clone().add(V(-0.12, 0.02, 0.7)), look: mid.clone().add(V(0, 0.02, 0)), fov: 40 } });
  }
  // 2: femoral nail, femur cut open at the front
  {
    const r = pickBones(sk, ["Hip bone.r", "Femur.r", "Tibia.r", "Fibula.r"]);
    const fem = findBone(r, "Femur.r")!, ax = boneAxis(fem); cutaway(fem, V(0, 0, 1), ax.at(0.5));
    const nail = nailInBone(ax, 0.03, 0.9); r.add(nail.group);
    const mid = ax.at(0.5);
    views.push({ root: r, cam: { pos: mid.clone().add(V(-0.05, 0.0, 0.72)), look: mid, fov: 42 } });
  }
  // 3: right knee, front view, patella removed, ligaments; ACL red
  {
    const r = pickBones(sk, ["Femur.r", "Tibia.r", "Fibula.r"]);
    const soft = pickBones(knee, [/(cruciate|meniscus|collateral)/i]);
    soft.children.slice().forEach((o) => { if (!/\.r$/.test(o.name)) soft.remove(o); });
    r.add(soft);
    const acl = findBone(soft, "Anterior cruciate ligament.r"); if (acl) setColour(acl, "#e2453c");
    const tib = findBone(r, "Tibia.r")!, kc = boneAxis(tib).at(0.02).add(V(0, 0.01, 0));
    views.push({ root: r, cam: { pos: kc.clone().add(V(-0.06, 0.04, 0.36)), look: kc, fov: 36 } });
  }
  // 4: total hip replacement, cut open at the front
  {
    const r = pickBones(sk, ["Hip bone.r", "Femur.r", "Sacrum"]);
    const fem = findBone(r, "Femur.r")!, hip = findBone(r, "Hip bone.r")!, ax = boneAxis(fem);
    const thr = hipInBone(fem, ax, V(1, 0, 0)); // the right femur's medial side is +x
    cutaway(fem, V(0, 0, 1), thr.head, [thr.neckCut]); cutaway(hip, V(0, 0, 1), thr.head);
    r.add(thr.group);
    views.push({ root: r, cam: { pos: thr.head.clone().add(V(-0.07, -0.07, 0.5)), look: thr.head.clone().add(V(-0.04, -0.08, 0)), fov: 40 } });
  }
  // 5: tibia shaft fracture fixed with a medial plate
  {
    const r = pickBones(sk, ["Tibia.r", "Fibula.r", "Talus.r", "Calcaneus.r", "Femur.r"]);
    const tib = findBone(r, "Tibia.r")!, ax = boneAxis(tib), mid = ax.at(0.55);
    const plate = plateOnBone(tib, ax, V(1, 0, 0.5), 0.35, 0.75, 8); r.add(plate.group);
    const f = fracture(tib, mid.y, { tilt: 0.6 }); r.add(f.group); f.displace(0.15);
    views.push({ root: r, cam: { pos: mid.clone().add(V(0.3, 0.0, 0.45)), look: mid, fov: 38 } });
  }
  return views;
};

const Inner: React.FC<{ A: Record<"skeleton" | "knee_soft", THREE.Group> }> = ({ A }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  gl.localClippingEnabled = true;
  const env = useMemo(() => {
    const L = LIGHTS.clinic, K = LOOK.clinic, root = new THREE.Group();
    const hemi = new THREE.HemisphereLight(L.sky, L.ground, L.hemiI), sun = new THREE.DirectionalLight(L.sunCol, L.sunI);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = L.bias; sun.shadow.normalBias = 0.002;
    const sc = sun.shadow.camera; sc.left = sc.bottom = -1.2; sc.right = sc.top = 1.2; sc.near = 0.1; sc.far = 10;
    root.add(hemi, sun, sun.target);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    scene.background = untone("#bfd9df");
    return { root, sun };
  }, [scene]);
  const views = useMemo(() => buildViews(A.skeleton, A.knee_soft), [A]);
  const fx = useMemo(() => {
    const comp = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    comp.addPass(new RenderPass(scene, cam));
    const ink = new InkPass(scene, cam); comp.addPass(ink);
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.4, luminanceThreshold: 1.0, mipmapBlur: true });
    comp.addPass(new EffectPass(cam, bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), new GradeEffect(GRADES.day, 1)));
    return { comp, ink };
  }, [gl, scene, cam]);
  useEffect(() => fx.comp.setSize(size.width, size.height), [fx, size]);
  useFrame(() => fx.comp.render(), 1);
  const v = views[Math.min(f, views.length - 1)];
  cam.position.copy(v.cam.pos); cam.fov = v.cam.fov; cam.near = 0.01; cam.far = 50; cam.updateProjectionMatrix(); cam.lookAt(v.cam.look);
  // sun from the camera's upper left, frozen per view
  const fwd = v.cam.look.clone().sub(v.cam.pos).normalize(), right = V(-fwd.z, 0, fwd.x).normalize();
  env.sun.position.copy(v.cam.look).addScaledVector(fwd, -2).addScaledVector(right, -1.4).add(V(0, 3, 0));
  env.sun.target.position.copy(v.cam.look);
  return (<>
    <primitive object={env.root} />
    <primitive object={v.root} key={f} />
  </>);
};

// load OUTSIDE the canvas: the canvas only draws on frame changes, so models arriving later would never be drawn
export const BoneLab: React.FC = () => {
  const A = useAnatomy("skeleton", "knee_soft");
  if (!A) return null;
  return (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1920} shadows
      gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.01, far: 50 }}>
      <Inner A={A} />
    </ThreeCanvas>
  </AbsoluteFill>
  );
};
