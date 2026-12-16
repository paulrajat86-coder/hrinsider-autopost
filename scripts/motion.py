"""Motion-graphics renderer for reels and video stories.

Each video is one HTML page with a deterministic timeline: render(t) positions every element for time t,
and Lottie characters (Google Noto Animated Emoji, CC BY 4.0) are stepped frame by frame. Playwright
captures 30 fps frames, ffmpeg encodes them with original background music.
"""
import json, subprocess, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "fonts"
LOTTIE = ROOT / "assets" / "lottie"
FPS = 30
CREDIT = "Animated emoji: Google Noto, CC BY 4.0"


def lottie_data(name):
    f = LOTTIE / f"{name}.json"
    if not f.exists():
        raise SystemExit(f"Unknown animated character '{name}'. Choose one of: {', '.join(sorted(json.loads((LOTTIE / 'index.json').read_text())))}")
    return f.read_text()


BASE_CSS = """
@font-face{font-family:'Space Grotesk';src:url('file://FONTS/SpaceGrotesk.ttf');font-weight:300 700}
@font-face{font-family:'Inter';src:url('file://FONTS/Inter.ttf');font-weight:100 900}
*{box-sizing:border-box}
body{margin:0;width:1080px;height:1920px;overflow:hidden;background:BG;font-family:Inter,sans-serif;color:#fff}
#stage{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(circle at 30% 20%, #2a46ff 0%, BG 45%, #12259c 100%)}
.scene{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:250px 90px 330px;text-align:center}
.a{will-change:transform,opacity}
h1,h2{font-family:'Space Grotesk',sans-serif;font-weight:700;margin:0;letter-spacing:-2px}
em{font-style:normal;color:ACC}
.pill{display:inline-block;padding:12px 26px;border-radius:999px;border:2px solid rgba(255,255,255,.6);font-size:26px;font-weight:600;letter-spacing:3px;text-transform:uppercase}
.blob{position:absolute;border-radius:50%}
.spark{position:absolute;width:14px;height:14px;border-radius:50%;background:ACC}
.char{width:560px;height:560px;filter:drop-shadow(0 30px 40px rgba(5,12,60,.45))}
.disc{position:absolute;border-radius:50%;background:radial-gradient(circle at 50% 40%, rgba(255,255,255,.30), rgba(255,255,255,.05) 60%, transparent 70%)}
.word{display:inline-block;margin:0 .12em}
.card{display:flex;align-items:center;gap:22px;background:#fff;color:NAVY;border-radius:24px;padding:30px 36px;font-size:42px;font-weight:700;width:900px}
#wipe{position:absolute;left:0;top:0;width:1080px;height:1920px;background:ACC;z-index:50;transform:translateY(100%)}
#wipe2{position:absolute;left:0;top:0;width:1080px;height:1920px;background:NAVY;z-index:49;transform:translateY(100%)}
#bar{position:absolute;left:90px;top:200px;height:10px;border-radius:5px;background:ACC;z-index:40}
#barbg{position:absolute;left:90px;top:200px;width:900px;height:10px;border-radius:5px;background:rgba(255,255,255,.18);z-index:39}
#brand{position:absolute;left:90px;top:110px;display:flex;align-items:center;gap:16px;z-index:41;font-family:'Space Grotesk';font-weight:700;font-size:36px}
#credit{position:absolute;bottom:120px;width:100%;text-align:center;font-size:20px;color:rgba(255,255,255,.55);z-index:41}
"""

