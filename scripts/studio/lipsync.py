"""Mouth movement: python3 lipsync.py <reel>. Adds "env" (0 to 1 loudness, 30 per second) to work/<reel>/times.json."""
import json, os, sys
import numpy as np, soundfile as sf
W = f"{os.path.dirname(os.path.abspath(__file__))}/work/{sys.argv[1]}"; x, sr = sf.read(f"{W}/vo.wav"); n = sr // 30
e = np.array([np.sqrt((x[i:i + n] ** 2).mean()) for i in range(0, len(x) - n, n)]); e = np.clip(e / np.percentile(e, 92), 0, 1)
T = json.load(open(f"{W}/times.json")); T["env"] = [round(float(v), 2) for v in e]; json.dump(T, open(f"{W}/times.json", "w"))
