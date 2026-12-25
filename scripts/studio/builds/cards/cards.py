# one printable card per row of naam.csv; v1 = first try, v2 = after the check
import csv, sys, os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A5, landscape
from reportlab.pdfbase.pdfmetrics import stringWidth
v = sys.argv[1]; out = f"out_{v}"; os.makedirs(out, exist_ok=True); PW, PH = landscape(A5); bad = []; seen = {}
for r in csv.DictReader(open("naam.csv")):
    n = r["naam"].strip() if v == "v2" else r["naam"]; size = 34
    if v == "v2":
        while stringWidth(n, "Helvetica-Bold", size) > PW - 90: size -= 1
    if stringWidth(n, "Helvetica-Bold", size) > PW - 90: bad.append(n)
    f = n; 
    if v == "v2" and f in seen: f = f"{n} {r['kaam']}"
    seen[n] = 1; c = canvas.Canvas(f"{out}/{f}.pdf", pagesize=(PW, PH)); c.setLineWidth(5); c.setStrokeColorRGB(.7, .16, .16); c.rect(18, 18, PW - 36, PH - 36)
    c.setFont("Helvetica-Bold", 26); c.drawCentredString(PW / 2, PH - 85, "Annual Day 2027"); c.setFont("Helvetica", 18); c.drawCentredString(PW / 2, PH - 135, "Shukriya,"); c.setFont("Helvetica-Bold", size); c.drawCentredString(PW / 2, PH - 200, n); c.setFont("Helvetica", 18); c.drawCentredString(PW / 2, PH - 250, f"{r['kaam']} mein madad ke liye"); c.showPage(); c.save()
print(v, "rows", sum(1 for _ in open("naam.csv")) - 1, "files", len(os.listdir(out)), "too long", bad)
