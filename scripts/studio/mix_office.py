"""Sound for an After Logout reel: voice, CC0 effects and synthesised ones on the cues, and an original sneaky tune.
python3 mix_office.py <reel>"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); reel = sys.argv[1]; W = f"{HERE}/work/{reel}"; LIB = "/mnt/project-files/HR_Insider_SFX_CC0"
SR = 48000; spec = json.load(open(f"{HERE}/reels/{reel}.json")); cues = json.load(open(f"{W}/cues.json"))["ev"]; total = json.load(open(f"{W}/times.json"))["total"]
rng = np.random.default_rng(5); T = lambda d: np.arange(int(d * SR)) / SR; noise = lambda t: rng.standard_normal(len(t))
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def load(name, dur, pk):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{LIB}/{name}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); x = x[np.argmax(np.abs(x) > .02 * np.abs(x).max()):][: int(dur * SR)]
    n = min(len(x), int(.08 * SR)); x[-n:] *= np.linspace(1, 0, n); return x / np.abs(x).max() * pk
def tone(f0, f1, d, k, dec): t = T(d); return k * np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * t / d) / SR) * np.exp(-t * dec)
def crunch():
    x = np.zeros(int(.3 * SR))
    for a in (0, .05, .1, .16): t = T(.09); y = band(noise(t), 700, 5500) * np.exp(-t * 55) * .75; i = int(a * SR); x[i:i + len(y)] += y
    return x
def seq(fs, gap, d, k, dec):
    x = np.zeros(int((len(fs) * gap + d) * SR))
    for i, f in enumerate(fs): y = tone(f, f, d, k, dec); a = int(i * gap * SR); x[a:a + len(y)] += y
    return x
def printing():
    t = T(.62); return .28 * band(noise(t), 900, 5000) * (np.sin(2 * np.pi * 17 * t) > -.2) + .06 * np.sign(np.sin(2 * np.pi * (180 + 60 * (np.sin(2 * np.pi * 8 * t) > 0)) * t))
def creak(): t = T(.55); f = 210 + 120 * np.sin(np.pi * t / .55); return .3 * band(np.sign(np.sin(2 * np.pi * np.cumsum(f * .35) / SR)), 300, 2600) * np.sin(np.pi * t / .55)
def powerdown(): t = T(.75); return .22 * np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 3.2) + 50) / SR + .6 * np.sin(2 * np.pi * 30 * t)) * np.exp(-t * 1.6)
def keys(d): x = load("office_keyboard_typing_tapping", d, .5); return x
def ring(): t = T(1.0); return .12 * (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * ((t % .5) < .36)
def thud(): t = T(.25); return .6 * np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-t * 40)) / SR) * np.exp(-t * 16)
def boom(): t = T(.6); return .8 * np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-t * 22)) / SR) * np.exp(-t * 6)
def click(): t = T(.06); return .7 * band(noise(t), 1500, 7000) * np.exp(-t * 110)
def buzz(): t = T(.3); return .14 * np.sign(np.sin(2 * np.pi * 95 * t)) * np.exp(-t * 3)
def slide(): t = T(.9); return .16 * band(noise(t), 1200, 4000) * np.sin(np.pi * t / .9)
F = {"keys": keys, "crunch": crunch, "whoosh": lambda: load("transition_swosh_swoosh_whoosh_air", .5, .4), "pop": lambda: load("notify_plop_sound", .5, .42), "plop": lambda: load("notify_plop_sound", .5, .42), "sparkle": lambda: seq([1568, 1976, 2349, 3136], .06, .5, .12, 8), "cash": lambda: load("sting_cash_register", 1.1, .45), "scratch": lambda: load("sting_record_scratch_2", .5, .42), "thud": thud, "rise1": lambda i=0: tone(420 + 130 * i, 760 + 180 * i, .2, .25, 6), "coin": lambda: seq([2100, 2800], .035, .16, .13, 24), "clang": lambda: sum(tone(f, f, .5, .1, d) for f, d in ((880, 9), (1330, 12), (2410, 16))), "boom": boom, "ding": lambda: load("notify_ping_2", 1.0, .24), "buzz": buzz, "power_down": powerdown, "slide": slide, "trombone": lambda: load("sting_wah_wah_sad_trombone", 1.5, .22), "creak": creak, "print": printing, "stamp": lambda: thud() * 1.2, "ring": ring, "click": click}
N = int((total + 2) * SR); fx = np.zeros(N)
for t, k, *a in cues: x = F[k](*a); i = int(max(t, 0) * SR); x = x[: N - i]; fx[i:i + len(x)] += x
# tune: plucked bass and a tiptoe melody in D minor, 116 bpm; silent from "power_down" to the next creak, and in the dark
mu = np.zeros(N); b = 60 / 116; hz = lambda n: 146.83 * 2 ** (n / 12)
def pluck(f, d=.4, k=1): t = T(d); return k * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 11) * np.minimum(t / .004, 1)
def put(x, t, g):
    i = int(t * SR)
    if i < N: x = x[: N - i]; mu[i:i + len(x)] += x * g
BASS = [0, 7, 0, 7, -4, 3, -4, 3, 5, 0, 5, 0, -5, 2, -5, 2]; MEL = [12, None, 15, 14, None, 12, 19, None, 12, None, 15, 14, 17, None, 15, None, 17, None, 20, 19, None, 17, 12, None, 14, None, 13, 14, 11, None, 7, None]
for i in range(int(total / b) + 1):
    put(pluck(hz(BASS[i % 16] - 12), .4), i * b, .5); t = T(.05); put(band(noise(t), 6000, 12000) * np.exp(-t * 90), (i + .5) * b, .22)
    for h in (0, 1):
        m = MEL[(i * 2 + h) % 32]
        if m is not None: put(pluck(hz(m), .3), (i + h * .5) * b, .24)
at = lambda k: next(c[0] for c in cues if c[1] == k); g = np.ones(N); off = [c[0] for c in cues if c[1] == "click"]
for a, z in ((at("scratch"), at("scratch") + .7), (at("power_down"), at("creak") + .3), (off[0], off[1])): g[int(a * SR):int(z * SR)] = 0
n = int(.03 * SR); mu *= np.convolve(g, np.ones(n) / n, "same")
sf.write(f"{W}/fx.wav", fx.astype(np.float32), SR); sf.write(f"{W}/mu.wav", (mu * .5).astype(np.float32), SR)
f = ("[1:a]aresample=48000,asplit[v][k];[2:a]volume=.6[f];[3:a]volume=.42[m0];[m0][k]sidechaincompress=threshold=.03:ratio=4:release=220[m];"
     f"[v][f][m]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=0,afade=t=out:st={total-0.2:.2f}:d=0.2[a]")
out = f"{W}/{spec['out']}"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{W}/video.mp4", "-i", f"{W}/vo.wav", "-i", f"{W}/fx.wav", "-i", f"{W}/mu.wav", "-filter_complex", f, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", str(total), "-movflags", "+faststart", out], check=True); print(out)
