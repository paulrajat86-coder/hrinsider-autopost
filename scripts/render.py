"""Render one day's HR Insider content (JSON) into Instagram-ready PNGs and an MP4 reel.

Usage: python render.py <brand_config.json> <day_content.json> <out_dir>
"""
import json, sys, os, subprocess, shutil, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

FONT_DIR = Path(__file__).resolve().parent.parent / "fonts"


def css(c):
    return f"""
@font-face{{font-family:'Space Grotesk';src:url('file://{FONT_DIR}/SpaceGrotesk.ttf');font-weight:300 700}}
@font-face{{font-family:'Inter';src:url('file://{FONT_DIR}/Inter.ttf');font-weight:100 900}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:Inter,system-ui,sans-serif;color:#fff}}
.frame{{position:relative;overflow:hidden;background:{c['bg']}}}
.dots{{position:absolute;background-image:radial-gradient(rgba(255,255,255,0.22) 2.5px,transparent 2.5px);background-size:30px 30px}}
.circ{{position:absolute;border-radius:50%}}
h1,h2,h3{{font-family:'Space Grotesk',sans-serif;font-weight:700;margin:0;letter-spacing:-2px}}
em{{font-style:normal;color:{c['accent']}}}
.pill{{display:inline-block;padding:12px 24px;border-radius:999px;border:2px solid rgba(255,255,255,.6);font-size:22px;font-weight:600;letter-spacing:2px;text-transform:uppercase}}
.logo{{display:flex;align-items:center;gap:18px}}
.mark{{border-radius:22px;background:{c['accent']};display:flex;align-items:center;justify-content:center;box-shadow:0 12px 30px rgba(5,12,60,.35)}}
.brand{{font-family:'Space Grotesk';font-weight:700;letter-spacing:-1px}}
.foot{{display:flex;justify-content:space-between;align-items:center;font-size:22px;font-weight:600;color:{c['soft']}}}
.yt{{display:inline-flex;align-items:center;gap:10px}}
"""


def keyhole(size, navy):
    return (f'<svg viewBox="0 0 100 100" style="width:{size}px;height:{size}px">'
            f'<circle cx="50" cy="36" r="18" fill="{navy}"/><path d="M42 48 L37 84 H63 L58 48 Z" fill="{navy}"/></svg>')


def logo(c, box=84, text=40):
    return (f'<div class="logo"><div class="mark" style="width:{box}px;height:{box}px">{keyhole(int(box*.65), c["navy"])}</div>'
            f'<span class="brand" style="font-size:{text}px">The HR <em>Insider</em></span></div>')


YT_ICON = '<svg viewBox="0 0 24 24" style="width:30px;height:30px"><rect x="1" y="4" width="22" height="16" rx="5" fill="#FF0000"/><path d="M10 8.5v7l6-3.5z" fill="#fff"/></svg>'
FB_ICON = '<svg viewBox="0 0 24 24" style="width:30px;height:30px"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path d="M13.2 19v-6h2l.3-2.4h-2.3V9.2c0-.7.2-1.1 1.2-1.1h1.2V6c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.6H8.8V13h2v6z" fill="#fff"/></svg>'


def footer(b):
    return (f'<div class="foot"><span>{b["handle"]}</span>'
            f'<span style="display:flex;gap:28px"><span class="yt">{YT_ICON}{b["youtube_label"].split(": ",1)[-1]}</span>'
            f'<span class="yt">{FB_ICON}{b["facebook_label"].split(": ",1)[-1]}</span></span></div>')


def deco(c, w, h):
    return (f'<div class="circ" style="right:-220px;top:-240px;width:620px;height:620px;background:{c["accent"]}"></div>'
            f'<div class="circ" style="right:-200px;top:{h-520}px;width:420px;height:420px;background:{c["navy"]}"></div>'
            f'<div class="dots" style="left:60px;top:70px;width:300px;height:160px"></div>')


def page(c, w, h, inner, bg=None):
    return (f'<html><head><meta charset="utf-8"><style>{css(c)}</style></head><body>'
            f'<div class="frame" style="width:{w}px;height:{h}px;{"background:"+bg if bg else ""}">{inner}</div></body></html>')


