"""HR Insider carousel, 1080x1350, brand blue/yellow. usage: python build_carousel.py specs/x.json outdir
Slide html is written in the spec with small helper classes; chrome (logo chip, handle, page dots) is shared."""
import json, os, sys
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, "..", "chars")
CSS = """
@font-face{font-family:Inter;src:url('file://%s/fonts/Inter.ttf');font-weight:100 900}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;font-family:Inter;overflow:hidden}
.s{position:relative;width:1080px;height:1350px;padding:150px 70px 120px;color:#111114}
.y{background:#FFD23F}.b{background:#1B35D6;color:#fff}.k{background:#0E0E12;color:#fff}.c{background:#FAF6EC}
.chip{position:absolute;left:50px;top:44px;height:66px;border-radius:33px;background:#0E0E12;color:#fff;font:900 28px Inter;display:flex;align-items:center;gap:14px;padding:0 28px 0 8px}
.k .chip,.b .chip{background:#ffffff2e}.chip svg{width:50px;height:50px}
.han{position:absolute;right:56px;top:62px;font-weight:700;font-size:28px}
.pg{position:absolute;left:70px;bottom:52px;font-weight:800;font-size:28px;opacity:.75}
.nx{position:absolute;right:70px;bottom:44px;font-weight:900;font-size:32px}
h1{font-weight:900;font-size:118px;line-height:1.02;letter-spacing:-4px}h2{font-weight:900;font-size:86px;line-height:1.06;letter-spacing:-2px}
p{font-weight:600;font-size:48px;line-height:1.4}.hl{color:#1B35D6}.b .hl,.k .hl{color:#FFD23F}
.card{background:#fff;color:#111114;border-radius:32px;padding:46px 48px;box-shadow:0 14px 34px #0003;margin-top:40px}
.card p{font-size:46px}.sm{font-size:30px!important;font-weight:600;opacity:.8}
.mark{background:#FFE58A;border-radius:8px;padding:2px 8px}ol{padding-left:52px}li{font-weight:600;font-size:36px;line-height:1.45}
.lab{font-weight:900;font-size:32px!important;letter-spacing:1px;margin-bottom:10px}.r{color:#D3202E}.g{color:#13803F}
img.p{position:absolute;bottom:0}
""" % C
KEY = '<svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="29" fill="#FFD23F"/><circle cx="29" cy="20" r="8" fill="#111"/><path d="M25 24h8l3 22H22z" fill="#111"/></svg>'
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True); n = len(spec["slides"])
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1080, "height": 1350})
    for i, s in enumerate(spec["slides"], 1):
        body = s["html"].replace("{MAN}", f"file://{C}/man2_cut.png").replace("{WOMAN}", f"file://{C}/woman_cut.png")
        nx = f'<div class="nx">{s.get("next", "Swipe")} &rarr;</div>' if i < n else ""
        html = f'<meta charset=utf-8><style>{CSS}</style><div class="s {s["bg"]}"><div class="chip">{KEY}HR INSIDER</div><div class="han">@hrinsider.official</div>{body}<div class="pg">{i} / {n}</div>{nx}</div>'
        f = os.path.join(H, "work", "s.html"); open(f, "w").write(html)
        pg.goto("file://" + f); pg.evaluate("document.fonts.ready")
        low = pg.evaluate("Math.max(...[...document.querySelectorAll('.card,.s>p,h1,h2')].map(e=>e.getBoundingClientRect().bottom))")
        if low > 1255: print("slide", i, "content reaches", low)
        pg.screenshot(path=os.path.join(out, f"slide_{i}.jpg"), type="jpeg", quality=93)
    b.close()
