// "Khokhli Haddi / Why Bones Are Hollow" — Vox-style paper-collage reel, 1080x1920, timed to the user's voice.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, delayRender, continueRender, interpolate, Easing, getInputProps, spring } from "remotion";
import "@fontsource/anton";
import "@fontsource/special-elite";
import "@fontsource/playfair-display/900.css";
import { fr, FPS, SC, CAPS, wordAt, P, KHOKHLI_FRAMES } from "./timing";
import { C, FONT, clamp, lin, ent, sceneOut, Paper, Grain, Arrive, XrayCard, Highlight, Type, Stamp, HandCircle, Arrow, Band, Headline, torn } from "./kit";

export { KHOKHLI_FRAMES };
const inScene = (f: number, w: readonly [number, number]) => f >= fr(w[0]) - 2 && f < fr(w[1]) + 1;
const Layer: React.FC<{ f: number; w: readonly [number, number]; children: React.ReactNode }> = ({ f, w, children }) =>
  inScene(f, w) ? <AbsoluteFill style={sceneOut(f, w[1])}>{children}</AbsoluteFill> : null;

// ---------- the bowler, an ink form (no borrowed likeness) ----------
const J = { head: [345, 172], neck: [332, 248], hip: [300, 470], fk: [232, 668], ff: [172, 862], bk: [430, 590], bf: [520, 700], sh: [330, 270], be: [300, 150], bh: [292, 52], le: [228, 335], lh: [160, 425] };
const seg = (a: number[], b: number[]) => `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`;
const Bowler: React.FC<{ red?: boolean; xray?: number }> = ({ red, xray = 0 }) => {
  const ink = red ? C.red : C.ink, w = red ? 70 : 58;
  const body = (col: string, sw: number) => (
    <g stroke={col} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`${seg(J.hip, J.fk)} L ${J.ff[0]} ${J.ff[1]}`} />
      <path d={`${seg(J.hip, J.bk)} L ${J.bf[0]} ${J.bf[1]}`} />
      <path d={seg(J.hip, J.neck)} strokeWidth={sw * 1.7} />
      <path d={`${seg(J.sh, J.be)} L ${J.bh[0]} ${J.bh[1]}`} />
      <path d={`${seg(J.sh, J.le)} L ${J.lh[0]} ${J.lh[1]}`} />
    </g>
  );
  return (
    <svg viewBox="0 0 640 920" width="100%" height="100%" style={{ overflow: "visible" }}>
      {!red && body("#f6f2ea", w + 22)}
      {body(ink, w)}
      {!red && <g opacity={xray}>{body("#2d4a6e", w)}</g>}
      <circle cx={J.head[0]} cy={J.head[1]} r={red ? 66 : 58} fill={red ? C.red : (xray > 0.5 ? "#2d4a6e" : C.ink)} stroke={red ? "none" : "#f6f2ea"} strokeWidth={11} />
      {!red && <circle cx={J.bh[0] - 2} cy={J.bh[1] - 30} r={21} fill={C.red} stroke="#f6f2ea" strokeWidth={6} />}
      {!red && <path d="M 150 868 L 205 868" stroke="#f6f2ea" strokeWidth={8} strokeLinecap="round" />}
    </svg>
  );
};

// ---------- cross-section ring ----------
const Ring: React.FC<{ r: number; inner: number; core?: number; coreY?: number; coreRot?: number; heat?: number; fill?: string }> = ({ r, inner, core = 0, coreY = 0, coreRot = 0, heat = 0, fill }) => (
  <svg width={r * 2 + 40} height={r * 2 + 40} viewBox={`${-r - 20} ${-r - 20} ${r * 2 + 40} ${r * 2 + 40}`} style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id={`h${r}`}><stop offset={`${(inner / r) * 100}%`} stopColor="#b9b2a4" /><stop offset="100%" stopColor={C.yellow} /></radialGradient>
    </defs>
    <circle r={r} fill={heat > 0 ? `url(#h${r})` : "#f3ead5"} stroke={C.ink} strokeWidth={7} />
    {heat > 0 && <circle r={r} fill="#f3ead5" opacity={1 - heat} />}
    <circle r={inner} fill={fill ?? "#3a2320"} stroke={C.ink} strokeWidth={6} />
    {core > 0 && <g transform={`translate(0 ${coreY}) rotate(${coreRot})`} opacity={core}><circle r={inner - 3} fill="#cfc6b3" stroke={C.ink} strokeWidth={6} /><circle r={inner - 3} fill="url(#hatch)" opacity={0.5} /></g>}
  </svg>
);

// ---------- scene 1: hook ----------
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const tHalka = wordAt(0, "halka"), tMaz = wordAt(0, "mazboot"), tSolve = wordAt(1, "solve");
  return (
    <>
      <Band f={f} t={0.0} />
      <Arrive f={f} t={0.15} x={300} y={500} w={480} h={860} rot={-2.5} z={12}>
        <XrayCard src="khokhli/femur.png" w={480} h={860} pad={50} label="FEMUR · R" />
      </Arrive>
      <div style={{ position: "absolute", left: 60, top: 190, zIndex: 26 }}><Highlight f={f} t={tHalka - 0.15} size={150}>Halka</Highlight></div>
      <div style={{ position: "absolute", left: 120, top: 330, zIndex: 26, opacity: lin(f, fr(tMaz) - 5, fr(tMaz) + 3) }}>
        <span style={{ fontFamily: FONT.serif, fontWeight: 900, fontSize: 70, color: C.red, marginRight: 18 }}>+</span>
        <Highlight f={f} t={tMaz - 0.1} size={130} color="#f3ead5" style={{ borderBottom: `10px solid ${C.ink}` }}>Mazboot</Highlight>
      </div>
      <Type f={f} t={5.0} text={"Problem → already solved"} size={42} style={{ position: "absolute", left: 70, top: 1100, zIndex: 27, background: "#f6f2ea", padding: "6px 14px", transform: "rotate(-1.5deg)", boxShadow: `0 10px 18px ${C.shadow}` }} />
      <Stamp f={f} t={tSolve} text="SOLVED ✓" size={84} rot={-12} style={{ left: 560, top: 850, zIndex: 28 }} />
    </>
  );
};