# ---------- formats ----------
sys.path.insert(0, str(Path(__file__).resolve().parent))
from icons import icon_svg


def halo(c, size, inner, ring=True):
    """Illustration on a soft glowing disc."""
    return (f'<div style="width:{size}px;height:{size}px;border-radius:50%;flex:none;'
            f'background:radial-gradient(circle at 50% 45%, rgba(255,255,255,.28), rgba(255,255,255,.06) 62%, transparent 70%);'
            f'display:flex;align-items:center;justify-content:center;'
            f'{"box-shadow:inset 0 0 0 3px rgba(255,210,63,.45);" if ring else ""}">{inner}</div>')


def feed_post(b, p):
    c = b["colors"]
    inner = deco(c, 1080, 1350) + f"""
<div style="position:relative;height:1350px;padding:90px 90px 70px;display:flex;flex-direction:column;justify-content:space-between">
  <div style="display:flex;flex-direction:column;gap:28px">
    {logo(c)}
    <div><span class="pill">{p["pillar"]}</span></div>
    <h1 style="font-size:90px;line-height:.98;max-width:660px">{p["title"]}</h1>
  </div>
  <div style="display:flex;align-items:center;gap:36px">
    {halo(c, 470, icon_svg(p["icon"], 330))}
    <p style="margin:0;font-size:42px;line-height:1.3;font-weight:600;color:#fff">{p["sub"]}</p>
  </div>
  {footer(b)}
</div>"""
    return [(page(c, 1080, 1350, inner), 1080, 1350, "post.png")]


def carousel(b, k):
    c = b["colors"]
    n = len(k["slides"]) + 2
    out = []
    cover = deco(c, 1080, 1350) + f"""
<div style="position:relative;height:1350px;padding:90px;display:flex;flex-direction:column;justify-content:space-between">
  {logo(c)}
  <div style="display:flex;justify-content:center">{halo(c, 520, icon_svg(k["icon"], 360))}</div>
  <div style="display:flex;flex-direction:column;gap:26px"><div><span class="pill">{k["pillar"]}</span></div>
  <h1 style="font-size:96px;line-height:1">{k["title"]}</h1></div>
  <div style="display:flex;justify-content:space-between;align-items:center;padding:26px 34px;border-radius:22px;background:{c["accent"]};color:{c["navy"]};font-size:32px;font-weight:700"><span>Swipe to read</span><span>→</span></div>
</div>"""
    out.append((page(c, 1080, 1350, cover), 1080, 1350, "carousel_01.png"))
    for i, sl in enumerate(k["slides"]):
        inner = f"""<div class="dots" style="right:60px;top:70px;width:240px;height:130px"></div>
<div class="circ" style="left:-260px;bottom:-300px;width:600px;height:600px;background:{c["navy"]}"></div>
<div style="position:relative;height:1350px;padding:90px;display:flex;flex-direction:column;justify-content:space-between">
  {logo(c, 64, 30)}
  <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:34px">
    <div style="position:relative">{halo(c, 500, icon_svg(sl["icon"], 340))}
      <span style="position:absolute;left:0;top:10px;width:110px;height:110px;border-radius:30px;background:{c["accent"]};color:{c["navy"]};font-family:Space Grotesk;font-weight:700;font-size:58px;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 30px rgba(5,12,60,.35)">{i+1}</span></div>
    <h2 style="font-size:82px;line-height:1">{sl["h"]}</h2>
    <p style="margin:0;font-size:40px;line-height:1.35;font-weight:500;max-width:860px;color:{c["soft"]}">{sl["b"]}</p>
  </div>
  <div class="foot"><span>{b["handle"]}</span><span>{i+2} / {n}</span></div>
</div>"""
        out.append((page(c, 1080, 1350, inner), 1080, 1350, f"carousel_{i+2:02d}.png"))
    end = deco(c, 1080, 1350) + f"""
<div style="position:relative;height:1350px;padding:90px;display:flex;flex-direction:column;justify-content:center;gap:46px">
  {logo(c, 110, 56)}
  <div style="display:flex;align-items:center;gap:30px">{halo(c, 220, icon_svg("waving-hand", 150), False)}
  <h2 style="font-size:84px;line-height:1">Want the full breakdown?</h2></div>
  <div style="display:flex;flex-direction:column;gap:24px;font-size:40px;font-weight:600">
    <div style="display:flex;align-items:center;gap:20px;background:#fff;color:{c["navy"]};border-radius:22px;padding:28px 34px">{YT_ICON.replace("30px","54px")}Watch on YouTube: {b["youtube_label"].split(": ",1)[-1]}</div>
    <div style="display:flex;align-items:center;gap:20px;background:#fff;color:{c["navy"]};border-radius:22px;padding:28px 34px">{FB_ICON.replace("30px","54px")}Like our Facebook page</div>
  </div>
  <p style="margin:0;font-size:34px;color:{c["soft"]}">Save this post and follow {b["handle"]} for daily HR tips</p>
</div>"""
    out.append((page(c, 1080, 1350, end), 1080, 1350, f"carousel_{n:02d}.png"))
    return out


