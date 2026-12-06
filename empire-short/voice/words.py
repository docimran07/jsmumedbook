# word timings from measured speech spans (silencedetect) + the known script; words weighted by syllables
import json, re, sys
SEG = [  # (start, end, text)
 (0.18, 1.27, "One empire."), (1.52, 2.76, "Five conflicts."), (3.21, 4.79, "All still in the news today."),
 (5.49, 6.06, "Kashmir."), (6.48, 12.60, "In 1947, a British lawyer who had never been to India was given about five weeks to divide it."),
 (13.12, 15.15, "Kashmir is still disputed today."), (15.86, 16.51, "Palestine."), (16.99, 18.20, "During World War One,"),
 (18.43, 23.71, "Britain made competing promises to Arab leaders and to the Zionist movement over the same land."),
 (24.18, 25.77, "Then, in 1948,"), (26.03, 26.61, "it left."), (27.30, 28.24, "The Durand Line."), (28.71, 30.28, "Drawn in 1893,"),
 (30.46, 32.04, "it split the Pashtun people."), (32.38, 35.04, "Afghanistan has never formally recognised it."), (35.75, 36.26, "Africa."),
 (36.71, 40.29, "European powers set the rules for carving up the continent in Berlin,"), (40.52, 42.18, "with no Africans in the room."),
 (42.86, 43.42, "Hong Kong."), (43.84, 45.49, "Taken after the Opium War,"), (45.70, 47.57, "returned in 1997,"),
 (47.70, 49.86, "with promises still argued over today."), (51.06, 51.69, "The empire"), (51.81, 53.34, "didn't cause everything."),
 (53.71, 55.54, "But it drew the starting lines."), (55.91, 60.00, "Subscribe to Universal Chronicle for the history behind today's headlines."),
]
NUM = {"1947": 6, "1948": 6, "1893": 7, "1997": 6}
def syl(w):
    w = re.sub(r"[^a-z0-9']", "", w.lower())
    if w in NUM: return NUM[w]
    n = len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and not w.endswith("le") and len(w) > 3 else 0)
    return max(1, n)
out = []
for a, b, text in SEG:
    ws = text.split(); k = [syl(w) + 0.6 for w in ws]; tot = sum(k); t = a
    for w, kk in zip(ws, k):
        d = (b - a) * kk / tot
        out.append({"word": re.sub(r"[^A-Za-z0-9']", "", w), "start": round(t, 3), "end": round(t + d, 3)}); t += d
json.dump(out, open(sys.argv[1], "w"), indent=0)
for o in out: print(f'{o["start"]:6.2f} {o["word"]}')
