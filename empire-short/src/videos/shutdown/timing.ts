// Every time here is read from the user's voice (shutdown/voice/phrases.json, silence-aligned). Seconds.
export const FPS = 30;
export const fr = (s: number) => Math.round(s * FPS);
export const TOTAL_S = 75.5;
export const SHUTDOWN_FRAMES = fr(TOTAL_S);

// phrase windows [start, end] s
export const P: [number, number, string][] = [
  [0.0, 3.368, "Want to know if your paycheck is safe when Washington runs out of money?"],
  [4.232, 7.359, "Ask an airport security officer who worked forty-three days without pay last year."],
  [7.359, 8.253, "And this keeps happening."],
  [8.87, 10.752, "So why does the most powerful government on Earth keep switching itself off?"],
  [11.283, 13.692, "It starts with one line in the Constitution."],
  [13.692, 17.213, "No money can leave the Treasury unless Congress approves it by law."],
  [17.506, 21.402, "So every year, Congress has to pass twelve spending bills before October first."],
  [21.773, 22.655, "It almost never finishes on time."],
  [23.133, 25.687, "Instead, it tapes over the gap with short-term patches."],
  [26.082, 28.645, "For a long time, agencies kept working through funding gaps anyway."],
  [29.014, 32.349, "Then in nineteen eighty, the Attorney General read an old eighteen-hundreds law strictly:"],
  [32.724, 34.47, "no approved funding, no non-essential work."],
  [34.945, 35.888, "The switch could now actually flip off."],
  [36.331, 40.336, "Add the Senate's sixty-vote rule, and the minority party gets real leverage."],
  [40.556, 42.536, "Shutdowns turned into a bargaining weapon."],
  [42.904, 44.899, "Nineteen ninety-five: twenty-one days, over the budget."],
  [45.238, 47.602, "Twenty thirteen: sixteen days, over Obamacare."],
  [47.857, 49.546, "Twenty eighteen: thirty-five days, over the border wall."],
  [50.124, 51.769, "Twenty twenty-five: forty-three days, the longest ever."],
  [51.769, 56.021, "And in twenty twenty-six, a seventy-six-day partial shutdown of Homeland Security, over immigration enforcement."],
  [56.459, 60.406, "On December eleventh, Congress dodged another one, just hours before midnight."],
  [60.85, 61.631, "But it only bought time."],
  [62.014, 62.73, "The next deadline is March nineteenth."],
  [63.28, 65.963, "Supporters say shutdowns are a tool to force change."],
  [66.422, 68.618, "Critics say ordinary workers pay the price."],
  [69.017, 72.284, "Follow Universal Chronicle for the history behind today's headlines."],
];

const syl = (w: string) => Math.max(1, (w.toLowerCase().match(/[aeiou]+/g) || []).length + 0);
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
  hook: [0, 7.3], board: [7.3, 11.1], constitution: [11.1, 17.4], bills: [17.4, 25.95], rule: [25.95, 36.2], senate: [36.2, 42.75],
  timeline: [42.75, 56.3], today: [56.3, 63.0], sides: [63.0, 68.9], cta: [68.9, TOTAL_S],
} as const;
