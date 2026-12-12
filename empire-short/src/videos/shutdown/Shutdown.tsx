// "Why does the US government keep shutting down?" — Universal Chronicle explainer reel, Vox paper-collage style,
// 1080x1920, timed to the user's voice. All artwork is code-drawn (no third-party photos or outlet logos).
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, delayRender, continueRender, Easing, getInputProps, spring, interpolate } from "remotion";
import "@fontsource/bebas-neue";
import "@fontsource/inter/500.css";
import "@fontsource/inter/800.css";
import "@fontsource/libre-baskerville/400.css";
import "@fontsource/libre-baskerville/700.css";
import "@fontsource/special-elite";
import { fr, FPS, SC, CAPS, P, wordAt, SHUTDOWN_FRAMES } from "./timing";
import { C, FONT, clamp, lin, ent, sceneOut, Paper, Grain, Arrive, Highlight, Type, Stamp, HandCircle, Arrow, Band, Headline, torn } from "./kit";

export { SHUTDOWN_FRAMES };
const inScene = (f: number, w: readonly [number, number]) => f >= fr(w[0]) - 2 && f < fr(w[1]) + 1;
/** every scene drifts: a slow push-in, and leaves together */
const Layer: React.FC<{ f: number; w: readonly [number, number]; children: React.ReactNode }> = ({ f, w, children }) => {
  if (!inScene(f, w)) return null;
  const k = lin(f, fr(w[0]), fr(w[1]), 0, 1, Easing.linear);
  const o = sceneOut(f, w[1]);
  return <AbsoluteFill style={{ opacity: o.opacity, transform: `${o.transform} scale(${1 + 0.045 * k})`, transformOrigin: "50% 42%" }}>{children}</AbsoluteFill>;
};
const shadow = `0 24px 24px ${C.shadow}`;
const Card: React.FC<{ children: React.ReactNode; pad?: number; bg?: string; style?: React.CSSProperties }> = ({ children, pad = 14, bg = "#fff", style }) => (
  <div style={{ position: "absolute", inset: 0, background: bg, padding: pad, boxShadow: shadow, ...style }}><div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>{children}</div></div>
);
const Label: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 34, color = C.ink, style }) => (
  <div style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: size, color, letterSpacing: 1, textTransform: "uppercase", whiteSpace: "nowrap", ...style }}>{children}</div>
);

