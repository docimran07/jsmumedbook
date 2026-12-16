// "UBL: Bank ya Hedge Fund?" Vox-style reel for @imran.a.arain. Every time comes from the Urdu narration
// (timing.ts, Whisper word timings). Props are code-drawn; optional Gemini cut-outs can replace them (IMG flags).
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, delayRender, continueRender, Easing, getInputProps, spring, interpolate } from "remotion";
import "@fontsource/bebas-neue";
import "@fontsource/inter/500.css";
import "@fontsource/inter/800.css";
import "@fontsource/libre-baskerville/400.css";
import "@fontsource/libre-baskerville/700.css";
import "@fontsource/special-elite";
import { fr, FPS, CAPS, T, UBL_FRAMES } from "./timing";
import { C, FONT, lin, ent, Paper, Grain, Arrive, Highlight, Type, Stamp, HandCircle, Arrow, Band, Headline, torn } from "./kit";

export { UBL_FRAMES };

// ===== scene windows (s) =====
const SC = {
  hook: [0, 14.2], setup: [14.2, 26.3], omo: [26.3, 43.95], carry: [43.95, 51.35], imf: [51.35, 64.25],
  result: [64.25, 81.1], risk: [81.1, 100.4], cta: [100.4, 113],
} as const;
type W = readonly [number, number];
const shadow = `0 24px 24px ${C.shadow}`;
const inW = (f: number, w: W) => f >= fr(w[0]) - 2 && f < fr(w[1]) + 1;

