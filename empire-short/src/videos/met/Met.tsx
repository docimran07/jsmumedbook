// "Metformin ka taaj chhin gaya?" Vox-style reel for @imran.a.arain. Every time comes from the Urdu narration
// (timing.ts, Whisper word timings). Gemini cut-outs replace the drawn stand-ins as HAVE[...] flips to true.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, delayRender, continueRender, Easing, getInputProps, spring, interpolate } from "remotion";
import "@fontsource/bebas-neue";
import "@fontsource/inter/500.css";
import "@fontsource/inter/800.css";
import "@fontsource/libre-baskerville/400.css";
import "@fontsource/libre-baskerville/700.css";
import "@fontsource/special-elite";
import { fr, FPS, CAPS, T, MET_FRAMES } from "./timing";
import { C, FONT, lin, ent, Paper, Grain, Arrive, Highlight, Type, Stamp, HandCircle, Arrow, Band, Headline } from "./kit";

export { MET_FRAMES };

// which Gemini cut-outs are in public/met/img (name.png); false = drawn stand-in
const HAVE: Record<string, boolean> = {
  rasheed: true, chai_pill: true, textbook: true, metformin_pill: true, crown: true, sglt2_pills: true,
  glp1_pen: true, heart: true, kidneys: true, scale: true, child: true, doctor: true,
};
const SC = {
  hook: [0, 20.6], old: [20.6, 34.9], change: [34.9, 49.65], sglt2: [49.65, 70.85], glp1: [70.85, 86.75],
  still: [86.75, 114.9], lesson: [114.9, 132.4], cta: [132.4, 146.5],
} as const;
type W = readonly [number, number];
const shadow = `0 24px 24px ${C.shadow}`;
const dshadow = `drop-shadow(0 18px 16px ${C.shadow})`;
const inW = (f: number, w: W) => f >= fr(w[0]) - 2 && f < fr(w[1]) + 1;
const count = (f: number, t0: number, t1: number, v: number) => v * lin(f, fr(t0), fr(t1), 0, 1, Easing.out(Easing.cubic));
const pop = (f: number, t: number) => spring({ frame: f - fr(t), fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });

const Layer: React.FC<{ f: number; w: W; children: React.ReactNode; drift?: number }> = ({ f, w, children, drift = 1 }) => {
  if (!inW(f, w)) return null;
  const k = lin(f, fr(w[0]), fr(w[1]), 0, 1, Easing.linear);
  const out = lin(f, fr(w[1]) - 7, fr(w[1]), 0, 1, Easing.in(Easing.cubic));
  return <AbsoluteFill style={{ transform: `translate(${drift * (k - 0.5) * 16}px, ${-90 * out}px) scale(${1 + 0.05 * k})`, opacity: 1 - out }}>{children}</AbsoluteFill>;
};
const Out: React.FC<{ f: number; t: number; children: React.ReactNode }> = ({ f, t, children }) => {
  const k = lin(f, fr(t) - 6, fr(t), 0, 1, Easing.in(Easing.cubic));
  if (k >= 1) return null;
  return <AbsoluteFill style={{ opacity: 1 - k, transform: `translateY(${-50 * k}px)` }}>{children}</AbsoluteFill>;
};
const From: React.FC<{ f: number; t: number; children: React.ReactNode }> = ({ f, t, children }) => (f >= fr(t) - 2 ? <>{children}</> : null);
const PaperWipe: React.FC<{ f: number; t: number; seed: number; color?: string }> = ({ f, t, seed, color = "#efe6d4" }) => {
  const s = fr(t) - 7, e = fr(t) + 7;
  if (f < s || f > e) return null;
  const x = interpolate(lin(f, s, e, 0, 1, Easing.inOut(Easing.cubic)), [0, 1], [1250, -1350]);
  return (
    <AbsoluteFill style={{ zIndex: 35, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: -200, width: 1250, height: 2400, background: color, transform: "rotate(8deg)", clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 3% 80%, 0 60%, 4% 40%, 1% 20%)", boxShadow: `-30px 0 40px ${C.shadow}` }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.25, backgroundImage: "radial-gradient(rgba(80,60,30,0.5) 1px, transparent 1.4px)", backgroundSize: `${5 + (seed % 3)}px ${5 + (seed % 3)}px` }} />
      </div>
    </AbsoluteFill>
  );
};
const Label: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 34, color = C.ink, style }) => (
  <div style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: size, color, letterSpacing: 1, textTransform: "uppercase", whiteSpace: "nowrap", ...style }}>{children}</div>
);
const Tag: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ children, bg = C.yellow, color = C.ink, size = 40, rot = -2, style }) => (
  <div style={{ position: "absolute", fontFamily: FONT.head, fontSize: size, color, background: bg, padding: "2px 16px", transform: `rotate(${rot}deg)`, boxShadow: `0 8px 12px ${C.shadow}`, whiteSpace: "nowrap", letterSpacing: 1, ...style }}>{children}</div>
);
/** a tag that pops in at t */
const PopTag: React.FC<{ f: number; t: number; x: number; y: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number; z?: number }> = ({ f, t, x, y, children, bg, color, size, rot = -2, z = 28 }) => {
  if (f < fr(t) - 1) return null;
  const k = pop(f, t);
  return <div style={{ position: "absolute", left: x, top: y, zIndex: z, transform: `scale(${interpolate(k, [0, 1], [0.4, 1])})`, opacity: Math.min(1, k * 2), transformOrigin: "left center" }}><Tag bg={bg} color={color} size={size} rot={rot} style={{ position: "relative" }}>{children}</Tag></div>;
};

