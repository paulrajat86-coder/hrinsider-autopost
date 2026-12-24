"""Draw made-up udhaar khata pages that look like phone photos of a ruled notebook.

The entries are drawn at random and the answers go to truth.json, so whoever
reads the photos can be checked against pages they have not been told about.
"""
import json, math, random, secrets, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

HERE = Path(__file__).parent
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
SECRET = Path(sys.argv[2]); SECRET.mkdir(parents=True, exist_ok=True)
seed = int(sys.argv[3]) if len(sys.argv) > 3 else secrets.randbits(32)
R = random.Random(seed)
F = HERE / "fonts"

# Each person, with the ways a tired hand might write the name.
PEOPLE = [
    ["Saleem bhai", "Salim bhai", "Saleem"],
    ["Rafeeq (saala)", "Rafiq saala", "Rafeeq"],
    ["Yadgiri", "Yadagiri"],
    ["Lakshmi akka", "Laxmi akka"],
    ["Imran auto", "Imraan auto"],
    ["Srinu tailor", "Seenu tailor"],
    ["Masterji", "Master ji"],
    ["Pasha painter", "Pasha"],
    ["Venkat", "Venkat anna"],
]
ITEMS = ["chai", "chai biskut", "Osmania", "samosa", "chai 2", "lukhmi", "bun maska", "khichdi", "dum chai", "nashta"]
HANDS = ["Kalam-Regular", "Caveat", "ReenieBeanie", "NothingYouCouldDo", "GochiHand-Regular", "Caveat"]
SIZE = {"Kalam-Regular": 50, "Caveat": 62, "ReenieBeanie": 70, "NothingYouCouldDo": 44, "GochiHand-Regular": 54}
INKS = [(28, 42, 120), (24, 24, 34), (32, 52, 140), (20, 38, 96), (40, 36, 44), (30, 46, 128)]
W, H, LH = 1300, 1700, 88


def word(img, xy, text, font, ink, strike=False):
    """Draw text letter by letter with small wobble, like a hand."""
    x, y = xy
    for ch in text:
        w = font.getlength(ch)
        g = Image.new("L", (int(w) + 60, 150), 0)
        ImageDraw.Draw(g).text((30, 30), ch, font=font, fill=R.randint(205, 255))
        g = g.rotate(R.uniform(-4, 4), resample=Image.BICUBIC, center=(30 + w / 2, 75))
        img.paste(ink, (int(x) - 30, int(y + R.uniform(-3, 3)) - 30), g)
        x += w + R.uniform(-0.6, 1.2)
    if strike:
        d = ImageDraw.Draw(img)
        for k in (0, 9):
            d.line([(xy[0] - 8, y + 34 + k + R.uniform(-5, 5)), (x + 8, y + 30 + k + R.uniform(-6, 6))], fill=ink, width=4)
    return x


