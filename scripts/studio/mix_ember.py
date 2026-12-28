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
def squeak(): t = T(.42); f = 1250 + 900 * np.sin(np.pi * t / .42) + 90 * np.sin(2 * np.pi * 38 * t); return .2 * np.sin(2 * np.pi * np.cumsum(f) / SR + .8 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR)) * np.sin(np.pi * t / .42) ** .5
F = {"squeak": squeak, "whoosh": lambda: load("transition_swosh_swoosh_whoosh_air", .5, .42), "swipe": lambda: load("transition_swipe_whoosh", .4, .4), "plop": lambda: load("notify_plop_sound", .5, .42), "ding": lambda: load("notify_ping_2", 1.0, .26), "ping": lambda: load("notify_ping", 1.2, .32), "cash": lambda: load("sting_cash_register", 1.1, .5), "power": lambda: load("sting_powerup", .4, .3), "correct": lambda: load("sting_correct", .4, .32), "scratch": lambda: load("sting_record_scratch_2", .5, .42), "vibrate": lambda: load("office_phone_vibration", .7, .5), "boom": boom, "thud": thud, "click": click, "rise": rise, "buzz": buzz, "riffle": lambda: many(click, 10, .057, .7), "riffle3": lambda: many(thud, 3, .09), "ticks": lambda: many(click, 22, .035, .45)}
# sounds with a length: G[kind](seconds)
def keys(d): x = load("office_keyboard_typing_tapping", 9, .5); x = x[: int(d * SR)]; n = int(.05 * SR); x[-n:] *= np.linspace(1, 0, n); return x / np.abs(x).max() * .42
def edge(x, a=.15, b=.3): n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def rain(d):
    t = T(d); x = band(rng.standard_normal(len(t)), 1200, 9000) * .035
    for a in rng.integers(0, len(t) - 900, int(d * 45)): q = np.arange(800) / SR; x[a:a + 800] += .05 * rng.random() * np.sin(2 * np.pi * rng.uniform(900, 3200) * q) * np.exp(-q * 260)
    return edge(x)
def pour(d): t = T(d); f = np.cumsum(420 + 520 * t / d + 160 * np.repeat(rng.standard_normal(len(t) // 1200 + 1), 1200)[: len(t)]) / SR; return edge(.13 * np.sin(2 * np.pi * f) + band(rng.standard_normal(len(t)), 700, 3800) * .16, .05, .12)
def putt(d): t = T(d); e = np.sin(np.pi * t / d) ** 1.5; p = (t * 23) % 1; return e * (.34 * np.sin(2 * np.pi * 88 * t) * np.exp(-p * 5) + .2 * band(rng.standard_normal(len(t)), 150, 1400) * np.exp(-p * 8))
def rewind(d):
    t = T(d); s = np.sin(np.pi * t / d) ** .6; w = 600 + 1500 * (t / d) + 380 * np.sin(2 * np.pi * 13 * t); return edge(s * (.13 * np.sin(2 * np.pi * np.cumsum(w) / SR) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 26 * t))) + .2 * band(rng.standard_normal(len(t)), 900, 5000) * (.5 + .5 * np.sin(2 * np.pi * 13 * t))), .04, .08)
def horn():  # the two-note bulb horn of an auto rickshaw
    x = np.zeros(int(.5 * SR))
    for a, f, d in [(0, 392, .13), (.18, 330, .24)]: t = T(d); y = np.tanh(2.2 * np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * f * 2 * t))) * np.minimum(t / .012, 1) * np.minimum((d - t) / .04, 1); i = int(a * SR); x[i:i + len(y)] += band(y, 250, 3500) * .3
    return x
