"""Voice for a studio reel: python3 voice.py <reel>. Reads reels/<reel>.json, writes work/<reel>/vo.wav and times.json."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
reel = sys.argv[1]
spec = json.load(open(f"{HERE}/reels/{reel}.json"))
work = f"{HERE}/work/{reel}"; os.makedirs(work, exist_ok=True)
k = Kokoro(os.path.expanduser("~/tts/kokoro-v1.0.int8.onnx"), os.path.expanduser("~/tts/voices-v1.0.bin"))
out, lines, t = [], [], 0.0
for ln in spec["lines"]:
    s, sr = k.create(ln["say"], voice=spec.get("voice", "am_michael"), speed=ln.get("speed", spec.get("speed", 1.12)), lang="en-us")
    i = np.where(np.abs(s) > 0.01)[0]; s = s[max(i[0] - 200, 0): i[-1] + 700]; d = len(s) / sr
    words = [w for c in ln["cap"].replace("~", "").split("|") for w in c.split()]
    # a comma or full stop adds a pause to the word before it
    wt = [len(w.strip(",.?!")) + 2 + (2.5 if w[-1] in ",.?!" else 0) + 3 * sum(ch.isdigit() for ch in w) for w in words]
    wt[-1] -= 2.5 if words[-1][-1] in ",.?!" else 0
    a, W = t, []
    for w, x in zip(words, wt):
        W.append({"w": w.upper(), "a": round(a, 3)}); a += d * x / sum(wt)
    n, chunks = 0, []
    for c in ln["cap"].split("|"):
        m = len(c.split()); chunks.append([n, n + m - 1, c.startswith("~")]); n += m  # "~": the scene already shows these words
    lines.append({"a": round(t, 3), "b": round(t + d, 3), "words": W, "chunks": chunks})
    gap = ln.get("gap", 0.14); out += [s.astype(np.float32), np.zeros(int(sr * gap), np.float32)]; t += d + gap
total = round(t + spec.get("tail", 1.0), 2)
out.append(np.zeros(int(sr * 2), np.float32)); sf.write(f"{work}/vo.wav", np.concatenate(out), sr)
json.dump({"lines": lines, "total": total}, open(f"{work}/times.json", "w"), indent=1)
print(total, [(l["a"], l["b"]) for l in lines])
