// Times come from the user's voice: ubl/voice/asr.json (Whisper large-v3 word timings of the Urdu narration),
// snapped to the measured pauses (sil.txt). r = the Roman Urdu line from the script, u = start time of each spoken word.
export const FPS = 30;
export const fr = (s: number) => Math.round(s * FPS);
export const TOTAL_S = 113;
export const UBL_FRAMES = fr(TOTAL_S);

export const P: { a: number; b: number; r: string; u: number[] }[] = [
  { a: 0.0, b: 5.76, r: "Socho, aap kisi factory, kisi dukaan, kisi startup ko ek rupay ka qarz bhi na do…", u: [0.0, 0.42, 0.86, 1.24, 1.84, 2.3, 2.86, 3.32, 3.7, 3.84, 4.04, 4.56, 4.76, 4.94, 5.28, 5.46, 5.56] },
  { a: 6.09, b: 10.48, r: "aur phir bhi saal ka 130 arab rupay profit kama lo.", u: [6.09, 6.14, 6.52, 6.82, 7.26, 7.48, 8.0, 8.24, 8.78, 9.18, 9.44, 10.0] },
  { a: 10.85, b: 13.98, r: "Aur shayad aap ki apni salary bhi isi bank mein aati ho.", u: [10.85, 10.86, 11.34, 11.5, 11.7, 12.12, 12.48, 12.82, 13.14, 13.38, 13.54, 13.8] },
  { a: 14.41, b: 16.18, r: "Main baat kar raha hoon UBL ki,", u: [14.41, 14.44, 14.72, 14.86, 15.12, 15.32, 15.66, 15.88, 15.98] },
  { a: 16.18, b: 21.08, r: "jo aaj deposits ke hisaab se Pakistan ka sab se bara bank ban chuka hai.", u: [16.18, 16.66, 17.06, 17.68, 17.76, 18.12, 18.3, 18.98, 19.14, 19.62, 19.7, 20.14, 20.44, 20.6, 20.9] },
  { a: 21.54, b: 24.48, r: "Lekin is growth ka asal raaz deposits nahi…", u: [21.54, 21.8, 22.0, 22.44, 22.62, 23.14, 23.56, 24.32] },
  { a: 25.05, b: 25.92, r: "State Bank hai.", u: [25.05, 25.44, 25.74] },
  { a: 26.46, b: 30.1, r: "Har hafte State Bank banks ko 7 din ke liye paisa deta hai.", u: [26.46, 26.6, 27.0, 27.36, 27.7, 28.12, 28.26, 28.72, 28.96, 29.04, 29.26, 29.56, 29.92] },
  { a: 30.47, b: 31.66, r: "Isay OMO kehte hain,", u: [30.47, 30.66, 30.96, 31.08, 31.2, 31.54] },
  { a: 32.03, b: 33.64, r: "rate lagbhag 11 percent.", u: [32.03, 32.2, 32.66, 32.86, 33.24] },
  { a: 34.09, b: 36.58, r: "UBL ne yeh window sab se zyada use ki.", u: [34.09, 34.2, 34.4, 34.48, 34.64, 34.9, 35.24, 35.7, 35.82, 36.12, 36.36] },
  { a: 37.01, b: 40.84, r: "Reports ke mutabiq taqreeban Rs 6.6 trillion,", u: [37.01, 37.32, 37.42, 37.92, 38.52, 38.78, 39.52, 39.9, 40.56] },
  { a: 40.84, b: 43.72, r: "yani poore system ka lagbhag aadha.", u: [40.84, 41.4, 41.9, 42.34, 42.52, 42.92, 43.16] },
  { a: 44.19, b: 47.4, r: "Phir yehi paisa jaata hai government ke T-bills aur bonds mein.", u: [44.19, 44.26, 44.56, 44.86, 45.2, 45.36, 45.86, 46.0, 46.28, 46.54, 46.8, 47.24] },
  { a: 47.81, b: 49.42, r: "Sasta uthao, mehnga lagao,", u: [47.81, 48.14, 48.44, 49.06] },
  { a: 49.42, b: 51.04, r: "beech ka farq profit.", u: [49.42, 49.98, 50.1, 50.44] },
  { a: 51.53, b: 52.14, r: "Aisa kyun?", u: [51.53, 51.66] },
  { a: 52.43, b: 53.8, r: "Kyunke IMF ki shart hai", u: [52.43, 52.62, 52.92, 52.98, 53.12, 53.26, 53.64] },
  { a: 53.8, b: 57.08, r: "ke government State Bank se seedha qarz nahi le sakti.", u: [53.8, 54.1, 54.56, 54.96, 55.24, 55.42, 55.92, 56.22, 56.42, 56.74] },
  { a: 57.48, b: 58.92, r: "To paisa ghoom kar aata hai:", u: [57.48, 57.48, 57.86, 58.26, 58.42, 58.74] },
  { a: 59.27, b: 61.5, r: "State Bank se bank, aur bank se government.", u: [59.27, 59.5, 59.76, 59.9, 60.24, 60.52, 60.88, 61.04] },
  { a: 61.5, b: 63.98, r: "Bank beech mein apna margin rakh leta hai.", u: [61.5, 62.1, 62.36, 62.52, 62.92, 63.3, 63.52, 63.78] },
  { a: 64.44, b: 64.8, r: "Result?", u: [64.44] },
  { a: 65.2, b: 68.22, r: "UBL ki investments Rs 10 trillion ke qareeb hain,", u: [65.2, 65.28, 65.5, 65.58, 65.72, 66.38, 66.74, 67.3, 67.56, 67.74, 68.04] },
  { a: 68.22, b: 70.72, r: "aur logon aur businesses ko diye gaye qarz", u: [68.22, 68.6, 69.06, 69.26, 69.78, 69.92, 70.3, 70.4] },
  { a: 70.72, b: 73.06, r: "sirf Rs 1.4 trillion.", u: [70.72, 71.3, 71.68, 72.22, 72.6] },
  { a: 73.55, b: 76.06, r: "Analysts ise seedha 'carry trade' keh rahe hain.", u: [73.55, 74.02, 74.34, 74.7, 75.08, 75.38, 75.66, 75.88] },
  { a: 76.45, b: 78.5, r: "Raftar podcast mein to yahan tak kaha gaya", u: [76.45, 76.78, 77.3, 77.38, 77.52, 77.92, 78.06, 78.3] },
  { a: 78.5, b: 80.84, r: "ke bank hedge fund ki tarah chal raha hai.", u: [78.5, 78.8, 79.16, 79.52, 79.8, 79.92, 80.18, 80.42, 80.64] },
  { a: 81.33, b: 82.28, r: "Ab sawal yeh hai:", u: [81.33, 81.38, 81.8, 82.0] },
  { a: 82.28, b: 85.88, r: "agar ek bank system ka aadha OMO utha raha hai,", u: [82.28, 82.84, 83.28, 83.56, 84.0, 84.14, 84.72, 84.94, 85.06, 85.2, 85.36, 85.64] },
  { a: 85.88, b: 89.26, r: "to State Bank ne itna concentration allow kyun kiya?", u: [85.88, 86.24, 86.62, 86.88, 87.06, 87.4, 88.22, 88.54, 88.86] },
  { a: 89.61, b: 92.12, r: "Aur agar interest rates ka cycle ulta ghoom gaya,", u: [89.61, 89.64, 89.98, 90.36, 90.66, 90.76, 91.24, 91.64, 91.9] },
  { a: 92.12, b: 93.7, r: "to risk kis ka hoga?", u: [92.12, 92.52, 92.92, 93.14, 93.26] },
  { a: 94.07, b: 95.28, r: "Aur sab se bara sawal:", u: [94.07, 94.14, 94.58, 94.66, 94.9] },
  { a: 95.69, b: 97.94, r: "jab bank government ko hi qarz de raha hai,", u: [95.69, 95.86, 96.18, 96.82, 96.9, 97.1, 97.34, 97.58, 97.76] },
  { a: 97.94, b: 100.16, r: "to aap ke business ko kaun dega?", u: [97.94, 98.28, 98.6, 98.84, 99.2, 99.28, 99.72, 99.94] },
  { a: 100.58, b: 101.6, r: "Aap ka kya khayal hai:", u: [100.58, 100.64, 100.8, 101.04, 101.32] },
  { a: 101.83, b: 103.9, r: "smart banking ya khatarnak game?", u: [101.83, 102.14, 102.62, 103.0, 103.56] },
  { a: 104.2, b: 104.94, r: "Comment mein batayein.", u: [104.2, 104.46, 104.54] },
  { a: 105.21, b: 108.34, r: "Aur aisi hi asaan economic explainers ke liye follow karein", u: [105.21, 105.24, 105.62, 105.86, 106.34, 106.82, 107.44, 107.46, 107.7, 108.04] },
  { a: 108.34, b: 110.32, r: "@imran.a.arain", u: [108.34, 108.94, 109.56] },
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