JS = r"""
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const eOut=x=>1-Math.pow(1-x,3);
const eBack=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const anims=[];
function setup(){
  document.querySelectorAll('[data-lottie]').forEach(el=>{
    const a=lottie.loadAnimation({container:el,renderer:'svg',loop:true,autoplay:false,animationData:JSON.parse(document.getElementById(el.dataset.lottie).textContent)});
    anims.push({el,a,start:+el.dataset.t0});
  });
}
// element animation: data-in="start,dur,kind"  kinds: up pop left right fade spin zoom
function apply(el,t){
  const [s,d,k]=el.dataset.in.split(',');const p=clamp((t-+s)/+d);
  let tr='',op=1;
  if(k==='up'){tr=`translateY(${(1-eOut(p))*140}px)`;op=p}
  else if(k==='pop'){const q=eBack(p);tr=`scale(${0.2+0.8*q})`;op=clamp(p*3)}
  else if(k==='left'){tr=`translateX(${-(1-eOut(p))*700}px)`;op=p}
  else if(k==='right'){tr=`translateX(${(1-eOut(p))*700}px)`;op=p}
  else if(k==='spin'){tr=`rotate(${(1-eOut(p))*-200}deg) scale(${0.3+0.7*eBack(p)})`;op=clamp(p*3)}
  else if(k==='zoom'){tr=`scale(${2-eOut(p)})`;op=p}
  else op=p;
  el.style.transform=tr;el.style.opacity=op;
}
function render(t){
  // scenes
  document.querySelectorAll('.scene').forEach(sc=>{
    const s=+sc.dataset.s,e=+sc.dataset.e;const on=t>=s-0.001&&t<e;
    sc.style.display=on?'flex':'none';
    if(!on)return;
    const out=clamp((t-(e-0.35))/0.35);
    sc.style.transform=`translateY(${-eOut(out)*120}px)`;sc.style.opacity=1-out;
    sc.querySelectorAll('[data-in]').forEach(el=>apply(el,t));
    sc.querySelectorAll('[data-float]').forEach(el=>{const ph=+el.dataset.float;el.style.translate=`0 ${Math.sin((t+ph)*2.6)*16}px`;});
  });
  // transition wipes at scene boundaries
  let w=100,w2=100;
  BOUNDS.forEach(b=>{const x=(t-(b-0.3))/0.6;if(x>0&&x<1){w=x<.5?100-eOut(x*2)*100:-eOut((x-.5)*2)*100;
     const y=(x-0.08);w2=y<.5?100-eOut(clamp(y*2))*100:-eOut(clamp((y-.5)*2))*100;}});
  document.getElementById('wipe').style.transform=`translateY(${w}%)`;
  document.getElementById('wipe2').style.transform=`translateY(${w2}%)`;
  // background motion
  document.querySelectorAll('.blob').forEach((b,i)=>{b.style.transform=`translate(${Math.sin(t*0.5+i)*40}px,${Math.cos(t*0.4+i*2)*50}px) scale(${1+Math.sin(t*0.7+i)*0.04})`;});
  document.querySelectorAll('.spark').forEach((sp,i)=>{const ph=(t*0.9+i*0.37)%1;sp.style.opacity=Math.sin(ph*Math.PI);sp.style.transform=`scale(${0.4+Math.sin(ph*Math.PI)})`;});
  const bar=document.getElementById('bar');if(bar)bar.style.width=(900*clamp(t/TOTAL))+'px';
  // lottie characters
  anims.forEach(o=>{const f=Math.max(0,(t-o.start))*o.a.frameRate;o.a.goToAndStop(f%o.a.totalFrames,true);});
}
"""


def keyhole(size, navy):
    return (f'<svg viewBox="0 0 100 100" style="width:{size}px;height:{size}px"><circle cx="50" cy="36" r="18" fill="{navy}"/>'
            f'<path d="M42 48 L37 84 H63 L58 48 Z" fill="{navy}"/></svg>')


def brandmark(c):
    return (f'<div id="brand"><div style="width:64px;height:64px;border-radius:18px;background:{c["accent"]};display:flex;align-items:center;justify-content:center">'
            f'{keyhole(42, c["navy"])}</div><span>The HR <em>Insider</em></span></div>')


def words(html_text, start, step=0.09, kind="up"):
    """Kinetic typography: each word animates in after the previous one. Keeps <em> spans."""
    out, i, buf = [], 0, html_text.replace("<em>", " <em>").replace("</em>", "</em> ").split()
    in_em = False
    for w in buf:
        if w.startswith("<em>"):
            in_em, w = True, w[4:]
        close = w.endswith("</em>")
        if close:
            w = w[:-5]
        if w:
            txt = f"<em>{w}</em>" if in_em else w
            out.append(f'<span class="word a" data-in="{start + i*step:.2f},0.45,{kind}">{txt}</span>')
            i += 1
        if close:
            in_em = False
    return " ".join(out)