// ===== drawn stand-ins =====
const Pill: React.FC<{ w: number; color?: string; edge?: string }> = ({ w, color = "#fbfbf8", edge = "#b9b4a8" }) => (
  <svg viewBox="0 0 200 110" width={w} height={(w * 110) / 200} style={{ filter: dshadow, overflow: "visible" }}>
    <ellipse cx="100" cy="55" rx="96" ry="50" fill={color} stroke={edge} strokeWidth={5} />
    <ellipse cx="80" cy="38" rx="50" ry="14" fill="rgba(255,255,255,0.75)" />
    <line x1="100" y1="12" x2="100" y2="98" stroke={edge} strokeWidth={3} opacity={0.7} />
  </svg>
);
const Crown: React.FC<{ w: number }> = ({ w }) => (
  <svg viewBox="0 0 200 140" width={w} height={(w * 140) / 200} style={{ filter: dshadow, overflow: "visible" }}>
    <path d="M 14 120 L 6 30 L 56 74 L 100 10 L 144 74 L 194 30 L 186 120 Z" fill={C.gold} stroke="#7a5a10" strokeWidth={6} strokeLinejoin="round" />
    <rect x="14" y="108" width="172" height="24" rx="4" fill="#d9a41c" stroke="#7a5a10" strokeWidth={6} />
    {[[6, 30], [100, 10], [194, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="10" fill={C.red} stroke="#7a5a10" strokeWidth={4} />)}
    {[50, 100, 150].map((x, i) => <circle key={i} cx={x} cy="120" r="7" fill={i === 1 ? C.teal : C.red} />)}
  </svg>
);
const Pen: React.FC<{ w: number }> = ({ w }) => (
  <svg viewBox="0 0 320 80" width={w} height={(w * 80) / 320} style={{ filter: dshadow, transform: "rotate(-20deg)" }}>
    <rect x="70" y="18" width="200" height="44" rx="20" fill="#f4f1ea" stroke={C.ink} strokeWidth={5} />
    <rect x="200" y="18" width="50" height="44" fill={C.purple} stroke={C.ink} strokeWidth={5} />
    <rect x="10" y="22" width="70" height="36" rx="16" fill={C.purple} stroke={C.ink} strokeWidth={5} />
    <rect x="110" y="30" width="60" height="20" rx="6" fill="#cfc6e6" stroke={C.ink} strokeWidth={3} />
    <path d="M 270 34 h 30 l 12 6 l -12 6 h -30 z" fill="#ccc" stroke={C.ink} strokeWidth={3} />
  </svg>
);
const Heart: React.FC<{ w: number }> = ({ w }) => (
  <svg viewBox="0 0 200 200" width={w} height={w} style={{ filter: dshadow }}>
    <path d="M 100 178 C 30 128 8 90 22 56 C 36 22 82 20 100 54 C 118 20 164 22 178 56 C 192 90 170 128 100 178 Z" fill="#c9545a" stroke="#5a1a1d" strokeWidth={6} />
    <path d="M 84 40 C 82 18 96 8 112 10 M 116 44 c 4 -20 18 -30 34 -26" fill="none" stroke="#5a1a1d" strokeWidth={10} strokeLinecap="round" />
    <path d="M 60 80 q 30 30 30 80 M 140 76 q -18 40 -40 60" fill="none" stroke="#8a2a30" strokeWidth={4} opacity={0.6} />
  </svg>
);
const Kidneys: React.FC<{ w: number }> = ({ w }) => (
  <svg viewBox="0 0 240 200" width={w} height={(w * 200) / 240} style={{ filter: dshadow }}>
    {[0, 1].map((i) => <g key={i} transform={i ? "translate(240 0) scale(-1 1)" : ""}>
      <path d="M 56 20 C 10 24 6 100 22 140 C 36 176 86 176 94 140 C 98 120 78 112 80 96 C 82 80 102 74 100 52 C 98 30 80 18 56 20 Z" fill="#b5545a" stroke="#4e1a1d" strokeWidth={6} />
      <path d="M 92 100 q 18 30 20 96" fill="none" stroke="#d8c27a" strokeWidth={7} />
    </g>)}
  </svg>
);
const Book: React.FC<{ w: number; f: number; t: number }> = ({ w, f, t }) => {
  const k = lin(f, fr(t), fr(t) + 16, 0, 1, Easing.out(Easing.cubic));
  return (
    <div style={{ position: "relative", width: w, height: w * 0.64, filter: dshadow }}>
      {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: i ? w / 2 : 0, top: 0, width: w / 2, height: "100%", background: "#f3e8cf", border: "3px solid #b8a37a", borderRadius: i ? "0 10px 10px 0" : "10px 0 0 10px", padding: "26px 26px", boxSizing: "border-box" }}>
        {Array.from({ length: 11 }, (_, j) => <div key={j} style={{ height: 8, background: "#cdbf9f", margin: "11px 0", width: `${92 - ((j * 13 + i * 7) % 22)}%` }} />)}
      </div>)}
      <div style={{ position: "absolute", left: w / 2 - 2, top: 0, width: 4, height: "100%", background: "#b8a37a" }} />
      <div style={{ position: "absolute", left: w * 0.06, top: w * 0.26, width: w * 0.88, padding: "6px 14px", fontFamily: FONT.serif, fontWeight: 700, fontSize: w * 0.05, color: "#2a2116", background: `linear-gradient(90deg, rgba(255,214,10,0.92) ${k * 100}%, #f3e8cf ${k * 100}%)`, boxShadow: "0 0 0 2px #f3e8cf" }}>T2DM → Start Metformin</div>
    </div>
  );
};
const Person: React.FC<{ s?: number; col?: string; kid?: boolean; coat?: boolean }> = ({ s = 1, col = "#d9ccb4", kid, coat }) => (
  <svg viewBox="-80 -170 160 340" width={160 * s} height={340 * s} style={{ overflow: "visible", filter: dshadow }}>
    <circle cx="0" cy="-122" r={kid ? 30 : 34} fill="#b98663" stroke={C.ink} strokeWidth={5} />
    {!kid && <path d="M -26 -104 q 26 26 52 0 l 0 12 q -26 22 -52 0 z" fill="#555" />}
    <path d="M -24 -146 q 24 -22 48 0 q -4 -14 -24 -16 q -20 2 -24 16 z" fill="#3b3631" />
    <path d={`M -46 -80 q 46 -18 92 0 l 10 ${kid ? 110 : 150} h -112 z`} fill={coat ? "#fbfbf8" : col} stroke={C.ink} strokeWidth={5} />
    <path d="M -50 -64 l -16 90 M 50 -64 l 16 90" stroke={C.ink} strokeWidth={11} strokeLinecap="round" />
    <path d={`M -22 ${kid ? 30 : 70} v 96 M 22 ${kid ? 30 : 70} v 96`} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
    {coat && <path d="M -18 -78 q 18 50 0 80 M 18 -78 q -18 50 0 80" fill="none" stroke="#333" strokeWidth={4} />}
  </svg>
);
const Chai: React.FC<{ w: number }> = ({ w }) => (
  <svg viewBox="0 0 260 180" width={w} height={(w * 180) / 260} style={{ filter: dshadow, overflow: "visible" }}>
    <ellipse cx="110" cy="150" rx="100" ry="22" fill="#f4f1ea" stroke={C.ink} strokeWidth={5} />
    <path d="M 50 60 h 120 l -12 80 q -48 16 -96 0 z" fill="#f4f1ea" stroke={C.ink} strokeWidth={5} />
    <ellipse cx="110" cy="60" rx="60" ry="12" fill="#c8a27a" stroke={C.ink} strokeWidth={5} />
    <path d="M 168 74 q 32 6 18 36 q -8 14 -24 12" fill="none" stroke={C.ink} strokeWidth={7} />
    <path d="M 90 40 q -10 -18 4 -32 M 120 40 q -10 -18 4 -32" fill="none" stroke="#bbb" strokeWidth={5} strokeLinecap="round" />
    <g transform="translate(196 132)"><ellipse cx="0" cy="0" rx="26" ry="14" fill="#fff" stroke="#aaa" strokeWidth={3} /></g>
  </svg>
);
const Scale: React.FC<{ w: number; k: number }> = ({ w, k }) => (
  <svg viewBox="0 0 220 200" width={w} height={(w * 200) / 220} style={{ filter: dshadow }}>
    <rect x="10" y="10" width="200" height="180" rx="30" fill="#f4f1ea" stroke={C.ink} strokeWidth={6} />
    <circle cx="110" cy="80" r="52" fill="#fff" stroke={C.ink} strokeWidth={5} />
    {Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (0.8 + 1.4 * i / 12); return <line key={i} x1={110 + 42 * Math.cos(a)} y1={80 + 42 * Math.sin(a)} x2={110 + 50 * Math.cos(a)} y2={80 + 50 * Math.sin(a)} stroke={C.ink} strokeWidth={3} />; })}
    {(() => { const a = Math.PI * (0.8 + 1.4 * (0.8 - 0.45 * k)); return <line x1={110} y1={80} x2={110 + 44 * Math.cos(a)} y2={80 + 44 * Math.sin(a)} stroke={C.red} strokeWidth={6} strokeLinecap="round" />; })()}
    <rect x="40" y="150" width="140" height="18" rx="9" fill="#ddd" />
  </svg>
);
/** a Gemini video clip in a tilted paper frame, starting at t */
const Clip: React.FC<{ f: number; t: number; src: string; x: number; y: number; w: number; rot?: number; z?: number }> = ({ f, t, src, x, y, w, rot = 3, z = 15 }) => {
  if (f < fr(t) - 1) return null;
  const e = ent(f, t, 260); const h = (w * 16) / 9;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: z, opacity: e.o, transform: `translateY(${e.y}px) rotate(${rot}deg)`, background: "#fbf7ee", padding: 12, boxShadow: shadow }}>
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
        <Sequence from={fr(t)} layout="none"><OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(0.25) contrast(1.05)" }} /></Sequence>
      </div>
    </div>
  );
};
/** Gemini cut-out if we have it, else the drawn stand-in */
const Pic: React.FC<{ name: string; w: number; fb: React.ReactNode; style?: React.CSSProperties }> = ({ name, w, fb, style }) =>
  HAVE[name] ? <Img src={staticFile(`met/img/${name}.png`)} style={{ width: w, display: "block", filter: dshadow, ...style }} /> : <div style={style}>{fb}</div>;