/** slow push-in + a little drift on every scene; leaves with a lift */
const Layer: React.FC<{ f: number; w: W; children: React.ReactNode; drift?: number }> = ({ f, w, children, drift = 1 }) => {
  if (!inW(f, w)) return null;
  const k = lin(f, fr(w[0]), fr(w[1]), 0, 1, Easing.linear);
  const out = lin(f, fr(w[1]) - 7, fr(w[1]), 0, 1, Easing.in(Easing.cubic));
  return <AbsoluteFill style={{ transform: `translate(${drift * (k - 0.5) * 16}px, ${-90 * out}px) scale(${1 + 0.05 * k})`, opacity: 1 - out }}>{children}</AbsoluteFill>;
};
/** fade a group out (and lift it) between two times */
const Out: React.FC<{ f: number; t: number; children: React.ReactNode; z?: number }> = ({ f, t, children, z }) => {
  const k = lin(f, fr(t) - 6, fr(t), 0, 1, Easing.in(Easing.cubic));
  if (k >= 1) return null;
  return <AbsoluteFill style={{ opacity: 1 - k, transform: `translateY(${-50 * k}px)`, zIndex: z }}>{children}</AbsoluteFill>;
};
/** a paper sheet that sweeps across between scenes */
const PaperWipe: React.FC<{ f: number; t: number; seed: number; color?: string }> = ({ f, t, seed, color = "#efe6d4" }) => {
  const s = fr(t) - 7, e = fr(t) + 7;
  if (f < s || f > e) return null;
  const k = lin(f, s, e, 0, 1, Easing.inOut(Easing.cubic));
  const x = interpolate(k, [0, 1], [1250, -1350]);
  return (
    <AbsoluteFill style={{ zIndex: 35, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: -200, width: 1250, height: 2400, background: color, transform: "rotate(8deg)", clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 3% 80%, 0 60%, 4% 40%, 1% 20%)`, boxShadow: `-30px 0 40px ${C.shadow}` }}>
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
/** number that counts up (typewriter-tick feel) */
const count = (f: number, t0: number, t1: number, v: number) => v * lin(f, fr(t0), fr(t1), 0, 1, Easing.out(Easing.cubic));

// ===== code-drawn props =====
const LOGO = { sbp: "ubl/logo/sbp.png", ubl: "ubl/logo/ubl_mark.png", ublFull: "ubl/logo/ubl.png", raftar: "ubl/logo/raftar.png" };
const Building: React.FC<{ label: string; sub?: string; color?: string; w: number; dome?: boolean; logo?: "sbp" | "ubl" }> = ({ label, sub, color = "#e9e1cf", w, dome, logo }) => (
  <div style={{ position: "relative", width: w, height: (w * 270) / 300 }}>
  <BuildingSvg label={label} sub={sub} color={color} w={w} dome={dome} />
  {logo === "sbp" && <Img src={staticFile(LOGO.sbp)} style={{ position: "absolute", left: (w * 122) / 300, top: (w * 24) / 300, width: (w * 56) / 300, height: (w * 56) / 300, background: "#fff", borderRadius: "50%" }} />}
  {logo === "ubl" && <Img src={staticFile(LOGO.ubl)} style={{ position: "absolute", left: (w * 108) / 300, top: (w * 44) / 300, width: (w * 84) / 300 }} />}
  </div>
);
const BuildingSvg: React.FC<{ label: string; sub?: string; color?: string; w: number; dome?: boolean }> = ({ label, sub, color = "#e9e1cf", w, dome }) => (
  <svg viewBox="0 0 300 270" width={w} height={(w * 270) / 300} style={{ overflow: "visible", filter: `drop-shadow(0 18px 16px ${C.shadow})` }}>
    {dome ? <path d="M 95 70 Q 150 -10 205 70 Z" fill={color} stroke={C.ink} strokeWidth={5} /> : <path d="M 20 78 L 150 10 L 280 78 Z" fill={color} stroke={C.ink} strokeWidth={5} />}
    <rect x="22" y="76" width="256" height="30" fill={color} stroke={C.ink} strokeWidth={5} />
    <text x="150" y="99" textAnchor="middle" fontFamily="Bebas Neue" fontSize={label.length > 14 ? 19 : 25} fill={C.ink} letterSpacing="1">{label}</text>
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 50} y="110" width="22" height="110" fill={color} stroke={C.ink} strokeWidth={4} />)}
    <rect x="12" y="220" width="276" height="22" fill={color} stroke={C.ink} strokeWidth={5} />
    <rect x="0" y="242" width="300" height="20" fill={color} stroke={C.ink} strokeWidth={5} />
    {sub && <text x="150" y="292" textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill={C.ink}>{sub}</text>}
  </svg>
);
const PH = { factory: "ubl/img/factory.png", dukaan: "ubl/img/dukaan.png", startup: "ubl/img/startup.png", sbp: "ubl/img/sbp_building.png", gov: "ubl/img/parliament.png", rupees: "ubl/img/rupees.png", shopkeeper: "ubl/img/shopkeeper.png", trader: "ubl/img/trader.png" };
const Inst: React.FC<{ kind: "sbp" | "gov"; w: number }> = ({ kind, w }) => {
  const H = w * 0.9, ar = kind === "sbp" ? 1029 / 1100 : 394 / 1100, ih = Math.min(H - w * 0.09, w * ar), iw = ih / ar;
  return (
    <div style={{ position: "relative", width: w, height: H }}>
      <Img src={staticFile(kind === "sbp" ? PH.sbp : PH.gov)} style={{ position: "absolute", left: (w - iw) / 2, top: H - w * 0.09 - ih, width: iw, height: ih, filter: `drop-shadow(0 14px 14px ${C.shadow})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: H - w * 0.085, textAlign: "center" }}>
        <span style={{ fontFamily: FONT.head, fontSize: Math.max(22, w * 0.085), background: kind === "sbp" ? C.green : C.ink, color: "#fff", padding: "0 12px", letterSpacing: 1, boxShadow: `0 6px 8px ${C.shadow}` }}>{kind === "sbp" ? "STATE BANK" : "GOVERNMENT"}</span>
      </div>
      {kind === "sbp" && <div style={{ position: "absolute", right: -w * 0.04, top: H - w * 0.09 - ih - w * 0.06, width: w * 0.3, height: w * 0.3, borderRadius: "50%", background: "#fff", boxShadow: `0 8px 10px ${C.shadow}`, transform: "rotate(-8deg)" }}><Img src={staticFile(LOGO.sbp)} style={{ width: "100%", height: "100%" }} /></div>}
    </div>
  );
};
const Sticker: React.FC<{ src: string; w: number; pad?: number; rot?: number; round?: boolean }> = ({ src, w, pad = 18, rot = -2, round }) => (
  <div style={{ display: "inline-block", background: "#fff", padding: pad, borderRadius: round ? "50%" : 10, transform: `rotate(${rot}deg)`, boxShadow: shadow, lineHeight: 0 }}>
    <Img src={staticFile(src)} style={{ width: w, display: "block" }} />
  </div>
);
const Note: React.FC<{ w?: number }> = ({ w = 120 }) => (
  <svg viewBox="0 0 120 62" width={w} height={(w * 62) / 120}>
    <rect x="2" y="2" width="116" height="58" rx="5" fill="#7fb38f" stroke="#1f4a33" strokeWidth={3} />
    <rect x="10" y="10" width="100" height="42" rx="3" fill="none" stroke="#1f4a33" strokeWidth={2} strokeDasharray="4 3" />
    <circle cx="86" cy="31" r="14" fill="#a9d2b4" stroke="#1f4a33" strokeWidth={2} />
    <text x="38" y="40" textAnchor="middle" fontFamily="Bebas Neue" fontSize={26} fill="#1f4a33">Rs</text>
  </svg>
);
const Factory: React.FC = () => (
  <svg viewBox="0 0 220 180" width="100%" height="100%">
    <rect x="20" y="70" width="180" height="90" fill="#d9cdb4" stroke={C.ink} strokeWidth={5} />
    <path d="M 20 70 L 60 40 L 60 70 L 100 40 L 100 70 L 140 40 L 140 70" fill="#cbbd9f" stroke={C.ink} strokeWidth={5} />
    <rect x="152" y="10" width="26" height="62" fill="#b8a88a" stroke={C.ink} strokeWidth={5} />
    {[0, 1, 2].map((i) => <rect key={i} x={40 + i * 50} y="95" width="30" height="24" fill="#8fb3c9" stroke={C.ink} strokeWidth={4} />)}
    <rect x="95" y="128" width="30" height="32" fill="#6b5a44" stroke={C.ink} strokeWidth={4} />
  </svg>
);
const Shop: React.FC = () => (
  <svg viewBox="0 0 220 180" width="100%" height="100%">
    <rect x="30" y="60" width="160" height="100" fill="#efe3c8" stroke={C.ink} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${20 + i * 36} 30 h 36 v 34 q -18 14 -36 0 z`} fill={i % 2 ? "#fbf7ee" : C.red} stroke={C.ink} strokeWidth={4} />)}
    <rect x="50" y="85" width="70" height="75" fill="#6b5a44" stroke={C.ink} strokeWidth={4} />
    <rect x="132" y="85" width="44" height="40" fill="#8fb3c9" stroke={C.ink} strokeWidth={4} />
    <text x="110" y="22" textAnchor="middle" fontFamily="Bebas Neue" fontSize={22} fill={C.ink}>DUKAAN</text>
  </svg>
);
const Startup: React.FC = () => (
  <svg viewBox="0 0 220 180" width="100%" height="100%">
    <rect x="40" y="40" width="140" height="90" rx="8" fill="#2b2f36" stroke={C.ink} strokeWidth={5} />
    <rect x="52" y="52" width="116" height="66" fill="#8fb3c9" />
    <path d="M 110 62 q 14 14 0 40 q -14 -26 0 -40 z" fill="#fbf7ee" stroke={C.ink} strokeWidth={3} />
    <path d="M 102 98 l -8 10 h 12 z M 118 98 l 8 10 h -12 z" fill={C.red} />
    <rect x="20" y="130" width="180" height="16" rx="6" fill="#c9c2b4" stroke={C.ink} strokeWidth={5} />
  </svg>
);
const Person: React.FC<{ col?: string; s?: number; sad?: boolean }> = ({ col = C.blue, s = 1, sad }) => (
  <svg viewBox="-60 -150 120 300" width={120 * s} height={300 * s} style={{ overflow: "visible" }}>
    <circle cx="0" cy="-110" r="32" fill="#c98e63" stroke={C.ink} strokeWidth={5} />
    <path d={sad ? "M -12 -96 q 12 -8 24 0" : "M -12 -100 q 12 8 24 0"} fill="none" stroke={C.ink} strokeWidth={4} />
    <circle cx="-11" cy="-116" r="3.5" fill={C.ink} /><circle cx="11" cy="-116" r="3.5" fill={C.ink} />
    <path d="M -42 -70 q 42 -16 84 0 l 8 110 h -100 z" fill={col} stroke={C.ink} strokeWidth={5} />
    <path d="M -46 -56 l -18 70 M 46 -56 l 18 70" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
    <path d="M -24 40 v 100 M 24 40 v 100" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
  </svg>
);
const Doc: React.FC<{ title: string; children?: React.ReactNode; w: number; h: number; seal?: string }> = ({ title, children, w, h, seal }) => (
  <div style={{ position: "relative", width: w, height: h, background: "#fbf7ee", boxShadow: shadow, padding: "26px 30px", fontFamily: FONT.serif, color: "#2a2116", boxSizing: "border-box" }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 2, borderBottom: "3px double #2a2116", paddingBottom: 6, textTransform: "uppercase" }}>{title}</div>
    {children}
    {seal && <div style={{ position: "absolute", right: 22, bottom: 20, width: 92, height: 92, borderRadius: "50%", border: `5px solid ${C.green}`, color: C.green, fontFamily: FONT.head, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 0.95, transform: "rotate(-12deg)" }}>{seal}</div>}
  </div>
);
const Lines: React.FC<{ n: number; w?: number }> = ({ n, w = 100 }) => (
  <div style={{ marginTop: 14 }}>{Array.from({ length: n }, (_, i) => <div key={i} style={{ height: 9, background: "#c8bfae", margin: "11px 0", width: `${w - ((i * 17) % 28)}%` }} />)}</div>
);
const Mic: React.FC = () => (
  <svg viewBox="0 0 160 240" width={150} height={225}>
    <rect x="45" y="10" width="70" height="120" rx="35" fill="#3a3f47" stroke={C.ink} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="52" x2="108" y1={35 + i * 18} y2={35 + i * 18} stroke="#6c737e" strokeWidth={4} />)}
    <path d="M 30 90 q 0 70 50 70 q 50 0 50 -70" fill="none" stroke={C.ink} strokeWidth={7} />
    <path d="M 80 160 v 50 M 45 212 h 70" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
  </svg>
);
const Pie: React.FC<{ k: number; size: number; a?: string; b?: string }> = ({ k, size, a = C.yellow, b = "#cfc6b5" }) => {
  const r = 46, ang = Math.PI * 2 * 0.5 * k, x = 50 + r * Math.sin(ang), y = 50 - r * Math.cos(ang);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ filter: `drop-shadow(0 16px 14px ${C.shadow})` }}>
      <circle cx="50" cy="50" r={r} fill={b} stroke={C.ink} strokeWidth={2.2} />
      {k > 0.001 && <path d={`M 50 50 L 50 ${50 - r} A ${r} ${r} 0 ${ang > Math.PI ? 1 : 0} 1 ${x} ${y} Z`} fill={a} stroke={C.ink} strokeWidth={2.2} />}
    </svg>
  );
};
/** quadratic bezier point */
const qb = (p0: number[], c: number[], p1: number[], t: number) => [0, 1].map((i) => (1 - t) * (1 - t) * p0[i] + 2 * (1 - t) * t * c[i] + t * t * p1[i]);
/** rupee notes flying along a curve */
const Flow: React.FC<{ f: number; t0: number; t1: number; p0: number[]; c: number[]; p1: number[]; n?: number; z?: number; w?: number }> = ({ f, t0, t1, p0, c, p1, n = 6, z = 30, w = 90 }) => (
  <>{Array.from({ length: n }, (_, i) => {
    const s = fr(t0) + i * 4, e = s + fr(t1 - t0) - n * 4;
    if (f < s || f > e + 6) return null;
    const k = lin(f, s, e, 0, 1, Easing.inOut(Easing.quad)); const [x, y] = qb(p0, c, p1, k);
    const o = lin(f, s, s + 3) * (1 - lin(f, e, e + 6));
    return <div key={i} style={{ position: "absolute", left: x - w / 2, top: y - w / 4, zIndex: z, opacity: o, transform: `rotate(${Math.sin(i * 2.1 + f * 0.15) * 14}deg)`, filter: `drop-shadow(0 6px 6px ${C.shadow})` }}><Img src={staticFile(PH.rupees)} style={{ width: w * 1.15, display: "block" }} /></div>;
  })}</>
);
const CrossOut: React.FC<{ f: number; t: number; w: number; h: number; style?: React.CSSProperties }> = ({ f, t, w, h, style }) => {
  const k1 = lin(f, fr(t), fr(t) + 5), k2 = lin(f, fr(t) + 3, fr(t) + 8);
  if (k1 <= 0) return null;
  return (
    <svg width={w} height={h} style={{ position: "absolute", overflow: "visible", zIndex: 28, ...style }}>
      <line x1={10} y1={10} x2={10 + (w - 20) * k1} y2={10 + (h - 20) * k1} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
      {k2 > 0 && <line x1={w - 10} y1={10} x2={w - 10 - (w - 20) * k2} y2={10 + (h - 20) * k2} stroke={C.red} strokeWidth={14} strokeLinecap="round" />}
    </svg>
  );
};
const Strike: React.FC<{ f: number; t: number; w: number; style?: React.CSSProperties }> = ({ f, t, w, style }) => {
  const k = lin(f, fr(t), fr(t) + 6);
  return k > 0 ? <div style={{ position: "absolute", height: 12, width: w * k, background: C.red, borderRadius: 6, transform: "rotate(-4deg)", zIndex: 29, ...style }} /> : null;
};

// ===== scenes =====
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const items = [{ t: T(0, 3), src: PH.factory, n: "FACTORY" }, { t: T(0, 5), src: PH.dukaan, n: "DUKAAN" }, { t: T(0, 7), src: PH.startup, n: "STARTUP" }];
  const tNa = T(0, 15), t130 = T(1, 5), tProfit = T(1, 10), tSal = T(2, 5), tBank = T(2, 8);
  const v = count(f, t130, T(1, 8) + 0.2, 130);
  const slide = lin(f, fr(tSal), fr(tBank) + 6, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <>
      <Band f={f} t={0.2} color="#23201d" seed={2} />
      {items.map((it, i) => (
        <Arrive key={i} f={f} t={it.t} x={40 + i * 340} y={220} w={320} h={300} rot={[-3, 2, -1.5][i]} z={12 + i} dist={240}>
          <div style={{ position: "absolute", inset: 0, filter: `brightness(${1 - 0.25 * lin(f, fr(tNa), fr(tNa) + 8)})` }}>
            <Img src={staticFile(it.src)} style={{ position: "absolute", left: 0, top: 0, width: 320, height: 250, objectFit: "contain", objectPosition: "center bottom", filter: `drop-shadow(0 14px 12px ${C.shadow})` }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 256, textAlign: "center" }}><span style={{ fontFamily: FONT.head, fontSize: 40, background: C.ink, color: "#fff", padding: "0 14px" }}>{it.n}</span></div>
          </div>
          <CrossOut f={f} t={tNa + i * 0.08} w={320} h={300} style={{ left: 0, top: 0 }} />
        </Arrive>
      ))}
      <Stamp f={f} t={tNa + 0.25} text="Rs 0 QARZ" size={92} rot={-7} style={{ left: 300, top: 440, zIndex: 31 }} />
      {f >= fr(t130) - 2 && <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", zIndex: 26, transform: `scale(${0.7 + 0.3 * ent(f, t130 - 0.05, 1).p})` }}>
        <div style={{ fontFamily: FONT.head, fontSize: 250, lineHeight: 0.9, color: C.ink }}><span style={{ fontSize: 120, verticalAlign: "top", marginRight: 10 }}>Rs</span>{Math.round(v)}<span style={{ fontSize: 120, marginLeft: 16, color: C.green }}>ARAB</span></div>
      </div>}
      <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", zIndex: 27 }}>{f >= fr(tProfit) - 3 && <Highlight f={f} t={tProfit} size={96}>Profit — 1 saal mein</Highlight>}</div>
      {f >= fr(tSal) - 4 && <>
        <div style={{ position: "absolute", left: interpolate(slide, [0, 1], [60, 660]), top: interpolate(slide, [0, 1], [960, 1060]), width: 270, height: 140, zIndex: 25, transform: `rotate(${-6 + 6 * slide}deg) scale(${1 - 0.55 * slide})`, opacity: ent(f, tSal - 0.1).o * (1 - lin(f, fr(tBank) + 4, fr(tBank) + 8)), background: "#eef3e4", border: "3px solid #8aa37f", boxShadow: shadow, padding: "12px 16px", fontFamily: FONT.type, fontSize: 22, color: "#2f4a2a" }}>
          SALARY SLIP<br /><span style={{ fontSize: 18 }}>NET PAY ........ Rs ████</span><br /><span style={{ fontSize: 18 }}>CREDIT TO: A/C ****</span>
        </div>
        <Arrive f={f} t={tSal - 0.3} x={700} y={930} w={300} h={270} z={22} dist={200}><Building label="ISI BANK MEIN?" w={300} /></Arrive>
      </>}
    </>
  );
};

const Setup: React.FC<{ f: number }> = ({ f }) => {
  const tUbl = T(3, 5), tDep = T(4, 2), tBig = T(4, 10), tLekin = T(5, 0), tDep2 = T(5, 6), tNahi = T(5, 7), tSbp = T(6, 0);
  const bars = [{ n: "UBL", h: 520, c: C.yellow }, { n: "", h: 430, c: "#cfc6b5" }, { n: "", h: 380, c: "#cfc6b5" }, { n: "", h: 330, c: "#cfc6b5" }];
  return (
    <>
      <Band f={f} t={14.3} color="#23201d" seed={5} />
      {f >= fr(tUbl) - 2 && <div style={{ position: "absolute", left: 50, top: 195, zIndex: 26, transform: `scale(${interpolate(spring({ frame: f - fr(tUbl), fps: FPS, config: { damping: 11, stiffness: 200, mass: 0.6 } }), [0, 1], [1.8, 1])})`, transformOrigin: "left center" }}>
        <Sticker src={LOGO.ublFull} w={360} rot={-3} />
      </div>}
      <Out f={f} t={tSbp}>
        <div style={{ position: "absolute", left: 500, top: 215, zIndex: 26 }}>{f >= fr(tDep) && <Highlight f={f} t={tDep} size={66}>#1 by deposits</Highlight>}</div>
        {bars.map((b, i) => {
          const k = lin(f, fr(tDep + 0.1 + i * 0.12), fr(tDep + 0.8 + i * 0.12), 0, 1, Easing.out(Easing.back(1.4)));
          return k > 0 ? <div key={i} style={{ position: "absolute", left: 90 + i * 235, top: 1180 - b.h * k, width: 190, height: b.h * k, background: b.c, border: `5px solid ${C.ink}`, zIndex: 12, boxShadow: shadow }}>
            {b.n && <div style={{ background: "#fff", margin: 12, padding: 8, borderRadius: 6 }}><Img src={staticFile(LOGO.ubl)} style={{ width: "100%", display: "block" }} /></div>}
          </div> : null;
        })}
        <Label size={26} style={{ position: "absolute", left: 330, top: 1185, zIndex: 13, opacity: ent(f, tDep + 0.6).o, color: "#6d6555" }}>other banks</Label>
        {f >= fr(tBig) && <div style={{ position: "absolute", left: 120, top: 540, zIndex: 27 }}><Stamp f={f} t={tBig} text="SAB SE BARA" size={64} rot={-8} color={C.green} style={{}} /></div>}
        <Tag style={{ left: 500, top: 330, opacity: ent(f, tLekin).o, zIndex: 28 }} size={58} bg="#fbf7ee">Growth ka asal raaz?</Tag>
        {f >= fr(tDep2) - 2 && <div style={{ position: "absolute", left: 520, top: 430, zIndex: 28 }}>
          <div style={{ fontFamily: FONT.head, fontSize: 96, color: C.ink, opacity: ent(f, tDep2 - 0.1).o }}>DEPOSITS?</div>
          <Strike f={f} t={tNahi} w={360} style={{ left: -10, top: 52 }} />
        </div>}
      </Out>
      <Arrive f={f} t={tSbp - 0.05} x={130} y={640} w={820} h={740} z={20} dist={500}>
        <Img src={staticFile(PH.sbp)} style={{ width: 820, filter: `drop-shadow(0 24px 22px ${C.shadow})` }} />
      </Arrive>
      {f >= fr(tSbp) && (() => { const k = spring({ frame: f - fr(tSbp + 0.1), fps: FPS, config: { damping: 12, mass: 0.8, stiffness: 150 } }); return (
        <div style={{ position: "absolute", left: 340, top: 520, width: 400, height: 400, zIndex: 25, transform: `rotate(${(1 - k) * -120}deg) scale(${interpolate(k, [0, 1], [0.3, 1])})`, opacity: Math.min(1, k * 2) }}>
          <div style={{ position: "absolute", inset: -16, borderRadius: "50%", background: "#fff", boxShadow: shadow }} />
          <Img src={staticFile(LOGO.sbp)} style={{ position: "absolute", inset: 0, width: 400, height: 400 }} />
        </div>); })()}
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", zIndex: 27 }}>{f >= fr(tSbp + 0.15) && <Highlight f={f} t={tSbp + 0.15} size={110} color={C.mint}>State Bank</Highlight>}</div>
    </>
  );
};

const Omo: React.FC<{ f: number }> = ({ f }) => {
  const tWeek = T(7, 1), t7 = T(7, 6), tPaisa = T(7, 10), tOmo = T(8, 1), tRate = T(9, 3), tUbl = T(10, 0), tWin = T(10, 5), tMost = T(10, 8);
  const t66 = T(11, 4), tSys = T(12, 2), tHalf = T(12, 6), cut = 33.95;
  const days = Math.floor(lin(f, fr(t7), fr(t7 + 1.0), 0, 7, Easing.linear));
  return (
    <>
      <Band f={f} t={26.35} color="#23201d" seed={7} />
      <Out f={f} t={cut}>
        <Headline f={f} t={26.5} text="Har hafte" size={110} y={195} />
        <Arrive f={f} t={26.55} x={50} y={360} w={380} h={340} z={14} dist={200}><Inst kind="sbp" w={380} /></Arrive>
        {[0, 1, 2].map((i) => <Arrive key={i} f={f} t={T(7, 4) - 0.2 + i * 0.12} x={690} y={330 + i * 150} w={300} h={140} z={14} dist={160}>
          <div style={{ transform: "scale(0.55)", transformOrigin: "left top" }}><Building label={["UBL", "BANK", "BANK"][i]} logo={i === 0 ? "ubl" : undefined} color={i === 0 ? "#fff3b8" : "#e9e1cf"} w={300} /></div>
        </Arrive>)}
        <Flow f={f} t0={tPaisa - 0.3} t1={tPaisa + 1.3} p0={[300, 520]} c={[540, 360]} p1={[780, 400]} n={5} />
        <Flow f={f} t0={tPaisa - 0.1} t1={tPaisa + 1.5} p0={[300, 540]} c={[560, 560]} p1={[780, 560]} n={4} />
        {/* 7-day strip */}
        {f >= fr(t7) - 3 && <div style={{ position: "absolute", left: 60, top: 760, zIndex: 18, opacity: ent(f, t7 - 0.1).o, display: "flex", gap: 10 }}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <div key={i} style={{ width: 88, height: 96, background: i < days ? C.yellow : "#fbf7ee", border: `4px solid ${C.ink}`, fontFamily: FONT.head, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 8px 10px ${C.shadow}` }}>{d}</div>)}
          <div style={{ fontFamily: FONT.head, fontSize: 84, marginLeft: 14, lineHeight: 1.15 }}>= 7 DIN</div>
        </div>}
        <Arrive f={f} t={tOmo - 0.15} x={70} y={900} w={720} h={290} rot={-1.5} z={26} dist={220}>
          <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", boxShadow: shadow, padding: "22px 30px", fontFamily: FONT.serif, color: "#2a2116" }}>
            <div style={{ fontSize: 64, fontWeight: 700 }}>O·M·O <span style={{ fontSize: 30, fontStyle: "italic", fontWeight: 400 }}>(n.)</span></div>
            <div style={{ fontSize: 34, marginTop: 10, lineHeight: 1.35 }}>State Bank ka <b style={{ background: C.yellow, padding: "0 6px" }}>7-din wala qarz</b><br />banks ke liye — open market operation</div>
          </div>
        </Arrive>
        <Stamp f={f} t={tRate} text="RATE ≈ 11%" size={74} rot={-9} color={C.red} style={{ left: 660, top: 960, zIndex: 30 }} />
      </Out>
      {/* the OMO window */}
      {f >= fr(cut) - 2 && <>
        <Headline f={f} t={cut} text="OMO window" size={110} y={195} />
        <Arrive f={f} t={tUbl - 0.05} x={60} y={320} w={300} h={150} z={20} dist={160}><Sticker src={LOGO.ubl} w={260} pad={14} rot={-3} /></Arrive>
        <Tag style={{ left: 420, top: 360, opacity: ent(f, tMost).o, zIndex: 21 }} size={64}>Sab se zyada use</Tag>
        <Type f={f} t={tWin} text={"weekly reverse-repo window"} size={34} style={{ position: "absolute", left: 66, top: 490, zIndex: 20 }} />
        {f >= fr(t66) - 3 && <div style={{ position: "absolute", left: 60, top: 560, zIndex: 26, opacity: ent(f, t66 - 0.1).o }}>
          <span style={{ fontFamily: FONT.head, fontSize: 170, color: C.ink, lineHeight: 1 }}>Rs {count(f, t66, t66 + 1.4, 6.6).toFixed(1)}</span>
          <span style={{ fontFamily: FONT.head, fontSize: 90, color: C.green, marginLeft: 14 }}>TRILLION</span>
          <Label size={24} style={{ color: "#6d6555", marginTop: -6 }}>reports ke mutabiq · Profit, Apr 2026</Label>
        </div>}
        {f >= fr(tSys) - 4 && <div style={{ position: "absolute", left: 300, top: 790, zIndex: 18, opacity: ent(f, tSys - 0.15).o, transform: `rotate(${(1 - ent(f, tSys - 0.15, 1).p) * -40}deg)` }}>
          <Pie k={lin(f, fr(tHalf) - 12, fr(tHalf) + 4, 0, 1, Easing.out(Easing.cubic))} size={420} />
        </div>}
        {f >= fr(tSys) && <Label size={30} style={{ position: "absolute", left: 70, top: 900, zIndex: 19, opacity: ent(f, tSys).o }}>poora system</Label>}
        {f >= fr(tHalf) && <><Tag style={{ left: 640, top: 860, zIndex: 27 }} size={88} rot={4}>≈ AADHA</Tag><Arrow f={f} t={tHalf + 0.1} x0={720} y0={960} x1={600} y1={1010} bend={-30} color={C.ink} /></>}
      </>}
    </>
  );
};