// ===== code-drawn props =====
const Checkpoint: React.FC = () => (
  <svg viewBox="0 0 600 460" width="100%" height="100%">
    <rect width="600" height="460" fill="#c9d6df" /><rect y="330" width="600" height="130" fill="#9fb0bc" />
    <rect x="0" y="0" width="600" height="60" fill="#e9eef1" />{[60, 200, 340, 480].map((x) => <rect key={x} x={x} y="18" width="80" height="16" fill="#fff8d6" />)}
    {/* walk-through detector */}
    <rect x="70" y="110" width="40" height="260" fill="#6d7f8c" stroke={C.ink} strokeWidth="5" /><rect x="230" y="110" width="40" height="260" fill="#6d7f8c" stroke={C.ink} strokeWidth="5" />
    <rect x="62" y="90" width="216" height="40" fill="#5b6c78" stroke={C.ink} strokeWidth="5" /><circle cx="250" cy="110" r="7" fill="#46c46b" />
    {/* x-ray belt */}
    <rect x="330" y="250" width="250" height="40" fill="#2f3a42" stroke={C.ink} strokeWidth="5" /><rect x="380" y="170" width="130" height="90" fill="#7e8f9b" stroke={C.ink} strokeWidth="5" />
    <rect x="395" y="185" width="100" height="40" fill="#1d262d" /><rect x="520" y="212" width="50" height="40" rx="6" fill="#a0522d" stroke={C.ink} strokeWidth="4" />
    {/* officer */}
    <circle cx="165" cy="215" r="26" fill="#8d5a3b" /><path d="M 120 330 Q 122 255 165 248 Q 208 255 210 330 Z" fill={C.blue} stroke={C.ink} strokeWidth="5" />
    <rect x="145" y="265" width="14" height="18" fill="#e7c55a" /><path d="M 140 196 Q 165 175 190 196 L 192 206 L 138 206 Z" fill="#20303c" />
  </svg>
);
const Paycheck: React.FC<{ amount?: string }> = ({ amount = "$ 0.00" }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #e8f1e4, #d6e6d2)", border: "3px solid #9bb59a", padding: "18px 24px", fontFamily: FONT.serif }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#35513a" }}><span style={{ fontWeight: 700 }}>FEDERAL PAYROLL</span><span>No. 004319</span></div>
    <div style={{ marginTop: 30, fontSize: 20, color: "#35513a" }}>PAY TO THE ORDER OF</div>
    <div style={{ borderBottom: "2px solid #35513a", fontSize: 30, fontFamily: FONT.type, paddingBottom: 4 }}>Federal Employee</div>
    <div style={{ position: "absolute", right: 24, top: 74, border: "3px solid #35513a", padding: "4px 12px", fontSize: 32, fontFamily: FONT.type, background: "#fff" }}>{amount}</div>
    <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between", fontSize: 18, color: "#35513a" }}><span>PAY PERIOD: OCT – NOV</span><span style={{ fontStyle: "italic" }}>signature</span></div>
  </div>
);
const Folder: React.FC<{ name: string; tone: number }> = ({ name, tone }) => {
  const col = tone > 0 ? `rgb(${Math.round(222 - 140 * tone)}, ${Math.round(190 + 10 * tone)}, ${Math.round(120 - 30 * tone)})` : "#e3c98d";
  return (
    <svg viewBox="0 0 220 170" width="100%" height="100%" style={{ overflow: "visible" }}>
      <path d="M 6 26 L 80 26 L 96 8 L 160 8 L 170 26 L 214 26 L 214 164 L 6 164 Z" fill={col} stroke={C.ink} strokeWidth="4" />
      <rect x="22" y="70" width="176" height="44" fill="#fbf7ee" stroke={C.ink} strokeWidth="3" />
      <text x="110" y="101" textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={name.length > 11 ? 16 : 20} fill={C.ink}>{name}</text>
    </svg>
  );
};
const CalPage: React.FC<{ mon: string; day: string; color?: string }> = ({ mon, day, color = C.red }) => (
  <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", boxShadow: shadow, border: `4px solid ${C.ink}`, borderRadius: 10, overflow: "hidden" }}>
    <div style={{ height: "30%", background: color, color: "#fff", fontFamily: FONT.head, fontSize: 64, textAlign: "center", lineHeight: 1.3 }}>{mon}</div>
    <div style={{ fontFamily: FONT.head, fontSize: 170, color: C.ink, textAlign: "center", lineHeight: 1.05 }}>{day}</div>
  </div>
);
const Senate: React.FC<{ split: number }> = ({ split }) => {
  const seats: React.ReactNode[] = [];
  for (let row = 0; row < 5; row++) {
    const R = 150 + row * 52, n = 12 + row * 4;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i + 0.5) / n * Math.PI; const left = i < n / 2;
      const x = 380 + Math.cos(a) * R + (left ? -1 : 1) * split * 60, y = 420 + Math.sin(a) * R;
      seats.push(<rect key={`${row}-${i}`} x={x - 13} y={y - 9} width={26} height={18} rx={4} fill={left ? C.blue : "#b9534f"} stroke={C.ink} strokeWidth={3} />);
    }
  }
  return (
    <svg viewBox="0 0 760 460" width="100%" height="100%">
      <rect width="760" height="460" fill="#e9dfcc" /><path d="M 0 0 H 760 V 80 Q 380 -10 0 80 Z" fill="#d9c9a8" />
      {seats}<rect x="330" y="400" width="100" height="40" fill="#7a5a3a" stroke={C.ink} strokeWidth="4" />
    </svg>
  );
};
const Clock: React.FC<{ min: number }> = ({ min }) => {
  const ma = (min / 60) * 360, ha = ((11 + min / 60) / 12) * 360;
  return (
    <svg viewBox="-110 -110 220 220" width="100%" height="100%">
      <circle r="100" fill="#fbf7ee" stroke={C.ink} strokeWidth="8" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-86} x2={0} y2={-72} stroke={C.ink} strokeWidth={i % 3 === 0 ? 7 : 4} transform={`rotate(${i * 30})`} />)}
      <line x1="0" y1="8" x2="0" y2="-52" stroke={C.ink} strokeWidth="9" strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1="0" y1="10" x2="0" y2="-80" stroke={C.red} strokeWidth="6" strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r="8" fill={C.ink} />
    </svg>
  );
};
const Person: React.FC<{ x: number; col: string; hat?: string; badge?: boolean; s?: number }> = ({ x, col, hat, badge, s = 1 }) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <circle cx="0" cy="-150" r="30" fill="#c98e63" stroke={C.ink} strokeWidth="4" />
    {hat && <path d="M -32 -160 Q 0 -200 32 -160 Z" fill={hat} stroke={C.ink} strokeWidth="4" />}
    <path d="M -46 0 L -40 -100 Q 0 -122 40 -100 L 46 0 Z" fill={col} stroke={C.ink} strokeWidth="4" />
    {badge && <rect x="12" y="-92" width="16" height="20" fill="#f2d16b" stroke={C.ink} strokeWidth="3" />}
  </g>
);
const Icon: React.FC<{ k: string }> = ({ k }) => (
  <svg viewBox="0 0 80 80" width={70} height={70}>
    {k === "budget" && <g stroke={C.ink} strokeWidth="4"><rect x="16" y="10" width="44" height="58" fill="#fbf7ee" transform="rotate(-6 38 40)" /><rect x="22" y="14" width="44" height="58" fill="#fff" /><line x1="30" y1="30" x2="58" y2="30" /><line x1="30" y1="42" x2="58" y2="42" /><text x="30" y="64" fontFamily="Bebas Neue" fontSize="20" stroke="none" fill={C.ink}>$$$</text></g>}
    {k === "health" && <g stroke={C.ink} strokeWidth="4"><rect x="8" y="18" width="64" height="44" rx="6" fill="#dbe9f2" /><path d="M 28 40 h 24 M 40 28 v 24" stroke={C.red} strokeWidth="8" /></g>}
    {k === "wall" && <g stroke={C.ink} strokeWidth="3" fill="#c9b58e">{[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={6 + c * 22 + (r % 2) * 11} y={12 + r * 15} width={22} height={15} />))}</g>}
    {k === "clock" && <g><circle cx="40" cy="40" r="30" fill="#fbf7ee" stroke={C.ink} strokeWidth="5" /><path d="M 40 40 V 20 M 40 40 L 54 48" stroke={C.ink} strokeWidth="5" strokeLinecap="round" /></g>}
    {k === "badge" && <g><path d="M 40 6 L 68 18 V 40 Q 68 62 40 74 Q 12 62 12 40 V 18 Z" fill={C.blue} stroke={C.ink} strokeWidth="4" /><path d="M 40 24 l 5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 z" fill="#f2d16b" /></g>}
  </svg>
);