def steam(): t = T(.8); return band(rng.standard_normal(len(t)), 3000, 11000) * np.sin(np.pi * t / .8) ** 2 * .22
F |= {"horn": horn, "steam": steam, "pop": F["plop"], "fail": lambda: buzz() * 2.2}
# cafe sounds: china, a dunked biscuit, a wobbly fan, a phone and a moment of silence
def clink(f=3100): t = T(.35); f *= rng.uniform(.9, 1.12); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in [(1, .14, 22), (1.51, .1, 30), (2.37, .07, 42)])
def cups(): x = np.zeros(int(.6 * SR)); [np.add.at(x, np.arange(int(a * SR), int(a * SR) + len(y)), y) for a in (0, .08, .19) for y in [clink()]]; return x
def siren(d): t = T(d); return edge(.16 * np.sin(2 * np.pi * np.cumsum(760 + 260 * np.sin(2 * np.pi * .9 * t)) / SR) + .05 * np.sin(4 * np.pi * np.cumsum(760 + 260 * np.sin(2 * np.pi * .9 * t)) / SR), .05, .3)
def whistle(): t = T(.55); return .2 * np.sin(2 * np.pi * np.cumsum(2700 + 130 * np.sign(np.sin(2 * np.pi * 26 * t))) / SR) * np.minimum(t / .02, 1) * np.minimum((.55 - t) / .08, 1)
def plunk(): t = T(.3); return .5 * np.sin(2 * np.pi * np.cumsum(260 + 700 * (t / .3) ** 1.5) / SR) * np.exp(-t * 14) + .2 * band(rng.standard_normal(len(t)), 500, 3000) * np.exp(-t * 30)
def glug(): x = np.zeros(int(.7 * SR)); [np.add.at(x, np.arange(int(a * SR), int(a * SR) + len(y)), y) for a in (0, .14, .27) for y in [plunk() * .6]]; return x
def snap(): t = T(.12); return .6 * band(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 60)
def ring(): t = T(1.0); return .13 * (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * ((t % .5) < .36) * np.minimum(t / .01, 1)
def fan(d): t = T(d); return edge(.1 * band(rng.standard_normal(len(t)), 120, 900) * (.55 + .45 * np.sin(2 * np.pi * 5.5 * t)) * 2 + .05 * np.sin(2 * np.pi * 1250 * t) * (np.sin(2 * np.pi * 2.7 * t) > .93), .1, .2)
def cafe(d): x = load("office_office_ambience", max(d, 1), .1); return edge(np.resize(x, int(d * SR)).copy(), .1, .2)
def hush(d): t = T(d); return edge(.05 * np.sin(2 * np.pi * 110 * t) + .012 * band(rng.standard_normal(len(t)), 2000, 7000), .1, .1)
F |= {"whistle": whistle, "cup": lambda: clink() * .8, "cups": cups, "plunk": plunk, "glug": glug, "snap": snap, "ring": ring, "trombone": lambda: load("sting_wah_wah_sad_trombone", 1.8, .34)}
G = {"fan": fan, "siren": siren, "cafe": cafe, "hush": hush, "keys": keys, "rain": rain, "pour": pour, "putt": putt, "rewind": rewind}
# exam reel: a school bell, a robot that answers in beeps, a splash and rattling cups
def bell(): t = T(1.3); return .2 * sum(a * np.sin(2 * np.pi * f * t) for f, a in [(1180, 1), (2360, .5), (3170, .35)]) * np.exp(-t * 2.2) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 15 * t)))
def babble(d):
    t = T(d); n = max(1, int(d / .085)); f = np.repeat(rng.choice([330, 392, 440, 523, 587, 659], n + 1), int(.085 * SR) + 1)[: len(t)] * 1.25; e = np.sin(np.pi * ((t / .085) % 1)) ** .5
    p = 2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(2 * np.pi * (t / .085 % 1)))) / SR; return edge(.17 * e * np.tanh(1.6 * np.sin(p) + .5 * np.sin(2 * p)), .01, .04)
def splash(): t = T(.7); return .5 * band(rng.standard_normal(len(t)), 500, 6500) * np.minimum(t / .02, 1) * np.exp(-t * 7)
def rattle(d):
    x = np.zeros(int(d * SR))
    for a in np.arange(0, d - .4, .11): y = clink() * .35; i = int(a * SR); x[i:i + len(y)] += y[: len(x) - i]
    return x