const Carry: React.FC<{ f: number }> = ({ f }) => {
  const tGov = T(13, 5), tTb = T(13, 7), tBond = T(13, 10), tSasta = T(14, 0), tMehnga = T(14, 2), tFarq = T(15, 2), tProfit = T(15, 3);
  const bar = (t: number, h: number) => lin(f, fr(t), fr(t) + 12, 0, 1, Easing.out(Easing.back(1.3))) * h;
  return (
    <>
      <Band f={f} t={44.0} color="#23201d" seed={11} />
      <Headline f={f} t={44.1} text="Phir yehi paisa…" size={96} y={195} />
      {/* flow column */}
      <Arrive f={f} t={44.15} x={70} y={310} w={260} h={230} z={14} dist={150}><Inst kind="sbp" w={260} /></Arrive>
      <Arrive f={f} t={44.3} x={70} y={600} w={260} h={230} z={14} dist={150}><Building label="UBL" logo="ubl" color="#fff3b8" w={260} /></Arrive>
      <Arrive f={f} t={tGov - 0.2} x={50} y={890} w={300} h={300} z={14} dist={150}>
        <div style={{ position: "absolute", left: 0, top: 0 }}><Doc title="T-Bill" w={210} h={250} seal={"GOVT\nPAPER"}><Lines n={4} /></Doc></div>
        <div style={{ position: "absolute", left: 90, top: 40, transform: "rotate(8deg)", opacity: ent(f, tBond).o }}><Doc title="Bond" w={210} h={250}><Lines n={4} /></Doc></div>
      </Arrive>
      <Flow f={f} t0={44.5} t1={46.2} p0={[200, 520]} c={[300, 580]} p1={[200, 640]} n={4} w={70} />
      <Flow f={f} t0={tTb - 0.2} t1={tTb + 1.4} p0={[200, 810]} c={[300, 870]} p1={[200, 930]} n={4} w={70} />
      <Tag style={{ left: 300, top: 560, opacity: ent(f, tSasta).o, zIndex: 20 }} size={46} bg={C.mint}>SASTA UTHAO</Tag>
      <Tag style={{ left: 330, top: 850, opacity: ent(f, tMehnga).o, zIndex: 20 }} size={46} rot={2}>MEHNGA LAGAO</Tag>
      {/* spread chart */}
      {f >= fr(tSasta) - 2 && <div style={{ position: "absolute", left: 640, top: 380, width: 380, height: 800, zIndex: 16 }}>
        <div style={{ position: "absolute", left: 20, bottom: 0, width: 140, height: bar(tSasta, 380), background: C.mint, border: `5px solid ${C.ink}`, boxShadow: shadow }} />
        <div style={{ position: "absolute", left: 210, bottom: 0, width: 140, height: bar(tMehnga, 560), background: C.yellow, border: `5px solid ${C.ink}`, boxShadow: shadow }} />
        <Label size={22} style={{ position: "absolute", left: 10, bottom: -36, width: 160, textAlign: "center" }}>qarz ki cost</Label>
        <Label size={22} style={{ position: "absolute", left: 200, bottom: -36, width: 160, textAlign: "center" }}>govt se kamai</Label>
        {f >= fr(tFarq) && <>
          <div style={{ position: "absolute", left: 20, bottom: 380, width: 330, height: 180 * lin(f, fr(tFarq), fr(tFarq) + 8), background: "repeating-linear-gradient(45deg, rgba(230,57,70,0.85), rgba(230,57,70,0.85) 12px, rgba(230,57,70,0.55) 12px, rgba(230,57,70,0.55) 24px)", border: `4px dashed ${C.ink}` }} />
          <Tag style={{ left: -60, top: 160, zIndex: 30, opacity: ent(f, tProfit).o }} size={76} bg={C.ink} color={C.yellow} rot={-6}>= PROFIT</Tag>
        </>}
      </div>}
      {f >= fr(tFarq) && <Label size={30} style={{ position: "absolute", left: 660, top: 330, zIndex: 20, opacity: ent(f, tFarq).o }}>beech ka farq</Label>}
    </>
  );
};

