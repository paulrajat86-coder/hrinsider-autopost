"""HR Insider 'pop' reels: hook-first, fast cuts, quiz + rehook, word captions, branded.
usage: python build_pop.py spec.json [stills]
"""
import json, math, os, subprocess, sys
import numpy as np, cv2, soundfile as sf
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B
from build import (W, H, FPS, BLUE, YEL, NAVY, INK, RED, GREEN, font, ease_out, ease_io, back_out,
                   rgba_np, paste, actor, bottom_top, prop_doc, prop_bubble, text_layer, end_card, HANDLE)

HERE = os.path.dirname(os.path.abspath(__file__))
B.MAN = Image.open(os.path.join(HERE, 'man2_cut.png')).convert('RGBA')
def _face_thumb(who="m", size=110):
    src = B.MAN.crop((300, 20, 620, 340)) if who == "m" else B.WOMAN.crop((140, 170, 560, 590))
    im = src.resize((size, size), Image.LANCZOS)
    m = Image.new("L", (size, size), 0); ImageDraw.Draw(m).ellipse([0, 0, size - 1, size - 1], fill=255)
    b = Image.new("RGBA", (size, size), (220, 224, 230, 255)); b.alpha_composite(im); b.putalpha(m); return b
B.face_thumb = _face_thumb
WHITE = (255, 255, 255); CREAM = (250, 246, 236); BLACK = (14, 14, 18)
SPEED = 1.15

def solid(col):
    a = np.zeros((H, W, 3), np.uint8); a[:] = col[::-1]
    # subtle grain + vignette for depth
    rng = np.random.default_rng(7)
    g = rng.normal(0, 4, (H, W, 1)).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = 1 - 0.18 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 2.2
    return np.clip(a.astype(np.float32) * v[..., None] + g, 0, 255).astype(np.uint8)

_BG = {}
def bgc(col):
    if col not in _BG: _BG[col] = solid(col)
    return _BG[col]

_L = {}
def L(key, fn):
    if key not in _L: _L[key] = rgba_np(fn())
    return _L[key]

def big_text(txt, col, size=150, maxw=980, box=None, pad=0):
    f = font("Inter.ttf", size, "Black")
    while f.getlength(txt) > maxw - pad * 2 and size > 50:
        size -= 4; f = font("Inter.ttf", size, "Black")
    return text_layer(txt, f, col, pad=pad, box=box)