// ---------- scene 2: bowler ----------
const BowlerScene: React.FC<{ f: number }> = ({ f }) => {
  const t140 = 10.63, tWazan = wordAt(3, "poora"), tToot = 14.14;
  const xr = lin(f, fr(tToot), fr(tToot + 0.5));
  const push = 1 + 0.06 * lin(f, fr(8.4), fr(16.4), 0, 1, Easing.linear);
  return (
    <>
      <Band f={f} t={8.4} color="#6c7f45" seed={7}>
        <div style={{ position: "absolute", left: 120, right: 120, top: 70, height: 6, background: "#f6f2ea", opacity: 0.85 }} />
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 830 + i * 26, top: -70, width: 10, height: 140, background: "#f2e6c8", border: "3px solid #2a2622" }} />)}
      </Band>
      <Arrive f={f} t={8.5} x={170} y={330} w={640} h={920} z={12}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "30% 90%" }}>
          <div style={{ position: "absolute", inset: 0, transform: "translate(-24px, 8px)" }}><Bowler red /></div>
          <div style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 28px 26px ${C.shadow})` }}><Bowler xray={xr} /></div>
          {xr > 0 && (
            <div style={{ position: "absolute", left: 150, top: 440, width: 190, height: 470, opacity: xr, transform: "rotate(18deg)", transformOrigin: "50% 8%" }}>
              <Img src={staticFile("khokhli/leg.png")} style={{ width: "100%", height: "100%", objectFit: "fill", filter: "brightness(1.6) drop-shadow(0 0 8px rgba(200,230,255,0.8))" }} />
            </div>
          )}
        </div>
      </Arrive>
      <Type f={f} t={8.6} text={"FAST BOWLER"} size={40} style={{ position: "absolute", left: 650, top: 470, zIndex: 27, letterSpacing: 3 }} />
      <Stamp f={f} t={t140} text="140 KM/H" size={110} rot={-7} style={{ left: 520, top: 300, zIndex: 28, opacity: 1 - xr }} />
      <HandCircle f={f} t={tWazan} cx={390} cy={1000} rx={120} ry={270} rot={-17} />
      <Type f={f} t={tWazan + 0.4} text={"poora wazan\n→ ek taang"} size={40} style={{ position: "absolute", left: 600, top: 840, zIndex: 27, background: "#f6f2ea", padding: "6px 14px", lineHeight: 1.25, boxShadow: `0 10px 18px ${C.shadow}`, transform: "rotate(1.5deg)" }} />
      <div style={{ position: "absolute", left: 40, top: 190, zIndex: 29, display: "flex", flexDirection: "column", gap: 8 }}>
        {f >= fr(tToot) && <>
          <Highlight f={f} t={tToot + 0.05} size={92}>Light.</Highlight>
          <Highlight f={f} t={tToot + 0.4} size={92}>Fast.</Highlight>
          <Highlight f={f} t={tToot + 0.75} size={92} color={C.red} ink="#fff">Unbreakable.</Highlight>
        </>}
      </div>
    </>
  );
};

// ---------- scene 3: the question ----------
const Question: React.FC<{ f: number }> = ({ f }) => {
  const tSlice = 17.2, tPop = 17.9, tSolid = 22.39;
  const sweep = lin(f, fr(tSlice), fr(tSlice + 0.5));
  const pop = ent(f, tPop, 200);
  return (
    <>
      <Band f={f} t={16.4} color="#2a2622" seed={11}>
        <div style={{ position: "absolute", left: 70, top: 48, color: "#f6f2ea", fontFamily: FONT.serif, fontWeight: 900, fontSize: 44, opacity: lin(f, fr(17.0), fr(17.4)) }}>Dr Imran Ali Arain</div>
        <div style={{ position: "absolute", left: 72, top: 104, color: C.yellow, fontFamily: FONT.type, fontSize: 30, letterSpacing: 3, opacity: lin(f, fr(17.2), fr(17.6)) }}>ORTHOPAEDIC SURGEON</div>
      </Band>
      <Arrive f={f} t={16.45} x={70} y={420} w={400} h={900} rot={2} z={12}>
        <XrayCard src="khokhli/femur.png" w={400} h={900} pad={50}>
          <div style={{ position: "absolute", left: -20, right: -20, top: 430, height: 8, background: C.red, transformOrigin: "left", transform: `scaleX(${sweep})`, boxShadow: "0 0 18px rgba(224,67,41,0.8)" }} />
        </XrayCard>
      </Arrive>
      {pop.o > 0 && <>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 13, opacity: pop.o }}><path d="M 440 860 L 610 800" stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" /></svg>
        <div style={{ position: "absolute", left: 560, top: 560, zIndex: 14, opacity: pop.o, transform: `translateY(${pop.y}px) scale(${0.6 + 0.4 * pop.p})`, filter: `drop-shadow(0 22px 20px ${C.shadow})` }}>
          <Ring r={190} inner={120} />
        </div>
        <Type f={f} t={tPop + 0.5} text={"cross-section"} size={34} style={{ position: "absolute", left: 640, top: 980, zIndex: 27 }} />
      </>}
      <Type f={f} t={16.9} text={"Andar se KHOKHLI?"} cps={16} size={66} style={{ position: "absolute", left: 60, top: 200, zIndex: 27, fontWeight: 700 }} />
      <Type f={f} t={19.6} text={"itni important cheez…"} size={42} style={{ position: "absolute", left: 520, top: 1080, zIndex: 27, background: "#f6f2ea", padding: "6px 14px", boxShadow: `0 10px 18px ${C.shadow}`, transform: "rotate(-1.5deg)" }} />
      <div style={{ position: "absolute", left: 50, top: 300, zIndex: 28 }}>{f >= fr(tSolid) - 4 && <Highlight f={f} t={tSolid} size={100}>Solid kyun nahi?</Highlight>}</div>
      {f >= fr(tSolid + 0.3) && (
        <svg style={{ position: "absolute", left: 860, top: 640, width: 200, height: 320, zIndex: 29, overflow: "visible" }}>
          <path d="M 40 90 C 40 10, 170 10, 165 90 C 160 150, 95 150, 98 215" fill="none" stroke={C.red} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lin(f, fr(tSolid + 0.3), fr(tSolid + 0.8))} />
          <circle cx={98} cy={275} r={15} fill={C.red} opacity={lin(f, fr(tSolid + 0.8), fr(tSolid + 0.9))} />
        </svg>
      )}
    </>
  );
};

// ---------- scene 4: physics, on a blueprint ----------
const Physics: React.FC<{ f: number }> = ({ f }) => {
  const tBend = 25.91, tWall = wordAt(10, "outer"), tBeech = 31.32, tOut = wordAt(12, "nikaal");
  const bend = lin(f, fr(tBend), fr(tBend + 0.6), 0, 1, Easing.out(Easing.back(1.6))) * (0.75 + 0.25 * Math.sin(Math.max(0, f - fr(tBend)) * 0.12));
  const heat = lin(f, fr(tWall), fr(tWall + 0.6)); const grey = lin(f, fr(tBeech), fr(tBeech + 0.5));
  const lift = lin(f, fr(tOut), fr(tOut + 1.3), 0, 1, Easing.inOut(Easing.cubic));
  const sag = 70 * bend, X0 = 110, X1 = 830, Y = 330, Hh = 110;
  const beam = (dy: number) => `M ${X0} ${Y + dy} Q ${(X0 + X1) / 2} ${Y + dy + sag * 2} ${X1} ${Y + dy}`;
  return (
    <>
      <Band f={f} t={24.0} color="#2a2622" seed={19} />
      <Headline f={f} t={24.25} text="Physics ka rule" size={110} y={175} />
      <Arrive f={f} t={24.1} x={50} y={330} w={940} h={1000} rot={0.8} z={11} dist={300}>
        <div style={{ position: "absolute", inset: 0, background: "#1f4e8c", backgroundImage: "linear-gradient(rgba(255,255,255,0.10) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.10) 2px, transparent 2px)", backgroundSize: "60px 60px", border: "8px solid #f6f2ea", boxShadow: `0 28px 26px ${C.shadow}`, clipPath: torn(5, "bottom", 20, 1.2) }} />
        <svg width={940} height={1000} style={{ position: "absolute", inset: 0 }}>
          <defs><pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="#6b6458" strokeWidth="5" /></pattern></defs>
          <text x={40} y={70} fill="#dbe8f6" fontFamily="Special Elite" fontSize={30} letterSpacing={3}>FIG. 1 — BENDING</text>
          {/* supports */}
          <path d={`M ${X0} ${Y + Hh / 2 + 6} l -34 60 h 68 z M ${X1} ${Y + Hh / 2 + 6} l -34 60 h 68 z`} fill="none" stroke="#dbe8f6" strokeWidth={5} />
          {/* beam: outline, centre band, stress skins */}
          <path d={`${beam(-Hh / 2)} L ${X1} ${Y + Hh / 2} Q ${(X0 + X1) / 2} ${Y + Hh / 2 + sag * 2} ${X0} ${Y + Hh / 2} Z`} fill="#dbe8f6" fillOpacity={0.18} stroke="#f6f2ea" strokeWidth={6} />
          <path d={beam(0)} stroke="#9aa3ad" strokeWidth={Hh * 0.55} fill="none" opacity={grey} />
          <path d={beam(0)} stroke="url(#hatch)" strokeWidth={Hh * 0.55} fill="none" opacity={grey * 0.7} />
          <path d={beam(-Hh / 2 + 9)} stroke={C.yellow} strokeWidth={16} fill="none" opacity={heat} style={{ filter: "drop-shadow(0 0 10px #FFD400)" }} />
          <path d={beam(Hh / 2 - 9)} stroke={C.yellow} strokeWidth={16} fill="none" opacity={heat} style={{ filter: "drop-shadow(0 0 10px #FFD400)" }} />
          {/* load arrow */}
          <g opacity={lin(f, fr(tBend) - 6, fr(tBend))} transform={`translate(${(X0 + X1) / 2} ${Y - Hh / 2 - 20 + sag})`}>
            <path d="M 0 -150 L 0 -10 M -30 -45 L 0 -8 L 30 -45" stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <text x={40} y={600} fill="#dbe8f6" fontFamily="Special Elite" fontSize={30} letterSpacing={3}>FIG. 2 — SECTION</text>
        </svg>
        {/* labels */}
        <div style={{ position: "absolute", left: 40, top: 460, opacity: heat, transform: `translateY(${(1 - heat) * 20}px)` }}><Highlight f={f} t={tWall + 0.2} size={52}>Load = outer wall</Highlight></div>
        <div style={{ position: "absolute", left: 470, top: 120, opacity: grey }}><Type f={f} t={tBeech + 0.2} text={"centre: barely working"} size={34} color="#f6f2ea" /></div>
        {/* section: solid disc whose core lifts out */}
        <div style={{ position: "absolute", left: 120, top: 640 }}>
          <Ring r={150} inner={95} core={1 - lin(f, fr(tOut + 1.0), fr(tOut + 1.4))} coreY={-520 * lift} coreRot={-25 * lift} heat={heat} fill="#2b3e5c" />
        </div>
        <div style={{ position: "absolute", left: 470, top: 700, opacity: grey }}>
          <Type f={f} t={tBeech + 0.9} text={"centre ="} size={40} color="#f6f2ea" />
          <div style={{ fontFamily: FONT.head, fontSize: 70, color: "#f6f2ea", lineHeight: 1.05, marginTop: 8 }}>EXTRA WEIGHT</div>
          <div style={{ marginTop: 18, opacity: lin(f, fr(tOut + 0.8), fr(tOut + 1.1)) }}><Highlight f={f} t={tOut + 0.9} size={64}>Nikaal diya!</Highlight></div>
        </div>
      </Arrive>
    </>
  );
};

// ---------- scene 5: engineering copied it ----------
const Bamboo: React.FC = () => (
  <svg viewBox="0 0 760 220" width="100%" height="100%">
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x={40 + i * 160} y={60} width={156} height={100} rx={12} fill="#9bb35a" stroke={C.ink} strokeWidth={6} /><rect x={40 + i * 160} y={75} width={156} height={16} fill="#c7d98a" opacity={0.7} /></g>)}
    {[1, 2, 3].map((i) => <rect key={i} x={30 + i * 160} y={52} width={20} height={116} rx={6} fill="#7f9440" stroke={C.ink} strokeWidth={5} />)}
    <ellipse cx={680} cy={110} rx={46} ry={62} fill="#e7d9a8" stroke={C.ink} strokeWidth={6} /><ellipse cx={680} cy={110} rx={30} ry={44} fill="#3a3024" />
  </svg>
);
const Cycle: React.FC = () => (
  <svg viewBox="0 0 760 300" width="100%" height="100%">
    <g fill="none" stroke={C.ink} strokeWidth={6}><circle cx={170} cy={200} r={90} /><circle cx={590} cy={200} r={90} /><circle cx={170} cy={200} r={10} /><circle cx={590} cy={200} r={10} /></g>
    <g stroke={C.red} strokeWidth={18} strokeLinecap="round" fill="none"><path d="M 170 200 L 330 210 L 290 70 Z" /><path d="M 330 210 L 520 70 L 290 70" /><path d="M 520 70 L 590 200" /><path d="M 500 40 L 520 70" /></g>
    <path d="M 270 55 L 320 55" stroke={C.ink} strokeWidth={14} strokeLinecap="round" /><path d="M 480 40 L 540 40" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
  </svg>
);
const Pipes: React.FC = () => (
  <svg viewBox="0 0 760 300" width="100%" height="100%">
    {[90, 330, 570].map((x) => <rect key={x} x={x} y={20} width={34} height={270} fill="#a9adb1" stroke={C.ink} strokeWidth={6} />)}
    {[70, 180].map((y) => <rect key={y} x={60} y={y} width={600} height={30} fill="#bfc3c6" stroke={C.ink} strokeWidth={6} />)}
    <path d="M 640 205 L 720 160" stroke={C.ink} strokeWidth={3} strokeDasharray="8 6" />
    <circle cx={725} cy={150} r={30} fill="#d9dcde" stroke={C.ink} strokeWidth={6} /><circle cx={725} cy={150} r={18} fill="#3a3024" />
  </svg>
);
const Engineering: React.FC<{ f: number }> = ({ f }) => {
  const tRes = 37.15, tStrong = 38.02, tBam = wordAt(15, "bamboo"), tCyc = wordAt(15, "cycle"), tPipe = wordAt(16, "construction"), tEng = 47.21;
  const away = lin(f, fr(tBam) - 6, fr(tBam) + 6);
  const bars = (lbl: string, a: number, b: number, t: number, y: number) => {
    const k = lin(f, fr(t), fr(t + 0.7), 0, 1, Easing.out(Easing.cubic));
    return (
      <div style={{ position: "absolute", left: 80, top: y, width: 900 }}>
        <div style={{ fontFamily: FONT.type, fontSize: 40, color: C.ink, marginBottom: 12, letterSpacing: 3 }}>{lbl}</div>
        {[["SOLID", a, "#8f887b"], ["HOLLOW", b, C.red]].map(([n, v, col]) => (
          <div key={n as string} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <div style={{ width: 170, fontFamily: FONT.head, fontSize: 40, color: C.ink }}>{n}</div>
            <div style={{ height: 58, width: 640 * (v as number) * k, background: col as string, boxShadow: `0 10px 16px ${C.shadow}`, transform: "rotate(-0.5deg)" }} />
          </div>
        ))}
      </div>
    );
  };
  const card = (t: number, y: number, label: string, el: React.ReactNode, h: number, rot: number) => (
    <Arrive f={f} t={t} x={70} y={y} w={760} h={h} rot={rot} z={12}>
      <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", boxShadow: `0 22px 22px ${C.shadow}`, clipPath: torn(y, "both", 16, 1.5) }} />
      <div style={{ position: "absolute", inset: "14px 20px" }}>{el}</div>
      <div style={{ position: "absolute", right: 18, top: -30, fontFamily: FONT.type, fontSize: 38, color: "#fff", background: C.red, padding: "2px 12px", transform: "rotate(-4deg)" }}>{label} ✓</div>
    </Arrive>
  );
  return (
    <>
      <Band f={f} t={37.0} color="#2a2622" seed={23} />
      <Stamp f={f} t={tRes} text="RESULT?" size={100} rot={-6} style={{ left: 70, top: 190, zIndex: 28 }} />
      <AbsoluteFill style={{ opacity: 1 - away, zIndex: 12 }}>
        {bars("STRENGTH", 1.0, 0.93, tStrong + 0.3, 420)}
        {bars("WEIGHT", 1.0, 0.55, tStrong + 1.6, 760)}
        <div style={{ position: "absolute", left: 80, top: 1080 }}><Highlight f={f} t={wordAt(14, "halki")} size={70}>Same strength. Less weight.</Highlight></div>
      </AbsoluteFill>
      {card(tBam - 0.1, 400, "hollow", <Bamboo />, 220, -1.2)}
      {card(tCyc - 0.1, 660, "hollow", <Cycle />, 270, 1)}
      {card(tPipe - 0.1, 960, "hollow", <Pipes />, 250, -0.8)}
      <Arrive f={f} t={tEng} x={850} y={250} w={190} h={420} rot={8} z={20} dist={200}>
        <XrayCard src="khokhli/femur.png" w={190} h={420} pad={22} />
      </Arrive>
      {[510, 795, 1085].map((y, i) => <Arrow key={y} f={f} t={tEng + 0.35 + i * 0.15} x0={830} y0={y} x1={940} y1={640 - i * 30} bend={-30} w={6} color={C.ink} />)}
      <Type f={f} t={tEng + 0.6} text={"Engineers ne nature se seekha"} size={40} style={{ position: "absolute", left: 140, top: 1250, zIndex: 27, background: C.yellow, padding: "6px 14px", transform: "rotate(-1deg)" }} />
    </>
  );
};

// ---------- scene 6: the blood factory ----------
const Marrow: React.FC<{ f: number }> = ({ f }) => {
  const t0 = 49.93, tDive = 50.6, tFac = 52.37, tRed = 56.09, tYel = 59.77;
  const dive = lin(f, fr(tDive), fr(tDive + 1.3), 0, 1, Easing.inOut(Easing.cubic));
  const red = lin(f, fr(tDive + 0.7), fr(tDive + 1.4));
  const ringScale = 1 + dive * 9;
  const t = (f - fr(tRed)) / FPS;
  const cells: React.ReactNode[] = [];
  if (f >= fr(tRed) - 10) {
    for (let i = 0; i < 26; i++) {
      const kind = i % 7 === 3 ? "w" : i % 5 === 1 ? "p" : "r";
      const u = ((t * 0.28 + i / 26) % 1 + 1) % 1; const x = -60 + u * 1200, y = 1000 + Math.sin(i * 2.1 + t * 2) * 10 - (kind === "p" ? 20 : 0);
      const el = kind === "r" ? <svg width={74} height={74} viewBox="-37 -37 74 74"><circle r={33} fill="#d8333a" stroke="#4a0a10" strokeWidth={4} /><circle r={14} fill="#b0222b" /></svg>
        : kind === "w" ? <svg width={84} height={84} viewBox="-42 -42 84 84"><path d="M -36 -4 C -40 -30 -10 -40 8 -34 C 34 -30 40 -6 34 14 C 30 34 4 40 -14 34 C -34 28 -32 14 -36 -4 Z" fill="#f4efe6" stroke="#4a0a10" strokeWidth={4} /><circle cx={4} cy={0} r={12} fill="#9b8fb0" /></svg>
          : <svg width={36} height={26} viewBox="-18 -13 36 26"><ellipse rx={15} ry={9} fill="#f2c94c" stroke="#4a0a10" strokeWidth={3} /></svg>;
      cells.push(<div key={i} style={{ position: "absolute", left: x, top: y - 37, opacity: lin(f, fr(tRed) - 10, fr(tRed) + 10), transform: `rotate(${i * 40 + t * 30}deg)`, zIndex: 14 }}>{el}</div>);
    }
  }
  const chip = (tt: number, y: number, dot: React.ReactNode, a: string, b: string) => (
    <Arrive f={f} t={tt} x={70} y={y} w={700} h={96} rot={-0.8} z={26} dist={140}>
      <div style={{ position: "absolute", inset: 0, background: "#f6f2ea", boxShadow: `0 14px 18px rgba(0,0,0,0.35)`, display: "flex", alignItems: "center", gap: 20, padding: "0 22px" }}>
        {dot}<span style={{ fontFamily: FONT.head, fontSize: 44, color: C.ink, whiteSpace: "nowrap" }}>{a}</span><span style={{ fontFamily: FONT.type, fontSize: 34, color: "#5a1018", whiteSpace: "nowrap" }}>{b}</span>
      </div>
    </Arrive>
  );
  const fat = Array.from({ length: 9 }, (_, i) => {
    const k = lin(f, fr(tYel + i * 0.12), fr(tYel + 0.5 + i * 0.12));
    const tt = (f - fr(tYel)) / FPS;
    return <div key={i} style={{ position: "absolute", left: 760 + (i % 3) * 80 + Math.sin(i) * 20, top: 560 + Math.floor(i / 3) * 95 - tt * 12, width: 70 + (i % 2) * 20, height: 70 + (i % 2) * 20, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #fff3b0, #f2c94c 60%, #c8962a)", border: "4px solid #4a0a10", transform: `scale(${k})`, zIndex: 15 }} />;
  });
  return (
    <>
      <AbsoluteFill style={{ background: C.blood, opacity: red, zIndex: 1 }} />
      <AbsoluteFill style={{ opacity: red * 0.5, zIndex: 1, background: "radial-gradient(circle at 50% 45%, rgba(255,120,120,0.35), transparent 55%)" }} />
      <Headline f={f} t={t0} text="Khaali jagah ≠ waste" size={96} y={190} color={red > 0.5 ? "#f6f2ea" : C.ink} />
      {dive < 1 && (
        <div style={{ position: "absolute", left: 540 - 210, top: 760 - 210, zIndex: 13, transform: `scale(${ringScale})`, opacity: 1 - lin(f, fr(tDive + 0.9), fr(tDive + 1.3)), filter: `drop-shadow(0 22px 20px ${C.shadow})` }}>
          <Arrive f={f} t={t0 + 0.05} x={0} y={0} w={420} h={420} dist={200}><Ring r={190} inner={120} fill={C.blood} /></Arrive>
        </div>
      )}
      {f >= fr(tFac) && <>
        <div style={{ position: "absolute", left: 70, top: 330, zIndex: 26 }}><Highlight f={f} t={tFac} size={120} color={C.yellow}>Bone marrow</Highlight></div>
        <Type f={f} t={tFac + 0.9} text={"= ek poori FACTORY"} size={56} color="#f6f2ea" style={{ position: "absolute", left: 80, top: 480, zIndex: 26 }} />
        {/* conveyor */}
        <Arrive f={f} t={tFac + 0.3} x={-20} y={1040} w={1120} h={70} z={13} dist={150}>
          <div style={{ position: "absolute", inset: 0, background: "#2a1a1a", borderRadius: 35, border: "6px solid #f6f2ea" }} />
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", top: 14, left: ((i * 95 + (f - fr(tFac)) * 3) % 1140) - 40, width: 40, height: 40, borderRadius: "50%", border: "5px solid #f6f2ea", transform: `rotate(${f * 6}deg)` }} />)}
        </Arrive>
      </>}
      {cells}
      <Stamp f={f} t={wordAt(20, "laakhon")} text="LAAKHON / SECOND" size={64} rot={-5} color="#f6f2ea" style={{ left: 280, top: 1170, zIndex: 27, mixBlendMode: "normal", opacity: 1 - lin(f, fr(tYel) - 6, fr(tYel)) }} />
      {chip(tRed + 0.35, 590, <span style={{ width: 40, height: 40, borderRadius: "50%", background: "#d8333a", border: "4px solid #4a0a10" }} />, "RED CELLS", "oxygen")}
      {chip(tRed + 1.3, 700, <span style={{ width: 40, height: 40, borderRadius: "50%", background: "#f4efe6", border: "4px solid #4a0a10" }} />, "WHITE CELLS", "infection fighters")}
      {chip(tRed + 2.3, 810, <span style={{ width: 34, height: 22, borderRadius: "50%", background: "#f2c94c", border: "4px solid #4a0a10" }} />, "PLATELETS", "bleeding stop")}
      {f >= fr(tYel) && <AbsoluteFill style={{ zIndex: 20 }}>
        {fat}
        <div style={{ position: "absolute", left: 60, top: 1130, zIndex: 27 }}><Highlight f={f} t={tYel + 0.4} size={60}>Yellow marrow = fat</Highlight></div>
        <Type f={f} t={wordAt(21, "energy")} text={"→ energy ka backup"} size={50} color="#f6f2ea" style={{ position: "absolute", left: 470, top: 1230, zIndex: 27 }} />
      </AbsoluteFill>}
    </>
  );
};

// ---------- scene 7: honeycomb ends ----------
const Trabecular: React.FC<{ r: number; seed?: number }> = ({ r, seed = 1 }) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 70; i++) { const a = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; const b = Math.sin(seed * 4.1 + i * 39.3) * 24634.6; pts.push([((a - Math.floor(a)) * 2 - 1) * r, ((b - Math.floor(b)) * 2 - 1) * r]); }
  const lines: string[] = [];
  pts.forEach((p, i) => { const d = pts.map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1]), j]).sort((x, y) => x[0] - y[0]).slice(1, 4); d.forEach(([, j]) => { if (j > i) lines.push(`M ${p[0]} ${p[1]} L ${pts[j][0]} ${pts[j][1]}`); }); });
  return (
    <svg width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
      <defs><clipPath id="cc"><circle r={r - 6} /></clipPath></defs>
      <circle r={r} fill="#7a2a24" />
      <g clipPath="url(#cc)"><path d={lines.join(" ")} stroke="#f3ead5" strokeWidth={13} strokeLinecap="round" fill="none" />{pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={8} fill="#f3ead5" />)}</g>
      <circle r={r - 3} fill="none" stroke={C.ink} strokeWidth={10} />
    </svg>
  );
};
const Hex: React.FC<{ squish: number }> = ({ squish }) => {
  const s = 46, rows: React.ReactNode[] = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) {
    const cx = i * s * 1.75 + (j % 2) * s * 0.875 + 60, cy = j * s * 1.5 + 60;
    const d = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3; return `${cx + s * Math.cos(a)},${cy + s * Math.sin(a) * (1 - squish * 0.25)}`; }).join(" ");
    rows.push(<polygon key={`${i}-${j}`} points={d} fill="#f2b632" stroke="#7a4a10" strokeWidth={8} />);
  }
  return <svg width={440} height={560} viewBox="0 0 440 560">{rows}</svg>;
};
const Honeycomb: React.FC<{ f: number }> = ({ f }) => {
  const tEnds = 63.86, tSpongy = wordAt(23, "spongy"), tHoney = wordAt(23, "honeycomb"), tJump = 69.95, tAbs = 72.75;
  const mag = ent(f, tEnds + 0.6, 200);
  const jt = (f - fr(tJump)) / FPS;
  // little figure hopping down three steps
  const step = Math.min(3, Math.max(0, Math.floor(jt / 0.55))), ph = jt > 0 ? (jt % 0.55) / 0.55 : 0;
  const fx = 160 + step * 110 + (step < 3 ? ph * 110 : 0), fy = 1050 + step * 50 - (step < 3 ? Math.sin(ph * Math.PI) * 70 - ph * 50 : 0) - 120;
  const hitK = jt > 0 ? Math.exp(-((jt % 0.55) / 0.15)) * (step < 3 ? 1 : 0) : 0;
  const squish = Math.max(hitK, lin(f, fr(tAbs), fr(tAbs + 0.2)) * (1 - lin(f, fr(tAbs + 0.5), fr(tAbs + 1.2))));
  return (
    <>
      <Band f={f} t={63.75} color="#2a2622" seed={31} />
      <Arrive f={f} t={63.8} x={60} y={300} w={330} h={720} rot={-3} z={12}>
        <XrayCard src="khokhli/femur.png" w={330} h={720} pad={36} label="ENDS" />
      </Arrive>
      <Headline f={f} t={tEnds} text="Ends ≠ khaali" size={100} y={175} />
      {mag.o > 0 && <>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 18, opacity: mag.o }}>
          <circle cx={235} cy={430} r={70} fill="none" stroke={C.yellow} strokeWidth={8} />
          <path d="M 300 400 L 520 380 M 290 480 L 520 640" stroke={C.yellow} strokeWidth={5} strokeDasharray="12 10" />
        </svg>
        <div style={{ position: "absolute", left: 500, top: 300, zIndex: 19, opacity: mag.o, transform: `translateY(${mag.y}px)` }}>
          <div style={{ position: "relative", width: 380, height: 380, filter: `drop-shadow(0 22px 20px ${C.shadow})` }}>
            <div style={{ position: "absolute", left: 10, top: 10 }}><Trabecular r={180} /></div>
            <div style={{ position: "absolute", left: 300, top: 300, width: 40, height: 200, background: "#5a3a24", border: "6px solid #1a1a1a", borderRadius: 14, transform: "rotate(-45deg)", transformOrigin: "top center" }} />
          </div>
        </div>
      </>}
      <div style={{ position: "absolute", left: 520, top: 700, zIndex: 26, opacity: 1 - lin(f, fr(tAbs) - 6, fr(tAbs)) }}>{f >= fr(tSpongy) - 4 && <Highlight f={f} t={tSpongy} size={64}>Spongy bone</Highlight>}</div>
      <Arrive f={f} t={tHoney} x={560} y={800} w={440} h={560} rot={2} z={16} dist={300}>
        <div style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 22px 20px ${C.shadow})` }}><Hex squish={squish} /></div>
      </Arrive>
      <Type f={f} t={tHoney + 0.5} text={"= honeycomb jaal"} size={44} style={{ position: "absolute", left: 70, top: 1070, zIndex: 27, opacity: 1 - lin(f, fr(tJump) - 8, fr(tJump)) }} />
      {/* stairs + jumper */}
      {f >= fr(tJump) - 12 && <>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 25, opacity: lin(f, fr(tJump) - 12, fr(tJump)) }}>
          <path d="M 60 1050 H 210 V 1100 H 320 V 1150 H 430 V 1200 H 560" fill="none" stroke="#f6f2ea" strokeWidth={10} strokeLinejoin="round" />
        </svg>
        <svg style={{ position: "absolute", left: fx - 40, top: fy - 10, width: 80, height: 130, zIndex: 26, overflow: "visible" }} viewBox="-40 -10 80 130">
          <g stroke="#f6f2ea" strokeWidth={10} strokeLinecap="round" fill="none"><path d="M 0 28 L 0 72 M 0 72 L -18 112 M 0 72 L 18 112 M 0 40 L -24 18 M 0 40 L 24 18" /></g>
          <circle cx={0} cy={10} r={16} fill="#f6f2ea" />
        </svg>
        {[0, 1, 2].map((i) => { const k = lin(f, fr(tAbs + i * 0.18), fr(tAbs + 0.6 + i * 0.18)); return k > 0 && k < 1 ? <svg key={i} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 25 }}><path d={`M ${430 + k * 260} ${1180 - k * 220} q 30 -30 60 0 q 30 30 60 0`} stroke={C.yellow} strokeWidth={8} fill="none" opacity={1 - k} /></svg> : null; })}
      </>}
      {f >= fr(tAbs) && <div style={{ position: "absolute", left: 520, top: 700, zIndex: 27 }}><Highlight f={f} t={tAbs + 0.2} size={64}>Shock absorber</Highlight></div>}
    </>
  );
};

