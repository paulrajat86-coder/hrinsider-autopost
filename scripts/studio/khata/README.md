# Chicha ka udhaar khata

The working tool behind the ai.with.rajat reel: photos of a handwritten credit book become one searchable page.
All pages, names and amounts are made up.

- `photos/` sample pages, drawn by `make_pages.py`. It takes an output folder, a folder for the answers, and an optional seed. Its handwriting fonts (Kalam, Caveat, Reenie Beanie, Nothing You Could Do, Gochi Hand) come from google/fonts and go in `fonts/`.
- `khata.csv` every entry as read from the photos, `page-total.csv` the totals written on them, `naam.csv` which spelling belongs to whom.
- `python3 banao.py` builds `khata.html` (needs Pillow).
- `before/khata.csv` is the first reading. Build with it and without `naam.csv` to see the mistake shown in the reel.
- `claude-logo.svg` is the unaltered mark from claude.ai, used only to name the product.

## What happened in the build (24 December 2026)

- First reading: 70 of 71 entries matched the answers. The other amount was written over, so it was marked `?`.
- First page: 20 names, because spellings were kept as written. Saleem showed up three times. After the spellings were joined: 9 people.
- Page 3 was short by 220 (1,320 written, 1,100 read). That was the `?` amount.
- Most owed: Rafeeq saala, 1,490.
