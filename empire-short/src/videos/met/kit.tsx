// Vox paper-collage kit: paper ground, entrances, cards with the red marker stroke, highlighter, typewriter, stamps,
// hand-drawn marks. Everything is code-drawn except the X-ray cut-outs (rendered from Z-Anatomy, CC BY-SA 4.0).
import React from "react";
import { AbsoluteFill, Img, staticFile, spring, interpolate, Easing } from "remotion";
import { fr, FPS } from "./timing";

export const C = { paper: "#F4EFE6", ink: "#1A1A1A", deep: "#16110D", red: "#E63946", yellow: "#FFD60A", blue: "#457B9D", green: "#0B6E4F", mint: "#8FC9A9", navy: "#1D3557", teal: "#14A3A3", tealL: "#BFE6E3", purple: "#7B4FB5", purpleL: "#DCCDF0", brown: "#8A5A3B", brownL: "#E6D2BF", gold: "#E9B824", blood: "#8E1420", film: "#121A26", shadow: "rgba(55,45,31,0.28)" };
export const FONT = { head: "'Bebas Neue', 'Arial Black', sans-serif", body: "'Inter', sans-serif", serif: "'Libre Baskerville', Georgia, serif", type: "'Special Elite', 'Courier New', monospace" };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1, ease = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: ease });

/** spring rise + opacity ramp, from second t */
export const ent = (f: number, t: number, dist = 390) => {
  const s = fr(t);
  const p = spring({ frame: f - s, fps: FPS, config: { damping: 18, mass: 0.75, stiffness: 110 } });
  const o = interpolate(f, [s, s + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return { o, y: (1 - p) * dist, p };
};
/** scene envelope: everything in a scene leaves together (lifts and fades) */
export const sceneOut = (f: number, end: number, len = 8) => {
  const k = lin(f, fr(end) - len, fr(end), 0, 1, Easing.in(Easing.cubic));
  return { opacity: 1 - k, transform: `translateY(${-60 * k}px)` };
};

export const Paper: React.FC<{ tint?: string; tintK?: number }> = ({ tint, tintK = 0 }) => (
  <>
    <AbsoluteFill style={{ backgroundColor: C.paper }} />
    <Img src={staticFile("met/paper.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover" }} />
    {tint && tintK > 0 && <AbsoluteFill style={{ backgroundColor: tint, opacity: tintK, mixBlendMode: "multiply" }} />}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(63,54,42,0.12)), radial-gradient(circle at 50% 42%, rgba(255,255,255,0.18), transparent 38%)", mixBlendMode: "soft-light" }} />
  </>
);
export const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "multiply", backgroundImage: "radial-gradient(rgba(0,0,0,0.9) 0.6px, transparent 0.8px)", backgroundSize: "3px 3px", backgroundPosition: `${(f * 7) % 3}px ${(f * 5) % 3}px`, zIndex: 50, pointerEvents: "none" }} />
);

/** torn edge clip-path, deterministic */
export const torn = (seed: number, edges: "top" | "bottom" | "both" = "top", n = 18, amp = 2.2) => {
  const r = (i: number) => { const x = Math.sin(seed * 91.7 + i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const top = Array.from({ length: n + 1 }, (_, i) => `${(i / n) * 100}% ${edges !== "bottom" ? r(i) * amp * 2 : 0}%`);
  const bot = Array.from({ length: n + 1 }, (_, i) => `${100 - (i / n) * 100}% ${edges !== "top" ? 100 - r(i + 50) * amp * 2 : 100}%`);
  return `polygon(${[...top, ...bot].join(",")})`;
};

/** a box that arrives; children positioned inside */
export const Arrive: React.FC<{ f: number; t: number; x: number; y: number; w: number; h?: number; rot?: number; z?: number; dist?: number; children: React.ReactNode; style?: React.CSSProperties }> =
  ({ f, t, x, y, w, h, rot = 0, z = 12, dist, children, style }) => {
    const e = ent(f, t, dist);
    if (e.o <= 0) return null;
    return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: z, opacity: e.o, transform: `translateY(${e.y}px) rotate(${rot}deg)`, transformOrigin: "center bottom", ...style }}>{children}</div>;
  };