def story(b, s):
    c = b["colors"]
    opts = "".join(f'<div style="background:#fff;color:{c["navy"]};border-radius:26px;padding:30px;font-size:42px;font-weight:700;text-align:center">{o}</div>' for o in s["options"])
    inner = deco(c, 1080, 1920) + f"""
<div style="position:relative;height:1920px;padding:220px 90px 260px;display:flex;flex-direction:column;justify-content:space-between">
  {logo(c, 96, 46)}
  <div style="display:flex;flex-direction:column;gap:34px">
    <div style="display:flex;justify-content:center">{halo(c, 480, icon_svg(s["icon"], 340))}</div>
    <h1 style="font-size:100px;line-height:1;text-align:center">{s["question"]}</h1>
    <div style="display:flex;flex-direction:column;gap:20px;margin-top:10px">{opts}</div>
    <p style="margin:0;font-size:28px;color:{c["soft"]};text-align:center">Reply to this story and tell us 👇</p>
  </div>
  <div style="display:flex;align-items:center;justify-content:center;gap:18px;padding:30px;border-radius:22px;background:{c["accent"]};color:{c["navy"]};font-size:36px;font-weight:700">{YT_ICON.replace("30px","48px")}{s["cta"]}</div>
</div>"""
    return [(page(c, 1080, 1920, inner), 1080, 1920, "story.png")]


ICON_BOX = (300, 330, 480)  # x, y, size of the animated illustration in reel scenes


def icon_layer(c, name, i):
    x, y, sz = ICON_BOX
    html = (f'<html><head><meta charset="utf-8"><style>body{{margin:0;background:transparent}}</style></head><body>'
            f'<div style="width:{sz}px;height:{sz}px">{halo(c, sz, icon_svg(name, int(sz*.72)))}</div></body></html>')
    return (html, sz, sz, f"reelicon_{i:02d}.png")


