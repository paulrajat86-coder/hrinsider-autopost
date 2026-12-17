"""Static branded cover (1080x1920 JPG) from a reel spec's hook scene.
usage: python cover.py out.jpg spec.json [spec.json ...] -> writes <out_dir>/<spec stem>_cover.jpg
Key text sits inside the centre 1080x1350 so the Instagram grid crop keeps it.
"""
import json, sys, subprocess, html as H
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build import icon, CSS, FONTS

EXTRA = """
body{background:#060b1a}
.cv{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 50px 40px}
.cv .ib{width:220px;height:220px;border-radius:48px;border:5px solid #FFC83D;background:linear-gradient(160deg,#1a2a5c,#0e1838);display:flex;align-items:center;justify-content:center;
 box-shadow:0 0 60px rgba(255,200,61,.4),inset 0 0 30px rgba(255,200,61,.12);margin-bottom:46px}
.cv .tg{background:#E5342F;color:#fff;font:800 34px DM;letter-spacing:.2em;padding:14px 30px;border-radius:10px;margin-bottom:34px;box-shadow:0 10px 30px rgba(229,52,47,.35)}
.cv .ln{font-family:AN;text-transform:uppercase;line-height:1.0;text-align:center;text-shadow:0 8px 30px rgba(0,0,0,.6)}
.cv .w{font-size:132px;color:#fff}.cv .y{font-size:196px;color:#FFC83D;text-shadow:0 0 50px rgba(255,200,61,.4),0 8px 30px rgba(0,0,0,.6)}
.cv .r{font-size:110px;color:#FF4B44}.cv .s{font-size:100px;color:#fff}
.cv .bar{margin-top:56px;width:160px;height:10px;border-radius:5px;background:linear-gradient(90deg,#FF8A1E,#FFC83D);box-shadow:0 0 18px rgba(255,160,40,.7)}
#brand{top:300px;font-size:34px}
"""

def page(spec):
    hk = next(s for s in spec["scenes"] if s["type"] == "hook")
    lines = spec.get("cover_lines", hk["lines"])
    def fit(txt, col):
        base = {"w": 132, "y": 196, "r": 110, "s": 100}[col]
        size = min(base, int(980 / max(1, len(txt)) / 0.53))
        return f'<div class="ln {col}" style="font-size:{size}px">{H.escape(txt)}</div>'
    body = (f'<div class="cv"><div class="ib">{icon(hk["icon"], 116)}</div><div class="tg">{H.escape(hk["tag"])}</div>'
            + "".join(fit(t, c) for t, c in lines) + '<div class="bar"></div></div>')
    css = CSS.replace("FONTS/", f"file://{FONTS}/") + EXTRA
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>
<div id="bg"><div id="glow"></div><div id="glow2"></div><div id="floorwrap"><div id="floor"></div></div><div id="vign"></div></div>
<div id="brand"><span></span>HR INSIDER</div>{body}</body></html>"""

if __name__ == "__main__":
    out_dir = Path(sys.argv[1]); out_dir.mkdir(parents=True, exist_ok=True)
    jobs = []
    for sp in sys.argv[2:]:
        spec = json.loads(Path(sp).read_text())
        h = out_dir / (Path(sp).stem + "_cover.html"); h.write_text(page(spec))
        jobs.append((str(h.resolve()), str((out_dir / (Path(sp).stem + "_cover.jpg")).resolve())))
    js = """const { chromium } = require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});const jobs=%s;
for(const [h,o] of jobs){await p.goto('file://'+h);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:o,type:'jpeg',quality:92});}await b.close();})();""" % json.dumps(jobs)
    Path("/tmp/cover_run.js").write_text(js)
    subprocess.run(["node", "/tmp/cover_run.js"], check=True)
    for h, _ in jobs: Path(h).unlink()
    print(len(jobs))
