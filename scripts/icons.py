"""Illustrations from Microsoft Fluent Emoji (MIT licence, https://github.com/microsoft/fluentui-emoji).

icon_svg("briefcase") returns an inline SVG string. Used icons are cached in assets/icons/ (committed),
so a render only needs the 100 MB npm package for icons it hasn't used before.
"""
import json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "assets" / "icons"
PKG = Path.home() / ".cache" / "hrinsider-icons"
_set = None


def _load():
    global _set
    if _set is None:
        f = PKG / "node_modules" / "@iconify-json" / "fluent-emoji" / "icons.json"
        if not f.exists():
            PKG.mkdir(parents=True, exist_ok=True)
            subprocess.run(["npm", "install", "--silent", "--prefix", str(PKG), "@iconify-json/fluent-emoji"], check=True)
        _set = json.loads(f.read_text())
    return _set


def icon_svg(name, size=300):
    cached = CACHE / f"{name}.svg"
    if not cached.exists():
        s = _load()
        name_r = s.get("aliases", {}).get(name, {}).get("parent", name)
        ic = s["icons"][name_r]
        w, h = ic.get("width", s.get("width", 32)), ic.get("height", s.get("height", 32))
        CACHE.mkdir(parents=True, exist_ok=True)
        cached.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{ic["body"]}</svg>')
    svg = cached.read_text()
    return svg.replace("<svg ", f'<svg style="width:{size}px;height:{size}px;display:block" ', 1)