const Imf: React.FC<{ f: number }> = ({ f }) => {
  const tKyun = T(16, 0), tImf = T(17, 1), tShart = T(17, 5), tGov = T(18, 1), tSeedha = T(18, 5), tNahi = T(18, 7);
  const tGhoom = T(19, 2), tS1 = T(20, 0), tB1 = T(20, 3), tB2 = T(20, 5), tG = T(20, 7), tMargin = T(21, 4);
  const cut = 57.3;
  const sbp = [70, 640], gov = [720, 640], bank = [395, 930];
  return (
    <>
      <Band f={f} t={51.4} color="#23201d" seed={13} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", zIndex: 26 }}>{f >= fr(tKyun) - 2 && <Highlight f={f} t={tKyun} size={130} color={C.yellow}>Aisa kyun?</Highlight>}</div>
      <Out f={f} t={cut}>
        <Arrive f={f} t={tImf - 0.15} x={120} y={360} w={840} h={360} rot={-2} z={20} dist={300}>
          <Doc title="IMF Program — Conditions" w={840} h={360}>
            <div style={{ fontSize: 28, marginTop: 16, lineHeight: 1.6 }}>
              §12. Monetary financing<br />
              <span style={{ background: `linear-gradient(90deg, rgba(255,214,10,0.9) ${lin(f, fr(tShart), fr(tShart) + 12) * 100}%, transparent 0)`, padding: "0 4px", fontWeight: 700 }}>No direct government borrowing from the State Bank.</span>
            </div>
            <Lines n={3} w={90} />
          </Doc>
        </Arrive>
        <Arrive f={f} t={tGov - 0.1} x={sbp[0]} y={780} w={280} h={260} z={14} dist={160}><Inst kind="sbp" w={280} /></Arrive>
        <Arrive f={f} t={tGov} x={gov[0]} y={780} w={290} h={260} z={14} dist={160}><Inst kind="gov" w={290} /></Arrive>
        <Arrow f={f} t={tGov + 0.4} x0={710} y0={880} x1={370} y1={880} bend={0} color={C.ink} w={10} />
        <Label size={26} style={{ position: "absolute", left: 420, top: 820, zIndex: 25, opacity: ent(f, tSeedha).o }}>seedha qarz</Label>
        <CrossOut f={f} t={tNahi} w={170} h={150} style={{ left: 460, top: 810 }} />
      </Out>
      {/* the loop: SBP -> bank -> government */}
      {f >= fr(cut) - 2 && <>
        <Arrive f={f} t={cut} x={sbp[0]} y={sbp[1]} w={280} h={260} z={14} dist={0}><Inst kind="sbp" w={280} /></Arrive>
        <Arrive f={f} t={cut} x={gov[0]} y={gov[1]} w={290} h={260} z={14} dist={0}><Inst kind="gov" w={290} /></Arrive>
        <Arrive f={f} t={tB1 - 0.2} x={bank[0]} y={bank[1]} w={290} h={260} z={14} dist={200}><Building label="BANK (UBL)" logo="ubl" color="#fff3b8" w={290} /></Arrive>
        <Tag style={{ left: 340, top: 380, zIndex: 26, opacity: ent(f, tGhoom).o }} size={70} rot={-3}>Paisa ghoom kar aata hai</Tag>
        <Arrow f={f} t={tS1} x0={240} y0={910} x1={410} y1={1050} bend={-40} color={C.green} w={10} />
        <Arrow f={f} t={tB2} x0={680} y0={1050} x1={850} y1={910} bend={-40} color={C.green} w={10} />
        <Flow f={f} t0={tS1} t1={tB1 + 0.8} p0={[210, 880]} c={[220, 1080]} p1={[440, 1060]} n={4} w={70} />
        <Flow f={f} t0={tB2} t1={tG + 0.9} p0={[640, 1060]} c={[860, 1080]} p1={[860, 880]} n={4} w={70} />
        <Label size={28} style={{ position: "absolute", left: 90, top: 560, zIndex: 20, opacity: ent(f, tS1).o }}>1. State Bank</Label>
        <Label size={28} style={{ position: "absolute", left: 430, top: 880, zIndex: 20, opacity: ent(f, tB1).o }}>2. Bank</Label>
        <Label size={28} style={{ position: "absolute", left: 740, top: 560, zIndex: 20, opacity: ent(f, tG).o }}>3. Government</Label>
        {f >= fr(tMargin) - 3 && <div style={{ position: "absolute", left: 470, top: 750 + 120 * ent(f, tMargin - 0.1, 1).p, zIndex: 30, opacity: 1 - lin(f, fr(tMargin) + 14, fr(tMargin) + 18) * 0 }}>
          <div style={{ width: 130, height: 130, borderRadius: "50%", background: C.yellow, border: `6px solid ${C.ink}`, fontFamily: FONT.head, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: shadow }}>MARGIN</div>
        </div>}
      </>}
    </>
  );
};