/** X-ray film card with a bone cut-out */
export const XrayCard: React.FC<{ src: string; w: number; h: number; pad?: number; label?: string; boneStyle?: React.CSSProperties; children?: React.ReactNode }> = ({ src, w, h, pad = 30, label, boneStyle, children }) => (
  <div style={{ position: "relative", width: w, height: h, filter: `drop-shadow(0 28px 26px ${C.shadow})` }}>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 40%, #22324a, ${C.film} 70%)`, border: "10px solid #f6f2ea", borderRadius: 6 }} />
    <Img src={staticFile(src)} style={{ position: "absolute", left: pad, top: pad, width: w - 2 * pad, height: h - 2 * pad, objectFit: "contain", ...boneStyle }} />
    {label && <div style={{ position: "absolute", left: 26, top: 22, fontFamily: FONT.type, color: "#cfe0ee", fontSize: 26, letterSpacing: 2 }}>{label}</div>}
    {children}
  </div>
);

/** highlighter swipe behind a phrase */
export const Highlight: React.FC<{ f: number; t: number; dur?: number; children: React.ReactNode; size: number; color?: string; font?: string; ink?: string; style?: React.CSSProperties }> =
  ({ f, t, dur = 0.45, children, size, color = C.yellow, font = FONT.head, ink = C.ink, style }) => {
    const k = lin(f, fr(t), fr(t + dur), 0, 1, Easing.out(Easing.cubic));
    const o = lin(f, fr(t) - 4, fr(t) + 4);
    return (
      <span style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap", opacity: o, fontFamily: font, fontSize: size, color: ink, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: 1, padding: "0 14px", ...style }}>
        <span style={{ position: "absolute", left: 0, right: 0, top: "22%", bottom: "6%", background: color, transformOrigin: "left center", transform: `scaleX(${k}) skewX(-6deg)`, opacity: 0.92, zIndex: -1, borderRadius: 4 }} />
        {children}
      </span>
    );
  };

export const Type: React.FC<{ f: number; t: number; text: string; cps?: number; size: number; color?: string; style?: React.CSSProperties }> = ({ f, t, text, cps = 22, size, color = C.ink, style }) => {
  const n = Math.floor(Math.max(0, (f - fr(t)) / FPS) * cps);
  if (n <= 0) return null;
  const caret = n < text.length && Math.floor(f / 8) % 2 === 0;
  return <div style={{ fontFamily: FONT.type, fontSize: size, color, whiteSpace: "pre", ...style }}>{text.slice(0, n)}{caret ? "▌" : ""}</div>;
};

