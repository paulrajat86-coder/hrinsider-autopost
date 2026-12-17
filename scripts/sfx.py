"""Original sound effects, synthesised in code (no samples, no licensing): whoosh, pop, click, type, thud, ding, swish.

mix(events, seconds) -> mono float array at 44.1 kHz. events = [(time_s, kind), ...]
"""
import numpy as np

SR = 44100
rng = np.random.default_rng(42)


def _t(d):
    return np.arange(int(d * SR)) / SR


def _bandnoise(n, lo, hi):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, n)


def whoosh(d=0.55):
    t = _t(d); n = len(t)
    # noise swept through a moving band, rising then falling
    x = np.zeros(n); seg = 512
    for i in range(0, n, seg):
        c = 300 + 2600 * np.sin(np.pi * i / n) ** 1.5
        x[i:i + seg] = _bandnoise(min(seg, n - i) + 0, c * .6, c * 1.6)[: min(seg, n - i)]
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return x / (np.abs(x).max() + 1e-9) * env * 0.55


def swish(d=0.3):
    t = _t(d); x = _bandnoise(len(t), 2500, 9000)
    env = np.exp(-((t - d * .35) / (d * .22)) ** 2)
    return x / (np.abs(x).max() + 1e-9) * env * 0.3


def pop(f0=900):
    t = _t(0.16); f = f0 * np.exp(-t * 18) + 220
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28) * 0.55


def click():
    t = _t(0.03); x = _bandnoise(len(t), 1500, 7000)
    return x / (np.abs(x).max() + 1e-9) * np.exp(-t * 260) * 0.35


def thud():
    t = _t(0.45); f = 120 * np.exp(-t * 6) + 45
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    hit = _bandnoise(len(t), 200, 3000) * np.exp(-t * 60)
    hit /= np.abs(hit).max() + 1e-9
    return (body * 0.9 + hit * 0.35) * 0.8


def ding():
    t = _t(0.9)
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1568, 1), (3136, .35), (2349, .25)))
    return x * np.exp(-t * 5) * np.minimum(t / .005, 1) * 0.22


def typing(d):
    out = np.zeros(int(d * SR) + SR // 10)
    t = 0.0
    while t < d:
        c = click() * rng.uniform(.6, 1.0)
        s = int(t * SR); out[s:s + len(c)] += c
        t += rng.uniform(.05, .11)
    return out


GEN = {"whoosh": whoosh, "swish": swish, "pop": pop, "click": click, "thud": thud, "ding": ding}


def mix(events, seconds):
    buf = np.zeros(int(seconds * SR) + SR)
    for ev in events:
        t, kind = ev[0], ev[1]
        sig = typing(ev[2]) if kind == "typing" else GEN[kind]()
        s = int(max(t, 0) * SR); e = min(len(buf), s + len(sig))
        buf[s:e] += sig[: e - s]
    return buf[: int(seconds * SR)]