def char(name, t0, size=560, anim_in="pop", float_phase=0.0, extra=""):
    lid = f"L{abs(hash((name, t0))) % 10**8}"
    return (f'<div class="a" data-in="{t0:.2f},0.7,{anim_in}" data-float="{float_phase}" style="position:relative;width:{size}px;height:{size}px;{extra}">'
            f'<div class="disc" style="inset:-40px"></div>'
            f'<div class="char" data-lottie="{lid}" data-t0="{t0}" style="width:{size}px;height:{size}px;position:relative"></div></div>'), (lid, name)


def background(c):
    blobs = (f'<div class="blob" style="right:-260px;top:-260px;width:700px;height:700px;background:{c["accent"]}"></div>'
             f'<div class="blob" style="left:-300px;bottom:-260px;width:720px;height:720px;background:{c["navy"]}"></div>'
             f'<div class="blob" style="left:-120px;top:620px;width:220px;height:220px;background:rgba(255,255,255,.08)"></div>'
             f'<div class="blob" style="right:-60px;top:1180px;width:260px;height:260px;background:rgba(255,210,63,.18)"></div>')
    sparks = "".join(f'<div class="spark" style="left:{x}px;top:{y}px"></div>' for x, y in
                     [(160, 330), (930, 460), (120, 1480), (960, 1560), (840, 300), (230, 1180), (900, 1000)])
    return blobs + sparks


def page(c, scenes_html, lotties, bounds, total, with_bar=True):
    css = (BASE_CSS.replace("FONTS", str(FONTS)).replace("BG", c["bg"]).replace("ACC", c["accent"]).replace("NAVY", c["navy"]))
    data = "".join(f'<script type="application/json" id="{lid}">{lottie_data(n)}</script>' for lid, n in lotties)
    js = JS.replace("BOUNDS", json.dumps(bounds)).replace("TOTAL", str(total))
    bar = '<div id="barbg"></div><div id="bar"></div>' if with_bar else ""
    return (f'<html><head><meta charset="utf-8"><style>{css}</style>'
            f'<script src="file://{ROOT}/assets/js/lottie.min.js"></script></head><body><div id="stage">'
            f'{background(c)}{brandmark(c)}{bar}{scenes_html}<div id="wipe2"></div><div id="wipe"></div>'
            f'<div id="credit">{CREDIT}</div></div>{data}<script>{js}</script></body></html>')


YT = '<svg viewBox="0 0 24 24" style="width:60px;height:60px"><rect x="1" y="4" width="22" height="16" rx="5" fill="#FF0000"/><path d="M10 8.5v7l6-3.5z" fill="#fff"/></svg>'
FBI = '<svg viewBox="0 0 24 24" style="width:60px;height:60px"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path d="M13.2 19v-6h2l.3-2.4h-2.3V9.2c0-.7.2-1.1 1.2-1.1h1.2V6c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.6H8.8V13h2v6z" fill="#fff"/></svg>'