// ===== scenes =====
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const tPay = wordAt(0, "paycheck"), t43 = wordAt(1, "forty"), tNoPay = wordAt(1, "without");
  return (
    <>
      <Band f={f} t={0} color="#23201d" seed={2} />
      <div style={{ position: "absolute", left: 60, top: 190, zIndex: 26 }}><Highlight f={f} t={0.15} size={128} font={FONT.head}>Is your paycheck safe?</Highlight></div>
      <Arrive f={f} t={0.25} x={200} y={380} w={820} h={540} rot={2.5} z={12} dist={0} style={{ transform: `translateX(${(1 - ent(f, 0.25, 1).p) * 900}px) rotate(2.5deg)` }}>
        <Card><Checkpoint /></Card>
      </Arrive>
      <Arrive f={f} t={tPay} x={60} y={830} w={600} h={300} rot={-3.5} z={14} dist={0} style={{ transform: `translateX(${(1 - ent(f, tPay, 1).p) * 900}px) rotate(-3.5deg)` }}>
        <div style={{ position: "absolute", inset: 0, boxShadow: shadow }}><Paycheck /></div>
      </Arrive>
      <Stamp f={f} t={tNoPay} text="UNPAID" size={120} rot={-14} color={C.red} style={{ left: 180, top: 900, zIndex: 20 }} />
      {f >= fr(t43) && <div style={{ position: "absolute", left: 740, top: 925, zIndex: 27, transformOrigin: "center", transform: `scale(${0.6 + 0.4 * ent(f, t43, 1).p})` }}>
        <div style={{ fontFamily: FONT.head, fontSize: 140, color: C.ink, lineHeight: 0.9, textAlign: "center" }}>43<br /><span style={{ fontSize: 70 }}>DAYS</span></div>
      </div>}
      <HandCircle f={f} t={t43 + 0.15} cx={820} cy={1020} rx={135} ry={115} color={C.yellow} w={14} />
    </>
  );
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const years = ["1995", "2013", "2018", "2025", "2026"];
  const pos = [[90, 850], [600, 790], [190, 1080], [640, 1050], [380, 910]];
  return (
    <>
      <AbsoluteFill style={{ zIndex: 5 }}>
        <div style={{ position: "absolute", left: 40, top: 420, width: 1000, height: 790, background: "#b98f5e", backgroundImage: "radial-gradient(rgba(80,50,20,0.35) 1.5px, transparent 2px)", backgroundSize: "9px 9px", boxShadow: shadow, border: "14px solid #7a5532", transform: `scale(${0.9 + 0.1 * ent(f, 8.6, 1).p})`, opacity: ent(f, 8.6).o }} />
      </AbsoluteFill>
      <Arrive f={f} t={8.7} x={360} y={470} w={360} h={270} rot={-3} z={12} dist={100}><Card pad={10}><Checkpoint /></Card></Arrive>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 13 }}>
        {pos.map(([x, y], i) => { const k = lin(f, fr(9.0 + i * 0.2), fr(9.4 + i * 0.2)); const [x2, y2] = i === 0 ? [540, 630] : pos[i - 1]; return k > 0 ? <path key={i} d={`M ${x2 + 100} ${y2 + 40} L ${x2 + 100 + (x + 100 - x2 - 100) * k} ${y2 + 40 + (y - y2) * k}`} stroke={C.red} strokeWidth={5} /> : null; })}
      </svg>
      {years.map((y, i) => (
        <Arrive key={y} f={f} t={8.9 + i * 0.2} x={pos[i][0]} y={pos[i][1]} w={200} h={90} rot={(i % 2 ? 3 : -3)} z={14} dist={80}>
          <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", boxShadow: shadow, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.head, fontSize: 70, color: C.ink }}>{y}</div>
          <div style={{ position: "absolute", left: 88, top: 20, width: 24, height: 24, borderRadius: "50%", background: C.red, border: "3px solid #5a1015" }} />
        </Arrive>
      ))}
      <div style={{ position: "absolute", left: 60, top: 180, zIndex: 26, width: 960 }}>{f >= fr(8.8) && <Highlight f={f} t={8.8} size={100} font={FONT.head}>Why does America keep</Highlight>}</div>
      <div style={{ position: "absolute", left: 60, top: 300, zIndex: 26 }}>{f >= fr(wordAt(2, "keeps")) && <Highlight f={f} t={wordAt(2, "keeps")} size={110} font={FONT.head} color={C.red} ink="#fff">shutting down?</Highlight>}</div>
    </>
  );
};

