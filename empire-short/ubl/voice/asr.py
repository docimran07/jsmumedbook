# Urdu transcription with word timings (faster-whisper large-v3, CPU int8). Writes asr.json.
import json, sys
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[2] if len(sys.argv) > 2 else "large-v3", device="cpu", compute_type="int8", cpu_threads=4)
import numpy as np
audio = np.fromfile(sys.argv[1], dtype=np.float32) if sys.argv[1].endswith(".f32") else sys.argv[1]
segs, info = m.transcribe(audio, language="ur", word_timestamps=True, beam_size=5, vad_filter=False)
out = []
for s in segs:
    out.append({"a": s.start, "b": s.end, "t": s.text, "w": [[w.word, round(w.start, 2), round(w.end, 2), round(w.probability, 2)] for w in s.words]})
    print(f"{s.start:6.2f}-{s.end:6.2f} {s.text}", flush=True)
json.dump(out, open("asr.json", "w"), ensure_ascii=False, indent=0)
