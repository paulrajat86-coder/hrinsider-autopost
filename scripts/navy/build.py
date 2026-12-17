"""HR Insider reel builder, dark-navy motion style (matches the Day 1-7 reels).

usage: python build.py spec.json out_dir
Pipeline: Kokoro TTS (am_michael) per beat -> timeline -> HTML with deterministic render(t)
-> Playwright frame capture (capture.js) -> voice + music bed + SFX mix -> mp4 1080x1920 30fps.
"""
import json, re, subprocess, sys, html as H
from pathlib import Path
import numpy as np, soundfile as sf

HERE = Path(__file__).resolve().parent
FONTS = HERE.parent / "fonts"
ICONS = HERE.parent / "lucide" / "package" / "icons"
SR = 24000
GAP_BEAT, GAP_SCENE, LEAD = 0.14, 0.32, 0.35

_k = None
def tts(text, speed):
    global _k
    if _k is None:
        from kokoro_onnx import Kokoro
        _k = Kokoro("/home/user/tts/kokoro-v1.0.onnx", "/home/user/tts/voices-v1.0.bin")
    s, sr = _k.create(text, voice="am_michael", speed=speed, lang="en-us")
    a = np.abs(s); thr = 0.01; idx = np.where(a > thr)[0]
    if len(idx):
        s = s[max(0, idx[0] - int(.02 * sr)): idx[-1] + int(.06 * sr)]
    return s.astype(np.float32)


def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    n = len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 else 0)
    return max(1, n)


def word_times(text, t0, dur):
    words = text.split()
    wts = [syl(w) + (0.9 if re.search(r"[,.?!:;]$", w) else 0) for w in words]
    tot = sum(wts); out = []; t = t0
    for w, x in zip(words, wts):
        d = dur * x / tot
        out.append((w, t, t + d)); t += d
    return out


def chunks(words):
    out, cur = [], []
    for w in words:
        cur.append(w)
        txt = " ".join(x[0] for x in cur)
        if len(cur) >= 3 or len(txt) > 15 or re.search(r"[,.?!:;]$", w[0]):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out


def icon(name, size=96, color="#FFC83D"):
    svg = (ICONS / f"{name}.svg").read_text()
    svg = re.sub(r"<!--.*?-->", "", svg, flags=re.S)
    svg = svg.replace('width="24"', f'width="{size}"').replace('height="24"', f'height="{size}"')
    svg = svg.replace('stroke="currentColor"', f'stroke="{color}"').replace('stroke-width="2"', 'stroke-width="1.6"')
    return svg


def e(s):
    return H.escape(str(s))


CSS = (HERE / "style.css").read_text()
JS = (HERE / "anim.js").read_text()