const Glow: React.FC<{ f: number; t: number; color: string; size: number }> = ({ f, t, color, size }) => {
  const k = lin(f, fr(t), fr(t) + 10); const pulse = 1 + 0.06 * Math.sin((f - fr(t)) / 5);
  return k > 0 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, transparent 68%)`, opacity: 0.75 * k, transform: `scale(${pulse})`, zIndex: -1 }} /> : null;
};
/** shield drawn around an organ */
const Shield: React.FC<{ f: number; t: number; size: number; color: string }> = ({ f, t, size, color }) => {
  const k = lin(f, fr(t), fr(t) + 14, 0, 1, Easing.out(Easing.cubic));
  if (k <= 0) return null;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -size / 2, marginTop: -size * 0.6, overflow: "visible", zIndex: 2 }}>
      <path d="M 50 4 L 94 18 L 90 64 Q 80 96 50 110 Q 20 96 10 64 L 6 18 Z" fill={color} fillOpacity={0.16 * k} stroke={color} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} strokeLinejoin="round" />
    </svg>
  );
};
const Podium: React.FC<{ rank: string; h: number; w: number; color: string; light: string; children?: React.ReactNode; label: string }> = ({ rank, h, w, color, light, children, label }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: h, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>{children}</div>
    <div style={{ position: "absolute", inset: 0, background: light, border: `6px solid ${color}`, boxShadow: shadow, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 10 }}>
      <div style={{ fontFamily: FONT.head, fontSize: 96, color, lineHeight: 1 }}>{rank}</div>
      <div style={{ fontFamily: FONT.head, fontSize: 40, color: C.ink, textAlign: "center", lineHeight: 1 }}>{label}</div>
    </div>
  </div>
);

// ===== scenes =====
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const tSugar = T(0, 5), tDil = T(1, 3), tGurde = T(1, 5), tRasheed = T(2, 0), t52 = T(2, 2), t10 = T(3, 1), tNashta = T(3, 5), tGoli = T(3, 8), tBest = T(4, 5);
  const tDec = T(5, 1), tAda = T(6, 0), tBadal = T(6, 6), cutA = 7.05, cutB = 16.15;
  return (
    <>
      <Band f={f} t={0.2} color="#23201d" seed={3} />
      <Out f={f} t={cutA}>
        <div style={{ position: "absolute", left: 60, top: 200, zIndex: 26 }}>{f >= fr(0.3) && <Highlight f={f} t={0.3} size={92}>Sirf sugar nahi —</Highlight>}</div>
        <div style={{ position: "absolute", left: 60, top: 320, zIndex: 26 }}>{f >= fr(tDil) && <Highlight f={f} t={tDil} size={92} color={C.tealL}>dil aur gurde bhi</Highlight>}</div>
        {/* glucometer */}
        <Arrive f={f} t={0.4} x={380} y={470} w={320} h={460} rot={-3} z={14} dist={260}>
          <div style={{ position: "absolute", inset: 0, background: "#2b3a4a", borderRadius: 40, border: `6px solid ${C.ink}`, boxShadow: shadow }}>
            <div style={{ position: "absolute", left: 30, right: 30, top: 40, height: 180, background: "#c8e6c9", borderRadius: 14, fontFamily: FONT.head, fontSize: 120, color: "#1b3a1f", display: "flex", alignItems: "center", justifyContent: "center" }}>{Math.round(220 - count(f, tSugar, tSugar + 1.3, 100))}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", fontFamily: FONT.body, fontWeight: 800, fontSize: 26, color: "#e7eef2" }}>mg/dL</div>
            <div style={{ position: "absolute", left: 120, top: 300, width: 80, height: 80, borderRadius: "50%", background: "#4a5c6e", border: "5px solid #1a2530" }} />
          </div>
        </Arrive>
        <PopTag f={f} t={T(0, 8)} x={420} y={950} bg={C.mint}>SUGAR ✓</PopTag>
        <Arrive f={f} t={tDil - 0.1} x={90} y={500} w={240} h={360} z={15} dist={200}><div style={{ position: "relative" }}><Glow f={f} t={tDil} color={C.tealL} size={420} /><Pic name="heart" w={230} fb={<Heart w={230} />} /></div></Arrive>
        <Arrive f={f} t={tGurde - 0.1} x={730} y={560} w={300} h={260} z={15} dist={200}><div style={{ position: "relative" }}><Glow f={f} t={tGurde} color={C.tealL} size={420} /><Pic name="kidneys" w={300} fb={<Kidneys w={300} />} /></div></Arrive>
        <PopTag f={f} t={tDil + 0.2} x={110} y={890} size={44} bg="#fbf7ee">DIL ?</PopTag>
        <PopTag f={f} t={tGurde + 0.2} x={780} y={890} size={44} bg="#fbf7ee">GURDE ?</PopTag>
      </Out>
      <From f={f} t={cutA}>
        <Arrive f={f} t={tRasheed - 0.1} x={20} y={440} w={560} h={745} z={14} dist={300}>
          <div style={{ position: "relative", filter: `brightness(${1 - 0.25 * lin(f, fr(tDec), fr(tDec) + 8)})` }}>
            <Pic name="rasheed" w={560} fb={<Person s={2.2} />} />
            {/* organs glowing over the chest and the lower back */}
            <div style={{ position: "absolute", left: 300, top: 430, width: 80, height: 80 }}><Glow f={f} t={tRasheed + 0.4} color="rgba(230,57,70,0.9)" size={200} /></div>
            <div style={{ position: "absolute", left: 160, top: 600, width: 120, height: 60 }}><Glow f={f} t={tRasheed + 0.7} color="rgba(20,163,163,0.9)" size={220} /></div>
          </div>
        </Arrive>
        <Clip f={f} t={tNashta - 0.35} src="met/vid/breakfast.mp4" x={610} y={330} w={400} rot={3} />
        <PopTag f={f} t={t52} x={60} y={230} size={64} bg={C.ink} color="#fff">RASHEED SAHAB, 52</PopTag>
        {f >= fr(t10) && <div style={{ position: "absolute", left: 60, top: 330, zIndex: 27, fontFamily: FONT.head, fontSize: 110, color: C.brown, lineHeight: 1, opacity: ent(f, t10 - 0.05).o }}>{Math.round(count(f, t10, t10 + 1.0, 10))} <span style={{ fontSize: 70, color: C.ink }}>SAAL SE ROZ</span></div>}
        <Arrive f={f} t={tNashta - 0.15} x={600} y={950} w={430} h={220} rot={-3} z={20} dist={220}><Pic name="chai_pill" w={430} fb={<Chai w={380} />} /></Arrive>
        <PopTag f={f} t={tGoli} x={650} y={900} size={48} bg="#fbf7ee" rot={3} z={30}>METFORMIN 💊</PopTag>
        <PopTag f={f} t={tBest} x={300} y={1100} size={60} rot={-4} z={31}>SAB SE BEHTAR?</PopTag>
      </From>
      <From f={f} t={cutB}>
        <Arrive f={f} t={tDec - 0.1} x={680} y={240} w={330} h={380} rot={6} z={30} dist={300}>
          <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", border: `5px solid ${C.ink}`, borderRadius: 12, boxShadow: shadow, overflow: "hidden" }}>
            <div style={{ height: 110, background: C.navy, color: "#fff", fontFamily: FONT.head, fontSize: 80, textAlign: "center", lineHeight: 1.4 }}>DEC</div>
            <div style={{ fontFamily: FONT.head, fontSize: 170, textAlign: "center", lineHeight: 1.2 }}>2026</div>
          </div>
        </Arrive>
        <Stamp f={f} t={tAda} text="ADA 2027" size={140} rot={-9} color={C.navy} style={{ left: 170, top: 640, zIndex: 32 }} />
        <PopTag f={f} t={tBadal} x={250} y={900} size={70} bg={C.red} color="#fff" rot={-3}>KAHANI BADAL GAYI</PopTag>
      </From>
    </>
  );
};

const OldRule: React.FC<{ f: number }> = ({ f }) => {
  const tCollege = T(7, 3), tRule = T(8, 0), tSasti = T(9, 1), tSafe = T(9, 3), tTested = T(9, 6), tKing = T(10, 6), cut = 31.7;
  const yr = Math.round(lin(f, fr(20.8), fr(24.3), 1960, 2026, Easing.inOut(Easing.quad)));
  const crownY = interpolate(pop(f, tKing), [0, 1], [-420, 0]);
  return (
    <>
      <Band f={f} t={20.7} color="#23201d" seed={5} />
      <Headline f={f} t={20.8} text="The old golden rule" size={104} y={195} />
      <Out f={f} t={cut}>
        <div style={{ position: "absolute", left: 60, top: 320, zIndex: 20, fontFamily: FONT.head, fontSize: 64, color: "#9c8f7a", opacity: ent(f, 20.9).o * (1 - lin(f, fr(24.4), fr(24.8))) }}>{yr} …</div>
        <Arrive f={f} t={tCollege - 0.2} x={90} y={400} w={900} h={580} rot={-2} z={14} dist={320}>
          {HAVE.textbook ? <div style={{ position: "relative" }}><Img src={staticFile("met/img/textbook.png")} style={{ width: 900, filter: dshadow }} />
            <div style={{ position: "absolute", left: 100, top: 250, padding: "6px 14px", fontFamily: FONT.serif, fontWeight: 700, fontSize: 46, color: "#2a2116", background: `linear-gradient(90deg, rgba(255,214,10,0.92) ${lin(f, fr(tRule), fr(tRule) + 16) * 100}%, transparent 0)` }}>T2DM → Start Metformin</div></div>
            : <Book w={900} f={f} t={tRule} />}
        </Arrive>
        <PopTag f={f} t={tSasti} x={70} y={1010} size={56} bg={C.mint}>SASTI ✓</PopTag>
        <PopTag f={f} t={tSafe} x={350} y={1040} size={56} bg={C.mint} rot={2}>MEHFOOZ ✓</PopTag>
        <PopTag f={f} t={tTested} x={680} y={1005} size={56} bg={C.mint} rot={-3}>AAZMAYI HUI ✓</PopTag>
      </Out>
      <From f={f} t={cut}>
        <Arrive f={f} t={cut + 0.05} x={410} y={650} w={260} h={370} z={16} dist={300}><Pic name="metformin_pill" w={260} fb={<Pill w={260} />} /></Arrive>
        <Label size={44} style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 1030, zIndex: 18, opacity: ent(f, cut + 0.3).o }}>metformin</Label>
        {f >= fr(tKing) - 1 && <div style={{ position: "absolute", left: 415, top: 420 + crownY, zIndex: 20, transform: "rotate(-6deg)" }}><Pic name="crown" w={250} fb={<Crown w={250} />} /></div>}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1090, textAlign: "center", zIndex: 26 }}>{f >= fr(tKing) && <Highlight f={f} t={tKing} size={90} color={C.gold}>Dawaon ki badshah</Highlight>}</div>
      </From>
    </>
  );
};

const Change: React.FC<{ f: number }> = ({ f }) => {
  const tDoc = T(11, 1), tThird = T(12, 7), tTwo = T(13, 0), tS = T(14, 0), tG = T(14, 7), cut = 42.95;
  const fall = lin(f, fr(tThird), fr(tThird) + 20, 0, 1, Easing.in(Easing.quad));
  return (
    <>
      <Band f={f} t={35.0} color="#23201d" seed={7} />
      <Out f={f} t={cut}>
        <Arrive f={f} t={tDoc - 0.15} x={90} y={200} w={900} h={470} rot={-1.5} z={18} dist={300}>
          <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", boxShadow: shadow, padding: "28px 34px", fontFamily: FONT.serif, color: "#1d2433", boxSizing: "border-box" }}>
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 2, borderBottom: `4px double ${C.navy}`, paddingBottom: 8 }}>STANDARDS OF CARE IN DIABETES — 2027</div>
            <div style={{ fontSize: 26, marginTop: 10, color: "#5b6170" }}>Section 9 · Pharmacologic approaches to glycemic treatment</div>
            <div style={{ fontSize: 40, marginTop: 30, lineHeight: 1.45 }}>“Metformin should <span style={{ background: `linear-gradient(90deg, rgba(255,214,10,0.92) ${lin(f, fr(tThird), fr(tThird) + 14) * 100}%, transparent 0)`, padding: "0 4px", fontWeight: 700 }}>generally be considered third-line therapy</span>.”</div>
          </div>
        </Arrive>
        <Arrive f={f} t={tDoc + 0.3} x={420} y={800} w={240} h={340} z={16} dist={200}><Pic name="metformin_pill" w={240} fb={<Pill w={240} />} /></Arrive>
        {f >= fr(tDoc + 0.3) && <div style={{ position: "absolute", left: 425 + 300 * fall, top: 590 + 560 * fall, zIndex: 20, transform: `rotate(${-6 + 140 * fall}deg)`, opacity: 1 - lin(f, fr(tThird) + 16, fr(tThird) + 22) }}><Pic name="crown" w={230} fb={<Crown w={230} />} /></div>}
        <Stamp f={f} t={tThird + 0.4} text="3RD-LINE" size={110} rot={-8} color={C.brown} style={{ left: 300, top: 720, zIndex: 30 }} />
      </Out>
      <From f={f} t={cut}>
        <Headline f={f} t={cut} text="Pehle number par: do classes" size={84} y={200} />
        <div style={{ position: "absolute", left: 60, top: 1195, width: 960, height: 6, background: C.ink, zIndex: 13 }} />
        {[{ t: tS, x: 50, rank: "1", c: C.teal, l: C.tealL, label: "SGLT2i", el: <Pic name="sglt2_pills" w={250} fb={<div style={{ display: "flex", gap: 8 }}>{[0, 1, 2].map((i) => <Pill key={i} w={80} color="#7fd1cc" edge={C.teal} />)}</div>} />, h: 380 },
          { t: tG, x: 370, rank: "1", c: C.purple, l: C.purpleL, label: "GLP-1", el: <Pic name="glp1_pen" w={270} fb={<Pen w={270} />} />, h: 380 },
          { t: cut + 0.15, x: 690, rank: "3", c: C.brown, l: C.brownL, label: "METFORMIN", el: <Pic name="metformin_pill" w={110} fb={<Pill w={110} />} />, h: 200 }].map((p, i) => {
          const k = lin(f, fr(p.t) - 2, fr(p.t) + 10, 0, 1, Easing.out(Easing.back(1.4)));
          return k > 0 ? <div key={i} style={{ position: "absolute", left: p.x, top: 1195 - p.h * k, zIndex: 14 }}><Podium rank={p.rank} h={p.h * k} w={300} color={p.c} light={p.l} label={p.label}>{k > 0.6 && p.el}</Podium></div> : null;
        })}
      </From>
    </>
  );
};

const Sglt2: React.FC<{ f: number }> = ({ f }) => {
  const tTitle = T(16, 3), tEmpa = T(17, 1), tDapa = T(17, 3), tSugar = T(18, 1), tHeart = T(19, 4), tKid = T(19, 6), tProof = T(19, 10), tEarly = T(21, 4), tBefore = T(22, 3), tBachao = T(22, 8), cut = 56.95;
  return (
    <>
      <Band f={f} t={49.7} color="#23201d" seed={9} />
      <div style={{ position: "absolute", left: 60, top: 200, zIndex: 26 }}>{f >= fr(49.9) && <Highlight f={f} t={49.9} size={110} color={C.tealL}>SGLT2 inhibitors</Highlight>}</div>
      <Out f={f} t={cut}>
        <Arrive f={f} t={tTitle} x={300} y={380} w={480} h={380} z={14} dist={260}><Pic name="sglt2_pills" w={480} fb={<div style={{ display: "flex", gap: 16, flexWrap: "wrap", width: 440, justifyContent: "center", paddingTop: 80 }}>{[0, 1, 2, 3, 4].map((i) => <Pill key={i} w={130} color="#7fd1cc" edge={C.teal} />)}</div>} /></Arrive>
        <Type f={f} t={tEmpa} text={"empagliflozin"} size={56} style={{ position: "absolute", left: 90, top: 820, zIndex: 20, background: "#fbf7ee", padding: "4px 16px", boxShadow: shadow }} />
        <Type f={f} t={tDapa} text={"dapagliflozin"} size={56} style={{ position: "absolute", left: 480, top: 920, zIndex: 20, background: "#fbf7ee", padding: "4px 16px", boxShadow: shadow }} />
        <PopTag f={f} t={tSugar} x={160} y={1040} size={64} bg={C.ink} color="#fff">SIRF SUGAR NAHI…</PopTag>
      </Out>
      <From f={f} t={cut}>
        <Arrive f={f} t={tHeart - 0.15} x={130} y={420} w={280} h={420} z={14} dist={240}><div style={{ position: "relative" }}><Pic name="heart" w={270} fb={<Heart w={270} />} /><Shield f={f} t={tHeart + 0.1} size={400} color={C.teal} /></div></Arrive>
        <Arrive f={f} t={tKid - 0.15} x={600} y={460} w={380} h={320} z={14} dist={240}><div style={{ position: "relative" }}><Pic name="kidneys" w={360} fb={<Kidneys w={360} />} /><Shield f={f} t={tKid + 0.1} size={420} color={C.teal} /></div></Arrive>
        <Label size={34} style={{ position: "absolute", left: 240, top: 860, zIndex: 20, opacity: ent(f, tHeart + 0.3).o }}>dil</Label>
        <Label size={34} style={{ position: "absolute", left: 720, top: 860, zIndex: 20, opacity: ent(f, tKid + 0.3).o }}>gurde</Label>
        <Stamp f={f} t={tProof} text="TRIAL EVIDENCE" size={72} rot={-6} color={C.teal} style={{ left: 290, top: 330, zIndex: 30 }} />
        {f >= fr(tEarly) - 2 && <div style={{ position: "absolute", left: 90, top: 920, zIndex: 22, opacity: ent(f, tEarly - 0.1).o }}>
          <svg width={900} height={120} style={{ overflow: "visible" }}>
            <line x1={20} y1={60} x2={880} y2={60} stroke={C.ink} strokeWidth={6} />
            <text x={20} y={110} fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.ink}>PEHLE</text><text x={760} y={110} fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.ink}>BAAD MEIN</text>
            {(() => { const x = interpolate(lin(f, fr(tEarly), fr(tEarly) + 18, 0, 1, Easing.inOut(Easing.cubic)), [0, 1], [700, 180]); return <g transform={`translate(${x} 60)`}><circle r={26} fill={C.teal} stroke={C.ink} strokeWidth={5} /><text y={-40} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill={C.teal}>START</text></g>; })()}
          </svg>
        </div>}
        <PopTag f={f} t={tEarly + 0.2} x={560} y={870} size={56} bg={C.tealL}>JALDI SHURU</PopTag>
        <PopTag f={f} t={tBefore} x={600} y={380} size={50} bg={C.teal} color="#fff" rot={4}>EARLY PROTECTION</PopTag>
        <PopTag f={f} t={tBachao} x={560} y={1080} size={50} bg="#fbf7ee" rot={-2}>gurde kharab hone se PEHLE</PopTag>
      </From>
    </>
  );
};

const Glp1: React.FC<{ f: number }> = ({ f }) => {
  const tTitle = T(23, 3), tSema = T(25, 1), tTirz = T(25, 3), tWazan = T(26, 1), tMeta = T(27, 0), tDil = T(28, 1), tCardio = T(29, 4), tKid = T(29, 5), tMet2 = T(29, 6), tPref = T(30, 0), cut = 77.6;
  const seg = (t: number) => lin(f, fr(t), fr(t) + 12, 0, 1, Easing.out(Easing.cubic));
  const arc = (a0: number, a1: number, k: number, r = 250) => { const a = a0 + (a1 - a0) * k; const p = (x: number) => [540 + r * Math.cos(x), 700 + r * Math.sin(x)]; const [x0, y0] = p(a0), [x1, y1] = p(a); return `M ${x0} ${y0} A ${r} ${r} 0 ${a - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`; };
  const S = [{ t: tMeta, a: -Math.PI / 2, n: "METABOLIC", lx: 700, ly: 380 }, { t: tDil, a: -Math.PI / 2 + (2 * Math.PI) / 3, n: "HEART", lx: 760, ly: 980 }, { t: tKid, a: -Math.PI / 2 + (4 * Math.PI) / 3, n: "KIDNEY", lx: 80, ly: 640 }];
  return (
    <>
      <Band f={f} t={70.9} color="#23201d" seed={11} />
      <div style={{ position: "absolute", left: 60, top: 200, zIndex: 26 }}>{f >= fr(tTitle - 0.3) && <Highlight f={f} t={tTitle - 0.3} size={104} color={C.purpleL}>GLP-1 based therapies</Highlight>}</div>
      <Out f={f} t={cut}>
        <Arrive f={f} t={tTitle} x={150} y={400} w={560} h={240} z={14} dist={260}><Pic name="glp1_pen" w={560} fb={<Pen w={560} />} /></Arrive>
        <Type f={f} t={tSema} text={"semaglutide"} size={56} style={{ position: "absolute", left: 90, top: 700, zIndex: 20, background: "#fbf7ee", padding: "4px 16px", boxShadow: shadow }} />
        <Type f={f} t={tTirz} text={"tirzepatide"} size={56} style={{ position: "absolute", left: 470, top: 790, zIndex: 20, background: "#fbf7ee", padding: "4px 16px", boxShadow: shadow }} />
        <Arrive f={f} t={tWazan - 0.2} x={690} y={880} w={300} h={280} z={16} dist={200}>{HAVE.scale ? <Img src={staticFile("met/img/scale.png")} style={{ width: 300, filter: dshadow }} /> : <Scale w={300} k={lin(f, fr(tWazan), fr(tWazan) + 20)} />}</Arrive>
        <PopTag f={f} t={tWazan + 0.2} x={180} y={1010} size={64} bg={C.purple} color="#fff">WAZAN ↓</PopTag>
      </Out>
      <From f={f} t={cut}>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 14, overflow: "visible" }}>
          <circle cx={540} cy={700} r={250} fill="none" stroke="#e3dccd" strokeWidth={64} />
          {S.map((s, i) => { const k = seg(i === 2 ? tKid : s.t); return k > 0 ? <path key={i} d={arc(s.a + 0.05, s.a + (2 * Math.PI) / 3 - 0.05, k)} fill="none" stroke={[C.purple, "#9a6fd0", "#5d3b91"][i]} strokeWidth={64} /> : null; })}
        </svg>
        <div style={{ position: "absolute", left: 340, top: 600, width: 400, textAlign: "center", zIndex: 16, fontFamily: FONT.head, fontSize: 110, color: C.purple, opacity: ent(f, cut + 0.1).o }}>GLP-1</div>
        {S.map((s, i) => <PopTag key={i} f={f} t={(i === 2 ? tKid : s.t) + 0.1} x={s.lx} y={s.ly} size={50} bg="#fbf7ee">{s.n}</PopTag>)}
        {f >= fr(tDil) && <svg style={{ position: "absolute", left: 640, top: 1060, width: 360, height: 90, zIndex: 20, overflow: "visible" }}><polyline points="0,45 60,45 80,10 100,80 120,45 200,45 220,25 240,60 260,45 360,45" fill="none" stroke={C.red} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lin(f, fr(tDil), fr(tDil) + 18)} /></svg>}
        <Label size={30} style={{ position: "absolute", left: 60, top: 1150, zIndex: 20, opacity: ent(f, tCardio).o }}>cardio · kidney · metabolic</Label>
        <Stamp f={f} t={tPref} text="PREFERRED" size={96} rot={-7} color={C.purple} style={{ left: 170, top: 990, zIndex: 30 }} />
        {f < fr(tMet2) && null}
      </From>
    </>
  );
};

const Still: React.FC<{ f: number }> = ({ f }) => {
  const tQ = T(31, 1), tNahi = T(32, 0), tSugar = T(34, 3), tSafe = T(35, 1), tGuide = T(36, 0), tNot = T(38, 1), tMana = T(39, 0), tUns = T(40, 4), tFirst = T(41, 2);
  const tKids = T(42, 0), tKid1 = T(43, 2), tDarja = T(44, 3), tBahar = T(45, 3), c1 = 94.95, c2 = 105.85;
  return (
    <>
      <Band f={f} t={86.8} color="#23201d" seed={13} />
      <Out f={f} t={c1}>
        <Headline f={f} t={tQ - 0.1} text="To kya metformin khatam?" size={90} y={200} />
        <Stamp f={f} t={tNahi} text="NAHI!" size={170} rot={-8} color={C.red} style={{ left: 330, top: 330, zIndex: 30 }} />
        <div style={{ position: "absolute", left: 340, top: 975, zIndex: 14 }}>
          <div style={{ position: "relative", width: 400, height: 220 }}><Podium rank="3" h={220} w={400} color={C.brown} light={C.brownL} label="METFORMIN"><Pic name="metformin_pill" w={150} fb={<Pill w={150} />} /></Podium></div>
        </div>
        <div style={{ position: "absolute", left: 340, top: 975, zIndex: 14, transform: "translateY(-100%)" }} />
        <PopTag f={f} t={tSugar} x={70} y={620} size={56} bg={C.mint}>SUGAR ↓ ✓</PopTag>
        <PopTag f={f} t={tSafe} x={720} y={640} size={56} bg={C.mint} rot={3}>SAFE ✓</PopTag>
      </Out>
      <From f={f} t={c1}>
        <Out f={f} t={c2}>
          <Arrive f={f} t={tGuide - 0.1} x={90} y={200} w={900} h={230} rot={-1.5} z={18} dist={260}>
            <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", boxShadow: shadow, padding: "22px 30px", fontFamily: FONT.serif, fontSize: 34, lineHeight: 1.4, color: "#1d2433", boxSizing: "border-box" }}>Guideline khud kehti hai: agar SGLT2i ya GLP-1 RA…</div>
          </Arrive>
          <PopTag f={f} t={tNot} x={80} y={520} size={64} bg="#fbf7ee" rot={-3}>✗ NOT TOLERATED</PopTag>
          <PopTag f={f} t={tMana} x={300} y={650} size={64} bg="#fbf7ee" rot={2}>✗ CONTRAINDICATED</PopTag>
          <PopTag f={f} t={tUns} x={160} y={780} size={64} bg="#fbf7ee" rot={-2}>✗ UNSUITABLE</PopTag>
          <Arrive f={f} t={tFirst - 0.6} x={760} y={880} w={160} h={230} z={16} dist={200}><Pic name="metformin_pill" w={160} fb={<Pill w={160} />} /></Arrive>
          <PopTag f={f} t={tFirst} x={120} y={980} size={62} bg={C.brown} color="#fff" rot={-3}>→ METFORMIN PEHLE BHI</PopTag>
        </Out>
      </From>
      <From f={f} t={c2}>
        <Arrive f={f} t={tKids - 0.1} x={130} y={340} w={320} h={845} z={14} dist={300}><Pic name="child" w={320} fb={<Person s={1.9} kid col="#fbfbf8" />} /></Arrive>
        <PopTag f={f} t={T(42, 2)} x={560} y={400} size={56} bg="#fbf7ee">BACHON MEIN T2D</PopTag>
        <PopTag f={f} t={tKid1} x={560} y={510} size={76} bg={C.brown} color="#fff" rot={3}>ABHI BHI 1ST 💊</PopTag>
        <Label size={22} style={{ position: "absolute", left: 566, top: 610, zIndex: 20, color: "#6d6555", opacity: ent(f, tKid1 + 0.3).o }}>A1C &lt; 8.5%, bina alamaat</Label>
        <PopTag f={f} t={tDarja} x={560} y={720} size={70} bg={C.yellow} rot={-3}>SIRF DARJA BADLA</PopTag>
        <Stamp f={f} t={tBahar} text="ILAAJ SE BAHAR NAHI" size={70} rot={-7} color={C.navy} style={{ left: 450, top: 880, zIndex: 30 }} />
      </From>
    </>
  );
};

const Lesson: React.FC<{ f: number }> = ({ f }) => {
  const tMsg = T(46, 0), tNum = T(48, 2), tNotNum = T(48, 7), tBody = T(49, 2), tImp = T(50, 2), tBand = T(52, 0), tDoc = T(53, 3), cut = 123.9;
  const shrink = lin(f, fr(tNotNum), fr(tNotNum) + 16, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <>
      <Band f={f} t={115.0} color="#23201d" seed={15} />
      <div style={{ position: "absolute", left: 60, top: 200, zIndex: 26 }}>{f >= fr(tMsg) && <Highlight f={f} t={tMsg} size={104}>Asal paigham</Highlight>}</div>
      <Out f={f} t={cut}>
        {f >= fr(tNum) - 3 && <div style={{ position: "absolute", left: interpolate(shrink, [0, 1], [190, 690]), top: interpolate(shrink, [0, 1], [430, 340]), zIndex: 20, transform: `scale(${1 - 0.6 * shrink})`, transformOrigin: "left top", opacity: ent(f, tNum - 0.1).o }}>
          <div style={{ background: "#fbf7ee", border: `6px solid ${C.ink}`, padding: "10px 30px", boxShadow: shadow, fontFamily: FONT.head, fontSize: 200, lineHeight: 1, color: C.ink }}>HbA1c <span style={{ color: C.red }}>7.2%</span></div>
        </div>}
        {/* the whole body, organs lighting up */}
        {f >= fr(tBody) - 3 && <div style={{ position: "absolute", left: 300, top: 430, zIndex: 16, opacity: ent(f, tBody - 0.1).o }}>
          <svg viewBox="-120 -260 240 560" width={480} height={1120 * 0.68} style={{ overflow: "visible" }}>
            <circle cx={0} cy={-210} r={44} fill="#efe6d4" stroke={C.ink} strokeWidth={5} />
            <path d="M -70 -150 q 70 -20 140 0 l 20 200 l -30 4 l -10 -120 l 0 300 h -30 l -10 -170 l -10 170 h -30 l 0 -300 l -10 120 l -30 -4 z" fill="#efe6d4" stroke={C.ink} strokeWidth={5} />
            {[{ x: 18, y: -90, r: 30, c: C.red, t: tBody }, { x: -10, y: -40, r: 34, c: C.brown, t: tBody + 0.25 }, { x: -26, y: 10, r: 18, c: C.teal, t: tBody + 0.5 }, { x: 26, y: 10, r: 18, c: C.teal, t: tBody + 0.5 }].map((o, i) => {
              const k = lin(f, fr(o.t), fr(o.t) + 10); const p = 1 + 0.15 * Math.sin((f - fr(o.t)) / 4);
              return <g key={i} opacity={k}><circle cx={o.x} cy={o.y} r={o.r * 2.2 * p} fill={o.c} opacity={0.25} /><circle cx={o.x} cy={o.y} r={o.r} fill={o.c} stroke={C.ink} strokeWidth={3} /></g>;
            })}
          </svg>
        </div>}
        <PopTag f={f} t={tBody + 0.4} x={90} y={1000} size={60} bg={C.tealL}>POORA JISM BACHAO</PopTag>
      </Out>
      <From f={f} t={cut}>
        <PopTag f={f} t={tImp} x={60} y={360} size={60} bg="#fbf7ee" rot={-2}>⚠ ZAROORI BAAT</PopTag>
        {f >= fr(tBand) - 2 && <div style={{ position: "absolute", left: -20, top: 480, width: 1120 * lin(f, fr(tBand), fr(tBand) + 10, 0, 1, Easing.out(Easing.cubic)), height: 150, background: C.red, zIndex: 22, transform: "rotate(-2deg)", boxShadow: shadow, overflow: "hidden", display: "flex", alignItems: "center" }}>
          <div style={{ fontFamily: FONT.head, fontSize: 104, color: "#fff", whiteSpace: "nowrap", paddingLeft: 60, letterSpacing: 2 }}>DAWA KHUD BAND NA KAREIN</div>
        </div>}
        <Arrive f={f} t={tDoc - 0.6} x={40} y={790} w={600} h={380} rot={-2} z={16} dist={260}>
          {HAVE.doctor ? <Img src={staticFile("met/img/doctor.png")} style={{ width: 600, filter: dshadow }} /> : <div style={{ display: "flex", gap: 120, alignItems: "flex-end" }}><Person s={1.3} coat /><Person s={1.3} /></div>}
        </Arrive>
        <Clip f={f} t={tDoc - 0.9} src="met/vid/doctor.mp4" x={660} y={680} w={340} rot={3} />
        <PopTag f={f} t={tDoc + 0.2} x={60} y={690} size={56} bg={C.yellow} z={30}>DOCTOR KE MASHWARE SE</PopTag>
      </From>
    </>
  );
};

const Cta: React.FC<{ f: number }> = ({ f }) => {
  const tGoli = T(54, 3), tDarja = T(55, 4), tFollow = T(58, 6), tHandle = T(59, 0), cut = 136.55, tClick = 143.4;
  const click = f >= fr(tClick);
  const press = click ? 1 - 0.08 * Math.exp(-(f - fr(tClick)) / 3) : 1;
  const s = spring({ frame: f - fr(cut + 0.1), fps: FPS, config: { damping: 11, mass: 0.7, stiffness: 190 } });
  const crownMove = lin(f, fr(tDarja), fr(tDarja) + 22, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <>
      <Band f={f} t={132.5} color="#23201d" seed={17}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 62, textAlign: "center", fontFamily: FONT.body, fontWeight: 500, fontSize: 21, color: "#d8d0c0", opacity: ent(f, 132.8).o, lineHeight: 1.35 }}>Educational content. Apni dawa doctor ke mashware ke baghair na badlein.<br />Source: ADA Standards of Care in Diabetes—2027 (Diabetes Care, Section 9)</div>
      </Band>
      <Out f={f} t={cut}>
        <Arrive f={f} t={132.6} x={40} y={420} w={500} h={665} z={14} dist={260}><Pic name="rasheed" w={500} fb={<Person s={1.9} />} /></Arrive>
        <PopTag f={f} t={tGoli} x={560} y={330} size={56} bg="#fbf7ee">GOLI WAHI HAI…</PopTag>
        {/* the crown moves from the old pill to between the new classes */}
        <div style={{ position: "absolute", left: 600, top: 560, zIndex: 16, display: "flex", gap: 30, alignItems: "flex-end", opacity: ent(f, tDarja - 0.3).o }}>
          <div style={{ width: 120, height: 150, background: C.teal, border: `5px solid ${C.ink}`, borderRadius: 10, fontFamily: FONT.head, fontSize: 34, color: "#fff", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>SGLT2i</div>
          <div style={{ width: 120, height: 150, background: C.purple, border: `5px solid ${C.ink}`, borderRadius: 10, fontFamily: FONT.head, fontSize: 34, color: "#fff", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>GLP-1</div>
          <div style={{ width: 120, height: 80, background: C.brown, border: `5px solid ${C.ink}`, borderRadius: 10, fontFamily: FONT.head, fontSize: 26, color: "#fff", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>METF.</div>
        </div>
        {f >= fr(tDarja) - 10 && <div style={{ position: "absolute", left: interpolate(crownMove, [0, 1], [820, 670]), top: interpolate(crownMove, [0, 1], [580, 470]) - 80 * Math.sin(Math.PI * crownMove), zIndex: 20 }}><Pic name="crown" w={150} fb={<Crown w={150} />} /></div>}
        <PopTag f={f} t={tDarja + 0.2} x={560} y={800} size={60} bg={C.yellow} rot={-3}>…DARJA BADAL GAYA</PopTag>
      </Out>
      <From f={f} t={cut}>
        <div style={{ position: "absolute", left: 290, top: 220, width: 500, height: 500, zIndex: 14, transform: `scale(${interpolate(s, [0, 1], [1.7, 1])}) rotate(${(1 - s) * -8}deg)`, opacity: Math.min(1, s * 2), filter: `drop-shadow(0 26px 24px ${C.shadow})` }}>
          <div style={{ position: "absolute", inset: -14, borderRadius: "50%", background: C.tealL, border: `6px solid ${C.ink}` }} />
          <Img src={staticFile("met/profile.png")} style={{ position: "absolute", inset: 0, width: 500, height: 500, borderRadius: "50%" }} />
        </div>
        <Label size={30} style={{ position: "absolute", left: 0, right: 0, top: 750, textAlign: "center", zIndex: 26, opacity: ent(f, 137.0).o }}>medical guidelines · aasaan zabaan mein</Label>
        <div style={{ position: "absolute", left: 0, right: 0, top: 805, textAlign: "center", zIndex: 26 }}><Type f={f} t={tHandle - 0.2} text={"@imran.a.arain"} size={60} cps={18} /></div>
        <Arrive f={f} t={tFollow - 0.2} x={260} y={920} w={560} h={140} z={27} dist={240}>
          <div style={{ position: "absolute", inset: 0, background: click ? "#e9e2d0" : C.yellow, border: `6px solid ${C.ink}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.head, fontSize: 84, color: C.ink, transform: `scale(${press})`, boxShadow: `0 14px 0 ${C.ink}` }}>{click ? "FOLLOWING ✓" : "FOLLOW"}</div>
        </Arrive>
        <Arrow f={f} t={tFollow + 0.5} x0={990} y0={1170} x1={850} y1={1050} bend={-40} color={C.red} w={12} />
      </From>
    </>
  );
};

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS; const c = [...CAPS].reverse().find((k) => s >= k.a - 0.05 && s < k.b + 0.12);
  if (!c || s > 144.1) return null;
  const k = lin(f, fr(c.a - 0.05), fr(c.a - 0.05) + 4);
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 1418, textAlign: "center", zIndex: 40 }}>
      <span style={{ display: "inline-block", fontFamily: FONT.body, fontWeight: 800, fontSize: 50, color: "#fbf7ee", background: "rgba(26,26,26,0.88)", padding: "10px 26px", borderRadius: 8, transform: `translateY(${(1 - k) * 12}px)`, opacity: k, whiteSpace: "nowrap", textTransform: "uppercase" }}>{c.t}</span>
    </div>
  );
};

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(["60px 'Bebas Neue'", "800 40px Inter", "500 40px Inter", "40px 'Special Elite'", "700 40px 'Libre Baskerville'", "400 40px 'Libre Baskerville'"].map((x) => document.fonts.load(x))).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

