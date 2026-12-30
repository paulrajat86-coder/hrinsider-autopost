# reads bills.csv (typed from the bill photos) and writes warranty.csv, soonest end date first
import csv, sys
from datetime import date, timedelta
def add_months(d, m):
    y, k = divmod(d.month - 1 + m, 12); y += d.year; k += 1
    for day in range(d.day, 27, -1):
        try: return date(y, k, day)
        except ValueError: pass
    return date(y, k, d.day)
today = date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else date.today()
rows = []
for r in csv.DictReader(open("bills.csv")):
    last = add_months(date.fromisoformat(r["kharida"]), int(r["warranty_mahine"])) - timedelta(days=1); left = (last - today).days
    rows.append({"cheez": r["cheez"], "aakhri_din": last.isoformat(), "din_baaki": left, "haal": "KHATAM" if left < 0 else "JALDI" if left <= 30 else "THEEK", "dhyan": r["dhyan"], "photo": r["photo"]})
rows.sort(key=lambda r: r["aakhri_din"]); w = csv.DictWriter(open("warranty.csv", "w", newline=""), rows[0].keys()); w.writeheader(); w.writerows(rows)
for r in rows: print(f'{r["haal"]:7}{r["cheez"]:18}{r["aakhri_din"]}  {r["din_baaki"]:5} din  {r["dhyan"]}')