def build(spec, out_dir):
    out_dir = Path(out_dir); out_dir.mkdir(parents=True, exist_ok=True)
    speed = spec.get("speed", 1.08)
    t = LEAD
    voice = []  # (start, samples)
    caps = []   # words with timing
    scenes = []
    for si, sc in enumerate(spec["scenes"]):
        s0 = t; beats = []
        for bi, say in enumerate(sc["say"]):
            a = tts(say, speed); d = len(a) / SR
            voice.append((t, a)); beats.append(t)
            caps.extend(word_times(say, t, d))
            t += d + GAP_BEAT
        t += (GAP_SCENE - GAP_BEAT)
        if sc["type"] == "outro":
            t += 1.6
        scenes.append((s0, t, beats))
    total = round(t + 0.1, 2)

    # ---------- HTML ----------
    sfx = []
    body = []
    for (s0, s1, beats), sc in zip(scenes, spec["scenes"]):
        typ = sc["type"]; el = []
        A = lambda kind, at, d=0.6: f'data-a="{kind}:{at:.3f}:{d}"'
        sfx.append((s0 - 0.12, "whoosh"))
        if typ == "hook":
            el.append(f'<div class="iconbox" {A("drop", s0 + .0, .8)}>{icon(sc["icon"], 104)}</div>')
            el.append(f'<div class="redtag" {A("pop", s0 + .35, .5)}>{e(sc["tag"])}</div>')
            sfx.append((s0 + .35, "click"))
            el.append('<div class="hl">')
            for li, (txt, col) in enumerate(sc["lines"]):
                at = beats[min(li // 2, len(beats) - 1)] + (0.25 + 0.35 * (li % 2) if li else 0.55)
                if "at_beat" in sc:
                    b = sc["at_beat"][li]; k = sc["at_beat"][:li].count(b)
                    at = beats[min(b, len(beats) - 1)] + (0.55 if (b == 0 and k == 0) else 0.2) + 0.32 * k
                cls = {"w": "hw", "y": "hy", "r": "hr", "s": "hs"}[col]
                el.append(f'<div class="hline {cls}" {A("blurin", at, .55)}>{e(txt)}</div>')
                sfx.append((at, "thud" if col == "y" else "swish"))
            el.append('</div>')
        elif typ == "stat":
            el.append(f'''<div class="ringwrap" {A("pop", s0, .5)}><svg viewBox="0 0 600 600" class="ring">
<circle cx="300" cy="300" r="270" class="rbg"/><circle cx="300" cy="300" r="270" class="rfg" {A("ring", s0 + .1, 1.4)}/></svg>
<div class="rnum{' long' if len(sc.get('fmt','{}').replace('{}', f"{sc['value']:,}")) > 5 else ''}" data-count="{sc["value"]}" data-fmt="{e(sc.get("fmt", "{}"))}" {A("count", s0 + .1, 1.4)}>0</div></div>''')
            el.append(f'<div class="slabel" {A("up", s0 + .9, .5)}>{e(sc["label"])}</div>')
            if sc.get("sub"):
                el.append(f'<div class="ssub" {A("fade", s0 + 1.2, .5)}>{e(sc["sub"])}</div>')
            sfx += [(s0 + 1.5, "ding")]
        elif typ == "list":
            el.append(f'<div class="ltitle" {A("blurin", s0 + .05, .5)}>{e(sc["title"])}</div><div class="rows">')
            sfx.append((s0 + .05, "thud"))
            for ri, row in enumerate(sc["rows"]):
                at = beats[min(ri + sc.get("row_offset", 1), len(beats) - 1)] + 0.05
                mark = (f'<span class="num">{ri + 1}</span>' if sc.get("numbered") else
                        f'<span class="chk">{icon("check", 34, "#3EE08F")}</span>')
                el.append(f'<div class="row" {A("slide", at, .55)}>{mark}<span>{e(row)}</span></div>')
                sfx.append((at, "pop"))
            el.append('</div>')
        elif typ == "compare":
            el.append(f'<div class="ctitle" {A("blurin", s0 + .05, .5)}>{e(sc["title"])}</div><div class="cmp">')
            for ci, c in enumerate(sc["cards"]):
                at = beats[min(ci + sc.get("card_offset", 0), len(beats) - 1)] + 0.2
                if ci:
                    el.append(f'<div class="chev" {A("fade", at - .1, .3)}>&rsaquo;</div>')
                ic = icon(c.get("icon", "arrow-up" if c["tone"] == "g" else "arrow-down"), 92,
                          {"g": "#3EE08F", "r": "#FF4D4D", "y": "#FFC83D"}[c["tone"]])
                el.append(f'<div class="ccard t{c["tone"]}" {A("pop", at, .55)}><div class="ck">{e(c["k"])}</div>'
                          f'<div class="ci">{ic}</div><div class="cv">{e(c["v"])}</div></div>')
                sfx.append((at, "pop"))
            el.append('</div>')
        elif typ == "card":
            el.append(f'<div class="bigcard" {A("tilt", s0, .8)}><div class="ytag" {A("pop", s0 + .3, .4)}>{e(sc["tag"])}</div>')
            sfx.append((s0 + .3, "click"))
            for li, (txt, col) in enumerate(sc["lines"]):
                ab = sc.get("at_beat", [0] * len(sc["lines"])); b = ab[li]; k = ab[:li].count(b)
                at = beats[min(b, len(beats) - 1)] + (0.35 if b == 0 else 0.15) + 0.3 * k
                cls = {"w": "cw", "y": "cy", "s": "cs", "r": "cr"}[col]
                el.append(f'<div class="cline {cls}" {A("mask", at, .5)}><span>{e(txt)}</span></div>')
                sfx.append((at, "swish" if col != "y" else "thud"))
            if sc.get("stamp"):
                el.append(f'<div class="stamp" {A("stamp", beats[-1] + .6, .4)}>{e(sc["stamp"])}</div>')
            el.append('</div>')
        elif typ == "doc":
            el.append(f'<div class="doc" {A("tilt", s0, .8)}><div class="dhead"><span>{e(sc["title"])}</span><b>SAMPLE</b></div>'
                      f'<div class="dsub">{e(sc.get("sub", ""))}</div>')
            for ri, (lab, st, tone) in enumerate(sc["rows"]):
                ab = sc.get("at_beat"); b = ab[ri] if ab else min(ri // 2, len(beats) - 1)
                k = (ab[:ri].count(b) if ab else ri % 2)
                at = beats[min(b, len(beats) - 1)] + 0.35 + 0.45 * k
                el.append(f'<div class="drow" {A("slide", at, .5)}><span>{e(lab)}</span><i class="pill p{tone}">{e(st)}</i></div>')
                sfx.append((at, "pop" if tone != "r" else "thud"))
            el.append('</div>')
        elif typ == "rehook":
            el.append(f'<div class="flash" {A("flash", s0, .5)}></div>')
            el.append(f'<div class="rtag" {A("pop", s0 + .05, .45)}>{e(sc.get("tag", "WAIT"))}</div><div class="rl">')
            sfx += [(s0, "thud"), (s0 + .05, "click")]
            for li, (txt, col) in enumerate(sc["lines"]):
                ab = sc.get("at_beat", [0] * len(sc["lines"])); b = ab[li]; k = ab[:li].count(b)
                at = beats[min(b, len(beats) - 1)] + (0.3 if b == 0 else 0.1) + 0.3 * k
                cls = {"w": "hw", "y": "hy", "r": "hr", "s": "hs"}[col]
                el.append(f'<div class="hline {cls}" {A("punch", at, .45)}>{e(txt)}</div>')
                sfx.append((at, "swish" if col != "y" else "thud"))
            el.append('</div>')
        elif typ == "outro":
            el.append(f'<div class="coin" {A("coin", s0, .9)}>HRI</div>')
            el.append('<div class="otitle">' + "".join(
                f'<div {A("blurin", s0 + .5 + .25 * i, .5)}>{e(x)}</div>' for i, x in enumerate(spec["end_title"])) + '</div>')
            el.append(f'<div class="follow" {A("pop", s0 + 1.1, .5)}>FOLLOW HR INSIDER</div>')
            if spec.get("handle"):
                el.append(f'<div class="ohandle" {A("up", s0 + 1.3, .5)}>{e(spec["handle"])}</div>')
            el.append(f'<div class="disc{" low" if spec.get("handle") else ""}" {A("fade", s0 + 1.5, .5)}>{e(spec.get("disclaimer", ""))}</div>')
            sfx += [(s0 + .1, "thud"), (s0 + 1.1, "pop"), (s0 + 1.15, "ding")]
        exit_kind = "glitch" if sc.get("glitch", typ == "card") else "out"
        if typ == "outro": exit_kind = "none"
        body.append(f'<section class="scene s-{typ}" data-s="{s0 - .05:.3f}" data-e="{s1:.3f}" data-x="{exit_kind}">' + "".join(el) + "</section>")
        if exit_kind == "glitch": sfx.append((s1 - .25, "click"))

    # captions
    cap_html = []
    chs = chunks(caps)
    for ci, ch in enumerate(chs):
        st, en = ch[0][1], ch[-1][2] + 0.12
        if ci + 1 < len(chs): en = min(en, chs[ci + 1][0][1])
        ws = "".join(f'<b data-w="{w[1]:.3f}">{e(re.sub(r"[.,?!:;]+$", "", w[0]).upper())}</b> ' for w in ch)
        cap_html.append(f'<div class="cap" data-s="{st:.3f}" data-e="{en:.3f}">{ws}</div>')

    rng = np.random.default_rng(7)
    stars = "".join(f'<i style="left:{rng.uniform(0,1080):.0f}px;top:{rng.uniform(0,1920):.0f}px;'
                    f'width:{(sz := rng.uniform(2,5)):.1f}px;height:{sz:.1f}px;opacity:{rng.uniform(.15,.6):.2f}" '
                    f'data-sp="{rng.uniform(4,14):.1f}"></i>' for _ in range(70))
    css = CSS.replace("FONTS/", f"file://{FONTS}/")
    doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>
<div id="bg"><div id="glow"></div><div id="glow2"></div><div id="floorwrap"><div id="floor"></div></div><div id="stars">{stars}</div><div id="vign"></div></div>
<div id="bar"><i></i></div><div id="brand"><span></span>HR INSIDER</div>{f'<div id="handle">{e(spec["handle"])}</div>' if spec.get("handle") else ''}
{''.join(body)}
<div id="caps">{''.join(cap_html)}</div>
<script>const TOTAL={total};{JS}</script></body></html>"""
    page = out_dir / "page.html"; page.write_text(doc)

    # ---------- audio ----------
    n = int(total * SR) + SR
    vo = np.zeros(n, np.float32)
    for st, a in voice:
        i = int(st * SR); vo[i:i + len(a)] += a[: n - i]
    vo /= np.abs(vo).max() + 1e-9
    sys.path.insert(0, str(HERE))
    import music, sfx as SFX
    def rs(x, sr_from):  # resample 44.1k -> 24k by interpolation
        tt = np.arange(int(len(x) * SR / sr_from)) / SR
        return np.interp(tt, np.arange(len(x)) / sr_from, x)
    mus = rs(music.make(total, spec.get("music_seed", 3)), 44100)
    fx = rs(SFX.mix([(max(0, a), k) for a, k in sfx], total), 44100)
    L = min(len(mus), len(fx), n)
    # duck music under voice
    env = np.convolve(np.abs(vo[:L]), np.ones(int(.25 * SR)) / int(.25 * SR), mode="same")
    duck = 1 - 0.45 * np.clip(env / (env.max() + 1e-9) * 4, 0, 1)
    mix = vo[:L] * 0.9 + mus[:L] * 0.16 * duck + fx[:L] * 0.30
    mix = np.tanh(mix * 1.1) * 0.9
    wav = out_dir / "audio.wav"; sf.write(wav, mix, SR)
    (out_dir / "timeline.json").write_text(json.dumps({"total": total, "scenes": scenes, "sfx": sfx}, indent=1))
    return page, wav, total


if __name__ == "__main__":
    spec = json.loads(Path(sys.argv[1]).read_text()); out = Path(sys.argv[2]).resolve()
    page, wav, total = build(spec, out)
    if "--no-video" in sys.argv: print(total); sys.exit()
    vid = out / "video.mp4"
    subprocess.run(["node", str(HERE / "capture.js"), str(page), str(total), str(vid), "3"], check=True)
    final = out / spec.get("out_name", "reel.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(vid), "-i", str(wav), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-shortest", "-movflags", "+faststart", str(final)], check=True)
    vid.unlink()
    print(final, total)
