"""Print the Supermetrics manage_social_media calls for one rendered day.

Usage: python scripts/schedule_plan.py <date> <commit_sha>
Media is served by jsDelivr pinned to the commit, so Instagram gets the right content types (video/mp4, image/jpeg).
"""
import json, sys
from pathlib import Path

date, sha = sys.argv[1], sys.argv[2]
m = json.loads((Path(__file__).resolve().parent.parent / "content" / date / "manifest.json").read_text())
cfg = json.loads((Path(__file__).resolve().parent.parent / "brand" / "config.json").read_text())
url = lambda f: f"https://cdn.jsdelivr.net/gh/paulrajat86-coder/hrinsider-autopost@{sha}/content/{date}/{f}"
t = cfg["schedule_ist"]
common = {"action": "publish", "ds_id": "IGI", "account_id": cfg["supermetrics_ig_account_id"], "timezone": "Asia/Kolkata"}
calls = [
    {**common, "posts": [
        {"content_type": "IMAGE", "publish_at": f"{date}T{t['post']}", "media_url": url(m["post"]["image"]), "caption": m["post"]["caption"]},
        {"content_type": "CAROUSEL", "publish_at": f"{date}T{t['carousel']}", "media_urls": [url(f) for f in m["carousel"]["images"]], "caption": m["carousel"]["caption"]},
    ]},
    {**common, "content_type": "STORY", "publish_at": f"{date}T{t['story']}", "media_url": url(m["story"]["image"])},
    {**common, "content_type": "VIDEO", "publish_at": f"{date}T{t['reel']}", "media_url": url(m["reel"]["video"]),
     "caption": m["reel"]["caption"], "platform_options": {"share_to_feed": True}},
]
print(json.dumps(calls, ensure_ascii=False, indent=2))
