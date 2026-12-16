"""Generate an original, royalty-free background track (no samples, pure synthesis).

Usage: python music.py <out.wav> <seconds> [seed]
Each seed gives a different key, tempo and chord progression, so reels don't all sound the same.
"""
import sys, wave
import numpy as np

SR = 44100
PROGS = [  # scale degrees (semitones from key root) for 4-chord loops, minor/major friendly
    [(9, "m"), (5, ""), (0, ""), (7, "")],   # vi IV I V
    [(0, ""), (7, ""), (9, "m"), (5, "")],   # I V vi IV
    [(0, ""), (9, "m"), (5, ""), (7, "")],   # I vi IV V
    [(5, ""), (7, ""), (4, "m"), (9, "m")],  # IV V iii vi
]


def note(f, dur, kind="keys"):
    t = np.arange(int(dur * SR)) / SR
    if kind == "keys":
        w = np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*2*f*t) + .12*np.sin(2*np.pi*3*f*t)
        env = np.minimum(t / .01, 1) * np.exp(-t * 2.2)
    elif kind == "pad":
        w = sum(np.sin(2*np.pi*f*d*t) for d in (1, 1.003, .997)) / 3
        env = np.minimum(t / .4, 1) * np.minimum((dur - t) / .4, 1).clip(0, 1)
    else:  # bass
        w = np.tanh(2 * np.sin(2*np.pi*f*t))
        env = np.minimum(t / .005, 1) * np.exp(-t * 3)
    return w * env


def kick():
    t = np.arange(int(.35 * SR)) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 9)


def hat(rng, dur=.05):
    t = np.arange(int(dur * SR)) / SR
    n = rng.standard_normal(len(t)); n = np.diff(n, prepend=0)  # crude high-pass
    return n * np.exp(-t * 80) * .25


def clap(rng):
    t = np.arange(int(.18 * SR)) / SR
    return rng.standard_normal(len(t)) * np.exp(-t * 25) * .35


def add(buf, sig, start):
    s = int(start * SR); e = min(len(buf), s + len(sig))
    if s < len(buf):
        buf[s:e] += sig[:e - s]


def make(seconds, seed=0):
    rng = np.random.default_rng(seed)
    bpm = [96, 100, 104, 108][seed % 4]
    key = 220 * 2 ** ([0, 2, 3, 5, 7][seed % 5] / 12)  # A, B, C, D, E roots
    prog = PROGS[seed % len(PROGS)]
    beat = 60 / bpm; bar = beat * 4
    n = int(seconds * SR) + SR
    mix = np.zeros(n); drums = np.zeros(n)
    hz = lambda semis: key * 2 ** (semis / 12)
    t, i = 0.0, 0
    while t < seconds + bar:
        root, q = prog[i % 4]
        third = 3 if q == "m" else 4
        chord = [root, root + third, root + 7, root + 12]
        for s in chord:
            add(mix, note(hz(s), bar, "pad") * .10, t)
        for b in range(8):  # eighth-note keys arpeggio
            s = chord[[0, 2, 1, 3, 2, 1, 3, 2][b]] + 12
            add(mix, note(hz(s), beat, "keys") * .07, t + b * beat / 2)
        for b in (0, 1.5, 2, 3.5):
            add(mix, note(hz(root) / 2, beat, "bass") * .16, t + b * beat)
        if i >= 1:  # drums enter after the first bar
            for b in (0, 2.5):
                add(drums, kick() * .5, t + b * beat)
            for b in (1, 3):
                add(drums, clap(rng), t + b * beat)
            for b in range(8):
                add(drums, hat(rng) * (1 if b % 2 else .6), t + b * beat / 2)
        t += bar; i += 1
    out = mix + drums * .8
    out = out[: int(seconds * SR)]
    fade = int(1.5 * SR)
    out[:int(.3*SR)] *= np.linspace(0, 1, int(.3*SR))
    out[-fade:] *= np.linspace(1, 0, fade)
    out = out / (np.abs(out).max() + 1e-9) * .8
    return out


def save(path, x):
    st = np.stack([x, x], 1)
    pcm = (st * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    save(sys.argv[1], make(float(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 0))