def reel_scenes(b, r):
    c = b["colors"]
    x, y, sz = ICON_BOX
    gap = f'<div style="height:{y + sz - 260 + 40}px;flex:none"></div>'  # space the animated icon is laid over
    out = []
    hook = deco(c, 1080, 1920) + f"""
<div style="position:relative;height:1920px;padding:260px 90px 320px;display:flex;flex-direction:column">
  {gap}
  <div style="display:flex;flex-direction:column;gap:30px;align-items:center;text-align:center"><span class="pill">{r["pillar"]}</span>
  <h1 style="font-size:116px;line-height:.98">{r["hook"]}</h1></div>
  <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center">{logo(c, 72, 34)}<span style="font-size:30px;font-weight:600;color:{c["soft"]}">{b["handle"]}</span></div>
</div>"""
    out.append((page(c, 1080, 1920, hook), 1080, 1920, "reel_00.png"))
    for i, sc in enumerate(r["scenes"]):
        inner = f"""<div class="circ" style="left:-280px;bottom:-280px;width:700px;height:700px;background:{c["navy"]}"></div>
<div class="dots" style="right:60px;top:200px;width:260px;height:140px"></div>
<div style="position:relative;height:1920px;padding:260px 90px 320px;display:flex;flex-direction:column;align-items:center;text-align:center">
  {gap}
  <span style="width:110px;height:110px;border-radius:30px;background:{c["accent"]};color:{c["navy"]};font-family:Space Grotesk;font-weight:700;font-size:62px;display:flex;align-items:center;justify-content:center;margin-bottom:30px">{sc["n"]}</span>
  <h2 style="font-size:92px;line-height:1;margin-bottom:30px">{sc["h"]}</h2>
  <p style="margin:0;font-size:50px;line-height:1.3;font-weight:500;color:{c["soft"]}">{sc["b"]}</p>
</div>"""
        out.append((page(c, 1080, 1920, inner), 1080, 1920, f"reel_{i+1:02d}.png"))
    outro = deco(c, 1080, 1920) + f"""
<div style="position:relative;height:1920px;padding:260px 90px 320px;display:flex;flex-direction:column;justify-content:center;gap:56px">
  {logo(c, 120, 60)}
  <h2 style="font-size:100px;line-height:1">{r["outro"]}</h2>
  <div style="display:flex;flex-direction:column;gap:24px;font-size:42px;font-weight:600">
    <div style="display:flex;align-items:center;gap:20px;background:#fff;color:{c["navy"]};border-radius:22px;padding:30px 34px">{YT_ICON.replace("30px","56px")}Full videos on YouTube</div>
    <div style="display:flex;align-items:center;gap:20px;background:#fff;color:{c["navy"]};border-radius:22px;padding:30px 34px">{FB_ICON.replace("30px","56px")}Join us on Facebook</div>
  </div>
</div>"""
    out.append((page(c, 1080, 1920, outro), 1080, 1920, f"reel_{len(r['scenes'])+1:02d}.png"))
    icons = [icon_layer(c, r["icon"], 0)] + [icon_layer(c, sc["icon"], i + 1) for i, sc in enumerate(r["scenes"])]
    return out, icons


def shoot(jobs, out_dir):
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=shutil.which("google-chrome"), args=["--no-sandbox"])
        for html, w, h, name in jobs:
            pg = br.new_page(viewport={"width": w, "height": h})
            pg.set_content(html, wait_until="load")
            pg.evaluate("document.fonts.ready")
            pg.screenshot(path=str(out_dir / name), clip={"x": 0, "y": 0, "width": w, "height": h},
                          omit_background=name.startswith("reelicon_"))
            if not name.startswith(("reel_", "reelicon_")):
                jpg = (out_dir / name).with_suffix(".jpg")
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(out_dir / name), "-q:v", "2", str(jpg)], check=True)
                (out_dir / name).unlink()
            pg.close()
        br.close()


def build_reel(frames, out, durations, music_seed=0, icons=None):
    """Ken-Burns zoom on each scene, illustration slides in and floats, crossfades; H.264/AAC 30fps."""
    inputs, filters = [], []
    fps, xf = 30, 0.5
    icons = icons or {}
    n = len(frames)
    for i, (f, d) in enumerate(zip(frames, durations)):
        inputs += ["-loop", "1", "-t", str(d), "-i", str(f)]
    for i, d in enumerate(durations):
        if i in icons:
            inputs += ["-loop", "1", "-t", str(d), "-i", str(icons[i])]
    ii = n
    x, y, sz = ICON_BOX
    for i, d in enumerate(durations):
        filters.append(f"[{i}:v]scale=2160:3840,zoompan=z='min(zoom+0.0004,1.04)':d={int(d*fps)}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps={fps},format=yuv420p,setsar=1[b{i}]")
        if i in icons:
            filters.append(f"[{ii}:v]format=rgba,fps={fps}[ic{i}]")
            # enters from 260px below with ease-out in 0.6s, then floats gently
            yexp = f"{y}+260*pow(max(0\\,1-t/0.6)\\,3)+14*sin(2*PI*t/2.2)"
            filters.append(f"[b{i}][ic{i}]overlay=x={x}:y='{yexp}':eval=frame:shortest=1,format=yuv420p[v{i}]")
            ii += 1
        else:
            filters.append(f"[b{i}]null[v{i}]")
    last, t = "v0", durations[0]
    for i in range(1, n):
        filters.append(f"[{last}][v{i}]xfade=transition=slideup:duration={xf}:offset={t - xf}[x{i}]")
        last, t = f"x{i}", t + durations[i] - xf
    total = t
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import music
    wav = Path(out).with_suffix(".music.wav")
    music.save(str(wav), music.make(total, music_seed))
    inputs += ["-i", str(wav)]
    cmd = ["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
           "-map", f"[{last}]", "-map", f"{ii}:a", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
           "-pix_fmt", "yuv420p", "-r", str(fps), "-c:a", "aac", "-b:a", "192k", "-af", "volume=0.6", "-shortest", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)