F |= {"bell": bell, "splash": splash}; G |= {"babble": babble, "rattle": rattle}
N = int((total + 2) * SR); fx = np.zeros(N); mem = {}
for t, k, *d in (c for c in cues if c[1] != "still"):
    d = d[0] if d and d[0] else None; key = (k, d)
    if key not in mem: mem[key] = G[k](d or 1.0) if k in G else F[k]()
    x = mem[key]; i = int(max(t, 0) * SR); x = x[: N - i]; fx[i:i + len(x)] += x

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
folk = spec.get("beat") == "folk"   # a hand-drum street beat with a raised-third melody, instead of the club beat
def drum(f, d, bend=1.6): t = T(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + bend * np.exp(-t * 38))) / SR) * np.exp(-t * 11) + .25 * band(rng.standard_normal(len(t)), 700, 4500) * np.exp(-t * 70)
def reed(f, d): t = T(d); v = f * (1 + .006 * np.sin(2 * np.pi * 6 * t)); p = 2 * np.pi * np.cumsum(v) / SR; return (np.sin(p) + .5 * np.sin(2 * p) + .35 * np.sin(3 * p) + .2 * np.sin(5 * p)) * np.minimum(t / .02, 1) * np.minimum((d - t) / .05, 1) * .5
TUNE = [[(0, 0, 2), (2, 1, 2), (4, 4, 3), (7, 5, 1), (8, 4, 4), (12, 1, 2), (14, 0, 2)], [(0, 4, 2), (2, 5, 2), (4, 7, 4), (8, 8, 2), (10, 7, 2), (12, 5, 2), (14, 4, 2)], [(0, 7, 3), (3, 8, 1), (4, 7, 2), (6, 5, 2), (8, 4, 4), (12, 5, 2), (14, 4, 2)], [(0, 1, 2), (2, 4, 2), (4, 1, 4), (8, 0, 6)]]
stops = [(t, t + (d[0] if d and d[0] else 0)) for t, k, *d in cues if k in ("hush", "still")]
wait = next((t for t, k, *_ in cues if k == "scratch"), 1e9)
for bar in range(int(total // 2) + 1):
    b0 = bar * 2.0; root = [0, -4, 3, -2][bar % 4]; tri = [0, 3, 7, 12] if bar % 4 == 0 else [0, 4, 7, 12]
    for s in range(16):
        t = b0 + s * .125
        if wait - .05 < t < wait + .55 or any(a - .02 < t < b for a, b in stops) or t > total - .9 or any(a - .02 < t < a + d for a, k, *q in cues if k == "rewind" for d in q): continue   # the beat stops for a rewind, on WAIT and at the end
        if folk:
            if s in (0, 6, 8, 14): add(drum(78, .35), t, .85); i = int(t * SR); n = min(int(.18 * SR), N - i); duck[i:i + n] = np.minimum(duck[i:i + n], np.linspace(.5, 1, n)) if n > 0 else 1
            if s in (3, 4, 7, 10, 11, 12, 15): add(drum(235, .16, .35), t, .34 if s in (4, 12) else .2)
            add(hat(.05), t, .2 if s % 2 else .1)
            if s in (4, 12): add(clap(), t, .3)
            if s in (0, 6, 10): add(bass(hz([0, 0, 1, 0][bar % 4]) / 4, .3), t, .4)
            for a, n_, l in TUNE[bar % 4]:
                if a == s: add(reed(hz(n_) * 2, l * .125), t, .1); add(pluck(hz(n_) * 2), t, .16)
            continue
        if s % 4 == 0: add(kick(), t, .8); i = int(t * SR); n = min(int(.22 * SR), N - i); duck[i:i + n] = np.minimum(duck[i:i + n], np.linspace(.35, 1, n)) if n > 0 else 1
        if s % 4 == 2: add(hat(.16), t, .3)
        elif bar % 2: add(hat(.05), t, .14)
        if s in (4, 12) and bar: add(clap(), t, .42)
        if s in (0, 3, 6, 10, 13): add(bass(hz(root) / 4, .3), t, .5)
        if s in (0, 3, 6, 8, 11, 14): add(pluck(hz(root + tri[(s * 3 + bar) % 4]) * 2), t, .13)
mu *= .5 + .5 * duck; mu = mu / np.abs(mu).max() * .8
for a, b, g in spec.get("fx_dip", []): i, j, r = int(a * SR), int(b * SR), int(.04 * SR); fx[i:j] *= np.interp(np.arange(j - i), [0, r, j - i - r, j - i], [1, g, g, 1])   # quieter effects under a line: [from, to, level]
said = json.load(open(f"{W}/times.json"))["lines"]
for c in spec.get("clips", []):   # a real recording after a line: only trimmed and levelled, and nothing else sounds while it plays
    x = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(c["from"]), "-t", str(c["dur"]), "-i", f"{HERE}/{c['file']}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    x *= .16 / np.sqrt((x ** 2).mean()); x *= min(1, .8 / np.abs(x).max()); i, n = int((said[c["after"]]["b"] + c["wait"]) * SR), int(.02 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    for y in (fx, mu): y[i - 2400:i] *= np.linspace(1, 0, 2400); y[i:i + len(x)] = 0; y[i + len(x):i + len(x) + 2400] *= np.linspace(0, 1, 2400)
    fx[i:i + len(x)] = x
sf.write(f"{W}/fx.wav", fx.astype(np.float32), SR); sf.write(f"{W}/mu.wav", mu.astype(np.float32), SR)
f = ("[1:a]aresample=48000,loudnorm=I=-16:TP=-2,aresample=48000,asplit[v][k];[2:a]volume=.75[f];[3:a]volume=.4[m0];[m0][k]sidechaincompress=threshold=.03:ratio=4:release=220[m];"
     f"[v][f][m]amix=inputs=3:normalize=0,alimiter=limit=0.8:level=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st={total-0.3:.2f}:d=0.3[a]")
if not spec["lines"]:   # nobody speaks: effects and music only
    f = f"[1:a]anull[f];[2:a]volume=.42[m];[f][m]amix=inputs=2:normalize=0,alimiter=limit=0.8:level=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st={total-0.3:.2f}:d=0.3[a]"
out = f"{W}/{spec['out']}"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{W}/video.mp4", *(["-i", f"{W}/vo.wav"] if spec["lines"] else []), "-i", f"{W}/fx.wav", "-i", f"{W}/mu.wav", "-filter_complex", f, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", str(total), "-movflags", "+faststart", out], check=True)
print(out)
