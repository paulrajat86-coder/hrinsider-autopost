"""Sound for a studio reel: voice, original synthesised effects on the animation cues, light music. python3 mix.py <reel>"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f"{HERE}/../chars", f"{HERE}/.."]
import sfx as S, music as M
reel = sys.argv[1]; W = f"{HERE}/work/{reel}"; spec = json.load(open(f"{HERE}/reels/{reel}.json"))
cues, total = json.load(open(f"{W}/cues.json")), json.load(open(f"{W}/times.json"))["total"]
G = {"whoosh": .5, "swish": .55, "pop": .45, "click": .9, "thud": .75, "ding": .55}
ev = [(0, "thud")] + [(s - .28, "whoosh") for s in cues["S"][1:-1]] + [(s + .12 + j * .09, "pop") for s in cues["S"][1:-2] for j in range(3)]
for t in cues["hits"]: ev += [(t, "thud"), (t + .04, "ding")]
for k, kind in (("flips", "swish"), ("booms", "thud"), ("bounces", "pop"), ("click", "click")): ev += [(t, kind) for t in cues.get(k, [])]
fx = np.zeros(int((total + 2) * S.SR))
for t, k in ev:
    x = getattr(S, k)() * G[k]; i = int(max(t, 0) * S.SR); x = x[:len(fx) - i]; fx[i:i + len(x)] += x
sf.write(f"{W}/fx.wav", fx.astype(np.float32), S.SR); sf.write(f"{W}/mu.wav", M.make(total + 1.6, spec.get("music", 2)).astype(np.float32), M.SR)
f = ("[1:a]aresample=48000,asplit[v][k];[2:a]aresample=48000,volume=.55[f];[3:a]aresample=48000,volume=.2[m0];[m0][k]sidechaincompress=threshold=.03:ratio=5:release=250[m];"
     f"[v][f][m]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=0,afade=t=out:st={total-0.25:.2f}:d=0.25[a]")
out = f"{W}/{spec['out']}"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{W}/video.mp4", "-i", f"{W}/vo.wav", "-i", f"{W}/fx.wav", "-i", f"{W}/mu.wav", "-filter_complex", f, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", str(total), "-movflags", "+faststart", out], check=True)
print(out)