def write_captions(b, d, out_dir):
    lines = []
    for key, label in [("post", "FEED POST"), ("carousel", "CAROUSEL"), ("reel", "REEL")]:
        lines += [f"===== {label} =====", d[key]["caption"], "", d[key]["hashtags"], ""]
    (out_dir / "captions.txt").write_text("\n".join(lines), encoding="utf-8")


def write_manifest(b, d, out_dir):
    tag = lambda k: d[k]["caption"] + "\n\n" + d[k]["hashtags"]
    m = {
        "date": d["date"],
        "post": {"image": "post.jpg", "caption": tag("post")},
        "carousel": {"images": sorted(p.name for p in out_dir.glob("carousel_*.jpg")), "caption": tag("carousel")},
        "story": {"video": "story.mp4", "image": "story.jpg"},
        "reel": {"video": "reel.mp4", "caption": tag("reel")},
    }
    (out_dir / "manifest.json").write_text(json.dumps(m, ensure_ascii=False, indent=2), encoding="utf-8")


def stills(jobs, out_dir):
    """jobs: (html, width, height, filename, t). Renders motion2 pages at time t (settled state) to JPEG."""
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=shutil.which("google-chrome"), args=["--no-sandbox", "--allow-file-access-from-files"])
        for html, w, h, name, t in jobs:
            tmp = (out_dir / name).with_suffix(".html").resolve()
            tmp.write_text(html, encoding="utf-8")
            pg = br.new_page(viewport={"width": w, "height": h})
            pg.goto(f"file://{tmp}", wait_until="load"); pg.evaluate("document.fonts.ready"); pg.evaluate("setup()")
            pg.evaluate(f"render({t})")
            pg.screenshot(path=str(out_dir / name), type="jpeg", quality=94)
            pg.close(); tmp.unlink()
        br.close()


def main():
    """Standing style: agency motion graphics (scripts/motion2.py). No emojis, no stock characters, no photo of Rajat."""
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import motion, motion2
    b = json.load(open(sys.argv[1])); d = json.load(open(sys.argv[2])); out = Path(sys.argv[3])
    only = sys.argv[4].split(",") if len(sys.argv) > 4 else ["stills", "story", "reel"]
    out.mkdir(parents=True, exist_ok=True)
    seed = int(d["date"].replace("-", "")) % 997
    story_html, story_total, story_ev = motion2.story_html(b, d["story"])
    if "stills" in only:
        jobs = [(motion2.post_html(b, d["post"]), 1080, 1350, "post.jpg", 30)]
        jobs += [(h, 1080, 1350, f"carousel_{i+1:02d}.jpg", 30) for i, h in enumerate(motion2.carousel_pages(b, d["carousel"]))]
        jobs += [(story_html, 1080, 1920, "story.jpg", story_total - .3)]
        stills(jobs, out)
    if "story" in only:
        motion.capture(story_html, story_total, out / "story.mp4", seed + 1, story_ev)
    if "reel" in only:
        html, total, ev = motion2.reel_html(b, d["reel"])
        motion.capture(html, total, out / "reel.mp4", seed, ev)
    write_captions(b, d, out)
    write_manifest(b, d, out)
    print("rendered to", out)


if __name__ == "__main__":
    main()
