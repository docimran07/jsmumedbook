# asr.json (Urdu word times) + roman.txt (Roman Urdu lines, same order) -> src/videos/ubl/timing.ts
import json
A = json.load(open("asr.json")); R = open("roman.txt").read().strip().split("\n"); assert len(A) == len(R)
S = [tuple(map(float, l.split())) for l in open("sil.txt")]
def snap(t):   # a word that starts inside a pause really starts at the pause's end
    for a, b in S:
        if a - 0.05 <= t < b: return b
    return t
P = []
for s, r in zip(A, R):
    w = [[x[0].strip(), round(snap(x[1]), 2), round(x[2], 2)] for x in s["w"]]
    # Whisper starts a phrase where the previous one ended; if a pause begins just after, speech starts at its end
    for a, b in S:
        if w[0][1] - 0.05 <= a <= w[0][1] + 0.6 and b < w[0][2]: w[0][1] = round(b, 2); break
    for i in range(1, len(w)): w[i][1] = max(w[i][1], w[i - 1][1])
    P.append({"a": w[0][1], "b": round(s["w"][-1][2], 2), "r": r, "u": [x[1] for x in w]})
rows = ",\n".join("  { a: %s, b: %s, r: %s, u: %s }" % (p["a"], p["b"], json.dumps(p["r"], ensure_ascii=False), json.dumps(p["u"])) for p in P)
open("../../src/videos/met/timing.ts", "w").write('''// Times come from the user's voice: ubl/voice/asr.json (Whisper large-v3 word timings of the Urdu narration),
// snapped to the measured pauses (sil.txt). r = the Roman Urdu line from the script, u = start time of each spoken word.
export const FPS = 30;
export const fr = (s: number) => Math.round(s * FPS);
export const TOTAL_S = 146.5;
export const MET_FRAMES = fr(TOTAL_S);

export const P: { a: number; b: number; r: string; u: number[] }[] = [
%s,
];
/** start (s) of spoken word k of phrase p (negative k counts from the end) */
export const T = (p: number, k = 0) => { const u = P[p].u; return u[k < 0 ? u.length + k : Math.min(k, u.length - 1)]; };

/** captions: Roman Urdu words in 2-4 word groups, each word placed proportionally on the spoken words */
export const CAPS: { a: number; b: number; t: string }[] = (() => {
  const out: { a: number; b: number; t: string }[] = [];
  P.forEach(({ b, r, u }) => {
    const ws = r.split(/\\s+/); const at = (i: number) => (i >= ws.length ? b : u[Math.min(u.length - 1, Math.floor((i * u.length) / ws.length))]);
    let i = 0;
    while (i < ws.length) {
      let j = i, len = 0;
      while (j < ws.length && (j - i < 2 || (j - i < 4 && len + ws[j].length < 16))) { len += ws[j].length + 1; j++; }
      if (ws.length - j === 1) j = ws.length;
      out.push({ a: at(i), b: at(j), t: ws.slice(i, j).join(" ") });
      i = j;
    }
  });
  for (let k = 0; k < out.length - 1; k++) if (out[k + 1].a - out[k].b < 0.45) out[k].b = out[k + 1].a;
  return out;
})();
''' % rows)
for i, p in enumerate(P): print(i, p["a"], p["b"], p["r"][:50])