def page(n, rows, hand, ink, date0):
    paper = Image.new("RGB", (W, H), (243, 234, 208))
    d = ImageDraw.Draw(paper)
    for y in range(210, H - 40, LH):
        d.line([(0, y), (W, y)], fill=(168, 188, 205), width=2)
    for x in (225, 870, 1080):
        d.line([(x, 120), (x, H)], fill=(214, 120, 120), width=3)
    f = ImageFont.truetype(str(F / f"{hand}.ttf"), SIZE[hand])
    word(paper, (40, 30), f"Page {n}", f, ink)
    word(paper, (40, 135), "Tareekh", f, ink)
    word(paper, (250, 135), "Naam", f, ink)
    word(paper, (890, 135), "Udhaar", f, ink)
    word(paper, (1098, 135), "Jama", f, ink)
    y = 135 + LH
    for r in rows:
        word(paper, (40, y), r["date"], f, ink)
        word(paper, (250, y), r["written"] + (f" - {r['item']}" if r["item"] else ""), f, ink, r["cut"])
        word(paper, (900 if r["type"] == "udhaar" else 1105, y), str(r["amount"]), f, ink, r["cut"])
        y += LH
    y += 14
    d.line([(860, y - 6), (W - 20, y - 2)], fill=ink, width=4)
    live = [r for r in rows if not r["cut"]]
    tu = sum(r["amount"] for r in live if r["type"] == "udhaar")
    tj = sum(r["amount"] for r in live if r["type"] == "jama")
    word(paper, (560, y), "Total", f, ink)
    word(paper, (900, y), str(tu), f, ink)
    word(paper, (1105, y), str(tj), f, ink)

    # chai ring and stains
    st = Image.new("L", (W, H), 0); sd = ImageDraw.Draw(st)
    cx, cy, rr = R.randint(150, W - 200), R.randint(300, H - 300), R.randint(110, 150)
    sd.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=95, width=13)
    for _ in range(5):
        a, b, s = R.randint(0, W), R.randint(0, H), R.randint(6, 26)
        sd.ellipse([a, b, a + s, b + s], fill=70)
    paper.paste((150, 98, 48), (0, 0), st.filter(ImageFilter.GaussianBlur(4)))

    # lie it on a cafe table, seen at a slight angle, lit from one side
    CW, CH = 1500, 2000
    table = Image.new("RGB", (CW, CH), (82, 52, 34)); td = ImageDraw.Draw(table)
    for i in range(0, CW, 7):
        c = R.randint(-10, 10); td.line([(i, 0), (i + R.randint(-20, 20), CH)], fill=(82 + c, 52 + c, 34 + c), width=6)
    q = [(100 + R.randint(-30, 40), 140 + R.randint(-30, 30)), (1400 + R.randint(-40, 30), 120 + R.randint(-20, 50)),
         (1420 + R.randint(-30, 30), 1870 + R.randint(-30, 40)), (80 + R.randint(-30, 40), 1880 + R.randint(-40, 30))]
    co = coeffs(q, [(0, 0), (W, 0), (W, H), (0, H)])
    warped = paper.transform((CW, CH), Image.PERSPECTIVE, co, Image.BICUBIC)
    mask = Image.new("L", (W, H), 255).transform((CW, CH), Image.PERSPECTIVE, co, Image.BICUBIC)
    sh = Image.new("RGB", (CW, CH), (30, 18, 12))
    table.paste(sh, (14, 22), mask.filter(ImageFilter.GaussianBlur(18)).point(lambda v: v * 2 // 3))
    table.paste(warped, (0, 0), mask)
    g = Image.linear_gradient("L").resize((3200, 3200), Image.BICUBIC).rotate(R.choice([20, 60, 110, 160]), Image.BICUBIC)
    g = g.crop((850, 600, 850 + CW, 600 + CH))
    table = ImageChops.multiply(table, Image.merge("RGB", [g.point(lambda v, k=k: int(k - 70 + v * 70 / 255)) for k in (255, 249, 236)]))
    noise = Image.effect_noise((CW, CH), 16).convert("RGB")
    table = Image.blend(table, ImageChops.overlay(table, noise), 0.45).filter(ImageFilter.GaussianBlur(0.8))
    table.save(OUT / f"khata-{n}.jpg", quality=86)
    return tu, tj


def coeffs(dst, src):
    """Solve the 8 numbers of a perspective warp (output point -> input point)."""
    m = []
    for (x, y), (u, v) in zip(dst, src):
        m.append([x, y, 1, 0, 0, 0, -u * x, -u * y, u]); m.append([0, 0, 0, x, y, 1, -v * x, -v * y, v])
    for i in range(8):
        p = max(range(i, 8), key=lambda r: abs(m[r][i])); m[i], m[p] = m[p], m[i]
        m[i] = [a / m[i][i] for a in m[i]]
        for r in range(8):
            if r != i:
                k = m[r][i]; m[r] = [a - k * b for a, b in zip(m[r], m[i])]
    return [r[8] for r in m]


truth = []
day = 1
for n in range(1, 7):
    rows = []
    for _ in range(R.randint(11, 13)):
        who = R.choices(range(len(PEOPLE)), weights=[4, 6, 3, 3, 3, 3, 2, 3, 2])[0]
        paid = R.random() < 0.2
        amt = R.choice([50, 100, 120, 150, 200, 300]) if paid else R.randint(2, 37) * 5
        if who == 1:
            amt = R.choice([20, 50]) if paid else amt + R.randint(4, 20) * 10   # the brother-in-law eats well
        rows.append(dict(page=n, date=f"{min(day, 30)}/{8 + (n - 1) // 2}", person=PEOPLE[who][0], written=R.choice(PEOPLE[who]),
                         item="" if paid else R.choice(ITEMS), type="jama" if paid else "udhaar", amount=amt, cut=R.random() < 0.06))
        day += R.randint(0, 2)
    if n % 2 == 0:
        day = 1
    tu, tj = page(n, rows, HANDS[n - 1], INKS[n - 1], day)
    truth.append(dict(page=n, total_udhaar=tu, total_jama=tj, rows=rows))
(SECRET / "truth.json").write_text(json.dumps(dict(seed=seed, pages=truth), indent=1))
print("pages written; truth not printed")
