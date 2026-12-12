# Per-chunk forced alignment against candidate transcripts; prints score per candidate.
import re, json, sys
from pocketsphinx import Decoder
raw = open("/tmp/claude-0/s/008183122630/scratchpad/v16.raw", "rb").read()
d = Decoder(samprate=16000)
def align(a, b, text, pad=0.15):
    a0 = max(0, a - pad); seg = raw[int(a0 * 16000) * 2:int((b + pad) * 16000) * 2]
    ws = re.sub(r"[^a-z' ]", " ", text.lower().replace("-", " ")).split()
    d.set_align_text(" ".join(ws)); d.start_utt(); d.process_raw(seg, full_utt=True); d.end_utt()
    h = d.hyp()
    if h is None: return None, []
    out = [(re.sub(r"\(\d+\)$", "", s.word), round(a0 + s.start_frame / 100, 2), round(a0 + (s.end_frame + 1) / 100, 2)) for s in d.seg() if s.word not in ("<s>", "</s>", "<sil>", "[NOISE]")]
    return h.score / max(1, len(seg) // 320), out
if __name__ == "__main__":
    a, b = float(sys.argv[1]), float(sys.argv[2])
    for t in sys.argv[3:]:
        sc, out = align(a, b, t); print(sc, t, out if sc is None else "")