// ---------- scene 8: payoff ----------
const Payoff: React.FC<{ f: number }> = ({ f }) => {
  const tK = wordAt(26, "khokhla"), tSmart = wordAt(27, "smart");
  const pin = (t: number, x: number, y: number, w: number, h: number, rot: number, el: React.ReactNode) => (
    <Arrive f={f} t={t} x={x} y={y} w={w} h={h} rot={rot} z={12} dist={220}>
      <div style={{ position: "absolute", inset: 0, background: "#fbf7ee", boxShadow: `0 16px 18px ${C.shadow}`, padding: 10 }}>{el}</div>
      <div style={{ position: "absolute", left: w / 2 - 12, top: -12, width: 24, height: 24, borderRadius: "50%", background: C.red, border: "3px solid #4a0a10" }} />
    </Arrive>
  );
  const cx = 540, cy = 820;
  const strings = [[200, 520], [880, 520], [190, 1090], [890, 1090]];
  return (
    <>
      <Band f={f} t={75.0} color="#2a2622" seed={41} />
      {pin(75.1, 70, 420, 260, 260, -4, <div style={{ width: "100%", height: "100%", transform: "scale(0.9)" }}><Bowler /></div>)}
      {pin(75.25, 750, 420, 260, 230, 3, <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}><Ring r={90} inner={58} /></div>)}
      {pin(75.4, 60, 990, 280, 200, 2, <Bamboo />)}
      {pin(75.55, 760, 990, 260, 230, -3, <div style={{ transform: "scale(0.5)", transformOrigin: "0 0" }}><Hex squish={0} /></div>)}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 13, opacity: lin(f, fr(75.6), fr(76.0)) }}>
        {strings.map(([x, y], i) => <path key={i} d={`M ${x} ${y} Q ${(x + cx) / 2} ${(y + cy) / 2 + 40} ${cx} ${cy}`} stroke={C.red} strokeWidth={4} fill="none" />)}
      </svg>
      <Arrive f={f} t={75.15} x={cx - 140} y={cy - 300} w={280} h={600} rot={-1} z={14}><XrayCard src="khokhli/femur.png" w={280} h={600} pad={30} /></Arrive>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 180, textAlign: "center", zIndex: 28 }}>
        {f >= fr(tK) - 4 && <Highlight f={f} t={tK} size={104} color="#f3ead5" style={{ borderBottom: `8px solid ${C.ink}` }}>Khokhla ≠ Kamzor</Highlight>}
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1130, textAlign: "center", zIndex: 28 }}>
        {f >= fr(tSmart) - 4 && <Highlight f={f} t={tSmart} size={88}>Khokhla = smart design</Highlight>}
      </div>
    </>
  );
};