def reel_html(b, r):
    c = b["colors"]
    lot, html = [], []
    t = 0.0
    hook_d, scene_d, outro_d = 3.6, 4.6, 3.8
    # hook
    ch, l = char(r["anim"], t + 0.15, 600)
    lot.append(l)
    html.append(f'<div class="scene" data-s="{t}" data-e="{t+hook_d}">{ch}'
                f'<div style="height:40px"></div><span class="pill a" data-in="{t+0.5},0.4,fade">{r["pillar"]}</span>'
                f'<h1 style="font-size:112px;line-height:1.02;margin-top:30px">{words(r["hook"], t+0.6)}</h1></div>')
    bounds = [t + hook_d]
    t += hook_d
    for i, sc in enumerate(r["scenes"]):
        ch, l = char(sc["anim"], t + 0.25, 520, "zoom", i * 0.7)
        lot.append(l)
        html.append(f'<div class="scene" data-s="{t}" data-e="{t+scene_d}">'
                    f'<div style="position:relative">{ch}<div class="a" data-in="{t+0.1},0.6,spin" style="position:absolute;left:-30px;top:-10px;width:130px;height:130px;border-radius:36px;background:{c["accent"]};color:{c["navy"]};font-family:Space Grotesk;font-weight:700;font-size:76px;display:flex;align-items:center;justify-content:center;box-shadow:0 16px 36px rgba(5,12,60,.4)">{sc["n"]}</div></div>'
                    f'<h2 style="font-size:96px;line-height:1.02;margin-top:50px">{words(sc["h"], t+0.55, 0.08, "up")}</h2>'
                    f'<p class="a" data-in="{t+1.2},0.5,up" style="margin:34px 0 0;font-size:52px;line-height:1.3;font-weight:500;color:#dfe5ff">{sc["b"]}</p></div>')
        bounds.append(t + scene_d)
        t += scene_d
    ch, l = char("waving-hand", t + 0.2, 340, "pop", 0.3)
    lot.append(l)
    html.append(f'<div class="scene" data-s="{t}" data-e="{t+outro_d+0.4}" style="justify-content:center">{ch}'
                f'<h2 style="font-size:92px;line-height:1.02;margin:40px 0 50px">{words(r["outro"], t+0.4)}</h2>'
                f'<div class="card a" data-in="{t+0.9},0.5,left">{YT}Full videos on YouTube</div><div style="height:24px"></div>'
                f'<div class="card a" data-in="{t+1.1},0.5,right">{FBI}Join us on Facebook</div>'
                f'<p class="a" data-in="{t+1.5},0.5,fade" style="font-size:36px;font-weight:600;margin-top:40px;color:{c["accent"]}">{b["handle"]}</p></div>')
    total = t + outro_d
    return page(c, "".join(html), lot, bounds, total), total


def story_html(b, s):
    c = b["colors"]
    lot = []
    ch, l = char(s["anim"], 0.1, 560)
    lot.append(l)
    opts = "".join(f'<div class="card a" data-in="{1.3+i*0.2},0.5,{"left" if i == 0 else "right"}" style="justify-content:center;margin-top:22px">{o}</div>'
                   for i, o in enumerate(s["options"]))
    total = 8.0
    html = (f'<div class="scene" data-s="0" data-e="{total+1}" style="padding-top:260px">'
            f'<p class="a" data-in="0.3,0.4,fade" style="margin:0 0 10px;font-size:32px;font-weight:600;letter-spacing:5px;text-transform:uppercase;color:#c9d2ff">{s["kicker"]}</p>'
            f'{ch}<h1 style="font-size:96px;line-height:1.02;margin:30px 0 20px">{words(s["question"], 0.6)}</h1>{opts}'
            f'<p class="a" data-in="2.0,0.5,fade" style="font-size:30px;color:#c9d2ff;margin-top:26px">Reply to this story and tell us 👇</p>'
            f'<div class="card a" data-in="2.4,0.6,up" style="justify-content:center;background:{c["accent"]};margin-top:60px;font-size:36px">{YT}{s["cta"]}</div></div>')
    return page(c, html, lot, [], total, with_bar=False), total


def capture(html, total, out_mp4, music_seed=None, sfx_events=None):
    from playwright.sync_api import sync_playwright
    out_mp4 = Path(out_mp4).resolve()
    tmp = out_mp4.with_suffix(".html")
    tmp.write_text(html, encoding="utf-8")
    n = int(total * FPS)
    vid = Path(out_mp4).with_suffix(".video.mp4")
    enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS), str(vid)],
                           stdin=subprocess.PIPE)
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=shutil.which("google-chrome"), args=["--no-sandbox", "--allow-file-access-from-files"])
        pg = br.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto(f"file://{tmp}", wait_until="load")
        pg.evaluate("document.fonts.ready")
        pg.evaluate("setup()")
        for i in range(n):
            pg.evaluate(f"render({i / FPS})")
            enc.stdin.write(pg.screenshot(type="jpeg", quality=92))
        br.close()
    enc.stdin.close(); enc.wait()
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import music
    wav = Path(out_mp4).with_suffix(".music.wav")
    track = music.make(total, music_seed or 0) * (0.5 if sfx_events else 1.0)
    if sfx_events:
        import sfx, numpy as np
        fx = sfx.mix(sfx_events, total)
        track = np.tanh((track + 0.7 * fx[: len(track)]) * 1.2)
    music.save(str(wav), track)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(vid), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-shortest", "-movflags", "+faststart", str(out_mp4)], check=True)
    for f in (tmp, vid, wav):
        f.unlink(missing_ok=True)
