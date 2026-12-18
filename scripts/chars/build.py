"""HR Insider two-character reel builder.

usage: python build.py spec.json [stills t1 t2 ...]
Spec: {"out": "file.mp4", "beats": [{"say", "small", "big", "hl"?, "scene": {"type": ..., ...}}]}
Renders VO (Kokoro am_michael), frames, SFX, end card; writes out mp4 + cover jpg.
"""
import json, math, os, subprocess, sys
import numpy as np, cv2, soundfile as sf
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
BLUE = (27, 53, 214); YEL = (255, 210, 63); NAVY = (11, 26, 107)
INK = (17, 17, 20); RED = (235, 50, 62); GREEN = (34, 160, 90); GREY = (140, 140, 150)
HANDLE = "@hrinsider.official"
F = os.path.join(HERE, "fonts") + "/"
END_SAY = "Follow HR Insider, for everything HR won't tell you."


def font(path, size, var):
    f = ImageFont.truetype(F + path, size); f.set_variation_by_name(var); return f
def ease_out(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3
def ease_io(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)
def back_out(x):
    x = min(max(x, 0), 1); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

f_ui = font("Inter.ttf", 34, "SemiBold"); f_uis = font("Inter.ttf", 26, "Medium")
f_uib = font("Inter.ttf", 44, "ExtraBold"); f_uim = font("Inter.ttf", 38, "Bold")

# ---------------- characters ----------------
WOMAN = Image.open(os.path.join(HERE, "woman_cut.png")).convert("RGBA")
MAN = Image.open(os.path.join(HERE, "man_cut.png")).convert("RGBA")

def rgba_np(im):
    a = np.asarray(im.convert("RGBA")).astype(np.float32)
    return a[..., [2, 1, 0]], a[..., 3:4] / 255.0

_cache = {}
def actor(who, s, blur=0, tint=None, flip=False):
    img = WOMAN if who == "w" else MAN
    key = (who, s, blur, tint, flip)
    if key not in _cache:
        im = img.resize((int(img.width * s), int(img.height * s)), Image.LANCZOS)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
        if tint:
            r, g, b, a = im.split()
            rgb = Image.blend(Image.merge("RGB", (r, g, b)), Image.new("RGB", im.size, tint[0]), tint[1])
            im = Image.merge("RGBA", (*rgb.split(), a))
        _cache[key] = rgba_np(im)
    return _cache[key]

def bottom_top(who, s, extra=0):
    return H - (WOMAN if who == "w" else MAN).height * s + extra

# ---------------- backgrounds (RGB) ----------------
def vgrad(top, bot):
    t = np.linspace(0, 1, H)[:, None, None]
    g = np.array(top, np.float32) * (1 - t) + np.array(bot, np.float32) * t
    return np.repeat(g, W, 1).astype(np.uint8)

def glow(img, cx, cy, r, col, strength):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.clip(1 - np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r, 0, 1) ** 2 * strength
    return np.clip(img.astype(np.float32) + np.array(col, np.float32) * g[..., None], 0, 255).astype(np.uint8)

def bg_office(evening=False):
    a = vgrad((236, 232, 226), (214, 208, 200)) if not evening else vgrad((96, 70, 62), (60, 44, 44))
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    wx = 640; sky = (232, 242, 250) if not evening else (246, 160, 102)
    d.rectangle([wx, 140, 1080, 1300], fill=sky)
    if evening:
        for i, c in enumerate([(250, 190, 120), (236, 130, 96), (170, 90, 110)]):
            d.rectangle([wx, 600 + i * 230, 1080, 830 + i * 230], fill=c)
        for x in range(wx + 30, 1080, 90):
            hgt = 200 + (x * 37) % 260; d.rectangle([x, 1300 - hgt, x + 60, 1300], fill=(70, 50, 70))
    fr = (190, 188, 186) if not evening else (60, 40, 40)
    for x in (wx, wx + 220, wx + 440): d.rectangle([x, 140, x + 14, 1300], fill=fr)
    d.rectangle([wx, 700, 1080, 712], fill=fr)
    d.rectangle([0, 900, 300, 930], fill=(170, 140, 110))
    d.rounded_rectangle([60, 800, 150, 900], 12, fill=(200, 200, 196))
    for k in range(9):
        ang = -1.2 + k * 0.3
        d.ellipse([105 + 120 * math.sin(ang) - 40, 760 - 96 * math.cos(ang) - 18,
                   105 + 120 * math.sin(ang) + 40, 760 - 96 * math.cos(ang) + 18], fill=(74, 130, 84))
    d.rectangle([0, 1300, 1080, 1920], fill=(200, 194, 186) if not evening else (70, 52, 50))
    out = np.asarray(im.filter(ImageFilter.GaussianBlur(10)))
    if evening: out = glow(out, 900, 500, 900, (60, 30, 0), 0.6)
    return out

def bg_meeting():
    im = Image.fromarray(vgrad((226, 232, 236), (200, 208, 214))); d = ImageDraw.Draw(im)
    d.rounded_rectangle([140, 300, 940, 900], 10, fill=(246, 248, 250), outline=(180, 186, 190), width=8)
    for k in range(5):
        d.line([220, 420 + k * 80, 220 + 300 + (k * 97) % 300, 420 + k * 80], fill=(150, 170, 220), width=10)
    for x in (40, 1040): d.rectangle([x - 6, 0, x + 6, 1920], fill=(170, 176, 182))
    d.rectangle([0, 1000, 1080, 1060], fill=(232, 236, 240))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(12)))

def bg_hr():
    im = Image.fromarray(vgrad((230, 234, 238), (206, 212, 218))); d = ImageDraw.Draw(im)
    for x in (0, 520): d.rectangle([x, 0, x + 10, 1920], fill=(160, 168, 176))
    d.rectangle([0, 980, 530, 1060], fill=(244, 246, 248))
    d.rectangle([600, 260, 1000, 820], fill=(214, 220, 228))
    for y in range(320, 820, 120): d.rectangle([620, y, 980, y + 8], fill=(190, 196, 204))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(9)))

def bg_board():
    out = vgrad((24, 30, 64), (10, 14, 36))
    out = glow(out, 200, 300, 500, (40, 60, 140), 0.5)
    return glow(out, 900, 260, 500, (40, 60, 140), 0.4)

