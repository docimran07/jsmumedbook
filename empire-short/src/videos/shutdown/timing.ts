// Every time here is read from the user's voice: shutdown/voice/words.json, forced word alignment (pocketsphinx)
// of the transcript actually spoken in the recording (shutdown/voice/transcript.txt). Seconds.
export const FPS = 30;
export const fr = (s: number) => Math.round(s * FPS);
export const TOTAL_S = 75.5;
export const SHUTDOWN_FRAMES = fr(TOTAL_S);

type Phrase = { a: number; b: number; t: string; w: [string, number, number][] };
export const P: Phrase[] = [
  { a: 0.13, b: 3.52, t: "Want to know if your paycheck is safe when Washington runs out of money?", w: [["Want", 0.13, 0.3], ["to", 0.3, 0.39], ["know", 0.39, 0.55], ["if", 0.55, 0.67], ["your", 0.67, 0.8], ["paycheck", 0.8, 1.28], ["is", 1.28, 1.47], ["safe", 1.47, 1.92], ["when", 1.92, 2.03], ["Washington", 2.03, 2.57], ["runs", 2.57, 2.85], ["out", 2.85, 2.94], ["of", 2.94, 3.07], ["money?", 3.07, 3.52]] },
  { a: 4.19, b: 8.4, t: "Ask an airport security officer who worked forty-three days without pay last year.", w: [["Ask", 4.19, 4.44], ["an", 4.44, 4.53], ["airport", 4.53, 4.87], ["security", 4.87, 5.34], ["officer", 5.34, 5.77], ["who", 5.77, 5.88], ["worked", 5.88, 6.16], ["forty-three", 6.16, 6.78], ["days", 6.78, 7.18], ["without", 7.18, 7.46], ["pay", 7.46, 7.69], ["last", 7.69, 8.02], ["year.", 8.02, 8.4]] },
  { a: 8.8, b: 10.9, t: "Here's why America keeps shutting down.", w: [["Here's", 8.8, 9.1], ["why", 9.1, 9.28], ["America", 9.28, 9.77], ["keeps", 9.77, 10.06], ["shutting", 10.06, 10.41], ["down.", 10.41, 10.9]] },
  { a: 11.26, b: 15.33, t: "Every year, Congress must pass twelve spending bills before October first.", w: [["Every", 11.26, 11.6], ["year,", 11.6, 11.86], ["Congress", 11.86, 12.46], ["must", 12.46, 12.64], ["pass", 12.64, 12.96], ["twelve", 12.96, 13.38], ["spending", 13.38, 13.8], ["bills", 13.8, 14.06], ["before", 14.06, 14.38], ["October", 14.38, 14.75], ["first.", 14.75, 15.33]] },
  { a: 15.54, b: 17.36, t: "It almost never finishes on time.", w: [["It", 15.54, 15.67], ["almost", 15.67, 15.94], ["never", 15.94, 16.32], ["finishes", 16.32, 16.76], ["on", 16.76, 16.9], ["time.", 16.9, 17.36]] },
  { a: 17.47, b: 19.61, t: "So it passes short-term patches instead.", w: [["So", 17.47, 17.65], ["it", 17.65, 17.72], ["passes", 17.72, 18.06], ["short-term", 18.06, 18.58], ["patches", 18.58, 18.98], ["instead.", 18.98, 19.61]] },
  { a: 19.83, b: 21.55, t: "When that runs out with no deal,", w: [["When", 19.83, 20.02], ["that", 20.02, 20.32], ["runs", 20.32, 20.56], ["out", 20.56, 20.72], ["with", 20.72, 20.83], ["no", 20.83, 21.01], ["deal,", 21.01, 21.55]] },
  { a: 21.79, b: 22.81, t: "money stops.", w: [["money", 21.79, 22.1], ["stops.", 22.1, 22.81]] },
  { a: 23.09, b: 25.84, t: "Since nineteen eighty, the law has been read strictly:", w: [["Since", 23.09, 23.36], ["nineteen", 23.36, 23.74], ["eighty,", 23.74, 24.2], ["the", 24.2, 24.35], ["law", 24.35, 24.63], ["has", 24.63, 24.77], ["been", 24.77, 24.9], ["read", 24.9, 25.14], ["strictly:", 25.14, 25.84]] },
  { a: 26.06, b: 28.79, t: "no approved funding, no non-essential work.", w: [["no", 26.06, 26.29], ["approved", 26.29, 26.64], ["funding,", 26.64, 27.36], ["no", 27.36, 27.66], ["non-essential", 27.66, 28.3], ["work.", 28.3, 28.79]] },
  { a: 28.97, b: 32.5, t: "Add the Senate's sixty-vote rule, and the minority party gets leverage.", w: [["Add", 28.97, 29.19], ["the", 29.19, 29.25], ["Senate's", 29.25, 29.65], ["sixty-vote", 29.65, 30.23], ["rule,", 30.23, 30.62], ["and", 30.62, 30.79], ["the", 30.79, 30.85], ["minority", 30.85, 31.33], ["party", 31.33, 31.61], ["gets", 31.61, 31.83], ["leverage.", 31.83, 32.5]] },
  { a: 32.66, b: 34.62, t: "Shutdowns became a bargaining weapon.", w: [["Shutdowns", 32.66, 33.25], ["became", 33.25, 33.57], ["a", 33.57, 33.63], ["bargaining", 33.63, 34.11], ["weapon.", 34.11, 34.62]] },
  { a: 34.92, b: 38.15, t: "Nineteen ninety-five: twenty-one days, over the budget.", w: [["Nineteen", 34.92, 35.29], ["ninety-five:", 35.29, 35.99], ["twenty-one", 36.29, 36.81], ["days,", 36.81, 37.33], ["over", 37.33, 37.59], ["the", 37.59, 37.67], ["budget.", 37.67, 38.15]] },
  { a: 38.38, b: 41.57, t: "Twenty thirteen: sixteen days, over Obamacare.", w: [["Twenty", 38.38, 38.63], ["thirteen:", 38.63, 39.43], ["sixteen", 39.43, 39.97], ["days,", 39.97, 40.49], ["over", 40.49, 40.79], ["Obamacare.", 40.79, 41.57]] },
  { a: 41.75, b: 45.05, t: "Twenty eighteen: thirty-five days, over the border wall.", w: [["Twenty", 41.75, 42.06], ["eighteen:", 42.06, 42.56], ["thirty-five", 42.86, 43.52], ["days,", 43.52, 44.0], ["over", 44.0, 44.23], ["the", 44.23, 44.31], ["border", 44.31, 44.68], ["wall.", 44.68, 45.05]] },
  { a: 45.19, b: 49.05, t: "Twenty twenty-five: forty-three days, the longest ever.", w: [["Twenty", 45.19, 45.46], ["twenty-five:", 45.46, 46.47], ["forty-three", 46.47, 47.21], ["days,", 47.21, 47.82], ["the", 47.82, 47.89], ["longest", 47.89, 48.6], ["ever.", 48.6, 49.05]] },
  { a: 50.09, b: 56.17, t: "And in twenty twenty-six, a seventy-six-day partial shutdown of Homeland Security, over immigration enforcement.", w: [["And", 50.09, 50.26], ["in", 50.26, 50.33], ["twenty", 50.33, 50.61], ["twenty-six,", 50.61, 51.48], ["a", 51.48, 51.59], ["seventy-six-day", 51.59, 52.65], ["partial", 52.65, 53.12], ["shutdown", 53.12, 53.59], ["of", 53.59, 53.66], ["Homeland", 53.66, 54.05], ["Security,", 54.05, 54.74], ["over", 54.74, 54.98], ["immigration", 54.98, 55.51], ["enforcement.", 55.51, 56.17]] },
  { a: 56.4, b: 60.56, t: "On December eleventh, Congress dodged another one, just hours before midnight.", w: [["On", 56.4, 56.53], ["December", 56.53, 56.92], ["eleventh,", 56.92, 57.48], ["Congress", 57.48, 57.95], ["dodged", 57.95, 58.32], ["another", 58.32, 58.65], ["one,", 58.65, 59.06], ["just", 59.06, 59.38], ["hours", 59.38, 59.76], ["before", 59.76, 60.03], ["midnight.", 60.03, 60.56]] },
  { a: 60.85, b: 62.88, t: "Next deadline: March nineteenth.", w: [["Next", 60.85, 61.14], ["deadline:", 61.14, 61.62], ["March", 62.01, 62.29], ["nineteenth.", 62.29, 62.88]] },
  { a: 63.22, b: 66.11, t: "Supporters call shutdowns a tool to force change.", w: [["Supporters", 63.22, 63.78], ["call", 63.78, 63.95], ["shutdowns", 63.95, 64.53], ["a", 64.53, 64.63], ["tool", 64.63, 65.01], ["to", 65.01, 65.14], ["force", 65.14, 65.45], ["change.", 65.45, 66.11]] },
  { a: 66.27, b: 68.77, t: "Critics say ordinary workers pay the price.", w: [["Critics", 66.27, 66.76], ["say", 66.76, 66.98], ["ordinary", 66.98, 67.45], ["workers", 67.45, 67.91], ["pay", 67.91, 68.08], ["the", 68.08, 68.15], ["price.", 68.15, 68.77]] },
  { a: 68.94, b: 72.43, t: "Follow Universal Chronicle for the history behind today's headlines.", w: [["Follow", 68.94, 69.25], ["Universal", 69.25, 69.76], ["Chronicle", 69.76, 70.44], ["for", 70.44, 70.53], ["the", 70.53, 70.62], ["history", 70.62, 71.09], ["behind", 71.09, 71.44], ["today's", 71.44, 71.8], ["headlines.", 71.8, 72.43]] },
];

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9'-]/g, "");
/** start time of the nth word in phrase pi beginning with `word` */
export const wordAt = (pi: number, word: string, nth = 0) => {
  let seen = 0;
  for (const [w, a] of P[pi].w) if (norm(w).startsWith(word.toLowerCase())) { if (seen === nth) return a; seen++; }
  throw new Error(`wordAt: ${word} not in phrase ${pi}`);
};

/** captions: 2-4 word groups on the real word times */
export const CAPS: { a: number; b: number; t: string }[] = (() => {
  const out: { a: number; b: number; t: string }[] = [];
  P.forEach(({ w }) => {
    let i = 0;
    while (i < w.length) {
      let j = i, len = 0;
      while (j < w.length && (j - i < 2 || (j - i < 4 && len + w[j][0].length < 16))) { len += w[j][0].length + 1; j++; }
      if (w.length - j === 1) j = w.length;   // no orphan word
      out.push({ a: w[i][1], b: w[j - 1][2], t: w.slice(i, j).map((x) => x[0]).join(" ") });
      i = j;
    }
  });
  for (let k = 0; k < out.length - 1; k++) if (out[k + 1].a - out[k].b < 0.45) out[k].b = out[k + 1].a; // no flicker in short gaps
  return out;
})();

// scene windows (s)
export const SC = {
  hook: [0, 8.6], board: [8.6, 11.1], bills: [11.1, 19.75], constitution: [19.75, 22.95], rule: [22.95, 28.85], senate: [28.85, 34.8],
  timeline: [34.8, 56.3], today: [56.3, 63.0], sides: [63.0, 68.85], cta: [68.85, TOTAL_S],
} as const;
