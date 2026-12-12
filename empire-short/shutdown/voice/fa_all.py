# Word timings for the real narration: each transcript line is force-aligned (pocketsphinx) inside its speech window.
import re, json
from fa2 import align
out = []
for pi, l in enumerate(open("transcript.txt").read().strip().split("\n")):
    ab, text = l.split("|"); a, b = map(float, ab.split()); text = text.strip()
    disp = text.split()
    sc, segs = align(a, b, text)
    if sc is None: sc, segs = align(a, b, text, pad=0.3)
    assert segs, text
    # map aligned (hyphen-split) words back onto display words
    k = 0; ws = []
    for dw in disp:
        n = len(re.sub(r"[^a-z' ]", " ", dw.lower().replace("-", " ")).split())
        part = segs[k:k + n]; k += n
        ws.append({"w": dw, "a": part[0][1], "b": part[-1][2]})
    out.append({"a": ws[0]["a"], "b": ws[-1]["b"], "t": text, "words": ws})
    print(pi, ws[0]["a"], ws[-1]["b"], " ".join(f"{w['w']}@{w['a']}" for w in ws)[:160])
json.dump(out, open("words.json", "w"), indent=1)
