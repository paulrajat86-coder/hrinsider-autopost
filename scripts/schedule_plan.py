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
t = dict(cfg["schedule_ist"])
# per-day time overrides, e.g. {"times": {"reel": "22:00"}} in content.json
t.update(json.loads((Path(__file__).resolve().parent.parent / "content" / date / "content.json").read_text()).get("times", {}))
common = {"action": "publish", "ds_id": "IGI", "account_id": cfg["supermetrics_ig_account_id"], "timezone": "Asia/Kolkata"}
calls = [
    {**common, "posts": [
        {"content_type": "IMAGE", "publish_at": f"{date}T{t['post']}", "media_url": url(m["post"]["image"]), "caption": m["post"]["caption"]},
        {"content_type": "CAROUSEL", "publish_at": f"{date}T{t['carousel']}", "media_urls": [url(f) for f in m["carousel"]["images"]], "caption": m["carousel"]["caption"]},
    ]},
    {**common, "content_type": "STORY", "publish_at": f"{date}T{t['story']}", "media_url": url(m["story"].get("video") or m["story"]["image"])},
    {**common, "content_type": "VIDEO", "publish_at": f"{date}T{t['reel']}", "media_url": url(m["reel"]["video"]),
     "caption": m["reel"]["caption"], "platform_options": {"share_to_feed": True}},
]

# Facebook Page: same media and times; captions point to Instagram instead of Facebook, and links are clickable there.
def fb(c):
    return (c.replace("youtube.com/@fluentin15 (link in bio)", "https://www.youtube.com/@fluentin15")
             .replace("Join the conversation on our Facebook page: The HR Insider (link in bio)", "Follow us on Instagram: @hrinsider.official")
             .replace("Daily HR tips on our Facebook page: The HR Insider (link in bio)", "Daily HR tips on Instagram: @hrinsider.official")
             .replace("More tips on our Facebook page: The HR Insider (link in bio)", "More tips on Instagram: @hrinsider.official")
             .replace("Facebook page: The HR Insider (link in bio)", "Instagram: @hrinsider.official"))

fbc = {**common, "ds_id": "FB", "account_id": cfg["supermetrics_fb_page_id"]}
calls += [
    {**fbc, "posts": [{**p, "caption": fb(p["caption"])} for p in calls[0]["posts"]]},
    {**fbc, "content_type": "STORY", "publish_at": calls[1]["publish_at"], "media_url": calls[1]["media_url"]},
    {**fbc, "content_type": "VIDEO", "publish_at": calls[2]["publish_at"], "media_url": calls[2]["media_url"],
     "caption": fb(calls[2]["caption"]), "platform_options": {"video_type": "REEL"}},
]
print(json.dumps(calls, ensure_ascii=False, indent=2))