/** stamp: slams down, slight overshoot */
export const Stamp: React.FC<{ f: number; t: number; text: string; size: number; rot?: number; color?: string; style?: React.CSSProperties }> = ({ f, t, text, size, rot = -8, color = C.red, style }) => {
  const s = fr(t); if (f < s) return null;
  const k = spring({ frame: f - s, fps: FPS, config: { damping: 11, mass: 0.6, stiffness: 220 } });
  const sc = interpolate(k, [0, 1], [2.4, 1]);
  return (
    <div style={{ position: "absolute", fontFamily: FONT.head, fontSize: size, color, border: `${Math.round(size / 14)}px solid ${color}`, padding: `${size * 0.04}px ${size * 0.22}px`, borderRadius: 10, transform: `rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, k * 2) * 0.92, whiteSpace: "nowrap", mixBlendMode: "multiply", letterSpacing: 2, ...style }}>{text}</div>
  );
};

/** hand-drawn loop (ellipse with overshoot) drawing on */
export const HandCircle: React.FC<{ f: number; t: number; cx: number; cy: number; rx: number; ry: number; rot?: number; color?: string; w?: number; dur?: number }> = ({ f, t, cx, cy, rx, ry, rot = -8, color = C.yellow, w = 12, dur = 0.6 }) => {
  const k = lin(f, fr(t), fr(t + dur));
  if (k <= 0) return null;
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = -Math.PI * 0.6 + (i / 64) * Math.PI * 2.25; const wob = 1 + 0.05 * Math.sin(i * 0.7) + 0.06 * (i / 64);
    pts.push(`${(Math.cos(a) * rx * wob).toFixed(1)},${(Math.sin(a) * ry * wob).toFixed(1)}`);
  }
  return (
    <svg style={{ position: "absolute", left: cx - rx * 1.3, top: cy - ry * 1.3, width: rx * 2.6, height: ry * 2.6, overflow: "visible", zIndex: 22 }} viewBox={`${-rx * 1.3} ${-ry * 1.3} ${rx * 2.6} ${ry * 2.6}`}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} transform={`rotate(${rot})`} />
    </svg>
  );
};

/** hand-drawn arrow from (x0,y0) to (x1,y1), slight curve */
export const Arrow: React.FC<{ f: number; t: number; x0: number; y0: number; x1: number; y1: number; bend?: number; color?: string; w?: number; dur?: number }> = ({ f, t, x0, y0, x1, y1, bend = 40, color = C.red, w = 9, dur = 0.4 }) => {
  const k = lin(f, fr(t), fr(t + dur));
  if (k <= 0) return null;
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend / 300, my = (y0 + y1) / 2 + (x1 - x0) * bend / 300;
  const ang = Math.atan2(y1 - my, x1 - mx), L = 32;
  const head = `M ${x1 - L * Math.cos(ang - 0.45)} ${y1 - L * Math.sin(ang - 0.45)} L ${x1} ${y1} L ${x1 - L * Math.cos(ang + 0.45)} ${y1 - L * Math.sin(ang + 0.45)}`;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "visible", zIndex: 23, pointerEvents: "none" }}>
      <path d={`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      {k > 0.95 && <path d={head} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

/** foreground band (torn dark paper) that anchors the bottom of the composition, above the platform's dead zone */
export const Band: React.FC<{ f: number; t: number; top?: number; color?: string; seed?: number; children?: React.ReactNode }> = ({ f, t, top = 1215, color = "#2a2622", seed = 3, children }) => {
  const e = ent(f, t, 260);
  return (
    <div style={{ position: "absolute", left: -20, width: 1120, top, height: 175, zIndex: 24, opacity: e.o, transform: `translateY(${e.y}px) rotate(-1deg)`, filter: `drop-shadow(0 -10px 18px ${C.shadow})` }}>
      <div style={{ position: "absolute", inset: 0, background: color, clipPath: torn(seed, "both", 22, 4) }} />
      {children}
    </div>
  );
};

/** red marker stroke behind any SVG/IMG silhouette: we just draw the same svg twice, offset and red */
export const Stroked: React.FC<{ dx?: number; dy?: number; render: (red: boolean) => React.ReactNode }> = ({ dx = 22, dy = 8, render }) => (
  <>
    <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px)` }}>{render(true)}</div>
    <div style={{ position: "absolute", inset: 0 }}>{render(false)}</div>
  </>
);

export const Headline: React.FC<{ f: number; t: number; text: string; size: number; x?: number; y: number; color?: string; align?: "left" | "center"; w?: number }> = ({ f, t, text, size, x = 540, y, color = C.ink, align = "center", w = 960 }) => {
  const e = ent(f, t, 120);
  if (e.o <= 0) return null;
  return <div style={{ position: "absolute", left: align === "center" ? x - w / 2 : x, top: y, width: w, textAlign: align, fontFamily: FONT.head, fontSize: size, color, lineHeight: 1.0, textTransform: "uppercase", letterSpacing: 1, opacity: e.o, transform: `translateY(${e.y}px)`, zIndex: 26, whiteSpace: "nowrap" }}>{text}</div>;
};