export const MetReel: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  const on = { audio: true, ...(getInputProps() as { audio?: boolean }) };
  const wipes = [SC.old[0], SC.change[0], SC.sglt2[0], SC.glp1[0], SC.still[0], SC.lesson[0], SC.cta[0]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Layer f={f} w={SC.hook}><Hook f={f} /></Layer>
      <Layer f={f} w={SC.old} drift={-1}><OldRule f={f} /></Layer>
      <Layer f={f} w={SC.change}><Change f={f} /></Layer>
      <Layer f={f} w={SC.sglt2} drift={-1}><Sglt2 f={f} /></Layer>
      <Layer f={f} w={SC.glp1}><Glp1 f={f} /></Layer>
      <Layer f={f} w={SC.still} drift={-1}><Still f={f} /></Layer>
      <Layer f={f} w={SC.lesson}><Lesson f={f} /></Layer>
      {f >= fr(SC.cta[0]) - 2 && <AbsoluteFill><Cta f={f} /></AbsoluteFill>}
      {wipes.map((t, i) => <PaperWipe key={i} f={f} t={t} seed={i} color={i % 2 ? "#efe6d4" : "#e8dcc4"} />)}
      <Captions f={f} />
      <Grain f={f} />
      {on.audio && <Audio src={staticFile("met/mix.wav")} />}
    </AbsoluteFill>
  );
};