const Constitution: React.FC<{ f: number }> = ({ f }) => {
  const tHi = 20.3;
  const zoom = lin(f, fr(20.0), fr(21.3), 1, 1.35);
  const k = lin(f, fr(tHi), fr(tHi + 1.3), 0, 1, Easing.inOut(Easing.cubic));
  const body = "The Migration or Importation of such Persons as any of the States now existing shall think proper to admit, shall not be prohibited by the Congress prior to the Year one thousand eight hundred and eight… The Privilege of the Writ of Habeas Corpus shall not be suspended… No Bill of Attainder or ex post facto Law shall be passed. No Capitation, or other direct, Tax shall be laid… No Tax or Duty shall be laid on Articles exported from any State. No Preference shall be given by any Regulation of Commerce or Revenue to the Ports of one State over those of another…";
  return (
    <>
      <Band f={f} t={19.75} color="#23201d" seed={5} />
      <Headline f={f} t={19.85} text="Article I, Section 9" size={120} y={180} />
      <Arrive f={f} t={19.8} x={70} y={350} w={940} h={860} rot={-2} z={12} dist={300}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", boxShadow: shadow, background: "radial-gradient(ellipse at 40% 30%, #efe2c2, #dcc79c 75%, #c9ae7c)", clipPath: torn(9, "bottom", 20, 1.4) }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 62%", padding: "50px 60px", fontFamily: FONT.serif, color: "#3b2a18" }}>
            <div style={{ fontSize: 46, fontWeight: 700, textAlign: "center", marginBottom: 6 }}>Article. I.</div>
            <div style={{ fontSize: 34, fontWeight: 700, marginBottom: 18 }}>Section. 9.</div>
            <div style={{ fontSize: 26, lineHeight: 1.6, textAlign: "justify", opacity: 0.85 }}>{body}</div>
            <div style={{ position: "relative", fontSize: 30, lineHeight: 1.55, marginTop: 14, fontWeight: 700 }}>
              <span style={{ background: `linear-gradient(90deg, rgba(255,214,10,0.85) ${k * 100}%, transparent ${k * 100}%)`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", padding: "0 4px" }}>
                No Money shall be drawn from the Treasury, but in Consequence of Appropriations made by Law;
              </span>
              <span style={{ fontWeight: 400, opacity: 0.85 }}> and a regular Statement and Account of the Receipts and Expenditures of all public Money shall be published from time to time.</span>
            </div>
          </div>
        </div>
      </Arrive>
      <Arrow f={f} t={tHi + 1.4} x0={980} y0={1260} x1={860} y1={1110} bend={30} color={C.red} />
      <Type f={f} t={wordAt(7, "money")} text={"No deal = no money"} size={38} style={{ position: "absolute", left: 120, top: 1270, zIndex: 27, background: C.yellow, padding: "6px 14px", transform: "rotate(-1deg)" }} />
    </>
  );
};

const BILLS = ["DEFENSE", "HOMELAND SEC.", "LABOR-HHS-EDU", "AGRICULTURE", "ENERGY-WATER", "INTERIOR", "STATE-FOREIGN", "TRANSPORT-HUD", "COMMERCE-JUSTICE", "FIN. SERVICES", "MILCON-VA", "LEGISLATIVE"];
const Bills: React.FC<{ f: number }> = ({ f }) => {
  const tTwelve = wordAt(3, "twelve"), tOct = wordAt(3, "october"), tNever = wordAt(4, "never"), tTape = wordAt(5, "short");
  const grey = lin(f, fr(tNever), fr(tNever + 0.5));
  return (
    <>
      <Band f={f} t={11.1} color="#23201d" seed={13} />
      {BILLS.map((b, i) => {
        const t = tTwelve - 0.3 + i * 0.13, x = 50 + (i % 3) * 245, y = 360 + Math.floor(i / 3) * 190, ok = i === 0 || i === 10;
        const e = ent(f, t, 300);
        return e.o > 0 ? <div key={b} style={{ position: "absolute", left: x, top: y, width: 230, height: 178, zIndex: 12 + i, opacity: e.o, transform: `translateY(${-e.y}px) rotate(${((i * 37) % 7) - 3}deg)`, filter: `drop-shadow(0 14px 12px ${C.shadow}) ${!ok ? `grayscale(${grey})` : ""}` }}><Folder name={b} tone={ok ? grey : 0} /></div> : null;
      })}
      <Arrive f={f} t={tOct - 0.1} x={790} y={420} w={250} h={290} rot={4} z={30} dist={260}><CalPage mon="OCT" day="1" /></Arrive>
      <Headline f={f} t={tTwelve} text="12 bills. 1 deadline." size={112} y={180} />
      <Stamp f={f} t={tNever + 0.2} text="ALMOST ALWAYS MISSED" size={74} rot={-8} style={{ left: 70, top: 1080, zIndex: 40 }} />
      {f >= fr(tTape) && <div style={{ position: "absolute", left: 120, top: 640, width: 680, height: 120, zIndex: 41, background: "rgba(245,235,200,0.82)", border: "2px dashed rgba(120,100,60,0.5)", transformOrigin: "left center", transform: `rotate(-6deg) scaleX(${lin(f, fr(tTape), fr(tTape + 0.5), 0, 1, Easing.out(Easing.cubic))})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.head, fontSize: 84, color: C.ink, letterSpacing: 6, boxShadow: `0 8px 14px ${C.shadow}` }}>STOPGAP</div>}
      <Type f={f} t={wordAt(5, "patches")} text={"short-term patches"} size={38} style={{ position: "absolute", left: 500, top: 800, zIndex: 42, background: "#fbf7ee", padding: "4px 12px", boxShadow: shadow }} />
    </>
  );
};

const Rule: React.FC<{ f: number }> = ({ f }) => {
  const t1980 = wordAt(8, "nineteen"), tOld = wordAt(8, "law"), tNo = wordAt(9, "no"), tOff = wordAt(9, "work");
  const on = f < fr(tOff);
  const flip = lin(f, fr(tOff), fr(tOff) + 4);
  return (
    <>
      <Band f={f} t={22.95} color="#23201d" seed={17} />
      {f >= fr(t1980) && <Headline f={f} t={t1980} text="Since 1980: read strictly" size={110} y={200} />}
      <Arrive f={f} t={tOld - 0.4} x={70} y={420} w={560} h={420} rot={-3} z={12}>
        <div style={{ position: "absolute", inset: 0, background: "#6b2f24", borderRadius: 10, boxShadow: shadow, border: "6px solid #3a1812" }}>
          <div style={{ position: "absolute", inset: "26px 30px", border: "3px solid #d9b46a", borderRadius: 6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#e8c77c", fontFamily: FONT.serif, fontWeight: 700, textAlign: "center" }}>
            <div style={{ fontSize: 30, letterSpacing: 4 }}>STATUTES AT LARGE</div>
            <div style={{ fontSize: 54, lineHeight: 1.15, margin: "16px 0" }}>Antideficiency<br />Act</div>
            <div style={{ fontSize: 34 }}>— 1800s —</div>
          </div>
        </div>
      </Arrive>
      <Arrive f={f} t={wordAt(8, "read") - 0.2} x={420} y={700} w={600} h={460} rot={3} z={14}>
        <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", boxShadow: shadow, padding: "30px 36px", fontFamily: FONT.type, color: C.ink }}>
          <div style={{ fontSize: 40, letterSpacing: 4, borderBottom: `3px solid ${C.ink}`, paddingBottom: 8 }}>MEMORANDUM · 1980</div>
          <div style={{ fontSize: 26, marginTop: 16, lineHeight: 1.5 }}>FROM: The Attorney General<br />RE: Lapse in appropriations</div>
          <div style={{ fontSize: 34, marginTop: 24, lineHeight: 1.4 }}><Highlight f={f} t={tNo} size={36} font={FONT.type}>No funding = no work</Highlight></div>
          <div style={{ fontSize: 22, marginTop: 14, opacity: 0.7 }}>(except essential services)</div>
        </div>
      </Arrive>
      <Arrive f={f} t={wordAt(9, "no", 1) - 0.3} x={110} y={880} w={250} h={330} rot={-2} z={16} dist={220}>
        <div style={{ position: "absolute", inset: 0, background: "#f4f1ea", border: `6px solid ${C.ink}`, borderRadius: 22, boxShadow: shadow }}>
          <div style={{ position: "absolute", left: 85, top: 70, width: 80, height: 190, background: "#d9d4c8", border: `5px solid ${C.ink}`, borderRadius: 14 }} />
          <div style={{ position: "absolute", left: 95, top: on ? 82 : 170, width: 60, height: 80, background: on ? "#46c46b" : C.red, border: `5px solid ${C.ink}`, borderRadius: 10, transition: "none", transform: `scaleY(${0.8 + 0.2 * (on ? 1 : flip)})` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontFamily: FONT.head, fontSize: 44, color: C.ink }}>{on ? "ON" : "OFF"}</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center", fontFamily: FONT.body, fontWeight: 800, fontSize: 22, color: C.ink }}>GOVERNMENT</div>
        </div>
      </Arrive>
    </>
  );
};

const SenateScene: React.FC<{ f: number }> = ({ f }) => {
  const t60 = wordAt(10, "sixty"), tLev = wordAt(10, "leverage"), tWeapon = wordAt(11, "bargaining") - 0.3;
  const split = lin(f, fr(t60) - 4, fr(t60) + 8, 0, 1, Easing.out(Easing.cubic));
  const drop = spring({ frame: f - fr(t60), fps: FPS, config: { damping: 9, mass: 0.8, stiffness: 160 } });
  const pull = lin(f, fr(tLev), fr(tLev + 0.6), 0, 1, Easing.out(Easing.back(2)));
  return (
    <>
      <Band f={f} t={28.85} color="#23201d" seed={19} />
      <Headline f={f} t={28.95} text="The Senate's 60-vote rule" size={96} y={180} />
      <Arrive f={f} t={28.9} x={60} y={330} w={960} h={580} rot={-1.5} z={12}><Card><Senate split={split} /></Card></Arrive>
      {f >= fr(t60) && <div style={{ position: "absolute", left: 340, top: 360 + (1 - drop) * -400, zIndex: 20, fontFamily: FONT.head, fontSize: 380, color: C.yellow, WebkitTextStroke: `10px ${C.ink}`, lineHeight: 1, transform: `rotate(-4deg)`, filter: `drop-shadow(0 20px 16px ${C.shadow})` }}>60</div>}
      {f >= fr(t60 + 0.15) && <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 19 }}><path d="M 540 860 l -40 60 l 30 40 l -50 70 M 560 870 l 50 50 l -20 50" stroke={C.ink} strokeWidth={6} fill="none" opacity={lin(f, fr(t60 + 0.15), fr(t60 + 0.3))} /></svg>}
      <Label size={44} style={{ position: "absolute", left: 70, top: 920, zIndex: 27, opacity: ent(f, t60 + 0.5).o }}>60 votes needed</Label>
      {f >= fr(tLev) - 6 && <>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 22 }}>
          <path d={`M 120 1080 C 400 ${1040 + 30 * pull} 700 ${1120 - 30 * pull} ${900 + 60 * pull} 1060`} stroke="#b98a4e" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={`M 120 1080 C 400 ${1040 + 30 * pull} 700 ${1120 - 30 * pull} ${900 + 60 * pull} 1060`} stroke="#7a5a2e" strokeWidth={22} fill="none" strokeDasharray="6 14" />
          <g transform={`translate(${900 + 60 * pull} 1060)`}><path d="M -10 -40 Q 40 -50 60 -10 Q 70 30 30 40 Q -10 44 -20 20 Z" fill="#c98e63" stroke={C.ink} strokeWidth={5} /><rect x="40" y="-30" width="90" height="60" fill={C.blue} stroke={C.ink} strokeWidth={5} /></g>
        </svg>
        <div style={{ position: "absolute", left: 540, top: 975, zIndex: 27, opacity: lin(f, fr(tLev), fr(tLev) + 6) }}><Highlight f={f} t={tLev + 0.1} size={64} font={FONT.head}>= Leverage</Highlight></div>
      </>}
      <Stamp f={f} t={tWeapon + 0.3} text="BARGAINING WEAPON" size={70} rot={-6} style={{ left: 150, top: 1120, zIndex: 30 }} />
    </>
  );
};

const ROWS = [
  { y: "1995", d: 21, why: "BUDGET", icon: "budget", p: 12 },
  { y: "2013", d: 16, why: "OBAMACARE", icon: "health", p: 13 },
  { y: "2018", d: 35, why: "BORDER WALL", icon: "wall", p: 14 },
  { y: "2025", d: 43, why: "LONGEST EVER", icon: "clock", p: 15 },
  { y: "2026", d: 76, why: "HOMELAND SECURITY (PARTIAL)", icon: "badge", p: 16 },
];
const Timeline: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Band f={f} t={34.8} color="#23201d" seed={23} />
    <Headline f={f} t={34.85} text="Shutdowns, by length" size={100} y={180} />
    <div style={{ position: "absolute", left: 60, top: 320, width: 960, height: 900, zIndex: 11, opacity: ent(f, 34.85).o }}>
      <svg width={960} height={900}>{[0, 25, 50, 75].map((d) => <g key={d}><line x1={150 + d * 8.6} y1={10} x2={150 + d * 8.6} y2={880} stroke="rgba(69,123,157,0.25)" strokeWidth={2} /><text x={150 + d * 8.6 + 6} y={890} fontFamily="Inter" fontSize={20} fill={C.blue}>{d}d</text></g>)}</svg>
    </div>
    {ROWS.map((r, i) => {
      const t0 = i === 4 ? wordAt(16, "twenty") : P[r.p].a;
      const tDays = wordAt(r.p, ["twenty", "sixteen", "thirty", "forty", "seventy"][i]);
      const k = lin(f, fr(tDays), fr(tDays + 0.8), 0, 1, Easing.out(Easing.cubic));
      const e = ent(f, t0 - 0.1, 120); const top = 340 + i * 172, W = r.d * 8.6;
      if (e.o <= 0) return null;
      return (
        <div key={r.y} style={{ position: "absolute", left: 60, top, width: 960, height: 160, zIndex: 14 + i, opacity: e.o, transform: `translateY(${e.y}px)` }}>
          <div style={{ position: "absolute", left: 0, top: 30, fontFamily: FONT.head, fontSize: 76, color: C.ink }}>{r.y}</div>
          <div style={{ position: "absolute", left: 150, top: 26, height: 84, width: W * k, background: i === 4 ? `repeating-linear-gradient(45deg, ${C.blue}, ${C.blue} 14px, #6b98b5 14px, #6b98b5 28px)` : i === 3 ? C.red : C.blue, boxShadow: `0 10px 14px ${C.shadow}`, transform: "rotate(-0.4deg)" }} />
          <div style={{ position: "absolute", left: 150 + W * k + 14, top: 28, fontFamily: FONT.head, fontSize: 70, color: C.ink, whiteSpace: "nowrap" }}>{Math.round(r.d * k)}{i === 4 ? "" : " DAYS"}</div>
          {i === 4 && W * k > 330 && <div style={{ position: "absolute", left: 150 + W * k - 250, top: 30, fontFamily: FONT.head, fontSize: 64, color: "#fff" }}>DAYS</div>}
          <div style={{ position: "absolute", left: 150, top: 116, fontFamily: FONT.body, fontWeight: 800, fontSize: 28, color: C.ink, letterSpacing: 1, whiteSpace: "nowrap", opacity: k }}>{r.why}</div>
          <div style={{ position: "absolute", left: 150 + Math.max(W * k, 60) - 70, top: -34, opacity: k, transform: `rotate(${i % 2 ? 6 : -6}deg)` }}><Icon k={r.icon} /></div>
        </div>
      );
    })}
    <Stamp f={f} t={wordAt(15, "longest")} text="RECORD" size={64} rot={-8} color={C.ink} style={{ left: 250, top: 880, zIndex: 30 }} />
  </>
);

const Today: React.FC<{ f: number }> = ({ f }) => {
  const tMid = wordAt(17, "midnight"), tBought = wordAt(17, "midnight") + 0.35, tMar = wordAt(18, "march");
  const min = 50 + 9 * lin(f, fr(56.5), fr(tMid), 0, 1, Easing.linear);
  const flip = lin(f, fr(tMar) - 8, fr(tMar), 0, 1, Easing.in(Easing.cubic));
  return (
    <>
      <Band f={f} t={56.3} color="#23201d" seed={29} />
      <Arrive f={f} t={56.4} x={700} y={190} w={300} h={300} rot={4} z={16}><div style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 18px 18px ${C.shadow})` }}><Clock min={Math.floor(min)} /></div></Arrive>
      <Arrive f={f} t={wordAt(17, "december") - 0.1} x={60} y={420} w={760} h={560} rot={-2} z={12}>
        <div style={{ position: "absolute", inset: 0, background: "#f2eee4", boxShadow: shadow, padding: "26px 34px", fontFamily: FONT.serif, color: "#1d1a16" }}>
          <div style={{ textAlign: "center", fontSize: 54, fontWeight: 700, borderBottom: "4px double #1d1a16", paddingBottom: 6, letterSpacing: 1 }}>The Chronicle Extra</div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, padding: "6px 0", borderBottom: "1px solid #1d1a16" }}><span>WASHINGTON</span><span>THURSDAY, DECEMBER 11</span><span>LATE EDITION</span></div>
          <div style={{ fontFamily: FONT.head, fontSize: 104, lineHeight: 0.95, marginTop: 18 }}>SHUTDOWN AVERTED</div>
          <div style={{ fontSize: 34, fontStyle: "italic", marginTop: 8 }}>— hours before midnight</div>
          <div style={{ display: "flex", gap: 20, marginTop: 20 }}>{[0, 1, 2].map((c) => <div key={c} style={{ flex: 1 }}>{Array.from({ length: 6 }, (_, i) => <div key={i} style={{ height: 9, background: "#b7b0a2", margin: "9px 0", width: `${92 - ((i * 13 + c * 7) % 25)}%` }} />)}</div>)}</div>
        </div>
      </Arrive>
      <Stamp f={f} t={tBought} text="ONLY BOUGHT TIME" size={66} rot={-7} style={{ left: 150, top: 1000, zIndex: 30 }} />
      <Arrive f={f} t={wordAt(18, "next")} x={720} y={840} w={290} h={330} rot={5} z={20} dist={260}>
        <CalPage mon={flip > 0.5 ? "MARCH" : "DEC"} day={flip > 0.5 ? "19" : "11"} color={flip > 0.5 ? C.blue : C.red} />
      </Arrive>
      <HandCircle f={f} t={tMar + 0.05} cx={865} cy={1020} rx={185} ry={200} color={C.yellow} w={14} />
      {f >= fr(wordAt(18, "next")) && <Label size={40} style={{ position: "absolute", left: 640, top: 790, zIndex: 31, background: C.yellow, padding: "4px 12px" }}>Next deadline</Label>}
    </>
  );
};

const Sides: React.FC<{ f: number }> = ({ f }) => {
  const tR = wordAt(20, "critics"), tear = lin(f, fr(63.0), fr(63.5), 0, 1, Easing.out(Easing.cubic));
  return (
    <>
      <div style={{ position: "absolute", left: -20, top: 300, width: 560, height: 960, zIndex: 12, transform: `translateX(${-30 * tear}px) rotate(-1.5deg)`, opacity: tear, background: "#fbf7ee", boxShadow: shadow, clipPath: "polygon(0 0, 100% 0, 96% 8%, 100% 17%, 95% 27%, 99% 38%, 94% 50%, 100% 61%, 95% 72%, 99% 84%, 96% 92%, 100% 100%, 0 100%)" }}>
        <svg viewBox="0 0 560 700" width={560} height={700} style={{ marginTop: 140 }}>
          <rect x="200" y="420" width="160" height="200" fill="#7a5a3a" stroke={C.ink} strokeWidth="6" /><circle cx="280" cy="470" r="34" fill={C.blue} stroke="#fff" strokeWidth="6" />
          <g transform="translate(280 400)"><Person x={0} col="#2c3e50" s={1.2} /></g>
          <path d="M 252 302 l 10 40 l 18 -40 z" fill={C.red} />
          <rect x="230" y="370" width="10" height="60" fill={C.ink} /><circle cx="235" cy="365" r="12" fill={C.ink} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 540, top: 300, width: 560, height: 960, zIndex: 12, transform: `translateX(${30 * tear}px) rotate(1.5deg)`, opacity: lin(f, fr(tR) - 10, fr(tR)), background: "#fbf7ee", boxShadow: shadow, clipPath: "polygon(4% 0, 100% 0, 100% 100%, 4% 100%, 0 92%, 3% 84%, 0 72%, 5% 61%, 0 50%, 5% 38%, 1% 27%, 5% 17%, 0 8%)" }}>
        <svg viewBox="0 0 560 700" width={560} height={700} style={{ marginTop: 140 }}>
          <g transform="translate(0 560)"><Person x={140} col={C.blue} hat="#20303c" badge /><Person x={280} col="#d97c2b" hat="#f2c94c" s={1.1} /><Person x={420} col="#6b8f71" badge /></g>
          <rect x="200" y="590" width="160" height="70" fill="#fff" stroke={C.ink} strokeWidth="5" /><text x="280" y="637" textAnchor="middle" fontFamily="Bebas Neue" fontSize="40" fill={C.red}>NO PAY</text>
        </svg>
      </div>
      <div style={{ position: "absolute", left: 40, top: 190, zIndex: 26 }}>{f >= fr(wordAt(19, "tool") - 0.1) && <Highlight f={f} t={wordAt(19, "tool") - 0.1} size={72} font={FONT.head}>A tool to force change</Highlight>}</div>
      <div style={{ position: "absolute", left: 300, top: 1290, zIndex: 26 }}>{f >= fr(tR) && <Highlight f={f} t={tR + 0.1} size={72} font={FONT.head} color={C.red} ink="#fff">Workers pay the price</Highlight>}</div>
      <Arrow f={f} t={63.9} x0={330} y0={300} x1={300} y1={420} bend={-30} color={C.yellow} w={12} />
      <Arrow f={f} t={tR + 0.6} x0={700} y0={1280} x1={780} y1={1150} bend={30} color={C.yellow} w={12} />
      <Type f={f} t={63.22} text={"SUPPORTERS"} size={36} style={{ position: "absolute", left: 60, top: 300, zIndex: 27 }} />
      <Type f={f} t={tR} text={"CRITICS"} size={36} style={{ position: "absolute", left: 600, top: 300, zIndex: 27 }} />
    </>
  );
};

const Cta: React.FC<{ f: number }> = ({ f }) => {
  const a = 68.9, tF = wordAt(21, "follow");
  const s = spring({ frame: f - fr(a + 0.2), fps: FPS, config: { damping: 10, mass: 0.7, stiffness: 200 } });
  const click = f >= fr(71.6);
  const press = click ? 1 - 0.08 * Math.exp(-(f - fr(71.6)) / 3) : 1;
  return (
    <>
      {f >= fr(a + 0.2) && <div style={{ position: "absolute", left: 190, top: 260, width: 700, height: 700, zIndex: 14, transform: `scale(${interpolate(s, [0, 1], [1.8, 1])}) rotate(${(1 - s) * -10}deg)`, opacity: Math.min(1, s * 2), filter: `drop-shadow(0 28px 26px ${C.shadow})` }}>
        <Img src={staticFile("shutdown/logo.jpg")} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", clipPath: "circle(46%)" }} />
      </div>}
      <Arrive f={f} t={tF + 0.4} x={240} y={1020} w={600} h={140} z={27} dist={260}>
        <div style={{ position: "absolute", inset: 0, background: click ? "#e9e2d0" : C.yellow, border: `6px solid ${C.ink}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.head, fontSize: 84, color: C.ink, transform: `scale(${press})`, boxShadow: `0 14px 0 ${C.ink}` }}>{click ? "FOLLOWING ✓" : "FOLLOW"}</div>
      </Arrive>
      <Arrow f={f} t={tF + 0.8} x0={980} y0={1280} x1={850} y1={1140} bend={-40} color={C.yellow} w={14} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1200, textAlign: "center", zIndex: 26 }}><Type f={f} t={tF + 0.9} text={"the history behind today's headlines"} size={38} /></div>
    </>
  );
};

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS; const c = [...CAPS].reverse().find((k) => s >= k.a - 0.05 && s < k.b + 0.12);
  if (!c || s > 72.4) return null;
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

