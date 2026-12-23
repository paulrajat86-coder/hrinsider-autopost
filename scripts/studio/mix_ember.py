"""Sound for an Ember reel (ai.with.rajat): voice, CC0 effects on the animation cues, and an original 120 bpm beat (one bar = 2 s).
python3 mix_ember.py <reel> [folder with HR_Insider_SFX_CC0 files]"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); reel = sys.argv[1]; W = f"{HERE}/work/{reel}"
LIB = sys.argv[2] if len(sys.argv) > 2 else "/mnt/project-files/HR_Insider_SFX_CC0"
SR = 48000; spec = json.load(open(f"{HERE}/reels/{reel}.json")); cues = json.load(open(f"{W}/cues.json"))["ev"]; total = json.load(open(f"{W}/times.json"))["total"]
rng = np.random.default_rng(5); T = lambda d: np.arange(int(d * SR)) / SR
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)

def load(name, dur, pk):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{LIB}/{name}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); x = x[np.argmax(np.abs(x) > .02 * np.abs(x).max()):][: int(dur * SR)]
    n = min(len(x), int(.08 * SR)); x[-n:] *= np.linspace(1, 0, n); return x / np.abs(x).max() * pk
def boom():
    t = T(.7); return .8 * np.sin(2 * np.pi * np.cumsum(42 + 110 * np.exp(-t * 22)) / SR) * np.exp(-t * 6) + .25 * band(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t * 45)
def thud(): t = T(.25); return .55 * np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-t * 40)) / SR) * np.exp(-t * 16)
def click(): t = T(.05); return .5 * band(rng.standard_normal(len(t)), 1800, 7000) * np.exp(-t * 130) + .3 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 160)
def rise(): t = T(.68); return .3 * band(rng.standard_normal(len(t)), 500, 7000) * (t / .68) ** 2.5 + .12 * np.sin(2 * np.pi * np.cumsum(220 + 700 * (t / .68) ** 2) / SR) * (t / .68) ** 2
def many(f, n, gap, k=1):
    x = np.zeros(int((n * gap + .4) * SR))
    for i in range(n): y = f() * k; a = int(i * gap * SR); y = y[: len(x) - a]; x[a:a + len(y)] += y
    return x
def buzz(): t = T(.32); return .16 * np.sign(np.sin(2 * np.pi * 95 * t)) * np.exp(-t * 3)
F = {"whoosh": lambda: load("transition_swosh_swoosh_whoosh_air", .5, .42), "swipe": lambda: load("transition_swipe_whoosh", .4, .4), "plop": lambda: load("notify_plop_sound", .5, .42), "ding": lambda: load("notify_ping_2", 1.0, .26), "ping": lambda: load("notify_ping", 1.2, .32), "cash": lambda: load("sting_cash_register", 1.1, .5), "power": lambda: load("sting_powerup", .4, .3), "correct": lambda: load("sting_correct", .4, .32), "scratch": lambda: load("sting_record_scratch_2", .5, .42), "vibrate": lambda: load("office_phone_vibration", .7, .5), "boom": boom, "thud": thud, "click": click, "rise": rise, "buzz": buzz, "riffle": lambda: many(click, 10, .057, .7), "riffle3": lambda: many(thud, 3, .09), "ticks": lambda: many(click, 22, .035, .45)}
N = int((total + 2) * SR); fx = np.zeros(N); mem = {}
for t, k in cues:
    if k not in mem: mem[k] = F[k]()
    x = mem[k]; i = int(max(t, 0) * SR); x = x[: N - i]; fx[i:i + len(x)] += x

# music: four on the floor, off-beat hats, a gritty bass and a glassy pluck; A minor, i VI III VII
mu = np.zeros(N); duck = np.ones(N)
def add(x, t, g):
    i = int(t * SR)
    if i < N: x = x[: N - i]; mu[i:i + len(x)] += x * g
hz = lambda s: 220 * 2 ** (s / 12); kick = lambda: (lambda t: np.sin(2 * np.pi * np.cumsum(46 + 120 * np.exp(-t * 32)) / SR) * np.exp(-t * 9))(T(.35))
def hat(d): t = T(d); return band(rng.standard_normal(len(t)), 7000, 16000) * np.exp(-t * (60 if d < .1 else 22))
def clap(): t = T(.2); return band(rng.standard_normal(len(t)), 900, 6000) * np.exp(-t * 22)
def bass(f, d): t = T(d); return np.tanh(1.8 * np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t)) * np.minimum(t / .004, 1) * np.exp(-t * 5)
def pluck(f): t = T(.5); return (np.sin(2 * np.pi * f * t + 2.2 * np.exp(-t * 14) * np.sin(4 * np.pi * f * t))) * np.minimum(t / .003, 1) * np.exp(-t * 8)
wait = next((t for t, k in cues if k == "scratch"), 1e9)
for bar in range(int(total // 2) + 1):
    b0 = bar * 2.0; root = [0, -4, 3, -2][bar % 4]; tri = [0, 3, 7, 12] if bar % 4 == 0 else [0, 4, 7, 12]
    for s in range(16):
        t = b0 + s * .125
        if wait - .05 < t < wait + .55 or t > total - .9: continue   # the beat stops on WAIT and for the end
        if s % 4 == 0: add(kick(), t, .8); i = int(t * SR); n = min(int(.22 * SR), N - i); duck[i:i + n] = np.minimum(duck[i:i + n], np.linspace(.35, 1, n)) if n > 0 else 1
        if s % 4 == 2: add(hat(.16), t, .3)
        elif bar % 2: add(hat(.05), t, .14)
        if s in (4, 12) and bar: add(clap(), t, .42)
        if s in (0, 3, 6, 10, 13): add(bass(hz(root) / 4, .3), t, .5)
        if s in (0, 3, 6, 8, 11, 14): add(pluck(hz(root + tri[(s * 3 + bar) % 4]) * 2), t, .13)
mu *= .5 + .5 * duck; mu = mu / np.abs(mu).max() * .8
sf.write(f"{W}/fx.wav", fx.astype(np.float32), SR); sf.write(f"{W}/mu.wav", mu.astype(np.float32), SR)
f = ("[1:a]aresample=48000,loudnorm=I=-16:TP=-2,aresample=48000,asplit[v][k];[2:a]volume=.75[f];[3:a]volume=.3[m0];[m0][k]sidechaincompress=threshold=.03:ratio=4:release=220[m];"
     f"[v][f][m]amix=inputs=3:normalize=0,alimiter=limit=0.8:level=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st={total-0.3:.2f}:d=0.3[a]")
out = f"{W}/{spec['out']}"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{W}/video.mp4", "-i", f"{W}/vo.wav", "-i", f"{W}/fx.wav", "-i", f"{W}/mu.wav", "-filter_complex", f, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", str(total), "-movflags", "+faststart", out], check=True)
print(out)
