"""khata.csv se khata.html banata hai. Chalane ke liye: python3 banao.py

khata.csv        har entry, jaisi photo mein likhi hai
page-total.csv   har page ke neeche likha total
naam.csv         (ho toh) kaunsi spelling kis aadmi ki hai
"""
import base64, csv, io, json
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
rows = list(csv.DictReader(open(here / "khata.csv", encoding="utf-8")))
totals = list(csv.DictReader(open(here / "page-total.csv", encoding="utf-8")))
names = {}
if (here / "naam.csv").exists():
    names = {r["likha"]: r["aadmi"] for r in csv.DictReader(open(here / "naam.csv", encoding="utf-8"))}

photos = {}
for t in totals:
    img = Image.open(here / "photos" / f"khata-{t['page']}.jpg").convert("RGB")
    img.thumbnail((1000, 1400))
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=80)
    photos[t["page"]] = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

data = json.dumps(dict(rows=rows, totals=totals, names=names, photos=photos), ensure_ascii=False).replace("<", "\\u003c")
(here / "khata.html").write_text((here / "page.html").read_text(encoding="utf-8").replace("/*DATA*/null", data), encoding="utf-8")
print(f"khata.html ban gaya: {len(rows)} entry, {len(totals)} page")