// ---------- CTA ----------
const Cta: React.FC<{ f: number }> = ({ f }) => {
  const tF = wordAt(29, "follow"), a = 82.0;
  const click = f >= fr(tF + 0.5);
  const press = click ? 1 - 0.08 * Math.exp(-(f - fr(tF + 0.5)) / 3) : 1;
  return (
    <>
      <Arrive f={f} t={a + 0.1} x={290} y={330} w={500} h={500} z={14}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: C.yellow, transform: "translate(18px, 8px)" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", border: "12px solid #fbf7ee", boxShadow: `0 28px 26px ${C.shadow}` }}>
          <Img src={staticFile("khokhli/profile.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </Arrive>
      <Headline f={f} t={a + 0.4} text="Dr Imran Ali Arain" size={86} y={900} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1010, textAlign: "center", zIndex: 26 }}><Type f={f} t={a + 0.8} text={"@imran.a.arain"} size={56} /></div>
      <Arrive f={f} t={tF - 0.2} x={290} y={1120} w={500} h={130} z={27} dist={200}>
        <div style={{ position: "absolute", inset: 0, background: click ? "#e9e2d0" : C.yellow, border: `6px solid ${C.ink}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.head, fontSize: 70, color: C.ink, transform: `scale(${press})`, boxShadow: `0 16px 0 ${C.ink}` }}>{click ? "FOLLOWING ✓" : "FOLLOW 🦴"}</div>
      </Arrive>
      {f >= fr(tF + 0.2) && <svg style={{ position: "absolute", left: 660, top: 1180 + 60 * (1 - lin(f, fr(tF + 0.2), fr(tF + 0.5))), width: 90, height: 110, zIndex: 30 }} viewBox="0 0 90 110"><path d="M 20 10 L 20 80 L 38 64 L 52 96 L 64 90 L 50 60 L 74 60 Z" fill="#fbf7ee" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" /></svg>}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1310, textAlign: "center", zIndex: 26, fontFamily: FONT.type, fontSize: 34, color: "#5a5248", opacity: lin(f, fr(a + 1.4), fr(a + 1.8)) }}>Medical facts, aasaan zubaan mein</div>
    </>
  );
};

// ---------- captions ----------
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS; const c = CAPS.find((k) => s >= k.a - 0.05 && s < k.b + 0.12);
  if (!c || s > 87.6) return null;
  const k = lin(f, fr(c.a - 0.05), fr(c.a - 0.05) + 4);
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 1418, textAlign: "center", zIndex: 40 }}>
      <span style={{ display: "inline-block", fontFamily: FONT.type, fontSize: 52, color: "#fbf7ee", background: "rgba(22,17,13,0.86)", padding: "10px 26px", borderRadius: 8, transform: `translateY(${(1 - k) * 12}px)`, opacity: k, whiteSpace: "nowrap" }}>{c.t}</span>
    </div>
  );
};

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(["60px Anton", "40px 'Special Elite'", "900 40px 'Playfair Display'"].map((x) => document.fonts.load(x))).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

export const KhokhliReel: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  const on = { audio: true, ...(getInputProps() as { audio?: boolean }) };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Layer f={f} w={SC.hook}><Hook f={f} /></Layer>
      <Layer f={f} w={SC.bowler}><BowlerScene f={f} /></Layer>
      <Layer f={f} w={SC.question}><Question f={f} /></Layer>
      <Layer f={f} w={SC.physics}><Physics f={f} /></Layer>
      <Layer f={f} w={SC.engineering}><Engineering f={f} /></Layer>
      <Layer f={f} w={SC.marrow}><Marrow f={f} /></Layer>
      <Layer f={f} w={SC.honeycomb}><Honeycomb f={f} /></Layer>
      <Layer f={f} w={SC.payoff}><Payoff f={f} /></Layer>
      {f >= fr(SC.cta[0]) && <AbsoluteFill><Cta f={f} /></AbsoluteFill>}
      <Captions f={f} />
      <div style={{ position: "absolute", right: 24, bottom: 12, zIndex: 41, fontFamily: FONT.type, fontSize: 18, color: "rgba(60,50,40,0.6)" }}>3D anatomy: Z-Anatomy (CC BY-SA 4.0)</div>
      <Grain f={f} />
      {on.audio && <Audio src={staticFile("khokhli/mix.wav")} />}
    </AbsoluteFill>
  );
};
