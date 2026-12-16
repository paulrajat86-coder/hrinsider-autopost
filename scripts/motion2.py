"""Agency-style motion graphics for HR Insider reels (no emoji, no stock characters).

Design language: masked kinetic typography, highlight bars, 3D-tilted UI mockups (chat, offer card,
email) that settle with spring easing, an animated cursor and live typing, parallax grid and glows,
layered diagonal wipes between scenes, and a drawn keyhole logo sting.

Everything is driven by a deterministic render(t) and captured at 30 fps (see motion.capture).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "fonts"

CSS = """
@font-face{font-family:'SG';src:url('file://FONTS/SpaceGrotesk.ttf');font-weight:300 700}
@font-face{font-family:'IN';src:url('file://FONTS/Inter.ttf');font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;background:#0B1A6B;font-family:IN,sans-serif;color:#fff}
#stage{position:absolute;inset:0;overflow:hidden;background:linear-gradient(160deg,#1B35D6 0%,#142aa8 45%,#0B1A6B 100%)}
#grid{position:absolute;inset:-200px;background-image:linear-gradient(rgba(255,255,255,.055) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.055) 2px,transparent 2px);background-size:120px 120px}
.glow{position:absolute;border-radius:50%;filter:blur(90px)}
.scene{position:absolute;inset:0;padding:300px 90px 340px;display:none}
.line{display:block;overflow:hidden;padding:0 0 .06em}
.line>span{display:inline-block;will-change:transform}
.hl{position:relative;display:inline-block;color:#fff;padding:0 .12em;margin:0 -.04em}
.hl>i{position:absolute;inset:.06em 0 .02em;background:#FFD23F;transform-origin:left;z-index:-1;border-radius:8px}
.hl>b{font-weight:inherit;position:relative}
h1,h2,.big{font-family:SG;font-weight:700;letter-spacing:-.035em;line-height:.95}
.kicker{font-family:IN;font-weight:700;font-size:28px;letter-spacing:.32em;text-transform:uppercase;color:#FFD23F}
.num{font-family:SG;font-weight:700;font-size:300px;line-height:.8;letter-spacing:-.06em;-webkit-text-stroke:4px rgba(255,255,255,.85);color:transparent;position:relative}
.num>span{position:absolute;inset:0;color:#FFD23F;-webkit-text-stroke:0;clip-path:inset(100% 0 0 0)}
.card{background:#fff;color:#0B1A6B;border-radius:34px;box-shadow:0 60px 120px rgba(3,8,50,.55),0 10px 30px rgba(3,8,50,.35);padding:44px;transform-style:preserve-3d}
.persp{perspective:1600px}
.row{display:flex;align-items:center;justify-content:space-between;padding:26px 0;border-bottom:2px solid #E6E9F7;font-size:36px;font-weight:600}
.row:last-child{border-bottom:0}
.tag{font-size:24px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:10px 18px;border-radius:999px;background:#FFD23F;color:#0B1A6B;transform-origin:center}
.muted{color:#7d86b5;font-weight:500}
.bubble{max-width:760px;padding:30px 36px;border-radius:34px;font-size:38px;font-weight:600;line-height:1.3}
.cursor{position:absolute;width:70px;height:70px;z-index:30;filter:drop-shadow(0 8px 12px rgba(0,0,0,.35))}
.wipe{position:absolute;inset:-300px;z-index:60;transform:translateX(-140%) skewX(-14deg)}
#seg{position:absolute;left:90px;right:90px;top:200px;display:flex;gap:12px;z-index:50}
#seg>div{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.2);overflow:hidden}
#seg>div>i{display:block;height:100%;width:0;background:#FFD23F}
#ai{position:absolute;right:90px;top:120px;z-index:50;padding:10px 20px;border-radius:999px;border:2px solid rgba(255,255,255,.55);font-family:IN;font-weight:700;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:#fff;background:rgba(11,26,107,.35)}
#brand{position:absolute;left:90px;top:110px;display:flex;align-items:center;gap:16px;z-index:50;font-family:SG;font-weight:700;font-size:34px;letter-spacing:-.02em}
"""

JS = r"""
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const expo=x=>x>=1?1:1-Math.pow(2,-10*x);
const cubic=x=>1-Math.pow(1-x,3);
const inout=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const spring=x=>x>=1?1:1-Math.exp(-6*x)*Math.cos(10*x);
const P=(t,s,d)=>C((t-s)/d);
const $=s=>[...document.querySelectorAll(s)];
function render(t){
  // parallax background
  document.getElementById('grid').style.transform=`translate(${(t*14)%120}px,${(t*22)%120}px)`;
  $('.glow').forEach((g,i)=>g.style.transform=`translate(${Math.sin(t*.35+i*2)*90}px,${Math.cos(t*.3+i)*120}px)`);
  // segments
  $('#seg>div>i').forEach((s,i)=>s.style.width=(100*C((t-SEG[i][0])/(SEG[i][1]-SEG[i][0])))+'%');
  $('.scene').forEach(sc=>{
    const s=+sc.dataset.s,e=+sc.dataset.e,on=t>=s&&t<e;sc.style.display=on?'block':'none';if(!on)return;
    const lt=t-s, out=P(t,e-.45,.45);
    sc.style.transform=`translateY(${-inout(out)*60}px) scale(${1-.04*inout(out)})`;sc.style.opacity=1-out*.6;
    sc.querySelectorAll('[data-m]').forEach(el=>{
      const [k,a,d]=el.dataset.m.split(':');const p=P(lt,+a,+(d||.7));
      if(k==='mask'){el.style.transform=`translateY(${(1-expo(p))*115}%) rotate(${(1-expo(p))*4}deg)`;}
      else if(k==='hl'){el.style.transform=`scaleX(${expo(p)})`;el.nextElementSibling.style.color=p>.35?'#0B1A6B':'#fff';}
      else if(k==='up'){el.style.transform=`translateY(${(1-expo(p))*80}px)`;el.style.opacity=cubic(p);}
      else if(k==='fade'){el.style.opacity=cubic(p);}
      else if(k==='num'){el.style.clipPath=`inset(${(1-expo(p))*100}% 0 0 0)`;}
      else if(k==='numin'){el.style.transform=`translateX(${(1-expo(p))*-260}px)`;el.style.opacity=C(p*2);}
      else if(k==='tilt'){const q=spring(p);el.style.transform=`translateY(${(1-q)*500}px) rotateX(${(1-q)*38+6*Math.sin(lt*.8)*.3}deg) rotateY(${-14*(1-q)+Math.sin(lt*.6)*3}deg) rotateZ(${(1-q)*-6}deg)`;el.style.opacity=C(p*3);}
      else if(k==='float'){el.style.transform=`translateY(${Math.sin(lt*1.2+(+a))*14}px) rotateY(${Math.sin(lt*.6+(+a))*6}deg) rotateX(8deg)`;}
      else if(k==='pop'){const q=spring(p);el.style.transform=`scale(${q})`;el.style.opacity=C(p*4);}
      else if(k==='type'){const txt=el.dataset.text;el.textContent=txt.slice(0,Math.floor(txt.length*C(p)));}
      else if(k==='dots'){const v=lt>=+a&&lt<+a+(+d);el.style.opacity=v?1:0;el.querySelectorAll('i').forEach((x,j)=>x.style.transform=`translateY(${Math.sin(lt*10-j)*6}px)`);}
      else if(k==='rowhl'){const q=expo(p);el.style.background=`rgba(255,210,63,${.28*q})`;el.style.transform=`translateX(${q*12}px)`;}
      else if(k==='strike'){el.style.transform=`scaleX(${expo(p)})`;}
      else if(k==='draw'){el.style.strokeDashoffset=(1-inout(p))*(+el.dataset.len);}
      else if(k==='press'){const q=p<.5?p*2:2-p*2;el.style.transform=`scale(${1-.08*q})`;}
      else if(k==='stamp'){const q=spring(p);el.style.transform=`rotate(-12deg) scale(${2.4-1.4*q})`;el.style.opacity=C(p*3);}
    });
    // cursor path
    sc.querySelectorAll('.cursor').forEach(cu=>{const pts=JSON.parse(cu.dataset.path);let x=pts[0][1],y=pts[0][2];
      for(let i=1;i<pts.length;i++){const p=inout(P(lt,pts[i-1][0],pts[i][0]-pts[i-1][0]));if(lt>=pts[i-1][0]){x=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*p;y=pts[i-1][2]+(pts[i][2]-pts[i-1][2])*p;}}
      cu.style.transform=`translate(${x}px,${y}px)`;cu.style.opacity=C((lt-pts[0][0])*4);});
  });
  // layered diagonal wipes
  let shown=false;
  WIPES.forEach(b=>{['#w1','#w2','#w3'].forEach((id,i)=>{const p=P(t,b-.55+i*.07,.75);if(p>0&&p<1){shown=true;
      document.querySelector(id).style.transform=`translateX(${-140+inout(p)*280}%) skewX(-14deg)`;}});});
  if(!shown)['#w1','#w2','#w3'].forEach(id=>document.querySelector(id).style.transform='translateX(-140%) skewX(-14deg)');
}
"""

KEYHOLE = ('<svg viewBox="0 0 100 100" style="width:{s}px;height:{s}px"><circle cx="50" cy="36" r="18" fill="#0B1A6B"/>'
           '<path d="M42 48 L37 84 H63 L58 48 Z" fill="#0B1A6B"/></svg>')
CURSOR = ('<svg viewBox="0 0 24 24" style="width:70px;height:70px"><path d="M4 2l15 9-6.5 1.5L16 20l-3 1.5-3.5-7.5L4 18z" '
          'fill="#fff" stroke="#0B1A6B" stroke-width="1.4" stroke-linejoin="round"/></svg>')


def lines(text_lines, t0, size, step=0.08, align="left"):
    """Masked line reveal. Mark highlight words with [[word]]."""
    out = []
    for i, ln in enumerate(text_lines):
        st = t0 + i * step
        html = ln
        if "[[" in ln:
            a, rest = ln.split("[[", 1)
            w, b = rest.split("]]", 1)
            html = f'{a}<span class="hl"><i data-m="hl:{st+.35:.2f}:.6"></i><b>{w}</b></span>{b}'
        out.append(f'<span class="line" style="text-align:{align}"><span data-m="mask:{st:.2f}:.8">{html}</span></span>')
    return f'<div class="big" style="font-size:{size}px">{"".join(out)}</div>'


def mock_chat(m, t0):
    return (f'<div class="persp"><div class="card" data-m="tilt:{t0}:1.1" style="padding:40px 40px 50px">'
            f'<div style="display:flex;align-items:center;gap:18px;padding-bottom:26px;border-bottom:2px solid #E6E9F7;margin-bottom:30px">'
            f'<div style="width:72px;height:72px;border-radius:50%;background:#1B35D6;color:#fff;font-family:SG;font-weight:700;font-size:34px;display:flex;align-items:center;justify-content:center">HR</div>'
            f'<div><div style="font-size:32px;font-weight:800">{m["from"]}</div><div class="muted" style="font-size:24px">online</div></div></div>'
            f'<div class="bubble" data-m="up:{t0+.5}:.5" style="background:#EEF1FF">{m["q"]}</div>'
            f'<div style="display:flex;justify-content:flex-end;margin-top:26px">'
            f'<div class="bubble" data-m="up:{t0+1.3}:.4" style="background:#1B35D6;color:#fff;min-height:100px">'
            f'<span data-m="dots:{t0+1.3}:.7" style="position:absolute;font-size:44px;letter-spacing:6px"><i style="display:inline-block">•</i><i style="display:inline-block">•</i><i style="display:inline-block">•</i></span>'
            f'<span data-m="type:{t0+2.0}:1.3" data-text="{m["a"]}"></span></div></div></div></div>')


def mock_offer(m, t0):
    rows = []
    for i, (k, v, neg) in enumerate(m["rows"]):
        label = neg if isinstance(neg, str) else m.get("tag", "Negotiable")
        tag = f'<span class="tag" data-m="pop:{t0+1.2+i*.35:.2f}:.6">{label}</span>' if neg else f'<span class="muted">{v}</span>'
        hl = f' data-m="rowhl:{t0+1.2+i*.35:.2f}:.5"' if neg else ""
        rows.append(f'<div class="row"{hl} style="border-radius:14px;padding-left:12px;padding-right:12px"><span>{k}</span>{tag}</div>')
    return (f'<div class="persp"><div class="card" data-m="tilt:{t0}:1.1">'
            f'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">'
            f'<div style="font-family:SG;font-weight:700;font-size:44px;letter-spacing:-.02em">{m["title"]}</div>'
            f'<div style="width:64px;height:64px;border-radius:18px;background:#FFD23F;display:flex;align-items:center;justify-content:center">{KEYHOLE.format(s=42)}</div></div>'
            f'{"".join(rows)}</div></div>')


def mock_email(m, t0):
    stamp = m.get("stamp", "WAIT")
    strike = (f'<div style="position:absolute;left:50%;top:50%;height:6px;width:110%;margin-left:-55%;background:#FF4D4D;border-radius:3px;transform-origin:left" data-m="strike:{t0+2.2}:.4"></div>'
              if stamp else "")
    stamp_html = (f'<div data-m="stamp:{t0+2.25}:.5" style="position:absolute;right:30px;top:-40px;padding:14px 30px;border:6px solid {m.get("stamp_color", "#FF4D4D")};color:{m.get("stamp_color", "#FF4D4D")};font-family:SG;font-weight:700;font-size:54px;border-radius:14px;background:rgba(255,255,255,.92)">{stamp}</div>'
                  if stamp else "")
    return (f'<div class="persp" style="position:relative"><div class="card" data-m="tilt:{t0}:1.1">'
            f'<div class="muted" style="font-size:26px">To: {m.get("to", "hr@company.com")}</div>'
            f'<div style="font-size:38px;font-weight:800;margin:14px 0 24px">{m["subject"]}</div>'
            f'<div style="font-size:34px;line-height:1.4;color:#29346f;min-height:150px"><span data-m="type:{t0+2.6}:1.2" data-text="{m["typed"]}"></span></div>'
            f'<div style="display:flex;gap:20px;margin-top:30px">'
            f'<div data-m="press:{t0+1.9}:.35" style="flex:1;text-align:center;padding:26px;border-radius:20px;background:#1B35D6;color:#fff;font-size:34px;font-weight:800;position:relative">'
            f'{m["button"]}{strike}</div>'
            f'<div style="flex:1;text-align:center;padding:26px;border-radius:20px;border:3px solid #1B35D6;font-size:34px;font-weight:800">Reply</div></div></div>'
            f'{stamp_html}'
            f'<div class="cursor" data-path=\'[[{t0+0.9},900,700],[{t0+1.8},300,470],[{t0+2.6},420,620]]\'>{CURSOR}</div></div>')


def mock_list(m, t0):
    items = "".join(
        f'<div class="row" style="justify-content:flex-start;gap:24px">'
        f'<span data-m="pop:{t0+1.1+i*.4:.2f}:.5" style="flex:none;width:52px;height:52px;border-radius:14px;background:{"#E5484D" if m.get("cross") else "#1B35D6"};color:#fff;font-weight:900;font-size:30px;display:flex;align-items:center;justify-content:center">{"✕" if m.get("cross") else "✓"}</span>'
        f'<span data-m="up:{t0+1.0+i*.4:.2f}:.5">{it}</span></div>' for i, it in enumerate(m["items"]))
    return (f'<div class="persp"><div class="card" data-m="tilt:{t0}:1.1">'
            f'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">'
            f'<div style="font-family:SG;font-weight:700;font-size:44px;letter-spacing:-.02em">{m["title"]}</div>'
            f'<div style="width:64px;height:64px;border-radius:18px;background:#FFD23F;display:flex;align-items:center;justify-content:center">{KEYHOLE.format(s=42)}</div></div>'
            f'{items}</div></div>')


MOCKS = {"chat": mock_chat, "offer": mock_offer, "email": mock_email, "list": mock_list}


def mock_events(m, t0):
    if m["type"] == "chat":
        return [(t0 + .5, "pop"), (t0 + 1.3, "pop"), (t0 + 2.0, "typing", 1.25)]
    if m["type"] == "offer":
        return [(t0 + 1.2 + i * .35, "pop") for i, r in enumerate(m["rows"]) if r[2]]
    if m["type"] == "email":
        return [(t0 + 1.95, "click"), (t0 + 2.2, "swish"), (t0 + 2.3, "thud"), (t0 + 2.6, "typing", 1.15)]
    if m["type"] == "list":
        return [(t0 + 1.1 + i * .4, "pop") for i in range(len(m["items"]))]
    return []


def build(b, r, durations=(3.8, 5.2, 5.2, 5.2, 3.8)):
    scenes, t = [], 0.0
    ev = []
    hd = durations[0]
    ev += [(.25, "swish"), (.95, "swish"), (1.3, "pop")]
    # HOOK: masked type over a floating offer card in depth
    scenes.append(f'''<div class="scene" data-s="{t}" data-e="{t+hd}">
      <div class="persp" style="position:absolute;right:-200px;top:1420px;width:760px;opacity:.5;filter:blur(4px)"><div class="card" data-m="float:1.3" style="height:520px">
        <div style="height:34px;width:60%;background:#E6E9F7;border-radius:10px;margin-bottom:30px"></div>
        <div style="height:22px;width:90%;background:#EEF1FF;border-radius:10px;margin:18px 0"></div><div style="height:22px;width:75%;background:#EEF1FF;border-radius:10px;margin:18px 0"></div>
        <div style="height:22px;width:82%;background:#EEF1FF;border-radius:10px;margin:18px 0"></div><div style="height:80px;width:100%;background:#FFD23F;border-radius:18px;margin-top:40px"></div></div></div>
      <div style="height:170px"></div><div class="kicker" data-m="up:.1:.6">{r["pillar"]}</div><div style="height:36px"></div>
      {lines(r["hook_lines"], .25, 172)}
      <div data-m="up:1.3:.7" style="margin-top:50px;font-size:40px;font-weight:600;color:#C9D2FF;max-width:700px">{r.get("hook_sub","")}</div>
    </div>''')
    wipes = [t + hd]
    seg = [[0, hd]]
    t += hd
    for i, sc in enumerate(r["scenes"]):
        d = durations[1 + i]
        t0 = t + .9
        ev += [(t + .3, "thud"), (t + .5, "swish"), (t + 1.1, "pop"), (t0, "swish"), (t + d - 1.6, "ding")]
        ev += mock_events(sc["mock"], t0)
        scenes.append(f'''<div class="scene" data-s="{t}" data-e="{t+d}">
          <div style="display:flex;align-items:flex-end;gap:30px" data-m="numin:0:.8"><div class="num">0{i+1}<span data-m="num:.3:.9">0{i+1}</span></div>
            <div class="kicker" style="padding-bottom:30px" data-m="fade:.6:.5">{r.get("step_label", "Tip")} {i+1} of {len(r["scenes"])}</div></div>
          <div style="height:40px"></div>
          {lines(sc["h_lines"], .45, 96)}
          <div style="height:70px"></div>
          <div style="zoom:1.1">{MOCKS[sc["mock"]["type"]](sc["mock"], .9)}</div>
          <div data-m="up:{d-1.6:.2f}:.6" style="margin-top:56px;font-size:42px;font-weight:600;line-height:1.3;color:#fff;display:flex;gap:18px;align-items:flex-start">
            <span style="flex:none;margin-top:8px;width:44px;height:44px;border-radius:12px;background:#FFD23F;color:#0B1A6B;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:30px">✓</span><span>{sc["fix"]}</span></div>
        </div>''')
        seg.append([t, t + d])
        t += d
        wipes.append(t)
    ev += [(w - .55, "whoosh") for w in wipes]
    od = durations[-1]
    seg[-1][1] = t
    scenes.append(f'''<div class="scene" data-s="{t}" data-e="{t+od+.5}" style="display:none;flex-direction:column;justify-content:center;align-items:center;text-align:center">
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%">
      <div data-m="pop:.1:.9" style="width:220px;height:220px;border-radius:60px;background:#FFD23F;display:flex;align-items:center;justify-content:center;box-shadow:0 40px 80px rgba(3,8,50,.5)">{KEYHOLE.format(s=150)}</div>
      <div style="height:50px"></div>
      {lines(["The HR [[Insider]]"], .45, 120, align="center")}
      <div data-m="up:.9:.6" style="margin-top:26px;font-size:40px;font-weight:600;color:#C9D2FF">How the corporate world really works</div>
      <div style="height:70px"></div>
      <div data-m="up:1.3:.6" style="display:flex;gap:24px">
        <div style="padding:26px 36px;border-radius:22px;background:#fff;color:#0B1A6B;font-size:36px;font-weight:800">▶ YouTube @fluentin15</div>
        <div style="padding:26px 36px;border-radius:22px;border:3px solid #fff;font-size:36px;font-weight:800">Follow {b["handle"]}</div></div>
      </div></div>''')
    ev += [(t + .15, "thud"), (t + .8, "swish"), (t + 1.35, "pop"), (t + 1.5, "ding")]
    total = t + od
    return scenes, wipes, seg, total, ev


def shell(w, h, inner, seg_n=0, wipes=(), segs=(), brand=True):
    css = CSS.replace("FONTS", str(FONTS)).replace("width:1080px;height:1920px", f"width:{w}px;height:{h}px")
    js = JS.replace("WIPES", json.dumps(list(wipes))).replace("SEG", json.dumps(list(segs)))
    br = (f'<div id="brand"><div style="width:58px;height:58px;border-radius:16px;background:#FFD23F;display:flex;align-items:center;justify-content:center">{KEYHOLE.format(s=38)}</div>'
          f'The HR <span style="color:#FFD23F">Insider</span></div><div id="ai">Made with AI</div>') if brand else ""
    return (f'<html><head><meta charset="utf-8"><style>{css}</style></head><body><div id="stage">'
            f'<div id="grid"></div><div class="glow" style="left:-200px;top:200px;width:700px;height:700px;background:rgba(255,210,63,.22)"></div>'
            f'<div class="glow" style="right:-260px;top:{int(h*.55)}px;width:800px;height:800px;background:rgba(80,120,255,.45)"></div>'
            f'{br}<div id="seg">{"".join("<div><i></i></div>" for _ in range(seg_n))}</div>{inner}'
            f'<div class="wipe" id="w1" style="background:#FFD23F"></div><div class="wipe" id="w2" style="background:#fff"></div><div class="wipe" id="w3" style="background:#0B1A6B"></div>'
            f'</div><script>function setup(){{}}{js}</script></body></html>')


def story_html(b, s):
    total = 8.0
    t0 = 1.6
    opts = "".join(
        f'<div class="card" data-m="up:{t0+.3+i*.2:.2f}:.5" style="padding:46px;text-align:center;font-size:52px;font-weight:800;margin-top:30px">{o}</div>'
        for i, o in enumerate(s["options"]))
    inner = (f'<div class="scene" data-s="0" data-e="{total+1}" style="padding-top:420px">'
             f'<div class="kicker" data-m="up:.1:.6">{s["kicker"]}</div><div style="height:34px"></div>'
             f'{lines(s["q_lines"], .25, 118)}<div style="height:50px"></div>{opts}'
             f'<div data-m="fade:{t0+1.2}:.6" style="margin-top:30px;font-size:40px;font-weight:600;color:#C9D2FF;text-align:center">Reply to this story and tell us</div>'
             f'<div data-m="up:{t0+1.6}:.6" style="position:absolute;left:90px;right:90px;bottom:300px;padding:30px;border-radius:24px;background:#FFD23F;color:#0B1A6B;text-align:center;font-size:38px;font-weight:800">▶ {s["cta"]}</div></div>')
    ev = [(.25, "swish"), (.9, "swish"), (t0 + .3, "pop"), (t0 + .5, "pop"), (t0 + 1.6, "ding")]
    return shell(1080, 1920, inner), total, ev


def still(w, h, inner):
    """Static image page: same design system, every animation settled."""
    return shell(w, h, f'<div class="scene" data-s="0" data-e="999" style="padding:0">{inner}</div>')


def post_html(b, p):
    inner = (f'<div style="position:absolute;inset:0;padding:230px 90px 80px;display:flex;flex-direction:column">'
             f'<div class="kicker">{p["pillar"]}</div><div style="height:30px"></div>{lines(p["title_lines"], 0, 100)}'
             f'<div style="margin-top:30px;font-size:40px;font-weight:600;color:#C9D2FF;max-width:880px">{p["sub"]}</div>'
             f'<div style="margin-top:auto;padding-top:40px;zoom:.86">{MOCKS[p["mock"]["type"]](p["mock"], 0)}</div>'
             f'<div style="display:flex;justify-content:space-between;margin-top:40px;font-size:26px;font-weight:600;color:#C9D2FF"><span>{b["handle"]}</span><span>▶ YouTube @fluentin15 · f The HR Insider</span></div></div>')
    return still(1080, 1350, inner)


def carousel_pages(b, k):
    n = len(k["slides"]) + 2
    pages = []
    pages.append(still(1080, 1350, f'<div style="position:absolute;inset:0;padding:260px 90px 90px;display:flex;flex-direction:column">'
        f'<div class="kicker">{k["pillar"]}</div><div style="height:30px"></div>{lines(k["title_lines"], 0, 124)}'
        f'<div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding:30px 38px;border-radius:24px;background:#FFD23F;color:#0B1A6B;font-size:38px;font-weight:800"><span>Swipe to read</span><span>→</span></div></div>'))
    for i, sl in enumerate(k["slides"]):
        pages.append(still(1080, 1350, f'<div style="position:absolute;inset:0;padding:240px 90px 90px;display:flex;flex-direction:column">'
            f'<div class="num" style="font-size:280px">0{i+1}<span style="clip-path:inset(0 0 0 0)">0{i+1}</span></div><div style="height:60px"></div>'
            f'{lines(sl["h_lines"], 0, 104)}<div style="margin-top:44px;font-size:52px;font-weight:500;line-height:1.35;color:#DDE3FF;max-width:880px">{sl["b"]}</div>'
            f'<div style="margin-top:auto;display:flex;justify-content:space-between;font-size:28px;font-weight:600;color:#C9D2FF"><span>{b["handle"]}</span><span>{i+2} / {n}</span></div></div>'))
    pages.append(still(1080, 1350, f'<div style="position:absolute;inset:0;padding:240px 90px 90px;display:flex;flex-direction:column;justify-content:center">'
        f'<div style="width:170px;height:170px;border-radius:46px;background:#FFD23F;display:flex;align-items:center;justify-content:center">{KEYHOLE.format(s=116)}</div><div style="height:50px"></div>'
        f'{lines(["Want the full", "[[breakdown]]?"], 0, 116)}<div style="height:50px"></div>'
        f'<div class="card" style="padding:32px 38px;font-size:40px;font-weight:800">▶ Watch on YouTube: @fluentin15</div><div style="height:22px"></div>'
        f'<div style="padding:32px 38px;border-radius:34px;border:3px solid #fff;font-size:40px;font-weight:800">Follow {b["handle"]} for daily HR tips</div></div>'))
    return pages


def reel_html(b, r):
    scenes, wipes, seg, total, ev = build(b, r)
    css = CSS.replace("FONTS", str(FONTS))
    js = JS.replace("WIPES", json.dumps(wipes)).replace("SEG", json.dumps(seg))
    html = (f'<html><head><meta charset="utf-8"><style>{css}</style></head><body><div id="stage">'
            f'<div id="grid"></div><div class="glow" style="left:-200px;top:200px;width:700px;height:700px;background:rgba(255,210,63,.22)"></div>'
            f'<div class="glow" style="right:-260px;top:1100px;width:800px;height:800px;background:rgba(80,120,255,.45)"></div>'
            f'<div id="brand"><div style="width:58px;height:58px;border-radius:16px;background:#FFD23F;display:flex;align-items:center;justify-content:center">{KEYHOLE.format(s=38)}</div>The HR <span style="color:#FFD23F">Insider</span></div><div id="ai">Made with AI</div>'
            f'<div id="seg">{"".join("<div><i></i></div>" for _ in seg)}</div>'
            f'{"".join(scenes)}'
            f'<div class="wipe" id="w1" style="background:#FFD23F"></div><div class="wipe" id="w2" style="background:#fff"></div><div class="wipe" id="w3" style="background:#0B1A6B"></div>'
            f'</div><script>function setup(){{}}{js}</script></body></html>')
    return html, total, ev
