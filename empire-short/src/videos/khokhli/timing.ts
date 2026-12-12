// Every time here is read from the user's voice (khokhli/voice/phrases.json, silence-aligned). Seconds.
export const FPS = 30;
export const fr = (s: number) => Math.round(s * FPS);
export const TOTAL_S = 91.0;
export const KHOKHLI_FRAMES = fr(TOTAL_S);

// phrase windows [start, end] s
export const P: [number, number, string][] = [
  [0.0, 4.51, "Agar aap chahte hain ke aapka jism halka bhi ho aur mazboot bhi"],
  [4.88, 8.13, "toh aapki haddiyon ne yeh problem pehle se solve kar rakhi hai"],
  [8.6, 10.28, "Socho ek fast bowler ko"],
  [10.63, 13.79, "140 ki speed, poora wazan ek taang pe"],
  [14.14, 16.17, "phir bhi haddi nahi tootti"],
  [16.65, 19.15, "Lekin yeh haddi andar se khokhli hai"],
  [19.55, 22.09, "Sawal yeh hai: itni important cheez"],
  [22.39, 23.65, "solid kyun nahi?"],
  [24.23, 25.55, "Physics ka rule simple hai"],
  [25.91, 28.08, "Jab haddi mudti ya twist hoti hai"],
  [28.08, 30.91, "toh saara load uski outer wall uthati hai"],
  [31.32, 33.92, "Beech ka hissa almost kuch kaam nahi karta"],
  [34.28, 36.77, "Toh nature ne woh extra material nikaal diya"],
  [37.15, 37.63, "Result?"],
  [38.02, 41.34, "Haddi lagbhag utni hi strong, lekin kaafi halki"],
  [41.72, 44.73, "Yahi design aapko bamboo mein, cycle ke frame mein"],
  [44.73, 46.88, "aur construction pipes mein milega"],
  [47.21, 49.55, "Engineers ne yeh idea nature se hi seekha"],
  [49.93, 52.05, "Aur yeh khaali jagah waste nahi hoti"],
  [52.37, 55.65, "Iske andar hai bone marrow, ek poori factory"],
  [56.09, 59.49, "Red marrow har second laakhon naye blood cells banata hai"],
  [59.77, 63.44, "Aur yellow marrow fat store karta hai, yaani energy ka backup"],
  [63.86, 65.95, "Aur haddi ke ends khaali nahi hote"],
  [66.23, 69.59, "Wahan hota hai spongy bone, honeycomb jaisa jaal"],
  [69.95, 72.75, "Jab aap jump karte ho ya seedhiyan utarte ho"],
  [72.75, 74.74, "yahi jaal jhatka absorb karta hai"],
  [75.08, 77.17, "Toh agli dafa koi kahe 'khokhla'"],
  [77.51, 81.67, "yaad rakhna: khokhla hona kamzori nahi, smart design hai"],
  [82.01, 85.56, "Aise hi medical facts aasaan zubaan mein seekhne ke liye"],
  [85.56, 87.44, "follow karein: @imran.a.arain"],
];

const syl = (w: string) => Math.max(1, (w.toLowerCase().match(/[aeiou]+/g) || []).length + (/\d/.test(w) ? 3 : 0));
/** time a word starts, spread across its phrase by syllables */
export const wordAt = (pi: number, word: string, nth = 0) => {
  const [a, b, t] = P[pi]; const ws = t.split(/\s+/);
  const tot = ws.reduce((s, w) => s + syl(w), 0);
  let acc = 0, seen = 0;
  for (const w of ws) {
    if (w.toLowerCase().replace(/[^a-z0-9@.]/g, "").startsWith(word.toLowerCase())) { if (seen === nth) return a + (b - a) * acc / tot; seen++; }
    acc += syl(w);
  }
  return a;
};

/** captions: 2-4 word groups snapped to the phrase timing */
export const CAPS: { a: number; b: number; t: string }[] = (() => {
  const out: { a: number; b: number; t: string }[] = [];
  P.forEach(([a, b, t]) => {
    const ws = t.split(/\s+/); const tot = ws.reduce((s, w) => s + syl(w), 0);
    let i = 0, acc = 0;
    while (i < ws.length) {
      let j = i, len = 0;
      while (j < ws.length && (j - i < 2 || (j - i < 4 && len + ws[j].length < 16))) { len += ws[j].length + 1; j++; }
      if (ws.length - j === 1) j = ws.length;   // no orphan word
      const s0 = acc; for (let k = i; k < j; k++) acc += syl(ws[k]);
      out.push({ a: a + (b - a) * s0 / tot, b: a + (b - a) * acc / tot, t: ws.slice(i, j).join(" ") });
      i = j;
    }
  });
  for (let k = 0; k < out.length - 1; k++) if (out[k + 1].a - out[k].b < 0.45) out[k].b = out[k + 1].a; // no flicker in short gaps
  return out;
})();

// scene windows (s)
export const SC = {
  hook: [0, 8.4], bowler: [8.4, 16.4], question: [16.4, 24.0], physics: [24.0, 37.0], engineering: [37.0, 49.9],
  marrow: [49.9, 63.75], honeycomb: [63.75, 75.0], payoff: [75.0, 82.0], cta: [82.0, TOTAL_S],
} as const;
