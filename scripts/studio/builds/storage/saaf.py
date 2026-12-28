# sorts a photo folder: same photos and blurry ones are MOVED to hatao/ (nothing is ever deleted) and written to list.csv
import sys, os, csv, shutil
import numpy as np
from PIL import Image
from scipy.ndimage import laplace
D = sys.argv[1]; more = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else set(); names = sorted(f for f in os.listdir(D) if f.lower().endswith((".jpg", ".jpeg", ".png"))); H = {}; rows = []
def look(p):
    im = Image.open(p).convert("L"); a = np.asarray(im.resize((17, 16)), float); s = np.asarray(im.resize((400, int(400 * im.height / im.width))), float); return (a[:, 1:] > a[:, :-1]).ravel(), laplace(s).var(), np.asarray(im.resize((32, 32)), float)
for n in names:
    h, sharp, small = look(f"{D}/{n}"); twin = next((m for m, (g, s) in H.items() if (g != h).sum() <= 6 and abs(s - small).mean() < 3), None)
    why = "same photo" if twin else "dhundhli" if sharp < 12 else "good morning" if n in more else ""
    if not twin: H[n] = (h, small)
    if why: rows.append([n, why, twin or f"{sharp:.0f}"])
for n, why, _ in rows: os.makedirs(f"{D}/hatao/{why}", exist_ok=True); shutil.move(f"{D}/{n}", f"{D}/hatao/{why}/{n}")
csv.writer(open(f"{D}/list.csv", "w", newline="")).writerows([["photo", "kyun", "kiske jaisi"]] + rows); print(len(names), "photo,", {k: sum(r[1] == k for r in rows) for k in ("same photo", "dhundhli", "good morning")}, "bachi", len(names) - len(rows))
for r in rows: print(*r)