def bg_night():
    out = vgrad((14, 22, 60), (6, 10, 28))
    return glow(out, 820, 1250, 900, (120, 90, 30), 0.9)

def bg_white(): return np.full((H, W, 3), (249, 250, 252), np.uint8)

def bg_dark(kind):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H * 0.45) / (H * 0.7)) ** 2)
    g = np.clip(1 - r * 1.6, 0, 1)[..., None]
    if kind == "danger": base, glo = [14, 4, 8], [95, 10, 40]
    else: base, glo = [10, 20, 110], [30, 60, 150]
    return (np.array(base, np.float32) + np.array(glo, np.float32) * g).astype(np.uint8)

BGS = {}
def bg(name):
    if name not in BGS:
        f = dict(office=bg_office, evening=lambda: bg_office(True), meeting=bg_meeting, hr=bg_hr,
                 board=bg_board, night=bg_night, white=bg_white,
                 danger=lambda: bg_dark("danger"), blue=lambda: bg_dark("blue"))[name]
        BGS[name] = np.ascontiguousarray(f()[..., ::-1])
    return BGS[name]

# ---------------- props ----------------
def card(w, h, r=28, fill=(255, 255, 255, 255)):
    im = Image.new("RGBA", (w + 60, h + 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([30, 40, 30 + w, 40 + h], r, fill=(0, 0, 0, 60))
    im = im.filter(ImageFilter.GaussianBlur(14)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([30, 30, 30 + w, 30 + h], r, fill=fill, outline=(228, 228, 234), width=2)
    return im, d, 30

def P(im): return rgba_np(im)

def wrap(txt, f, maxw):
    words, lines, cur = txt.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if f.getlength(t) <= maxw: cur = t
        else: lines.append(cur); cur = w_
    if cur: lines.append(cur)
    return lines

def prop_desk(w=1080, h=480, col=(168, 128, 92)):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, 40, w, h], fill=col); d.rectangle([0, 20, w, 60], fill=tuple(min(c + 30, 255) for c in col))
    return im

def prop_laptop():
    im = Image.new("RGBA", (420, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([40, 0, 380, 230], 14, fill=(52, 54, 60))
    d.rounded_rectangle([56, 16, 364, 214], 8, fill=(120, 150, 230))
    d.polygon([(0, 270), (420, 270), (380, 230), (40, 230)], fill=(170, 172, 178))
    return im

def prop_table():
    im = Image.new("RGBA", (W, 520), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.polygon([(-200, 520), (1280, 520), (1060, 40), (20, 40)], fill=(236, 238, 242))
    d.polygon([(20, 40), (1060, 40), (1070, 64), (10, 64)], fill=(200, 204, 210))
    return im

def prop_paper(label, w=230, h=300, rot=0, accent=INK):
    im = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([24, 26, 24 + w, 26 + h], fill=(0, 0, 0, 50))
    im = im.filter(ImageFilter.GaussianBlur(6)); d = ImageDraw.Draw(im)
    d.rectangle([20, 20, 20 + w, 20 + h], fill=(255, 255, 255))
    f = f_uis
    while f.getlength(label) > w - 24: f = font("Inter.ttf", f.size - 2, "Medium")
    d.text((20 + (w - f.getlength(label)) / 2, 44), label, font=f, fill=accent)
    for k in range(6):
        d.rectangle([44, 100 + k * 30, 20 + w - 24 - (k * 23) % 60, 108 + k * 30], fill=(214, 216, 222))
    return im.rotate(rot, expand=True, resample=Image.BICUBIC)

def prop_envelope():
    im = Image.new("RGBA", (330, 220), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([14, 20, 324, 214], fill=(0, 0, 0, 60))
    im = im.filter(ImageFilter.GaussianBlur(7)); d = ImageDraw.Draw(im)
    d.rectangle([10, 10, 316, 200], fill=(252, 250, 244), outline=(220, 214, 200), width=3)
    d.line([(10, 10), (163, 110), (316, 10)], fill=(220, 214, 200), width=4)
    d.ellipse([146, 94, 180, 128], fill=BLUE)
    return im.rotate(-6, expand=True, resample=Image.BICUBIC)

def prop_folder(label="EMPLOYEE FILE"):
    im = Image.new("RGBA", (520, 400), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([24, 40, 500, 390], 16, fill=(0, 0, 0, 70))
    im = im.filter(ImageFilter.GaussianBlur(10)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([20, 20, 200, 80], 12, fill=(214, 178, 110))
    d.rounded_rectangle([20, 46, 490, 370], 16, fill=(230, 196, 128))
    d.text((52, 84), label, font=f_ui, fill=(110, 80, 40))
    for k in range(4): d.rectangle([52, 150 + k * 40, 420 - k * 50, 160 + k * 40], fill=(206, 170, 104))
    return im

def prop_sticky(lines, col=RED):
    im = Image.new("RGBA", (300, 260), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([24, 30, 276, 250], fill=(0, 0, 0, 70))
    im = im.filter(ImageFilter.GaussianBlur(8)); d = ImageDraw.Draw(im)
    d.rectangle([20, 20, 270, 236], fill=col)
    tc = INK if col == YEL else (255, 255, 255)
    for i, w_ in enumerate(lines[:2]):
        fb = font("Inter.ttf", 50, "Black")
        while fb.getlength(w_) > 230: fb = font("Inter.ttf", fb.size - 2, "Black")
        d.text((145 - fb.getlength(w_) / 2, 60 + i * 66), w_, font=fb, fill=tc)
    return im.rotate(8, expand=True, resample=Image.BICUBIC)

def face_thumb(who="m", size=110):
    src = MAN.crop((230, 130, 600, 500)) if who == "m" else WOMAN.crop((140, 170, 560, 590))
    im = src.resize((size, size), Image.LANCZOS)
    m = Image.new("L", (size, size), 0); ImageDraw.Draw(m).ellipse([0, 0, size - 1, size - 1], fill=255)
    b = Image.new("RGBA", (size, size), (220, 224, 230, 255)); b.alpha_composite(im); b.putalpha(m); return b

def prop_idcard(top="Employee file", title="Retention status"):
    im, d, o = card(640, 820, 36)
    ph = MAN.crop((100, 120, 680, 850)).resize((420, 528), Image.LANCZOS).convert("LA").convert("RGBA")
    base = Image.new("RGBA", ph.size, (210, 214, 220, 255)); base.alpha_composite(ph)
    im.paste(base, (o + 110, o + 60))
    d.text((o + 110, o + 620), top, font=f_uis, fill=GREY)
    f = f_uib
    while f.getlength(title) > 560: f = font("Inter.ttf", f.size - 2, "ExtraBold")
    d.text((o + 110, o + 660), title, font=f, fill=INK)
    return im

def prop_stamp(txt, col=RED):
    fb = font("Inter.ttf", 92, "Black")
    while fb.getlength(txt) > 820: fb = font("Inter.ttf", fb.size - 4, "Black")
    tw = int(fb.getlength(txt))
    im = Image.new("RGBA", (tw + 80, 170), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([6, 6, tw + 74, 164], 18, outline=col, width=10)
    d.text((40, 85), txt, font=fb, fill=col, anchor="lm")
    return im.rotate(-12, expand=True, resample=Image.BICUBIC)

def prop_screen(title):
    im = Image.new("RGBA", (900, 640), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, 900, 640], 22, fill=(16, 20, 40), outline=(70, 80, 130), width=6)
    f = f_uib
    while f.getlength(title) > 800: f = font("Inter.ttf", f.size - 2, "ExtraBold")
    d.text((50, 40), title, font=f, fill=(235, 235, 240))
    return im

def prop_row(label, hi=False, i=0, badge="Shortlisted", face=None):
    im = Image.new("RGBA", (800, 110), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if hi:
        d.rounded_rectangle([0, 0, 799, 109], 18, fill=(30, 40, 110), outline=YEL, width=5)
        if face: im.alpha_composite(face_thumb(face, 84), (16, 13))
        else: d.ellipse([16, 13, 100, 97], fill=(60, 80, 170))
        d.text((124, 55), label, font=f_uib, fill=(255, 255, 255), anchor="lm")
        if badge:
            bw = f_uis.getlength(badge) + 56
            d.rounded_rectangle([770 - bw, 30, 770, 80], 25, fill=YEL)
            d.text((770 - bw / 2, 55), badge, font=f_uis, fill=INK, anchor="mm")
    else:
        d.rounded_rectangle([0, 0, 799, 109], 18, fill=(30, 34, 56))
        d.ellipse([16, 13, 100, 97], fill=(60, 66, 96))
        if label: d.text((124, 55), label, font=f_ui, fill=(200, 204, 220), anchor="lm")
        else: d.rounded_rectangle([124, 38, 124 + 380 - i * 70, 72], 16, fill=(60, 66, 96))
    return im

def prop_box():
    im = Image.new("RGBA", (560, 520), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for k in range(7):
        ang = -1.0 + k * 0.33
        d.ellipse([140 + 90 * math.sin(ang) - 34, 90 - 80 * math.cos(ang) - 14,
                   140 + 90 * math.sin(ang) + 34, 90 - 80 * math.cos(ang) + 14], fill=(70, 130, 80))
    d.rounded_rectangle([110, 100, 180, 190], 10, fill=(200, 120, 90))
    d.rounded_rectangle([300, 60, 420, 190], 8, fill=(60, 60, 66)); d.rectangle([314, 74, 406, 176], fill=(160, 190, 220))
    d.rounded_rectangle([430, 110, 500, 190], 14, fill=(240, 240, 244))
    d.polygon([(30, 170), (530, 170), (560, 130), (0, 130)], fill=(190, 140, 86))
    d.rectangle([30, 170, 530, 520], fill=(206, 156, 98)); d.rectangle([30, 170, 530, 200], fill=(176, 128, 76))
    d.rectangle([250, 200, 310, 520], fill=(220, 186, 130))
    return im

def prop_lamp():
    im = Image.new("RGBA", (300, 520), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([140, 160, 156, 500], fill=(40, 40, 46))
    d.polygon([(60, 180), (240, 180), (200, 60), (100, 60)], fill=(232, 190, 90))
    d.ellipse([90, 480, 210, 520], fill=(40, 40, 46))
    return im

def prop_qmark():
    im = Image.new("RGBA", (160, 200), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((20, -10), "?", font=font("Inter.ttf", 160, "Black"), fill=YEL); return im

def prop_bubble(frm, txt, who="w"):
    lines = wrap(txt, f_ui, 470)
    h = 90 + 44 * len(lines)
    im, d, o = card(600, h)
    if who in ("w", "m"): im.alpha_composite(face_thumb(who, 80), (o + 24, o + 26))
    else:
        d.rounded_rectangle([o + 24, o + 26, o + 104, o + 106], 18, fill=GREEN if who == "bank" else BLUE)
        d.text((o + 64, o + 66), "₹" if who == "bank" else "HR", font=f_uim, fill=(255, 255, 255), anchor="mm")
    d.text((o + 126, o + 22), frm + "  ·  now", font=f_uis, fill=GREY)
    for i, l in enumerate(lines): d.text((o + 126, o + 60 + i * 44), l, font=f_ui, fill=INK)
    return im

def prop_pill(left, right):
    fl, fr = f_ui, f_ui
    lw, rw = fl.getlength(left) + 48, fr.getlength(right) + 64
    w = int(lw + rw + 120)
    im, d, o = card(w, 150)
    d.rounded_rectangle([o + 28, o + 40, o + 28 + lw, o + 110], 35, fill=(238, 239, 243))
    d.text((o + 28 + lw / 2, o + 75), left, font=fl, fill=(110, 110, 120), anchor="mm")
    d.text((o + 28 + lw + 32, o + 75), "→", font=f_uib, fill=INK, anchor="mm")
    x0 = o + 28 + lw + 64
    d.rounded_rectangle([x0, o + 40, x0 + rw, o + 110], 35, fill=YEL)
    d.text((x0 + rw / 2, o + 75), right, font=fr, fill=INK, anchor="mm")
    return im

def prop_stat(value, label, sub=None, col=BLUE):
    fv = font("Inter.ttf", 130, "Black")
    while fv.getlength(value) > 760: fv = font("Inter.ttf", fv.size - 4, "Black")
    llines = wrap(label, f_ui, 760)
    h = 200 + 46 * len(llines) + (50 if sub else 0)
    im, d, o = card(840, h, 36)
    d.text((o + 420, o + 110), value, font=fv, fill=col, anchor="mm")
    for i, l in enumerate(llines): d.text((o + 420, o + 210 + i * 46), l, font=f_ui, fill=INK, anchor="mm")
    if sub: d.text((o + 420, o + 210 + 46 * len(llines) + 14), sub, font=f_uis, fill=GREY, anchor="mm")
    return im

def prop_timeline(labels, caption, red_last=True):
    im, d, o = card(760, 180)
    y = o + 100; xs = [o + 70, o + 380, o + 690]
    d.line([xs[0], y, xs[-1], y], fill=(220, 221, 228), width=8)
    for k, (x, lab) in enumerate(zip(xs, labels)):
        col = RED if (red_last and k == 2) else INK
        d.ellipse([x - 14, y - 14, x + 14, y + 14], fill=col)
        d.text((x, y - 48), lab, font=f_uis, fill=col, anchor="mm")
    d.text((o + 380, y + 46), caption, font=f_uis, fill=GREY, anchor="mm")
    return im

def prop_comment(word, reply):
    im, d, o = card(640, 190)
    d.ellipse([o + 26, o + 30, o + 86, o + 90], fill=(230, 232, 238))
    d.text((o + 104, o + 26), "you  ·  now", font=f_uis, fill=GREY)
    fw = f_uib
    while fw.getlength(word) > 400: fw = font("Inter.ttf", fw.size - 2, "ExtraBold")
    d.text((o + 104, o + 58), word, font=fw, fill=INK)
    d.text((o + 580, o + 40), "♥", font=f_ui, fill=RED)
    rw = f_uis.getlength(reply + "  ✓") + 40
    d.rounded_rectangle([o + 104, o + 126, o + 104 + rw, o + 168], 21, fill=(238, 239, 243))
    d.text((o + 124, o + 132), reply + "  ✓", font=f_uis, fill=(80, 80, 90))
    return im

def prop_check(items, title=None):
    """Checklist card; returns list of layers: frame + one per item (for staggered reveal)."""
    rows = [wrap(t, f_ui, 600) for t in items]
    th = 70 if title else 0
    h = 40 + th + sum(30 + 44 * len(r) for r in rows)
    base, d, o = card(780, h, 30)
    y = o + 30
    if title:
        d.text((o + 40, y), title, font=f_uim, fill=BLUE); y += th
    layers = [base]
    for k, r in enumerate(rows):
        li = Image.new("RGBA", base.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(li)
        dl.ellipse([o + 40, y + 2, o + 100, y + 62], fill=YEL)
        dl.text((o + 70, y + 32), str(k + 1), font=f_uim, fill=INK, anchor="mm")
        for j, l in enumerate(r): dl.text((o + 126, y + 8 + j * 44), l, font=f_ui, fill=INK)
        layers.append(li); y += 30 + 44 * len(r)
    return layers

def prop_compare(lk, lv, rk, rv, lcol=GREY, rcol=BLUE):
    im = Image.new("RGBA", (980, 330), (0, 0, 0, 0))
    for k, (kk, vv, col) in enumerate([(lk, lv, lcol), (rk, rv, rcol)]):
        c, d, o = card(420, 250, 30)
        kl = wrap(kk, f_uis, 370)
        for j, l in enumerate(kl): d.text((o + 210, o + 44 + j * 34), l, font=f_uis, fill=GREY, anchor="mm")
        fv = font("Inter.ttf", 72, "Black")
        while fv.getlength(vv) > 380: fv = font("Inter.ttf", fv.size - 3, "Black")
        d.text((o + 210, o + 160), vv, font=fv, fill=col, anchor="mm")
        if k == 1: d.rounded_rectangle([o, o + 236, o + 420, o + 250], 6, fill=YEL)
        im.alpha_composite(c, (k * 500, 0))
    d = ImageDraw.Draw(im); d.ellipse([450, 125, 530, 205], fill=INK)
    d.text((490, 165), "vs", font=f_uim, fill=(255, 255, 255), anchor="mm")
    return im

def prop_doc(title, rows, hi=None, stamp=None):
    """Document card (payslip/letter/form). rows: [[k, v], ...]"""
    h = 150 + 74 * len(rows)
    im, d, o = card(820, h, 24)
    d.rounded_rectangle([o, o, o + 820, o + 100], 24, fill=BLUE)
    d.rectangle([o, o + 60, o + 820, o + 100], fill=BLUE)
    ft = f_uib
    while ft.getlength(title) > 760: ft = font("Inter.ttf", ft.size - 2, "ExtraBold")
    d.text((o + 36, o + 50), title, font=ft, fill=(255, 255, 255), anchor="lm")
    y = o + 130
    for k, (kk, vv) in enumerate(rows):
        if hi is not None and k == hi:
            d.rounded_rectangle([o + 16, y - 10, o + 804, y + 58], 14, fill=(255, 236, 170))
        d.text((o + 36, y + 24), kk, font=f_ui, fill=INK, anchor="lm")
        fv = f_uim
        while fv.getlength(vv) > 380: fv = font("Inter.ttf", fv.size - 2, "Bold")
        d.text((o + 784, y + 24), vv, font=fv, fill=RED if (hi is not None and k == hi) else INK, anchor="rm")
        if k < len(rows) - 1: d.line([o + 36, y + 64, o + 784, y + 64], fill=(234, 234, 240), width=2)
        y += 74
    return im

def prop_calendar(day, month, note=None):
    im, d, o = card(380, 400 if note else 360, 30)
    d.rounded_rectangle([o, o, o + 380, o + 100], 30, fill=RED); d.rectangle([o, o + 60, o + 380, o + 100], fill=RED)
    d.text((o + 190, o + 52), month, font=f_uib, fill=(255, 255, 255), anchor="mm")
    d.text((o + 190, o + 220), day, font=font("Inter.ttf", 170, "Black"), fill=INK, anchor="mm")
    if note: d.text((o + 190, o + 350), note, font=f_uis, fill=GREY, anchor="mm")
    return im

# ---------------- text ----------------
def text_layer(txt, f, fill, pad=0, box=None):
    l, t, r, b = f.getbbox(txt)
    w, h = r - l + pad * 2, b - t + pad * 2
    im = Image.new("RGBA", (int(w), int(h)), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if box: d.rounded_rectangle([0, 0, w - 1, h - 1], radius=18, fill=box)
    d.text((pad - l, pad - t), txt, font=f, fill=fill)
    return im

def fit_big(txt, maxw=960, start=170):
    sz = start
    while True:
        f = font("Inter.ttf", sz, "Black")
        if f.getlength(txt) <= maxw or sz < 60: return f
        sz -= 4

def fit_small(txt, maxw=1000, start=56):
    sz = start
    while True:
        f = font("PlayfairItalic.ttf", sz, "Italic")
        if f.getlength(txt) <= maxw or sz < 34: return f
        sz -= 2

def shadowed(im, dark):
    pad = 30
    base = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    a = im.split()[3].point(lambda v: 150 if v > 0 else 0)
    col = (0, 0, 0) if dark else (255, 255, 255)
    halo = Image.new("RGBA", im.size, col + (0,)); halo.putalpha(a)
    base.alpha_composite(halo, (pad, pad)); base = base.filter(ImageFilter.GaussianBlur(14))
    base.alpha_composite(im, (pad, pad)); return base

# ---------------- compositing ----------------
def paste(fr, layer, cx, top, scale=1.0, alpha=1.0):
    rgb, a = layer
    if alpha <= 0.01: return
    if abs(scale - 1) > 0.005:
        h0, w0 = rgb.shape[:2]
        nw, nh = max(int(w0 * scale), 1), max(int(h0 * scale), 1)
        rgb = cv2.resize(rgb, (nw, nh)); a = cv2.resize(a, (nw, nh))[..., None]
        top = top + (h0 - nh) / 2
    h, w = rgb.shape[:2]
    x0, y0 = int(cx - w / 2), int(top)
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if xa >= xb or ya >= yb: return
    sub = fr[ya:yb, xa:xb].astype(np.float32)
    aa = a[ya - y0:yb - y0, xa - x0:xb - x0] * alpha
    fr[ya:yb, xa:xb] = (rgb[ya - y0:yb - y0, xa - x0:xb - x0] * aa + sub * (1 - aa)).astype(np.uint8)

def A(kind, **k): k["kind"] = kind; return k
def E(L, cx, top, a): return dict(L=L, cx=cx, top=top, a=a)

# ---------------- scene templates ----------------
# Each returns (bg, text_mode, els, extra) ; extra may hold 'center', 'shake' (time), 'sfx'
def sc_chat(s):
    who = s.get("from_who", "w")
    els = [E(actor("m", 0.9), 720, bottom_top("m", 0.9, 60), A("drift", dx=-10)),
           E(P(prop_desk()), 540, 1500, A("static")),
           E(P(prop_laptop()), 820, 1260, A("static"))]
    if who == "w" or s.get("woman", True):
        els.append(E(actor("w", 0.98), 300, bottom_top("w", 0.98, 30), A("slide", fx=-700, d=0.45)))
    els.append(E(P(prop_bubble(s.get("from", "HR Manager"), s["text"], who)), 540, 470, A("pop", t=0.5)))
    return "office", "light", els, {"sfx": [(0.5, "pop")]}

def sc_meeting(s):
    els = [E(actor("w", 0.92), 280, bottom_top("w", 0.92, 120), A("drift", dx=8)),
           E(actor("m", 0.92), 800, bottom_top("m", 0.92, 120), A("drift", dx=-8)),
           E(P(prop_table()), 540, 1400, A("static"))]
    papers = s.get("papers", [])
    if papers: els.append(E(P(prop_paper(papers[0], 200, 260, rot=8)), 860, 1520, A("static")))
    if len(papers) > 1: els.append(E(P(prop_paper(papers[1], 200, 260, rot=-6, accent=BLUE)), 260, 1540, A("slide", fx=-300, d=0.5, t=0.2)))
    if s.get("envelope", not papers or len(papers) < 2):
        els.append(E(P(prop_envelope()), 620, 1560, A("slide", fx=-420, d=0.8, t=0.1)))
    if s.get("pill"): els.append(E(P(prop_pill(*s["pill"])), 540, 470, A("pop", t=0.45)))
    if s.get("stat"): els.append(E(P(prop_stat(*s["stat"])), 540, 450, A("pop", t=0.4)))
    return "meeting", "light", els, {"sfx": [(0.1, "swish")]}

def sc_file(s):
    els = [E(actor("m", 0.5, blur=4), 260, 760, A("walk", dx=180)),
           E(actor("w", 1.12), 760, bottom_top("w", 1.12, 40), A("drift", dx=-12)),
           E(P(prop_desk(col=(236, 238, 242))), 540, 1560, A("static")),
           E(P(prop_folder(s.get("folder", "EMPLOYEE FILE"))), 330, 1380, A("slide", fy=200, d=0.4)),
           E(P(prop_sticky(s.get("sticky", ["FLIGHT", "RISK"]), RED if s.get("red", True) else YEL)), 420, 1400, A("slam", t=0.55))]
    return "hr", "light", els, {"shake": 0.55, "sfx": [(0.55, "thud")]}

def sc_dark(s):
    kind = "danger" if s.get("danger") else "blue"
    els, ex = [], {"center": not (s.get("idcard") or s.get("stat") or s.get("doc")), "sfx": [(0.0, "whoosh")]}
    if s.get("idcard"):
        els.append(E(P(prop_idcard(*s["idcard"])), 540, 640, A("pop", t=0.05)))
    if s.get("stat"):
        els.append(E(P(prop_stat(*s["stat"])), 540, 700, A("pop", t=0.1)))
    if s.get("doc"):
        els.append(E(P(prop_doc(**s["doc"])), 540, 620, A("pop", t=0.1)))
    if s.get("stamp"):
        els.append(E(P(prop_stamp(s["stamp"], RED if s.get("danger", True) else YEL)), 560, 1080 if s.get("idcard") else 1250, A("slam", t=0.35)))
        ex["shake"] = 0.35; ex["sfx"].append((0.35, "thud"))
    return kind, "dark", els, ex

def sc_phone(s):
    els = [E(actor("m", 1.05), 560, bottom_top("m", 1.05, 20), A("zoomin"))]
    sfx = []
    if s.get("pill"): els.append(E(P(prop_pill(*s["pill"])), 540, 470, A("pop", t=0.4))); sfx.append((0.4, "pop"))
    if s.get("stat"): els.append(E(P(prop_stat(*s["stat"])), 540, 450, A("pop", t=0.4))); sfx.append((0.4, "pop"))
    if s.get("notif"):
        n = s["notif"]
        els.append(E(P(prop_bubble(n[0], n[1], n[2] if len(n) > 2 else "bank")), 540, 1460, A("slide", fy=300, d=0.4, t=0.9)))
        sfx.append((0.9, "ding"))
    return "office", "light", els, {"sfx": sfx}

def sc_board(s):
    rows = s.get("rows", ["", "", "You"]); hi = s.get("hi", len(rows) - 1)
    els = [E(P(prop_screen(s.get("title", "Shortlist"))), 500, 520, A("pop", t=0.05))]
    for k, r in enumerate(rows[:4]):
        face = "m" if (k == hi and s.get("face", True)) else None
        els.append(E(P(prop_row(r, k == hi, k, s.get("badge", "Shortlisted") if k == hi else None, face)),
                     500, 640 + k * 125, A("pop", t=0.25 + 0.15 * k, flash=(k == hi))))
    els.append(E(actor("w", 0.95), 950, bottom_top("w", 0.95, 40), A("slide", fx=500, d=0.5)))
    return "board", "dark", els, {"sfx": [(0.25 + 0.15 * k, "click") for k in range(len(rows[:4]))]}

def sc_evening(s):
    els = [E(actor("w", 0.78, blur=2, tint=((60, 30, 20), 0.15)), 880, bottom_top("w", 0.78, 140), A("drift", dx=-6)),
           E(actor("m", 1.0, tint=((60, 30, 20), 0.12)), 420, bottom_top("m", 1.0, 40), A("drift", dx=10)),
           E(P(prop_box()), 430, 1460, A("slide", fy=500, d=0.45))]
    if s.get("timeline"): els.append(E(P(prop_timeline(s["timeline"], s.get("caption", ""), s.get("red_last", True))), 540, 470, A("pop", t=0.4)))
    if s.get("calendar"): els.append(E(P(prop_calendar(*s["calendar"])), 760, 430, A("pop", t=0.4)))
    if s.get("stat"): els.append(E(P(prop_stat(*s["stat"])), 540, 450, A("pop", t=0.4)))
    return "evening", "dark", els, {"sfx": [(0.0, "whoosh")]}

def sc_night(s):
    papers = s.get("papers", ["OPTION A", "OPTION B"])
    els = [E(actor("m", 1.02, tint=((20, 30, 70), 0.18)), 500, bottom_top("m", 1.02, 120), A("zoomin")),
           E(P(prop_lamp()), 900, 1150, A("static")),
           E(P(prop_desk(col=(70, 52, 40))), 540, 1560, A("static")),
           E(P(prop_paper(papers[0], 210, 240, rot=6)), 330, 1570, A("pop", t=0.2)),
           E(P(prop_paper(papers[1], 210, 240, rot=-5, accent=BLUE)), 680, 1580, A("pop", t=0.4))]
    if s.get("qmarks", True):
        els += [E(P(prop_qmark()), 200, 620, A("pop", t=0.6, bob=True)), E(P(prop_qmark()), 880, 700, A("pop", t=0.8, bob=True))]
    return "night", "dark", els, {"sfx": [(0.2, "pop"), (0.4, "pop")]}

def sc_check(s):
    layers = prop_check(s["items"], s.get("title"))
    who = s.get("who", "w")
    els = [E(actor(who, 0.88), 820 if who == "w" else 830, bottom_top(who, 0.88, 160), A("slide", fx=500, d=0.45))]
    n = len(layers) - 1
    for k, L in enumerate(layers):
        t = 0.15 if k == 0 else 0.35 + (k - 1) * s.get("gap", 0.9)
        els.append(E(P(L), 500, 450, A("pop" if k == 0 else "fade", t=t, items=True)))
    sfx = [(0.35 + k * s.get("gap", 0.9), "pop") for k in range(n)]
    return "white", "light", els, {"sfx": sfx}

def sc_compare(s):
    els = [E(actor("w", 0.8), 280, bottom_top("w", 0.8, 30), A("slide", fx=-500, d=0.45)),
           E(actor("m", 0.8), 800, bottom_top("m", 0.8, 30), A("slide", fx=500, d=0.45)),
           E(P(prop_compare(*s["cards"])), 540, 470, A("pop", t=0.35))]
    return s.get("bg", "office"), "light", els, {"sfx": [(0.35, "pop")]}

def sc_doc(s):
    who = s.get("who", "m")
    els = [E(actor(who, 0.95), 800 if who == "w" else 780, bottom_top(who, 0.95, 260), A("drift", dx=-8)),
           E(P(prop_doc(s["title"], s["rows"], s.get("hi"))), 500, 460, A("pop", t=0.2))]
    ex = {"sfx": [(0.2, "pop")]}
    if s.get("stamp"):
        els.append(E(P(prop_stamp(s["stamp"], RED if s.get("red", True) else GREEN)), 520, 560 + 74 * len(s["rows"]), A("slam", t=0.8)))
        ex["shake"] = 0.8; ex["sfx"].append((0.8, "thud"))
    return s.get("bg", "hr"), "light", els, ex

def sc_cta(s):
    els = [E(actor("w", 0.82), 300, bottom_top("w", 0.82, 20), A("slide", fx=-600, d=0.4)),
           E(actor("m", 0.82), 780, bottom_top("m", 0.82, 20), A("slide", fx=600, d=0.4)),
           E(P(prop_comment(s["word"], s.get("reply", "Sent you the details"))), 540, 470, A("pop", t=0.45))]
    return "white", "light", els, {"sfx": [(0.45, "pop")]}

def sc_duo(s):
    """Both characters, optional stat/pill card; generic talk scene."""
    els = [E(actor("w", 0.86), 300, bottom_top("w", 0.86, 40), A("drift", dx=6)),
           E(actor("m", 0.86), 790, bottom_top("m", 0.86, 40), A("drift", dx=-6))]
    sfx = []
    if s.get("stat"): els.append(E(P(prop_stat(*s["stat"])), 540, 450, A("pop", t=0.35))); sfx.append((0.35, "pop"))
    if s.get("pill"): els.append(E(P(prop_pill(*s["pill"])), 540, 470, A("pop", t=0.35))); sfx.append((0.35, "pop"))
    if s.get("bubble"):
        b = s["bubble"]; els.append(E(P(prop_bubble(b[0], b[1], b[2] if len(b) > 2 else "w")), 540, 470, A("pop", t=0.35))); sfx.append((0.35, "pop"))
    return s.get("bg", "office"), "light", els, {"sfx": sfx}

SCENES = dict(chat=sc_chat, meeting=sc_meeting, file=sc_file, dark=sc_dark, phone=sc_phone, board=sc_board,
              evening=sc_evening, night=sc_night, check=sc_check, compare=sc_compare, doc=sc_doc, cta=sc_cta, duo=sc_duo)

def draw_el(fr, e, lt, dur):
    a = e["a"]; k = a["kind"]; cx, top = e["cx"], e["top"]
    x = lt - a.get("t", 0)
    if k == "static": paste(fr, e["L"], cx, top); return
    if k == "drift": paste(fr, e["L"], cx + a["dx"] * lt, top - 2 * math.sin(lt * 2)); return
    if k == "walk": paste(fr, e["L"], cx + a["dx"] * min(lt / max(dur, 0.1), 1), top + 4 * abs(math.sin(lt * 6))); return
    if k == "zoomin":
        p = ease_io(lt / max(dur, 0.1)); paste(fr, e["L"], cx, top - 30 * p, scale=1 + 0.05 * p); return
    if k == "slide":
        p = ease_out(x / a["d"])
        paste(fr, e["L"], cx + a.get("fx", 0) * (1 - p), top + a.get("fy", 0) * (1 - p), alpha=min(1, max(x, 0) / 0.12)); return
    if k == "fade":
        if x < 0: return
        paste(fr, e["L"], cx + 30 * (1 - ease_out(x / 0.3)), top, alpha=ease_out(x / 0.25)); return
    if k == "pop":
        if x < 0: return
        sc = 0.8 + 0.2 * back_out(x / 0.35)
        yb = 8 * math.sin(lt * 3) if a.get("bob") else 0
        paste(fr, e["L"], cx, top + 30 * (1 - ease_out(x / 0.3)) + yb, scale=sc, alpha=ease_out(x / 0.2))
        if a.get("flash") and 0.35 < x < 1.2 and int(x * 8) % 2 == 0: paste(fr, e["L"], cx, top, alpha=0.6)
        return
    if k == "slam":
        if x < 0: return
        paste(fr, e["L"], cx, top, scale=1 + 1.2 * (1 - ease_out(x / 0.18)), alpha=ease_out(x / 0.1)); return

# ---------------- end card ----------------
def end_card():
    im = Image.new("RGB", (W, H), BLUE); d = ImageDraw.Draw(im)
    d.ellipse([700, -300, 1400, 400], fill=YEL)
    d.ellipse([-300, 1500, 300, 2100], fill=NAVY)
    cx, cy, r = 540, 640, 210
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=YEL)
    d.ellipse([cx - 42, cy - 170, cx + 42, cy - 86], fill=INK)
    d.polygon([(cx - 26, cy - 110), (cx + 26, cy - 110), (cx + 40, cy - 20), (cx - 40, cy - 20)], fill=INK)
    d.text((cx, cy + 50), "HR", font=font("Inter.ttf", 110, "Black"), fill=INK, anchor="mm")
    d.text((cx, cy + 135), "INSIDER", font=font("Inter.ttf", 40, "ExtraBold"), fill=INK, anchor="mm")
    d.text((540, 1000), "The HR Insider", font=font("Inter.ttf", 92, "Black"), fill=(255, 255, 255), anchor="mm")
    fb = font("Inter.ttf", 46, "ExtraBold"); t = "Follow " + HANDLE
    bw = fb.getlength(t) + 90
    d.rounded_rectangle([540 - bw / 2, 1110, 540 + bw / 2, 1210], 50, fill=YEL)
    d.text((540, 1160), t, font=fb, fill=INK, anchor="mm")
    d.text((540, 1310), "Salary · Appraisals · Layoffs · BGV", font=font("Inter.ttf", 42, "SemiBold"), fill=(255, 255, 255), anchor="mm")
    d.text((540, 1390), "Daily updates on WhatsApp · link in bio", font=font("PlayfairItalic.ttf", 48, "Italic"), fill=(225, 230, 255), anchor="mm")
    return np.ascontiguousarray(np.asarray(im)[..., ::-1])

# ---------------- main ----------------
def tts(beats, workdir):
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.expanduser("~/tts/kokoro-v1.0.int8.onnx"), os.path.expanduser("~/tts/voices-v1.0.bin"))
    gap, sr = 0.22, 24000
    out, times, t = [np.zeros(int(sr * 0.25), np.float32)], [], 0.25
    for b in beats + [{"say": END_SAY}]:
        s, sr = k.create(b["say"], voice="am_michael", speed=1.05, lang="en-us")
        a = np.abs(s); idx = np.where(a > 0.01)[0]
        s = s[max(idx[0] - 600, 0): idx[-1] + 1200]
        d = len(s) / sr
        times.append([t, t + d]); out += [s.astype(np.float32), np.zeros(int(sr * gap), np.float32)]; t += d + gap
    out.append(np.zeros(int(sr * 0.9), np.float32))
    sf.write(os.path.join(workdir, "vo.wav"), np.concatenate(out), sr)
    return times

def main():
    spec_path = sys.argv[1]
    spec = json.load(open(spec_path))
    beats = spec["beats"]
    work = os.path.join(HERE, "work", os.path.splitext(os.path.basename(spec_path))[0]); os.makedirs(work, exist_ok=True)
    tj = os.path.join(work, "times.json")
    sig = json.dumps([b["say"] for b in beats])
    if os.path.exists(tj) and json.load(open(tj)).get("sig") == sig:
        times = json.load(open(tj))["times"]
    else:
        times = tts(beats, work); json.dump({"sig": sig, "times": times}, open(tj, "w"))
    TOTAL = times[-1][1] + 1.0
    SC = []
    for k, b in enumerate(beats):
        s = b["scene"]
        if s["type"] == "check" and "gap" not in s:
            s["gap"] = max(0.6, (times[k][1] - times[k][0] - 0.6) / len(s["items"]))
        bgn, mode, els, ex = SCENES[s["type"]](s); SC.append((bgn, mode, els, ex))
    TXT = []
    for b, (bgn, mode, els, ex) in zip(beats, SC):
        dark = mode == "dark"
        sm = text_layer(b["small"], fit_small(b["small"]), (240, 240, 244) if dark else (34, 34, 40))
        bf = fit_big(b["big"])
        if b.get("hl"): bgl = text_layer(b["big"], bf, INK, pad=22, box=YEL)
        else:
            col = YEL if (dark and b["scene"].get("yellow", bgn == "blue")) else ((255, 255, 255) if dark else INK)
            bgl = text_layer(b["big"], bf, col)
        TXT.append((rgba_np(shadowed(sm, dark)), rgba_np(shadowed(bgl, dark))))
    HND_L = rgba_np(text_layer(HANDLE, font("Inter.ttf", 30, "Bold"), BLUE))
    HND_D = rgba_np(text_layer(HANDLE, font("Inter.ttf", 30, "Bold"), (210, 216, 255)))
    END = end_card()
    nb = len(beats)

    def beat_at(t):
        i = 0
        for k, (s0, _) in enumerate(times):
            if t >= s0 - 0.08: i = k
        return i

    def frame(t):
        i = beat_at(t)
        t0 = times[i][0] - 0.08
        t1 = times[i + 1][0] - 0.08 if i + 1 < len(times) else TOTAL
        lt, dur = t - t0, t1 - t0
        if i >= nb:  # end card
            z = 1 + 0.03 * ease_io(lt / dur)
            M = np.float32([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]])
            fr = cv2.warpAffine(END, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
            if lt < 0.08: fr = cv2.addWeighted(fr, 0.7, np.full_like(fr, 255), 0.3, 0)
            return fr
        bgn, mode, els, ex = SC[i]
        fr = bg(bgn).copy()
        for e in els: draw_el(fr, e, lt, dur)
        z = 1 + 0.035 * ease_io(lt / dur); sx = sy = 0
        if "shake" in ex:
            tt = lt - ex["shake"]
            if 0 < tt < 0.25:
                amp = 14 * (1 - tt / 0.25); sx, sy = amp * math.sin(tt * 90), amp * math.cos(tt * 70)
        M = np.float32([[z, 0, W / 2 * (1 - z) + sx], [0, z, H * 0.6 * (1 - z) + sy]])
        fr = cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        sm, bgl = TXT[i]
        dark = mode == "dark"
        ys, yb = (740, 820) if ex.get("center") else (170, 250)
        paste(fr, sm, W / 2, ys - 12 * (1 - ease_out(lt / 0.3)), alpha=ease_out(lt / 0.3))
        paste(fr, bgl, W / 2, yb, scale=0.82 + 0.18 * back_out((lt - 0.12) / 0.35), alpha=ease_out((lt - 0.12) / 0.18))
        paste(fr, HND_D if dark else HND_L, W / 2, 1500 if ex.get("center") else 104, alpha=0.85)
        if i > 0 and lt < 0.08: fr = cv2.addWeighted(fr, 0.7, np.full_like(fr, 255), 0.3, 0)
        return fr

    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        # one still per beat (mid-beat) into a contact sheet
        ims = []
        for k in range(len(times)):
            tt = times[k][0] + min(1.6, (times[k][1] - times[k][0]) * 0.8)
            ims.append(cv2.resize(frame(tt), (270, 480)))
        rows = [np.hstack(ims[r:r + 6] + [np.zeros((480, 270, 3), np.uint8)] * (6 - len(ims[r:r + 6]))) for r in range(0, len(ims), 6)]
        cv2.imwrite(os.path.join(work, "sheet.jpg"), np.vstack(rows)); print(os.path.join(work, "sheet.jpg")); return

    # cover: first beat with big text, at 1.2 s
    cv2.imwrite(os.path.join(work, "cover.jpg"), frame(times[0][0] + 1.4), [cv2.IMWRITE_JPEG_QUALITY, 92])
    n = int(TOTAL * FPS)
    vid = os.path.join(work, "video.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19",
                          "-pix_fmt", "yuv420p", vid], stdin=subprocess.PIPE)
    for k in range(n): p.stdin.write(frame(k / FPS).tobytes())
    p.stdin.close(); p.wait()
    # sfx track
    sys.path.insert(0, HERE); import sfx as S
    ev = []
    for k, (bgn, mode, els, ex) in enumerate(SC):
        st = times[k][0] - 0.08
        if k > 0: ev.append((st - 0.05, "swish"))
        for (dt, kind) in ex.get("sfx", []): ev.append((st + dt, kind))
    ev.append((times[nb][0] - 0.1, "whoosh"))
    fx = np.zeros(int(TOTAL * S.SR) + S.SR)
    gains = {"whoosh": 0.5, "swish": 0.6, "pop": 0.5, "click": 0.6, "thud": 0.9, "ding": 0.8}
    for (tt, kind) in ev:
        snd = getattr(S, kind)(); i0 = int(max(tt, 0) * S.SR)
        fx[i0:i0 + len(snd)] += snd[: len(fx) - i0] * gains.get(kind, 0.5)
    sf.write(os.path.join(work, "sfx.wav"), fx.astype(np.float32), S.SR)
    out = os.path.join(spec.get("outdir", work), spec["out"])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", os.path.join(work, "vo.wav"), "-i", os.path.join(work, "sfx.wav"),
                    "-filter_complex", "[1:a]aresample=48000,volume=1.0[v];[2:a]aresample=48000,volume=0.55[f];[v][f]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", out], check=True)
    print(out, round(TOTAL, 1))

if __name__ == "__main__":
    main()