def stroke_text(txt, col, size, stroke=8, scol=BLACK, maxw=1000):
    f = font("Inter.ttf", size, "Black")
    while f.getlength(txt) > maxw and size > 50:
        size -= 4; f = font("Inter.ttf", size, "Black")
    l, t, r, b = f.getbbox(txt, stroke_width=stroke)
    im = Image.new("RGBA", (r - l + 20, b - t + 20), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((10 - l, 10 - t), txt, font=f, fill=col, stroke_width=stroke, stroke_fill=scol)
    return im

def option_card(letter, txt, state="idle"):
    w, h = 900, 150
    im = Image.new("RGBA", (w + 30, h + 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([12, 18, 12 + w, 18 + h], 30, fill=(0, 0, 0, 90))
    im = im.filter(ImageFilter.GaussianBlur(8)); d = ImageDraw.Draw(im)
    fill = {"idle": WHITE, "win": YEL, "dim": (70, 74, 96)}[state]
    tc = {"idle": INK, "win": INK, "dim": (150, 154, 176)}[state]
    d.rounded_rectangle([8, 8, 8 + w, 8 + h], 30, fill=fill)
    d.ellipse([34, 31, 138, 135], fill=BLUE if state != "dim" else (90, 94, 120))
    d.text((86, 83), letter, font=font("Inter.ttf", 60, "Black"), fill=WHITE, anchor="mm")
    f = font("Inter.ttf", 52, "ExtraBold")
    while f.getlength(txt) > 680: f = font("Inter.ttf", f.size - 2, "ExtraBold")
    d.text((170, 83), txt, font=f, fill=tc, anchor="lm")
    if state == "win":
        d.ellipse([w - 110, 38, w - 20, 128], fill=GREEN)
        d.line([(w - 88, 84), (w - 70, 104), (w - 40, 62)], fill=WHITE, width=12)
    return im

def brand_chip(dark):
    im = Image.new("RGBA", (330, 74), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, 329, 73], 37, fill=(0, 0, 0, 150) if not dark else (255, 255, 255, 40))
    d.ellipse([8, 8, 66, 66], fill=YEL)
    d.ellipse([30, 18, 44, 32], fill=INK); d.polygon([(33, 28), (41, 28), (44, 52), (30, 52)], fill=INK)
    d.text((82, 37), "HR INSIDER", font=font("Inter.ttf", 32, "Black"), fill=WHITE, anchor="lm")
    return im

def ring(n, frac):
    im = Image.new("RGBA", (220, 220), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([10, 10, 210, 210], outline=(255, 255, 255, 60), width=14)
    d.arc([10, 10, 210, 210], -90, -90 + 360 * frac, fill=YEL, width=14)
    d.text((110, 112), str(n), font=font("Inter.ttf", 110, "Black"), fill=WHITE, anchor="mm")
    return im

def check_row(txt, i):
    im = Image.new("RGBA", (900, 130), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, 899, 129], 28, fill=WHITE)
    d.rounded_rectangle([20, 20, 110, 110], 22, fill=YEL)
    d.line([(42, 66), (60, 86), (92, 42)], fill=INK, width=12)
    d.text((140, 65), txt, font=font("Inter.ttf", 50, "ExtraBold"), fill=INK, anchor="lm")
    return im

def photo_layer(path):
    im = Image.open(path).convert("RGB").resize((W, H), Image.LANCZOS)
    return np.ascontiguousarray(np.asarray(im)[..., ::-1])

# ---------------- scene renderers ----------------
def sc_hook_payslip(fr, lt, dur, s):
    fr[:] = bgc(YEL)
    sh = 18 * max(0, 1 - lt / 0.35) * math.sin(lt * 80)
    t1 = L(("hk1", s["l1"]), lambda: big_text(s["l1"], INK, 120))
    t2 = L(("hk2", s["l2"]), lambda: stroke_text(s["l2"], RED, 190, 10, BLACK, maxw=940))
    paste(fr, t1, W / 2 + sh, 250)
    paste(fr, t2, W / 2 - sh, 390, scale=1 + 0.06 * max(0, 1 - lt / 0.3))
    doc = L(("hkdoc", json.dumps(s["doc"])), lambda: prop_doc(s["doc"]["title"], s["doc"]["rows"], s["doc"].get("hi")))
    paste(fr, doc, W / 2, 700 + 6 * math.sin(lt * 2))
    m = actor("m", 0.62)
    paste(fr, m, 860, bottom_top('m', 0.62, 20))
    return False

def sc_title(fr, lt, dur, s):
    fr[:] = bgc(tuple(s["bg"]))
    y = s.get("y", 620)
    for k, (txt, col) in enumerate(s["lines"]):
        col = tuple(col)
        lay = L(("tt", txt, col, s.get("size", 150)), lambda: big_text(txt, col, s.get("size", 150)))
        x = lt - k * s.get("stagger", 0.18)
        if x < 0: y += lay[0].shape[0] + 20; continue
        sc = 1 + 0.5 * (1 - ease_out(x / 0.16))
        paste(fr, lay, W / 2, y, scale=sc, alpha=ease_out(x / 0.08))
        y += lay[0].shape[0] + 20
    if s.get("char"):
        who = s["char"]; sc_ = s.get("char_scale", 0.8)
        p = ease_out(lt / 0.4)
        paste(fr, actor(who, sc_), s.get("char_x", 540), bottom_top(who, sc_, 40) + 300 * (1 - p))
    return s.get("dark", True)

def sc_quiz(fr, lt, dur, s):
    fr[:] = bgc(NAVY)
    hd = L(("qh", s["q"]), lambda: big_text(s["q"], YEL, 120))
    paste(fr, hd, W / 2, 250, scale=1 + 0.3 * (1 - ease_out(lt / 0.15)))
    rv = s.get("reveal")
    for k, (lt_, txt) in enumerate(s["opts"]):
        state = "idle" if not rv else ("win" if lt_ == rv else "dim")
        if rv and lt < 0.25: state = "idle"
        lay = L(("opt", lt_, txt, state), lambda: option_card(lt_, txt, state))
        x = lt - (0.25 + 0.2 * k if not rv else 0)
        if x < 0: continue
        sc = 0.85 + 0.15 * back_out(x / 0.3)
        if rv and lt_ == rv and lt > 0.25: sc = 1 + 0.06 * math.sin(min(lt - 0.25, 0.5) * 2 * math.pi)
        paste(fr, lay, W / 2, 560 + k * 200, scale=sc, alpha=ease_out(x / 0.15))
    if s.get("timer"):
        t0 = 0.9; n = 3 - int(max(lt - t0, 0) / max((dur - t0) / 3, 0.3))
        if lt > t0 and n >= 1:
            frac = ((lt - t0) % max((dur - t0) / 3, 0.3)) / max((dur - t0) / 3, 0.3)
            paste(fr, rgba_np(ring(n, 1 - frac)), W / 2, 1230)
    if rv and lt > 0.25:
        st = L(("qst", s.get("stamp", "")), lambda: B.prop_stamp(s.get("stamp", "CORRECT"), GREEN))
        x = lt - 0.35
        if x > 0: paste(fr, st, W / 2, 1220, scale=1 + 1.0 * (1 - ease_out(x / 0.15)), alpha=ease_out(x / 0.08))
    return True

_PH = {}
def sc_photo(fr, lt, dur, s):
    if s["img"] not in _PH: _PH[s["img"]] = photo_layer(os.path.join(HERE, s["img"]))
    p = ease_io(lt / dur); z = 1.08 + 0.10 * p
    M = np.float32([[z, 0, W / 2 * (1 - z) + s.get("pan", -40) * p], [0, z, H * 0.45 * (1 - z)]])
    fr[:] = cv2.warpAffine(_PH[s["img"]], M, (W, H), borderMode=cv2.BORDER_REPLICATE)
    # top gradient for text
    g = np.linspace(0.75, 0, 700)[:, None, None]
    fr[:700] = (fr[:700].astype(np.float32) * (1 - g)).astype(np.uint8)
    for k, (txt, col) in enumerate(s["lines"]):
        col = tuple(col)
        box = tuple(s["box"]) if (s.get("box") and k == len(s["lines"]) - 1) else None
        lay = L(("ph", txt, col, box), lambda: big_text(txt, col, s.get("size", 110), pad=22 if box else 0, box=box))
        x = lt - 0.1 * k
        if x > 0: paste(fr, lay, W / 2, 200 + k * 150, scale=1 + 0.4 * (1 - ease_out(x / 0.15)), alpha=ease_out(x / 0.08))
    return True

def sc_payslip(fr, lt, dur, s):
    fr[:] = bgc(CREAM)
    t = L(("ps", s["title"]), lambda: big_text(s["title"], INK, 120))
    paste(fr, t, W / 2, 230)
    rows = [list(r) for r in s["rows"]]
    a, b = s["count"]
    v = int(round((a + (b - a) * ease_out((lt - 0.3) / 1.0)) / 100) * 100)
    rows[s["hi"]][1] = "₹{:,}".format(v)
    key = ("psd", v // 100)
    lay = L(key, lambda: prop_doc(s["doc_title"], rows, s["hi"]))
    paste(fr, lay, W / 2, 470)
    if lt > 1.3:
        st = L(("psst", s["stamp"]), lambda: B.prop_stamp(s["stamp"], RED))
        x = lt - 1.3; paste(fr, st, W / 2, 1000, scale=1 + 1.0 * (1 - ease_out(x / 0.15)), alpha=ease_out(x / 0.08))
    paste(fr, actor("m", 0.55, tint=((200, 40, 40), 0.08)), 220, bottom_top('m', 0.55, 20))
    return False

def sc_rehook(fr, lt, dur, s):
    flash = lt < 0.12
    fr[:] = bgc(YEL if not flash else WHITE)
    lay = L(("rh", s["word"]), lambda: stroke_text(s["word"], INK, 300, 0))
    paste(fr, lay, W / 2 + 14 * math.sin(lt * 70) * max(0, 1 - lt / 0.3), 560, scale=1 + 0.6 * (1 - ease_out(lt / 0.15)))
    sub = L(("rhs", s["sub"]), lambda: big_text(s["sub"], INK, 90))
    if lt > 0.3: paste(fr, sub, W / 2, 900, alpha=ease_out((lt - 0.3) / 0.15))
    who = s.get("char", "w")
    paste(fr, actor(who, 0.7), 540, bottom_top(who, 0.7, 60) + 200 * (1 - ease_out(lt / 0.35)))
    return False

def sc_refund(fr, lt, dur, s):
    fr[:] = bgc(tuple(s.get("bg", BLUE)))
    t = L(("rf", s["title"]), lambda: big_text(s["title"], WHITE, 130))
    paste(fr, t, W / 2, 230, scale=1 + 0.4 * (1 - ease_out(lt / 0.15)))
    if s.get("sub"):
        u = L(("rfs", s["sub"]), lambda: big_text(s["sub"], YEL, 110))
        if lt > 0.25: paste(fr, u, W / 2, 400, alpha=ease_out((lt - 0.25) / 0.1))
    who = s.get("char", "m")
    paste(fr, actor(who, 0.82), 560, bottom_top(who, 0.82, 30) + 250 * (1 - ease_out(lt / 0.4)))
    n = L(("rfn", s["notif"][1]), lambda: prop_bubble(s["notif"][0], s["notif"][1], s["notif"][2] if len(s["notif"]) > 2 else "bank"))
    x = lt - 0.6
    if x > 0: paste(fr, n, W / 2, 700 - 120 * (1 - ease_out(x / 0.3)), alpha=ease_out(x / 0.15))
    return True

def sc_list(fr, lt, dur, s):
    fr[:] = bgc(BLACK)
    t = L(("ls", s["title"]), lambda: big_text(s["title"], YEL, 120))
    paste(fr, t, W / 2, 220)
    gap = max(0.35, (dur - 0.6) / len(s["items"]))
    for k, it in enumerate(s["items"]):
        x = lt - 0.25 - k * gap
        if x < 0: continue
        lay = L(("lr", it), lambda: check_row(it, k))
        paste(fr, lay, W / 2 + 200 * (1 - ease_out(x / 0.2)), 420 + k * 165, alpha=ease_out(x / 0.1))
    return True

def sc_cta(fr, lt, dur, s):
    fr[:] = bgc(YEL)
    t = L(("ct", s["l1"]), lambda: big_text(s["l1"], INK, 140))
    paste(fr, t, W / 2, 220, scale=1 + 0.4 * (1 - ease_out(lt / 0.15)))
    t2 = L(("ct2", s["l2"]), lambda: big_text(s["l2"], WHITE, 96, pad=24, box=BLUE))
    if lt > 0.2: paste(fr, t2, W / 2, 420, alpha=ease_out((lt - 0.2) / 0.1))
    c = L(("ctc", s["word"]), lambda: B.prop_comment(s["word"], s.get("reply", "Same here")))
    if lt > 0.5: paste(fr, c, W / 2, 620 - 60 * (1 - ease_out((lt - 0.5) / 0.25)), alpha=ease_out((lt - 0.5) / 0.15))
    paste(fr, actor("w", 0.72), 310, bottom_top("w", 0.72, 30))
    paste(fr, actor("m", 0.72), 790, bottom_top("m", 0.72, 30))
    return False


def quote_card(txt, by):
    """Attributed quote: big text, blue bar, source line. No face or logo."""
    f = font("Inter.ttf", 58, "ExtraBold"); lines = B.wrap(txt, f, 800)
    h = 170 + 76 * len(lines)
    im, d, o = B.card(940, h, 32)
    d.rounded_rectangle([o + 36, o + 44, o + 48, o + h - 44], 6, fill=BLUE)
    for i, l in enumerate(lines): d.text((o + 84, o + 40 + i * 76), l, font=f, fill=INK)
    d.text((o + 84, o + h - 74), by, font=font("Inter.ttf", 36, "Bold"), fill=BLUE)
    return im

CARD_SCALE = {"bubble": 1.5, "pill": 1.4, "calendar": 1.25, "stat": 1.0, "doc": 1.0, "compare": 1.0, "quote": 1.0}
def card_layer(c):
    im = _card_layer(c); f = c.get("scale", CARD_SCALE[c["kind"]])
    f = min(f, 1020 / im.width)
    if f != 1: im = im.resize((int(im.width * f), int(im.height * f)), Image.LANCZOS)
    return im
def _card_layer(c):
    k = c["kind"]
    if k == "doc": return prop_doc(c["title"], c["rows"], c.get("hi"))
    if k == "bubble": return prop_bubble(c["from"], c["text"], c.get("who", "w"))
    if k == "stat": return B.prop_stat(c["value"], c["label"], c.get("sub"))
    if k == "compare": return B.prop_compare(*c["cards"])
    if k == "pill": return B.prop_pill(*c["pill"])
    if k == "calendar": return B.prop_calendar(*c["cal"])
    if k == "quote": return quote_card(c["text"], c["by"])
    raise ValueError(k)

def sc_hook(fr, lt, dur, s):
    bg = tuple(s.get("bg", YEL)); fr[:] = bgc(bg)
    dark = s.get("dark", False)
    sh = 18 * max(0, 1 - lt / 0.35) * math.sin(lt * 80)
    t1 = L(("hk1", s["l1"], bg), lambda: big_text(s["l1"], tuple(s.get("c1", INK if not dark else WHITE)), 120))
    t2 = L(("hk2", s["l2"]), lambda: stroke_text(s["l2"], tuple(s.get("c2", RED)), 190, 10, BLACK, maxw=940))
    paste(fr, t1, W / 2 + sh, 250)
    paste(fr, t2, W / 2 - sh, 390, scale=1 + 0.06 * max(0, 1 - lt / 0.3))
    if s.get("card"):
        cl = L(("hkc", json.dumps(s["card"])), lambda: card_layer(s["card"]))
        x = lt - s["card"].get("t", 0)
        if x >= 0: paste(fr, cl, W / 2, s["card"].get("y", 700) + 6 * math.sin(lt * 2), alpha=1 if s["card"].get("t", 0) == 0 else ease_out(x / 0.15))
    who = s.get("char", "m")
    if who:
        sc_ = s.get("char_scale", 0.62)
        paste(fr, actor(who, sc_), s.get("char_x", 860), bottom_top(who, sc_, 20))
    return dark

def sc_card(fr, lt, dur, s):
    bg = tuple(s.get("bg", CREAM)); fr[:] = bgc(bg); dark = s.get("dark", False)
    t = L(("cdt", s["title"], bg), lambda: big_text(s["title"], tuple(s.get("tc", INK if not dark else YEL)), s.get("size", 120)))
    paste(fr, t, W / 2, 230, scale=1 + 0.4 * (1 - ease_out(lt / 0.15)))
    if s.get("sub"):
        u = L(("cds", s["sub"]), lambda: big_text(s["sub"], tuple(s.get("sc", BLUE if not dark else WHITE)), 90))
        if lt > 0.2: paste(fr, u, W / 2, 390, alpha=ease_out((lt - 0.2) / 0.1))
    cl = L(("cdc", json.dumps(s["card"])), lambda: card_layer(s["card"]))
    x = lt - 0.3
    if x > 0: paste(fr, cl, W / 2, s["card"].get("y", 560), scale=0.85 + 0.15 * back_out(x / 0.3), alpha=ease_out(x / 0.15))
    if s.get("stamp") and lt > 1.2:
        st = L(("cdst", s["stamp"]), lambda: B.prop_stamp(s["stamp"], RED if not s.get("good") else GREEN))
        x = lt - 1.2; paste(fr, st, W / 2, s.get("stamp_y", 1050), scale=1 + 1.0 * (1 - ease_out(x / 0.15)), alpha=ease_out(x / 0.08))
    who = s.get("char")
    if who:
        sc_ = s.get("char_scale", 0.6)
        paste(fr, actor(who, sc_), s.get("char_x", 220), bottom_top(who, sc_, 20) + 200 * (1 - ease_out(lt / 0.35)))
    return dark

def sc_stat(fr, lt, dur, s):
    bg = tuple(s.get("bg", BLUE)); fr[:] = bgc(bg)
    t = L(("stt", s["title"]), lambda: big_text(s["title"], WHITE, 100))
    paste(fr, t, W / 2, 300)
    a, b_ = s["count"]; fmt = s.get("fmt", "{}")
    p = ease_out((lt - 0.1) / 0.9)
    v = a + (b_ - a) * p
    if s.get("inr"):
        n = str(int(round(v))); h, t = n[:-3], n[-3:]
        while len(h) > 2: t = h[-2:] + "," + t; h = h[:-2]
        num = (h + "," + t) if h else t
    else: num = ("{:.%df}" % s.get("dec", 0)).format(v)
    txt = fmt.format(num)
    lay = rgba_np(stroke_text(txt, YEL, s.get("nsize", 300), 12, BLACK, maxw=1000))
    paste(fr, lay, W / 2, 560, scale=1 + 0.08 * (1 - ease_out((lt - 1.0) / 0.2)) if lt > 1.0 else 1)
    u = L(("sts", s["sub"]), lambda: big_text(s["sub"], WHITE, 64, maxw=940))
    if lt > 0.6: paste(fr, u, W / 2, 920, alpha=ease_out((lt - 0.6) / 0.15))
    if s.get("src"):
        r = L(("stsrc", s["src"]), lambda: text_layer(s["src"], font("Inter.ttf", 34, "SemiBold"), (200, 210, 255)))
        paste(fr, r, W / 2, 1030)
    who = s.get("char")
    if who: paste(fr, actor(who, 0.55), s.get("char_x", 540), bottom_top(who, 0.55, 20) + 200 * (1 - ease_out(lt / 0.35)))
    return True

SC = dict(hook=sc_hook, card=sc_card, stat=sc_stat, hook_payslip=sc_hook_payslip, title=sc_title, quiz=sc_quiz, photo=sc_photo, payslip=sc_payslip,
          rehook=sc_rehook, refund=sc_refund, list=sc_list, cta=sc_cta)

# ---------------- captions ----------------
CAPF = font("Inter.ttf", 58, "Black")
def caption_layer(words, cur):
    txt = " ".join(words)
    w = int(CAPF.getlength(txt)) + 60
    im = Image.new("RGBA", (w, 100), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, 99], 22, fill=(0, 0, 0, 175))
    x = 30
    for k, wd in enumerate(words):
        d.text((x, 50), wd, font=CAPF, fill=YEL if k == cur else WHITE, anchor="lm")
        x += CAPF.getlength(wd + " ")
    return im

def word_times(say, t0, t1):
    words = say.split()
    wts = [len(w.strip(",.?!")) + 2 for w in words]
    tot = sum(wts); out = []; t = t0
    for w, k in zip(words, wts):
        d = (t1 - t0) * k / tot; out.append((w, t, t + d)); t += d
    return out

# ---------------- main ----------------
def tts(beats, work):
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.expanduser("~/tts/kokoro-v1.0.int8.onnx"), os.path.expanduser("~/tts/voices-v1.0.bin"))
    sr = 24000; out, times, t = [], [], 0.0
    for b in beats:
        s, sr = k.create(b["say"], voice="am_michael", speed=SPEED, lang="en-us")
        a = np.abs(s); idx = np.where(a > 0.01)[0]
        s = s[max(idx[0] - 200, 0): idx[-1] + 800]
        d = len(s) / sr; times.append([t, t + d])
        gap = b.get("gap", 0.12)
        out += [s.astype(np.float32), np.zeros(int(sr * gap), np.float32)]; t += d + gap
    out.append(np.zeros(int(sr * 2.0), np.float32))
    sf.write(os.path.join(work, "vo.wav"), np.concatenate(out), sr)
    return times

def main():
    spec_path = sys.argv[1]; spec = json.load(open(spec_path)); beats = spec["beats"]
    work = os.path.join(HERE, "work", os.path.splitext(os.path.basename(spec_path))[0]); os.makedirs(work, exist_ok=True)
    tj = os.path.join(work, "times.json"); sig = json.dumps([[b["say"], b.get("gap")] for b in beats]) + str(SPEED)
    if os.path.exists(tj) and json.load(open(tj)).get("sig") == sig: times = json.load(open(tj))["times"]
    else: times = tts(beats, work); json.dump({"sig": sig, "times": times}, open(tj, "w"))
    END_DUR = 1.6
    TOTAL = times[-1][1] + 0.3 + END_DUR
    starts = [0.0] + [times[k][0] - 0.05 for k in range(1, len(beats))]
    WT = []
    for k, b in enumerate(beats):
        if b.get("nocap"): continue
        WT += [(k, w, a, c) for (w, a, c) in word_times(b.get("cap", b["say"]), times[k][0], times[k][1])]
    END = end_card(); CHIP_L = rgba_np(brand_chip(False)); CHIP_D = rgba_np(brand_chip(True))

    def frame(t, caps=True):
        if t >= times[-1][1] + 0.3:
            lt = t - times[-1][1] - 0.3
            z = 1.08 - 0.08 * ease_out(lt / 0.4)
            M = np.float32([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]])
            return cv2.warpAffine(END, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
        i = max(k for k in range(len(beats)) if t >= starts[k])
        t1 = starts[i + 1] if i + 1 < len(beats) else times[-1][1] + 0.3
        lt, dur = t - starts[i], t1 - starts[i]
        fr = np.zeros((H, W, 3), np.uint8)
        dark = SC[beats[i]["scene"]["type"]](fr, lt, dur, beats[i]["scene"])
        # captions
        cap_y = beats[i]["scene"].get("cap_y", 1440)
        cur = [x for x in WT if x[0] == i and x[2] <= t]
        if caps and cur and not beats[i].get("nocap"):
            idx = len(cur) - 1
            allw = [x for x in WT if x[0] == i]
            g0 = (idx // 3) * 3; grp = allw[g0:g0 + 3]
            words = [x[1].upper() for x in grp]
            paste(fr, rgba_np(caption_layer(words, idx - g0)), W / 2, cap_y)
        # branding: progress bar + chip
        prog = t / TOTAL
        fr[0:14, :] = (fr[0:14, :] * 0.5).astype(np.uint8)
        fr[0:14, :int(W * prog)] = YEL[::-1]
        paste(fr, CHIP_D if dark else CHIP_L, 205, 40)
        hl = L(("hnd", dark), lambda: text_layer(HANDLE, font("Inter.ttf", 30, "Bold"), (235, 235, 245) if dark else INK))
        paste(fr, hl, W - 40 - hl[0].shape[1] / 2, 62)
        return fr

    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0] + [starts[k] + min(1.2, (times[k][1] - starts[k]) * 0.85) for k in range(len(beats))] + [TOTAL - 0.5]
        ims = [cv2.resize(frame(x), (270, 480)) for x in ts]
        rows = [np.hstack(ims[r:r + 7] + [np.zeros((480, 270, 3), np.uint8)] * (7 - len(ims[r:r + 7]))) for r in range(0, len(ims), 7)]
        cv2.imwrite(os.path.join(work, "sheet.jpg"), np.vstack(rows)); print(os.path.join(work, "sheet.jpg"), [round(x, 1) for x in starts], round(TOTAL, 1)); return

    cv2.imwrite(os.path.join(work, "cover.jpg"), frame(0.0, caps=False), [cv2.IMWRITE_JPEG_QUALITY, 92])
    if len(sys.argv) > 2 and sys.argv[2] == "cover": return
    n = int(TOTAL * FPS); vid = os.path.join(work, "video.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", vid], stdin=subprocess.PIPE)
    for k in range(n): p.stdin.write(frame(k / FPS).tobytes())
    p.stdin.close(); p.wait()
    import sfx as S
    fx = np.zeros(int(TOTAL * S.SR) + S.SR); ev = [(0.0, "thud")]
    for k, b in enumerate(beats):
        st = starts[k]; ty = b["scene"]["type"]
        if k > 0: ev.append((st - 0.04, "swish"))
        if ty == "quiz" and b["scene"].get("timer"):
            seg = max((t_ := (starts[k + 1] if k + 1 < len(beats) else TOTAL) - st - 0.9) / 3, 0.3)
            ev += [(st + 0.9 + j * seg, "click") for j in range(3)]
            ev += [(st + 0.25 + 0.2 * j, "pop") for j in range(len(b["scene"]["opts"]))]
        if ty == "quiz" and b["scene"].get("reveal"): ev += [(st + 0.25, "ding"), (st + 0.35, "thud")]
        if ty in ("rehook",): ev.append((st, "thud"))
        if ty == "payslip": ev.append((st + 1.3, "thud"))
        if ty == "refund": ev.append((st + 0.6, "ding"))
        if ty == "list":
            gap = max(0.35, ((starts[k + 1] if k + 1 < len(beats) else TOTAL) - st - 0.6) / len(b["scene"]["items"]))
            ev += [(st + 0.25 + j * gap, "pop") for j in range(len(b["scene"]["items"]))]
        if ty == "title": ev += [(st + j * b["scene"].get("stagger", 0.18), "pop") for j in range(len(b["scene"]["lines"]))]
    ev.append((times[-1][1] + 0.25, "whoosh"))
    gains = {"whoosh": 0.5, "swish": 0.5, "pop": 0.45, "click": 0.9, "thud": 0.8, "ding": 0.7}
    for (tt, kind) in ev:
        snd = getattr(S, kind)(); i0 = int(max(tt, 0) * S.SR)
        fx[i0:i0 + len(snd)] += snd[: len(fx) - i0] * gains[kind]
    # soft pulse bed (original, synthesized): low kick on beats at 120 bpm under the VO
    bpm = 120; kick = S.thud() * 0.18
    for j in range(int(TOTAL * bpm / 60)):
        i0 = int(j * 60 / bpm * S.SR)
        if i0 < len(fx) - len(kick): fx[i0:i0 + len(kick)] += kick
    sf.write(os.path.join(work, "sfx.wav"), fx.astype(np.float32), S.SR)
    out = os.path.join(work, spec["out"])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", os.path.join(work, "vo.wav"), "-i", os.path.join(work, "sfx.wav"),
                    "-filter_complex", "[1:a]aresample=48000[v];[2:a]aresample=48000,volume=0.5[f];[v][f]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(TOTAL), out], check=True)
    print(out, round(TOTAL, 1))

if __name__ == "__main__":
    main()