export const ShutdownReel: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  const on = { audio: true, ...(getInputProps() as { audio?: boolean }) };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Layer f={f} w={SC.hook}><Hook f={f} /></Layer>
      <Layer f={f} w={SC.board}><Board f={f} /></Layer>
      <Layer f={f} w={SC.constitution}><Constitution f={f} /></Layer>
      <Layer f={f} w={SC.bills}><Bills f={f} /></Layer>
      <Layer f={f} w={SC.rule}><Rule f={f} /></Layer>
      <Layer f={f} w={SC.senate}><SenateScene f={f} /></Layer>
      <Layer f={f} w={SC.timeline}><Timeline f={f} /></Layer>
      <Layer f={f} w={SC.today}><Today f={f} /></Layer>
      <Layer f={f} w={SC.sides}><Sides f={f} /></Layer>
      {f >= fr(SC.cta[0]) && <AbsoluteFill><Cta f={f} /></AbsoluteFill>}
      <Captions f={f} />
      <Grain f={f} />
      {on.audio && <Audio src={staticFile("shutdown/mix.wav")} />}
    </AbsoluteFill>
  );
};

// ===== thumbnails (stills): v = "yt" 1280x720, "reel" 1080x1920 cover =====
const BigSwitch: React.FC<{ w: number }> = ({ w }) => {
  const k = w / 250;
  return (
    <div style={{ position: "relative", width: 250 * k, height: 330 * k, background: "#f4f1ea", border: `${6 * k}px solid ${C.ink}`, borderRadius: 22 * k, boxShadow: `0 ${24 * k}px ${24 * k}px ${C.shadow}` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 10 * k, textAlign: "center", fontFamily: FONT.head, fontSize: 52 * k, color: C.red }}>OFF</div>
      <div style={{ position: "absolute", left: 80 * k, top: 72 * k, width: 80 * k, height: 190 * k, background: "#d9d4c8", border: `${5 * k}px solid ${C.ink}`, borderRadius: 14 * k }} />
      <div style={{ position: "absolute", left: 90 * k, top: 172 * k, width: 60 * k, height: 80 * k, background: C.red, border: `${5 * k}px solid ${C.ink}`, borderRadius: 10 * k }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 10 * k, textAlign: "center", fontFamily: FONT.body, fontWeight: 800, fontSize: 22 * k, color: C.ink }}>U.S. GOVERNMENT</div>
    </div>
  );
};
const StampBox: React.FC<{ text: string; size: number; color?: string; rot?: number; style?: React.CSSProperties }> = ({ text, size, color = C.red, rot = -10, style }) => (
  <div style={{ position: "absolute", fontFamily: FONT.head, fontSize: size, color, border: `${size * 0.07}px solid ${color}`, padding: `0 ${size * 0.18}px`, lineHeight: 1.05, transform: `rotate(${rot}deg)`, background: "rgba(244,239,230,0.55)", letterSpacing: 2, whiteSpace: "nowrap", ...style }}>{text}</div>
);
export const ShutdownThumb: React.FC<{ v?: "yt" | "reel" }> = ({ v = "yt" }) => {
  useFonts();
  if (v === "yt") return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <div style={{ position: "absolute", left: 50, top: 50, fontFamily: FONT.body, fontWeight: 800, fontSize: 40, color: "#fbf7ee", background: C.ink, padding: "8px 20px", transform: "rotate(-1.5deg)" }}>WHY DOES THE U.S. KEEP</div>
      <div style={{ position: "absolute", left: 44, top: 125, fontFamily: FONT.head, fontSize: 250, lineHeight: 0.86, color: C.ink, filter: `drop-shadow(0 8px 0 rgba(0,0,0,0.12))` }}>
        <span style={{ background: `linear-gradient(transparent 12%, ${C.yellow} 12%, ${C.yellow} 88%, transparent 88%)`, padding: "0 14px" }}>SHUTTING</span><br />
        <span style={{ background: C.red, color: "#fff", padding: "0 18px", display: "inline-block", transform: "rotate(-2deg)", marginTop: 14 }}>DOWN?</span>
      </div>
      <div style={{ position: "absolute", left: 40, top: 610, fontFamily: FONT.type, fontSize: 34, color: C.ink }}>1995 · 2013 · 2018 · 2025 · 2026</div>
      <div style={{ position: "absolute", left: 960, top: 70, transform: "rotate(5deg)" }}><BigSwitch w={260} /></div>
      <div style={{ position: "absolute", left: 700, top: 440, width: 520, height: 260, transform: "rotate(-6deg)", boxShadow: shadow }}><Paycheck /></div>
      <StampBox text="43 DAYS UNPAID" size={74} rot={-12} style={{ left: 735, top: 520 }} />
      <Grain f={0} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center" }}><span style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 56, color: "#fbf7ee", background: C.ink, padding: "10px 26px", display: "inline-block", transform: "rotate(-1.5deg)" }}>WHY DOES THE U.S. KEEP</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", fontFamily: FONT.head, fontSize: 250, lineHeight: 0.88, color: C.ink }}>
        <span style={{ background: `linear-gradient(transparent 12%, ${C.yellow} 12%, ${C.yellow} 88%, transparent 88%)`, padding: "0 14px" }}>SHUTTING</span><br />
        <span style={{ background: C.red, color: "#fff", padding: "0 22px", display: "inline-block", transform: "rotate(-2deg)", marginTop: 16 }}>DOWN?</span>
      </div>
      <div style={{ position: "absolute", left: 130, top: 860, transform: "rotate(-4deg)" }}><BigSwitch w={300} /></div>
      <div style={{ position: "absolute", left: 470, top: 930, width: 520, height: 260, transform: "rotate(5deg)", boxShadow: shadow }}><Paycheck /></div>
      <StampBox text="43 DAYS UNPAID" size={72} rot={-10} style={{ left: 490, top: 1020 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontFamily: FONT.type, fontSize: 44, color: C.ink }}>1995 · 2013 · 2018 · 2025 · 2026</div>
      <Grain f={0} />
    </AbsoluteFill>
  );
};
