// Times come from the user's voice: ubl/voice/asr.json (Whisper large-v3 word timings of the Urdu narration),
// snapped to the measured pauses (sil.txt). r = the Roman Urdu line from the script, u = start time of each spoken word.
export const FPS = 30;
export const fr = (s: number) => Math.round(s * FPS);
export const TOTAL_S = 146.5;
export const MET_FRAMES = fr(TOTAL_S);

export const P: { a: number; b: number; r: string; u: number[] }[] = [
  { a: 0.0, b: 3.8, r: "Socho diabetes ke mareez ki sirf sugar hi control na ho,", u: [0.0, 0.48, 1.44, 1.58, 1.94, 2.1, 2.5, 3.0, 3.12, 3.48, 3.64] },
  { a: 4.2, b: 6.72, r: "balke us ka dil aur gurde bhi mehfooz rahein.", u: [4.2, 4.44, 4.58, 4.72, 5.14, 5.38, 5.82, 6.04, 6.42] },
  { a: 7.25, b: 9.06, r: "Rasheed sahab 52 saal ke hain,", u: [7.25, 7.5, 7.96, 8.42, 8.74, 8.92] },
  { a: 9.45, b: 13.4, r: "aur das saal se roz nashte ke baad metformin ki goli lete hain.", u: [9.45, 9.5, 9.9, 10.2, 10.4, 10.88, 11.32, 11.46, 11.7, 12.1, 12.5, 12.64, 12.92, 13.24] },
  { a: 13.78, b: 15.8, r: "Unhein laga yahi sab se behtar ilaaj hai.", u: [13.78, 13.94, 14.24, 14.64, 14.9, 14.96, 15.32, 15.7] },
  { a: 16.25, b: 18.18, r: "Lekin December 2026 mein", u: [16.25, 16.5, 17.0, 17.4, 17.98] },
  { a: 18.18, b: 20.7, r: "ADA ne ye kahani badal di.", u: [18.18, 18.74, 18.9, 19.1, 19.24, 19.5, 20.0, 20.46] },
  { a: 21.16, b: 24.44, r: "Kai dahaiyon se medical college mein ek hi sabaq parhaya gaya:", u: [21.16, 21.32, 21.74, 21.92, 22.46, 22.76, 22.98, 23.42, 23.54, 23.8, 24.16] },
  { a: 24.84, b: 27.84, r: "Type 2 diabetes ho to pehle metformin shuru karo.", u: [24.84, 24.98, 25.24, 25.76, 25.9, 26.3, 26.76, 26.96, 27.3, 27.6] },
  { a: 28.26, b: 31.48, r: "Ye sasti thi, mehfooz thi, aur aazmayi hui thi.", u: [28.26, 28.26, 28.78, 29.04, 29.74, 30.06, 30.38, 31.0, 31.24] },
  { a: 31.86, b: 34.82, r: "Is liye diabetes ki dawaon ki badshah yahi thi.", u: [31.86, 31.92, 32.3, 32.96, 33.1, 33.5, 33.6, 34.1, 34.54] },
  { a: 35.25, b: 38.68, r: "Ab ADA ke 2027 Standards of Care ka kehna hai", u: [35.25, 35.32, 35.78, 35.82, 36.0, 36.12, 36.62, 37.18, 37.72, 37.78, 38.02, 38.16, 38.48] },
  { a: 38.68, b: 42.88, r: "ke metformin ko aam taur par third-line therapy samjha jaye.", u: [38.68, 39.04, 39.32, 39.78, 39.98, 40.58, 40.8, 41.1, 41.56, 41.8, 42.22, 42.58] },
  { a: 43.23, b: 45.18, r: "Pehle number par do classes aa gayi hain:", u: [43.23, 43.42, 43.74, 44.0, 44.26, 44.64, 44.8, 44.98] },
  { a: 45.54, b: 48.12, r: "SGLT2 inhibitors aur", u: [45.54, 45.64, 45.86, 45.98, 46.16, 46.36, 47.06, 47.46, 47.78, 47.92] },
  { a: 48.12, b: 49.5, r: "GLP-1 based therapies.", u: [48.12, 48.62, 48.92] },
  { a: 49.97, b: 52.52, r: "Pehli class hai SGLT2 inhibitors,", u: [49.97, 50.16, 50.48, 50.64, 51.04, 51.28, 51.36, 51.62, 51.76] },
  { a: 52.52, b: 55.3, r: "jaise empagliflozin aur dapagliflozin.", u: [52.52, 53.06, 54.0, 54.28] },
  { a: 55.62, b: 57.08, r: "Ye sirf sugar kam nahi kartin.", u: [55.62, 55.66, 55.98, 56.32, 56.54, 56.68] },
  { a: 57.08, b: 61.14, r: "Inke trials mein dil aur gurdon ki hifazat ke saboot mile hain.", u: [57.08, 57.49, 57.68, 58.14, 58.26, 58.82, 59.0, 59.46, 59.6, 60.08, 60.24, 60.68, 60.96] },
  { a: 61.53, b: 63.8, r: "Is liye 2027 ke Standards", u: [61.53, 61.58, 61.94, 62.44, 63.0, 63.16] },
  { a: 63.8, b: 66.92, r: "inhein pehle se zyada jaldi shuru karne par zor dete hain,", u: [63.8, 64.02, 64.48, 64.62, 65.1, 65.36, 65.68, 65.96, 66.14, 66.42, 66.72] },
  { a: 66.92, b: 70.56, r: "yahan tak ke gurde kharab hone se pehle bachao ke liye bhi.", u: [66.92, 67.46, 67.68, 67.86, 68.28, 68.72, 69.02, 69.16, 69.6, 69.94, 70.08, 70.28] },
  { a: 70.97, b: 72.5, r: "Doosri class hai", u: [70.97, 71.24, 71.6, 71.78, 72.14, 72.26] },
  { a: 72.5, b: 73.76, r: "GLP-1 based therapies,", u: [72.5, 72.9, 73.2] },
  { a: 73.76, b: 76.26, r: "jaise semaglutide aur tirzepatide.", u: [73.76, 74.4, 75.2, 75.42] },
  { a: 76.58, b: 77.74, r: "Ye wazan kam karti hain,", u: [76.58, 76.62, 77.0, 77.22, 77.56] },
  { a: 77.74, b: 79.58, r: "metabolism behtar karti hain,", u: [77.74, 78.64, 79.14, 79.44] },
  { a: 79.58, b: 81.42, r: "aur dil ko bhi faida deti hain.", u: [79.58, 79.98, 80.36, 80.42, 80.62, 80.94, 81.24] },
  { a: 81.75, b: 85.3, r: "ADA ab inhein cardio-kidney-metabolic faide ki wajah se", u: [81.75, 81.94, 82.2, 82.42, 82.72, 83.32, 83.78, 84.38, 84.74, 84.82, 85.12] },
  { a: 85.3, b: 86.72, r: "preferred dawa kehta hai.", u: [85.3, 85.92, 86.18, 86.56] },
  { a: 87.16, b: 88.38, r: "To kya metformin khatam?", u: [87.16, 87.16, 87.36, 87.92] },
  { a: 88.71, b: 88.94, r: "Nahi,", u: [88.71] },
  { a: 89.51, b: 91.02, r: "metformin khatam nahi hui.", u: [89.51, 90.02, 90.38, 90.6] },
  { a: 91.42, b: 93.62, r: "Ab bhi ye sugar achhi tarah kam karti hai", u: [91.42, 91.48, 91.74, 91.86, 92.18, 92.62, 92.88, 93.12, 93.48] },
  { a: 93.62, b: 94.78, r: "aur mehfooz hai.", u: [93.62, 94.04, 94.58] },
  { a: 95.21, b: 96.46, r: "Guideline khud kehti hai", u: [95.21, 95.5, 95.66, 95.94, 96.32] },
  { a: 96.46, b: 99.2, r: "ke agar SGLT2 ya", u: [96.46, 96.74, 97.14, 97.38, 97.66, 97.7, 97.9, 98.12, 98.6, 98.82, 98.98] },
  { a: 99.2, b: 100.6, r: "GLP-1 bardasht na ho,", u: [99.2, 99.64, 100.2, 100.38] },
  { a: 100.6, b: 101.44, r: "mana ho,", u: [100.6, 101.24] },
  { a: 101.44, b: 103.4, r: "ya mareez ke liye munasib na ho,", u: [101.44, 101.88, 102.22, 102.34, 102.54, 103.02, 103.22] },
  { a: 103.81, b: 105.9, r: "to metformin pehle bhi di ja sakti hai.", u: [103.81, 103.82, 104.44, 104.88, 105.1, 105.22, 105.38, 105.74] },
  { a: 106.35, b: 108.48, r: "Bachon mein Type 2 diabetes ke liye", u: [106.35, 106.68, 106.84, 107.2, 107.52, 108.04, 108.16] },
  { a: 108.48, b: 110.42, r: "ab bhi pehli dawa yahi hai.", u: [108.48, 108.82, 109.12, 109.5, 109.82, 110.2] },
  { a: 110.85, b: 112.62, r: "Is ka sirf darja badla hai,", u: [110.85, 110.88, 111.06, 111.62, 112.12, 112.42] },
  { a: 113.06, b: 114.7, r: "ye ilaaj se bahar nahi hui.", u: [113.06, 113.12, 113.56, 113.68, 114.1, 114.28] },
  { a: 115.06, b: 116.08, r: "Asal paigham ye hai", u: [115.06, 115.22, 115.64, 115.84] },
  { a: 116.08, b: 118.24, r: "ke Type 2 diabetes ka ilaaj", u: [116.08, 116.4, 116.78, 117.08, 117.6, 117.72] },
  { a: 118.24, b: 121.04, r: "ab sirf sugar ka number theek karna nahi raha.", u: [118.24, 118.46, 118.9, 119.26, 119.4, 119.82, 120.08, 120.42, 120.64] },
  { a: 121.37, b: 123.64, r: "Ab maqsad poore jism ko bachana hai.", u: [121.37, 121.44, 121.96, 122.48, 122.86, 123.02, 123.48] },
  { a: 124.07, b: 125.9, r: "Lekin ek zaroori baat yaad rakhein:", u: [124.07, 124.3, 124.66, 125.08, 125.26, 125.54] },
  { a: 126.34, b: 127.16, r: "koi bhi mareez", u: [126.34, 126.62, 126.8] },
  { a: 127.16, b: 129.08, r: "apni dawa khud band na kare.", u: [127.16, 127.62, 127.92, 128.38, 128.6, 128.72] },
  { a: 129.41, b: 132.18, r: "Har tabdeeli apne doctor ke mashware se hi karein.", u: [129.41, 129.62, 130.12, 130.58, 130.94, 131.08, 131.58, 131.68, 131.9] },
  { a: 132.56, b: 134.16, r: "Rasheed sahab ki goli wahi hai,", u: [132.56, 132.8, 133.18, 133.28, 133.62, 133.98] },
  { a: 134.57, b: 136.6, r: "lekin ab us ka darja badal chuka hai.", u: [134.57, 134.78, 135.1, 135.28, 135.38, 135.88, 136.16, 136.44] },
  { a: 137.06, b: 138.06, r: "Medical guidelines ke", u: [137.06, 137.38, 137.72, 137.94] },
  { a: 138.06, b: 139.22, r: "aise hi updates", u: [138.06, 138.52, 138.74, 138.88] },
  { a: 139.22, b: 141.6, r: "aasaan zabaan mein samajhne ke liye follow karein", u: [139.22, 139.78, 140.12, 140.22, 140.68, 140.76, 141.0, 141.32] },
  { a: 141.6, b: 143.76, r: "@imran.a.arain", u: [141.6, 142.32, 142.94] },
];
/** start (s) of spoken word k of phrase p (negative k counts from the end) */
export const T = (p: number, k = 0) => { const u = P[p].u; return u[k < 0 ? u.length + k : Math.min(k, u.length - 1)]; };

/** captions: Roman Urdu words in 2-4 word groups, each word placed proportionally on the spoken words */
export const CAPS: { a: number; b: number; t: string }[] = (() => {
  const out: { a: number; b: number; t: string }[] = [];
  P.forEach(({ b, r, u }) => {
    const ws = r.split(/\s+/); const at = (i: number) => (i >= ws.length ? b : u[Math.min(u.length - 1, Math.floor((i * u.length) / ws.length))]);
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
