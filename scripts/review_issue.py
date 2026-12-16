"""Open the daily review issue with previews of everything that will be posted."""
import json, os, sys, urllib.request
date = sys.argv[1]; base = os.environ["RAW_BASE"].rstrip("/")
m = json.load(open(f"content/{date}/manifest.json"))
u = lambda f: f"{base}/content/{date}/{f}"
times = {"post": "9:00 AM", "story": "12:30 PM", "carousel": "5:00 PM", "reel": "8:00 PM"}
body = [f"## HR Insider posts for {date}",
        "Comment **approve** to post everything, or e.g. **approve post reel** for only some. "
        "Comment **skip story** to drop one. Nothing is posted without your approval.", ""]
body += [f"### 🖼️ Feed post, {times['post']} IST", f'<img src="{u(m["post"]["image"])}" width="360">', "", "```", m["post"]["caption"], "```"]
body += [f"### 📱 Story, {times['story']} IST", f'<img src="{u(m["story"]["image"])}" width="240">']
body += [f"### 🎠 Carousel, {times['carousel']} IST", " ".join(f'<img src="{u(f)}" width="160">' for f in m["carousel"]["images"]), "", "```", m["carousel"]["caption"], "```"]
body += [f"### 🎬 Reel, {times['reel']} IST", f"[▶️ Watch the reel]({u(m['reel']['video'])})", "", "```", m["reel"]["caption"], "```"]
req = urllib.request.Request(f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/issues", method="POST",
    data=json.dumps({"title": f"Review: HR Insider posts for {date}", "body": "\n".join(body), "labels": ["daily-review"],
                     "assignees": [os.environ["GITHUB_REPOSITORY"].split("/")[0]]}).encode(),
    headers={"Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}", "Accept": "application/vnd.github+json"})
print(json.load(urllib.request.urlopen(req))["html_url"])
