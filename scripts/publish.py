"""Publish one slot of a day's approved content to Instagram (Instagram API with Instagram Login).

Usage: python publish.py <slot> [date]
  slot: post | story | carousel | reel
  date: YYYY-MM-DD (default: today in IST)

Env: IG_TOKEN (Instagram user access token), MEDIA_BASE_URL (public base URL that serves /content/...),
     GITHUB_TOKEN + GITHUB_REPOSITORY (to check approval and report back on the review issue),
     IG_API_VERSION (optional, default v24.0), FORCE=1 to skip the approval check (manual test runs).
"""
import json, os, sys, time, datetime as dt
import urllib.request, urllib.parse, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
API = f"https://graph.instagram.com/{os.environ.get('IG_API_VERSION', 'v24.0')}"
TOKEN = os.environ.get("IG_TOKEN", "")


def http(method, url, data=None, headers=None):
    body = urllib.parse.urlencode(data).encode() if data else None
    req = urllib.request.Request(url, data=body, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{method} {url.split('?')[0]} failed: {e.code} {e.read().decode(errors='replace')}")


def ig(method, path, **params):
    params["access_token"] = TOKEN
    if method == "GET":
        return http("GET", f"{API}/{path}?{urllib.parse.urlencode(params)}")
    return http("POST", f"{API}/{path}", params)


def gh(method, path, data=None):
    url = f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/{path}"
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(url, data=body, method=method, headers={
        "Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read() or b"{}")


def review_issue(date):
    for it in gh("GET", "issues?state=all&labels=daily-review&per_page=30"):
        if date in it["title"]:
            return it
    return None


def approval(issue, slot):
    """Owner comments decide: 'approve' = all; 'approve post reel' = only those; 'skip story' removes one."""
    owner = os.environ["GITHUB_REPOSITORY"].split("/")[0].lower()
    approved, skipped = set(), set()
    for c in gh("GET", f"issues/{issue['number']}/comments?per_page=100"):
        if c["user"]["login"].lower() != owner:
            continue
        words = c["body"].lower().replace(",", " ").split()
        if not words:
            continue
        slots = {w.rstrip("s") for w in words[1:]} & {"post", "story", "carousel", "reel"}
        if words[0] in ("approve", "approved", "yes", "ok"):
            approved |= slots or {"post", "story", "carousel", "reel"}
        elif words[0] in ("skip", "reject", "no"):
            skipped |= slots or {"post", "story", "carousel", "reel"}
    return slot in approved and slot not in skipped


def wait_ready(cid, label):
    for _ in range(60):
        st = ig("GET", cid, fields="status_code,status")
        if st.get("status_code") == "FINISHED":
            return
        if st.get("status_code") in ("ERROR", "EXPIRED"):
            raise SystemExit(f"{label} container failed: {st}")
        time.sleep(10)
    raise SystemExit(f"{label} container not ready after 10 minutes")


def publish(slot, m, base):
    url = lambda f: f"{base}/content/{m['date']}/{f}"
    if slot == "post":
        cid = ig("POST", "me/media", image_url=url(m["post"]["image"]), caption=m["post"]["caption"])["id"]
    elif slot == "story":
        cid = ig("POST", "me/media", image_url=url(m["story"]["image"]), media_type="STORIES")["id"]
    elif slot == "carousel":
        kids = [ig("POST", "me/media", image_url=url(f), is_carousel_item="true")["id"] for f in m["carousel"]["images"]]
        for k in kids:
            wait_ready(k, "carousel item")
        cid = ig("POST", "me/media", media_type="CAROUSEL", children=",".join(kids), caption=m["carousel"]["caption"])["id"]
    elif slot == "reel":
        cid = ig("POST", "me/media", media_type="REELS", video_url=url(m["reel"]["video"]),
                 caption=m["reel"]["caption"], share_to_feed="true")["id"]
    else:
        raise SystemExit(f"unknown slot {slot}")
    wait_ready(cid, slot)
    media_id = ig("POST", "me/media_publish", creation_id=cid)["id"]
    link = ig("GET", media_id, fields="permalink").get("permalink", "")
    return media_id, link


def main():
    slot = sys.argv[1]
    date = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] else dt.datetime.now(IST).strftime("%Y-%m-%d")
    mf = ROOT / "content" / date / "manifest.json"
    if not mf.exists():
        print(f"No rendered content for {date}; nothing to publish."); return
    m = json.loads(mf.read_text())
    done_file = ROOT / "content" / date / f"published_{slot}.json"
    if done_file.exists():
        print(f"{slot} for {date} already published."); return
    issue = review_issue(date)
    if os.environ.get("FORCE") != "1":
        if not issue or not approval(issue, slot):
            print(f"{slot} for {date} is not approved; skipping.")
            if issue:
                gh("POST", f"issues/{issue['number']}/comments", {"body": f"⏸️ **{slot}** was not approved, so it was not posted."})
            return
    media_id, link = publish(slot, m, os.environ["MEDIA_BASE_URL"].rstrip("/"))
    done_file.write_text(json.dumps({"media_id": media_id, "permalink": link, "at": dt.datetime.now(IST).isoformat()}))
    print(f"Published {slot}: {link}")
    if issue:
        gh("POST", f"issues/{issue['number']}/comments", {"body": f"✅ **{slot}** is live: {link}"})


if __name__ == "__main__":
    main()