const Result: React.FC<{ f: number }> = ({ f }) => {
  const tRes = T(22, 0), tInv = T(23, 4), t10 = T(23, 5), tLoans = T(24, 1), t14 = T(25, 1), tCarry = T(26, 3), tRaftar = T(27, 0), tHedge = T(28, 2);
  const cut = 76.3, H = 760;
  const kI = lin(f, fr(tInv), fr(t10 + 1.0), 0, 1, Easing.out(Easing.cubic)), kL = lin(f, fr(t14 - 0.3), fr(t14 + 0.8), 0, 1, Easing.out(Easing.cubic));
  return (
    <>
      <Band f={f} t={64.3} color="#23201d" seed={17} />
      <Stamp f={f} t={tRes} text="RESULT" size={96} rot={-6} color={C.ink} style={{ left: 60, top: 190, zIndex: 30 }} />
      <Out f={f} t={cut}>
        <div style={{ position: "absolute", left: 60, top: 1195, width: 960, height: 6, background: C.ink, zIndex: 15 }} />
        {kI > 0 && <div style={{ position: "absolute", left: 110, top: 1195 - H * kI, width: 300, height: H * kI, background: C.yellow, border: `5px solid ${C.ink}`, zIndex: 14, boxShadow: shadow }}>
          <div style={{ fontFamily: FONT.head, fontSize: 92, textAlign: "center", marginTop: 14 }}>Rs {count(f, tInv, t10 + 1.0, 10).toFixed(0)}T</div>
          <Label size={24} style={{ textAlign: "center", whiteSpace: "normal", padding: "0 10px" }}>investments<br />(govt paper)</Label>
        </div>}
        {f >= fr(tLoans) && <Label size={30} style={{ position: "absolute", left: 520, top: 760, zIndex: 20, opacity: ent(f, tLoans).o, whiteSpace: "normal", width: 440 }}>logon aur businesses ko qarz</Label>}
        {kL > 0 && <div style={{ position: "absolute", left: 600, top: 1195 - H * 0.14 * kL, width: 300, height: H * 0.14 * kL, background: C.blue, border: `5px solid ${C.ink}`, zIndex: 14, boxShadow: shadow }} />}
        {kL > 0 && <div style={{ position: "absolute", left: 600, top: 950, width: 300, textAlign: "center", fontFamily: FONT.head, fontSize: 92, zIndex: 16, opacity: kL }}>Rs {count(f, t14 - 0.3, t14 + 0.8, 1.4).toFixed(1)}T</div>}
        {f >= fr(t14 + 0.9) && <Tag style={{ left: 560, top: 560, zIndex: 27 }} size={84} bg={C.red} color="#fff" rot={-5}>≈ 7 : 1</Tag>}
        <Label size={20} style={{ position: "absolute", left: 62, top: 1150, color: "#6d6555", zIndex: 16, opacity: kI }}> </Label>
        <Stamp f={f} t={tCarry} text="CARRY TRADE" size={84} rot={-8} color={C.red} style={{ left: 440, top: 330, zIndex: 32 }} />
      </Out>
      {f >= fr(cut) - 2 && <>
        <Arrive f={f} t={cut} x={90} y={350} w={900} h={440} rot={-1.5} z={18} dist={300}>
          <div style={{ position: "absolute", inset: 0, background: "#1f2328", boxShadow: shadow, borderRadius: 8 }}>
            <div style={{ position: "absolute", left: 34, top: 60 }}><Img src={staticFile(LOGO.raftar)} style={{ width: 170, height: 170 }} /></div>
            <div style={{ position: "absolute", left: 770, top: 230, opacity: 0.8, transform: "scale(0.7)", transformOrigin: "left top" }}><Mic /></div>
            <div style={{ position: "absolute", left: 230, top: 50, right: 40, fontFamily: FONT.serif, color: "#f4efe6", fontSize: 44, lineHeight: 1.35, fontStyle: "italic" }}>
              “…bank <span style={{ color: C.yellow, fontStyle: "normal", fontWeight: 700 }}>hedge fund</span> ki tarah chal raha hai.”
            </div>
            <div style={{ position: "absolute", left: 230, bottom: 50, fontFamily: FONT.body, fontWeight: 800, fontSize: 26, color: "#b9b2a5", letterSpacing: 2 }}>— RAFTAR PODCAST · guest's view</div>
          </div>
        </Arrive>
        <Arrive f={f} t={tHedge - 0.5} x={480} y={770} w={500} h={430} rot={2} z={19} dist={260}>
          <Img src={staticFile(PH.trader)} style={{ width: 500, filter: `drop-shadow(0 18px 16px ${C.shadow})` }} />
        </Arrive>
        <svg style={{ position: "absolute", left: 60, top: 940, width: 480, height: 250, zIndex: 16, overflow: "visible", opacity: 0.9 }}>
          <polyline points={Array.from({ length: 12 }, (_, i) => `${i * 38},${180 - i * 5 - Math.sin(i * 1.7) * 38}`).join(" ")} fill="none" stroke={C.green} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lin(f, fr(tHedge), fr(tHedge) + 30)} strokeLinejoin="round" />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "right", paddingRight: 60, zIndex: 27 }}>{f >= fr(tHedge) && <Highlight f={f} t={tHedge} size={110}>Hedge fund?</Highlight>}</div>
      </>}
      {f >= fr(tRaftar) - 2 && f < fr(cut) && null}
    </>
  );
};

