"""Sound for a "HR is typing..." reel: mechanical keys on every letter, phone taps, delete, send, and a quiet original beat. No voices.
python3 mix_typing.py <reel> <out.mp4>"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); W = f"{HERE}/work/{sys.argv[1]}"; OUT = sys.argv[2]; LIB = "/mnt/project-files/HR_Insider_SFX_CC0"
SR = 48000; cues = json.load(open(f"{W}/cues.json"))["ev"]; total = json.load(open(f"{W}/times.json"))["total"]
rng = np.random.default_rng(3); T = lambda d: np.arange(int(d * SR)) / SR; noise = lambda t: rng.standard_normal(len(t))
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def load(name, dur, pk):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{LIB}/{name}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); x = x[np.argmax(np.abs(x) > .02 * np.abs(x).max()):][: int(dur * SR)]; n = min(len(x), int(.08 * SR)); x[-n:] *= np.linspace(1, 0, n); return x / np.abs(x).max() * pk
def key(space=0, k=1.0):   # press: a sharp click and a woody knock; release: a softer click
    p = rng.uniform(.88, 1.14) * (.7 if space else 1); t = T(.13); x = .42 * band(noise(t), 1800, 7500) * np.exp(-t * 240) + .5 * np.sin(2 * np.pi * 235 * p * t) * np.exp(-t * 65) + .2 * np.sin(2 * np.pi * 610 * p * t) * np.exp(-t * 110)
    r = int(rng.uniform(.055, .075) * SR); u = T(.04); x[r:r + len(u)] += .16 * band(noise(u), 2500, 8000) * np.exp(-u * 260); return x * k * rng.uniform(.75, 1)
def tap(space=0): t = T(.05); return .3 * np.sin(2 * np.pi * rng.uniform(900, 1080) * t) * np.exp(-t * 130) + .12 * band(noise(t), 2000, 6000) * np.exp(-t * 200)
def dele(d):
    x = np.zeros(int((d + .3) * SR)); n = int(d / .045)
    for i in range(n): y = key(0, .75); a = int(i * .045 * SR); y = y[: len(x) - a]; x[a:a + len(y)] += y
    t = T(d); x[: len(t)] += .13 * np.sin(2 * np.pi * np.cumsum(520 - 330 * t / d) / SR) * np.minimum(t / .02, 1); return x
def thud(): t = T(.35); return .7 * np.sin(2 * np.pi * np.cumsum(48 + 120 * np.exp(-t * 32)) / SR) * np.exp(-t * 11)
def seq(fs, gap, dec, k): 
    x = np.zeros(int((len(fs) * gap + .5) * SR))
    for i, f in enumerate(fs): t = T(.45); y = k * (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * dec); a = int(i * gap * SR); x[a:a + len(y)] += y
    return x
F = {"key": key, "tap": tap, "del": dele, "thud": thud, "enter": lambda: key(1, 1.7), "sent": lambda: load("transition_swipe", .45, .35), "win": lambda: seq([784, 988, 1319], .08, 9, .2), "whoosh": lambda: load("transition_swosh_swoosh_whoosh_air", .5, .45), "ping": lambda: load("notify_ping", .7, .35), "ding": lambda: seq([1047, 1568], .09, 7, .2)}
N = int((total + 1) * SR); fx = np.zeros(N)
for t, k, *a in cues: x = F[k](*a); i = int(max(t, 0) * SR); x = x[: N - i]; fx[i:i + len(x)] += x
# beat: soft kick, muted bass and a two-note spy figure in E minor, 96 bpm; it drops out on every delete
mu = np.zeros(N); b = 60 / 96
def put(x, t, g): i = int(t * SR); x = x[: max(0, N - i)]; mu[i:i + len(x)] += x * g
def pl(f, d, dec): t = T(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * dec) * np.minimum(t / .005, 1)
hz = lambda n: 82.41 * 2 ** (n / 12)
for i in range(int(total / b) + 1):
    if i % 2 == 0: put(thud(), i * b, .55)
    put(pl(hz([0, 0, 3, 0, -2, -2, 5, 3][i % 8]), .5, 6), i * b, .4); t = T(.05); put(band(noise(t), 7000, 13000) * np.exp(-t * 90), (i + .5) * b, .22)
    for h, m in enumerate([[24, 27], [None, 26], [24, None], [19, None]][i % 4]):
        if m is not None: put(pl(hz(m), .4, 9), (i + h * .5) * b, .13)
g = np.ones(N)
for t, k, *a in cues:
    if k == "del": g[int(t * SR):int((t + a[0] + .25) * SR)] = .05
n = int(.04 * SR); mu *= np.convolve(g, np.ones(n) / n, "same"); sf.write(f"{W}/mix.wav", (fx * .8 + mu * .38).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{W}/video.mp4", "-i", f"{W}/mix.wav", "-af", f"volume=9dB,alimiter=limit=0.5:level=0:release=60,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st={total - .4}:d=0.4", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(total), "-movflags", "+faststart", OUT], check=True)
