"""Voice for a reel from recorded takes: python3 voice_cut.py <reel>. Cuts the lines in reels/<reel>.json out of the
takes, shortens long pauses, evens the levels, and writes work/<reel>/vo.wav and times.json.
Each line: src (take), from/to (seconds in the take), at (when each caption word starts in the take), gap (silence after).
"over": extra lines laid into a silence, each with t, the second it starts. They come last in times.json, so the other line numbers stay."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); reel = sys.argv[1]; SR = 48000
spec = json.load(open(f"{HERE}/reels/{reel}.json")); work = f"{HERE}/work/{reel}"; tempo = spec.get("tempo", 1); MAXGAP = spec.get("maxgap", .2)
def load(p, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, *(["-af", ",".join(af)] if af else []), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
LEAD = float(spec.get("lead", 0))   # seconds before the first line
takes, out, over, lines, t = {}, [np.zeros(int(LEAD * SR), np.float32)], [], [], LEAD
for ln in spec["lines"] + spec.get("over", []):
    s = ln["src"]; x = takes.setdefault(s, load(f"{HERE}/{spec['takes']}/{s}.mp3")); a0 = int(ln["from"] * SR); y = x[a0:int(ln["to"] * SR)].copy()
    f = 480; env = np.array([np.sqrt((y[i:i + f * 2] ** 2).mean()) for i in range(0, len(y), f)]); quiet = env < max(.006, env.max() * .02); keep = np.ones(len(env), bool); i = 0
    while i < len(env):   # drop the middle of long pauses
        j = i
        while j < len(env) and quiet[j]: j += 1
        lim = int(MAXGAP * 100) if 0 < i and j < len(env) else 4
        if j - i > lim: h = lim // 2; keep[i + h:j - (lim - h)] = False
        i = max(j, i + 1)
    pos = lambda sec: keep[: max(0, int((sec - ln["from"]) * 100))].sum() / 100 / tempo
    y = np.concatenate([y[i * f:(i + 1) * f] * (1 if k else 0) for i, k in enumerate(keep) if k]); n = 240; y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    tmp = f"{work}/_l.wav"; sf.write(tmp, y, SR); y = load(tmp, f"atempo={tempo}").copy(); loud = np.sqrt((y[np.abs(y) > .02] ** 2).mean()); y *= .13 * {"dost": .95}.get(ln["who"], 1) / loud
    d = len(y) / SR; words = [w for c in ln["cap"].replace("~", "").split("|") for w in c.split()]; assert len(words) == len(ln["at"]), ln["cap"]
    k, ch = 0, []; t0, t = t, ln.get("t", t)
    for c in ln["cap"].split("|"): m = len(c.split()); ch.append([k, k + m - 1, c.startswith("~")]); k += m
    lines.append({"a": round(t, 3), "b": round(t + d, 3), "who": ln["who"], "words": [{"w": w.upper(), "a": round(t + pos(q), 3)} for w, q in zip(words, ln["at"])], "chunks": ch})
    t = t0
    if "t" in ln: over.append([ln["t"], y])
    else: out += [y, np.zeros(int(ln["gap"] * SR), np.float32)]; t += d + ln["gap"]
total = round(t + spec["tail"], 2); v = np.concatenate(out + [np.zeros(SR * 2, np.float32)])
for a, y in over: v[int(a * SR):int(a * SR) + len(y)] += y
sf.write(f"{work}/vo.wav", np.tanh(v * 1.1) / 1.1, SR); os.remove(f"{work}/_l.wav")
json.dump({"lines": lines, "total": total}, open(f"{work}/times.json", "w"), indent=1); print(total, [(l["who"], l["a"], l["b"]) for l in lines])