const Risk: React.FC<{ f: number }> = ({ f }) => {
  const tSawal = T(29, 1), tAadha = T(30, 5), tSbp = T(31, 1), tConc = T(31, 5), tAllow = T(31, 6);
  const tRates = T(32, 2), tUlta = T(32, 6), tRisk = T(33, 1), tBara = T(34, 1), tGov = T(35, 2), tQarz = T(35, 5), tBiz = T(36, 3), tKaun = T(36, 5);
  const c1 = 89.4, c2 = 93.9;
  // rate path: falls, then turns up at "ulta"
  const pts = Array.from({ length: 31 }, (_, i) => { const x = i * 30; const y = i <= 18 ? 40 + i * 12 + Math.sin(i) * 6 : 256 - (i - 18) * 22; return [x, y]; });
  const kLine = lin(f, fr(tRates), fr(tUlta), 0, 18 / 30, Easing.linear) + lin(f, fr(tUlta), fr(tUlta) + 12, 0, 12 / 30, Easing.in(Easing.quad));
  return (
    <>
      <Band f={f} t={81.2} color="#23201d" seed={19} />
      <Out f={f} t={c2}>
        <div style={{ position: "absolute", left: 60, top: 190, zIndex: 26 }}>{f >= fr(tSawal) - 2 && <Highlight f={f} t={tSawal} size={110} color={C.red} ink="#fff">Ab sawal</Highlight>}</div>
      </Out>
      <Out f={f} t={c1}>
        <Arrive f={f} t={T(30, 0)} x={90} y={370} w={480} h={480} z={14} dist={200}><Pie k={1} size={460} /></Arrive>
        {f >= fr(tAadha) && <Tag style={{ left: 170, top: 560, zIndex: 20 }} size={64}>UBL ≈ ½</Tag>}
        <HandCircle f={f} t={tConc} cx={330} cy={610} rx={270} ry={260} color={C.red} w={12} />
        <Arrive f={f} t={tSbp - 0.1} x={640} y={420} w={340} h={310} z={14} dist={180}><Inst kind="sbp" w={340} /></Arrive>
        <Tag style={{ left: 120, top: 950, zIndex: 22, opacity: ent(f, tConc).o }} size={70} bg="#fbf7ee" rot={-2}>Itna concentration</Tag>
        <Stamp f={f} t={tAllow} text="ALLOW KYUN?" size={84} rot={-8} color={C.red} style={{ left: 520, top: 1060, zIndex: 30 }} />
      </Out>
      {f >= fr(c1) - 2 && <Out f={f} t={c2}>
        <Headline f={f} t={c1} text="Interest rate cycle" size={88} y={330} />
        <svg style={{ position: "absolute", left: 80, top: 480, width: 920, height: 400, zIndex: 16, overflow: "visible" }}>
          <line x1={0} y1={330} x2={900} y2={330} stroke={C.ink} strokeWidth={5} /><line x1={0} y1={0} x2={0} y2={330} stroke={C.ink} strokeWidth={5} />
          <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={f >= fr(tUlta) ? C.red : C.blue} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - kLine} />
          <text x={8} y={-14} fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.ink}>RATES</text>
        </svg>
        {f >= fr(tUlta) && <Tag style={{ left: 690, top: 470, zIndex: 22 }} size={64} bg={C.red} color="#fff" rot={-6}>ULTA GHOOMA?</Tag>}
        <Stamp f={f} t={tRisk} text="RISK KIS KA?" size={110} rot={-7} color={C.ink} style={{ left: 170, top: 930, zIndex: 30 }} />
      </Out>}
      {f >= fr(c2) - 2 && <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", zIndex: 26 }}>{f >= fr(tBara - 0.2) && <Highlight f={f} t={tBara - 0.2} size={104}>Sab se bara sawal</Highlight>}</div>
        <Arrive f={f} t={T(35, 1) - 0.2} x={60} y={380} w={300} h={270} z={14} dist={180}><Building label="BANK (UBL)" logo="ubl" color="#fff3b8" w={300} /></Arrive>
        <Arrive f={f} t={tGov - 0.1} x={700} y={380} w={300} h={270} z={14} dist={180}><Inst kind="gov" w={300} /></Arrive>
        <Flow f={f} t0={tQarz - 0.3} t1={tQarz + 1.6} p0={[300, 520]} c={[540, 380]} p1={[780, 520]} n={6} w={80} />
        <Arrive f={f} t={tBiz - 0.2} x={250} y={700} w={430} h={500} z={16} dist={220}>
          <Img src={staticFile(PH.shopkeeper)} style={{ width: 430, filter: `drop-shadow(0 18px 16px ${C.shadow})` }} />
        </Arrive>
        <Tag style={{ left: 60, top: 760, zIndex: 20, opacity: ent(f, tBiz).o }} size={44} bg="#fbf7ee" rot={-4}>AAP KA BUSINESS</Tag>
        {f >= fr(tKaun) - 2 && <div style={{ position: "absolute", left: 720, top: 700, zIndex: 30, fontFamily: FONT.head, fontSize: 112, color: C.red, transform: `rotate(-6deg) scale(${interpolate(spring({ frame: f - fr(tKaun), fps: FPS, config: { damping: 10, stiffness: 200, mass: 0.6 } }), [0, 1], [1.8, 1])})`, lineHeight: 0.9, textAlign: "center" }}>KAUN<br />DEGA?</div>}
      </>}
    </>
  );
};

const Cta: React.FC<{ f: number }> = ({ f }) => {
  const tSmart = T(38, 0), tGame = T(38, 3), tCom = T(39, 0), tFollow = T(40, 8), tHandle = T(41, 0), cut = 105.0, tClick = 109.9;
  const click = f >= fr(tClick);
  const press = click ? 1 - 0.08 * Math.exp(-(f - fr(tClick)) / 3) : 1;
  const s = spring({ frame: f - fr(cut + 0.1), fps: FPS, config: { damping: 11, mass: 0.7, stiffness: 190 } });
  return (
    <>
      <Band f={f} t={100.5} color="#23201d" seed={23}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: FONT.body, fontWeight: 500, fontSize: 22, color: "#d8d0c0", opacity: ent(f, 100.8).o }}>Educational content, not financial advice. Source clip: Raftar podcast.</div>
      </Band>
      <Out f={f} t={cut}>
        <Headline f={f} t={100.6} text="Aap ka kya khayal hai?" size={96} y={200} />
        <Arrive f={f} t={tSmart - 0.1} x={60} y={380} w={450} h={560} rot={-3} z={14} dist={260}>
          <div style={{ position: "absolute", inset: 0, background: "#e3f0e6", boxShadow: shadow, border: `6px solid ${C.green}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="0 0 120 160" width={200} height={260}><path d="M 60 10 a 45 45 0 0 1 28 80 v 20 h -56 v -20 a 45 45 0 0 1 28 -80 z" fill={C.yellow} stroke={C.ink} strokeWidth={5} /><rect x="36" y="114" width="48" height="12" fill="#bbb" stroke={C.ink} strokeWidth={4} /><rect x="40" y="130" width="40" height="12" fill="#bbb" stroke={C.ink} strokeWidth={4} /></svg>
            <div style={{ fontFamily: FONT.head, fontSize: 84, color: C.green, lineHeight: 1 }}>SMART<br />BANKING</div>
          </div>
        </Arrive>
        <div style={{ position: "absolute", left: 505, top: 600, zIndex: 20, fontFamily: FONT.head, fontSize: 90, opacity: ent(f, T(38, 2)).o }}>YA</div>
        <Arrive f={f} t={tGame - 0.1} x={590} y={380} w={430} h={560} rot={3} z={14} dist={260}>
          <div style={{ position: "absolute", inset: 0, background: "#f6e1e1", boxShadow: shadow, border: `6px solid ${C.red}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="0 0 140 140" width={210} height={210}><rect x="10" y="10" width="120" height="120" rx="18" fill="#fbf7ee" stroke={C.ink} strokeWidth={6} transform="rotate(12 70 70)" />{[[40, 40], [100, 40], [70, 70], [40, 100], [100, 100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill={C.red} transform="rotate(12 70 70)" />)}</svg>
            <div style={{ fontFamily: FONT.head, fontSize: 84, color: C.red, lineHeight: 1, textAlign: "center" }}>KHATARNAK<br />GAME</div>
          </div>
        </Arrive>
        <Arrive f={f} t={tCom - 0.1} x={260} y={990} w={560} h={160} z={20} dist={160}>
          <div style={{ position: "absolute", inset: 0, background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 40, boxShadow: shadow, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.body, fontWeight: 800, fontSize: 40, whiteSpace: "nowrap" }}>💬 Comment mein batayein</div>
        </Arrive>
      </Out>
      {f >= fr(cut) && <>
        <div style={{ position: "absolute", left: 290, top: 230, width: 500, height: 500, zIndex: 14, transform: `scale(${interpolate(s, [0, 1], [1.7, 1])}) rotate(${(1 - s) * -8}deg)`, opacity: Math.min(1, s * 2), filter: `drop-shadow(0 26px 24px ${C.shadow})` }}>
          <div style={{ position: "absolute", inset: -14, borderRadius: "50%", background: C.yellow, border: `6px solid ${C.ink}` }} />
          <Img src={staticFile("ubl/profile.png")} style={{ position: "absolute", inset: 0, width: 500, height: 500, borderRadius: "50%" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", zIndex: 26 }}><Type f={f} t={tHandle - 0.2} text={"@imran.a.arain"} size={60} cps={18} /></div>
        <Label size={30} style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center", zIndex: 26, opacity: ent(f, 105.6).o }}>asaan economic explainers</Label>
        <Arrive f={f} t={tFollow - 0.2} x={260} y={900} w={560} h={140} z={27} dist={240}>
          <div style={{ position: "absolute", inset: 0, background: click ? "#e9e2d0" : C.yellow, border: `6px solid ${C.ink}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.head, fontSize: 84, color: C.ink, transform: `scale(${press})`, boxShadow: `0 14px 0 ${C.ink}` }}>{click ? "FOLLOWING ✓" : "FOLLOW"}</div>
        </Arrive>
        <Arrow f={f} t={tFollow + 0.5} x0={990} y0={1150} x1={850} y1={1030} bend={-40} color={C.red} w={12} />
      </>}
    </>
  );
};

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS; const c = [...CAPS].reverse().find((k) => s >= k.a - 0.05 && s < k.b + 0.12);
  if (!c || s > 110.6) return null;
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
    Promise.all(["60px 'Bebas Neue'", "800 40px Inter", "500 40px Inter", "40px 'Special Elite'", "700 40px 'Libre Baskerville'", "400 40px 'Libre Baskerville'", "italic 400 40px 'Libre Baskerville'"].map((x) => document.fonts.load(x))).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

export const UblReel: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  const on = { audio: true, ...(getInputProps() as { audio?: boolean }) };
  const wipes = [SC.setup[0], SC.omo[0], SC.carry[0], SC.imf[0], SC.result[0], SC.risk[0], SC.cta[0]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Layer f={f} w={SC.hook}><Hook f={f} /></Layer>
      <Layer f={f} w={SC.setup} drift={-1}><Setup f={f} /></Layer>
      <Layer f={f} w={SC.omo}><Omo f={f} /></Layer>
      <Layer f={f} w={SC.carry} drift={-1}><Carry f={f} /></Layer>
      <Layer f={f} w={SC.imf}><Imf f={f} /></Layer>
      <Layer f={f} w={SC.result} drift={-1}><Result f={f} /></Layer>
      <Layer f={f} w={SC.risk}><Risk f={f} /></Layer>
      {f >= fr(SC.cta[0]) - 2 && <AbsoluteFill><Cta f={f} /></AbsoluteFill>}
      {wipes.map((t, i) => <PaperWipe key={i} f={f} t={t} seed={i} color={i % 2 ? "#efe6d4" : "#e8dcc4"} />)}
      <Captions f={f} />
      <Grain f={f} />
      {on.audio && <Audio src={staticFile("ubl/mix.wav")} />}
    </AbsoluteFill>
  );
};

// ===== thumbnails (stills): v = "yt" 1280x720, "reel" 1080x1920 cover =====
export const UblThumb: React.FC<{ v?: "yt" | "reel" }> = ({ v = "yt" }) => {
  useFonts();
  const head = (size: number) => (
    <div style={{ fontFamily: FONT.head, fontSize: size, lineHeight: 0.9, color: C.ink }}>
      <span style={{ background: `linear-gradient(transparent 10%, ${C.yellow} 10%, ${C.yellow} 90%, transparent 90%)`, padding: "0 12px" }}>BANK</span>{" "}<span style={{ fontSize: size * 0.55 }}>YA</span><br />
      <span style={{ background: C.red, color: "#fff", padding: "0 16px", display: "inline-block", transform: "rotate(-2deg)", marginTop: size * 0.06 }}>HEDGE FUND?</span>
    </div>
  );
  if (v === "yt") return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <div style={{ position: "absolute", left: 40, top: 36 }}><Sticker src={LOGO.ublFull} w={250} pad={12} rot={-3} /></div>
      <div style={{ position: "absolute", left: 40, top: 230 }}>{head(170)}</div>
      <div style={{ position: "absolute", left: 46, top: 600, fontFamily: FONT.body, fontWeight: 800, fontSize: 36, color: "#fbf7ee", background: C.ink, padding: "6px 18px", transform: "rotate(-1deg)" }}>Rs 6.6 TRILLION · STATE BANK SE</div>
      <Img src={staticFile(PH.sbp)} style={{ position: "absolute", left: 820, top: 70, width: 440, filter: `drop-shadow(0 20px 18px ${C.shadow})` }} />
      <div style={{ position: "absolute", left: 1090, top: 40, width: 160, height: 160, borderRadius: "50%", background: "#fff", boxShadow: shadow, transform: "rotate(-8deg)" }}><Img src={staticFile(LOGO.sbp)} style={{ width: 160, height: 160 }} /></div>
      <Img src={staticFile(PH.rupees)} style={{ position: "absolute", left: 760, top: 430, width: 380, transform: "rotate(-8deg)", filter: `drop-shadow(0 16px 14px ${C.shadow})` }} />
      <div style={{ position: "absolute", left: 700, top: 560, fontFamily: FONT.head, fontSize: 64, color: C.red, border: `5px solid ${C.red}`, padding: "0 16px", transform: "rotate(-9deg)", background: "rgba(244,239,230,0.85)", whiteSpace: "nowrap", letterSpacing: 2 }}>CARRY TRADE</div>
      <Grain f={0} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}><Sticker src={LOGO.ublFull} w={340} pad={16} rot={-3} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center" }}>{head(200)}</div>
      <Img src={staticFile(PH.sbp)} style={{ position: "absolute", left: 120, top: 900, width: 520, filter: `drop-shadow(0 22px 20px ${C.shadow})` }} />
      <div style={{ position: "absolute", left: 520, top: 860, width: 190, height: 190, borderRadius: "50%", background: "#fff", boxShadow: shadow, transform: "rotate(-8deg)" }}><Img src={staticFile(LOGO.sbp)} style={{ width: 190, height: 190 }} /></div>
      <Img src={staticFile(PH.rupees)} style={{ position: "absolute", left: 560, top: 1140, width: 420, transform: "rotate(-8deg)", filter: `drop-shadow(0 16px 14px ${C.shadow})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1420, textAlign: "center" }}><span style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 48, color: "#fbf7ee", background: C.ink, padding: "8px 24px", display: "inline-block", transform: "rotate(-1deg)" }}>Rs 6.6 TRILLION · STATE BANK SE</span></div>
      <Grain f={0} />
    </AbsoluteFill>
  );
};
