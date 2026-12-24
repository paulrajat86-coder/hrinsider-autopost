// "Chicha ka AI Cafe" feed images for ai.with.rajat: the Irani cafe from the reel, a robot customer, a big Hyderabadi word on top and the prompt on Chicha's bill.
import * as K from './kit.js'; import * as M from './ember.js'; import { iraniCafe } from '../chai/iranicafe.js';
export const { THREE, W, H, g2: x } = K, { E, put, big, body, box, glow, gloss } = M, PI = Math.PI;
export const V = (a, b, c) => new THREE.Vector3(a, b, c), at = (o, a, b, c, rx = 0, ry = 0, rz = 0) => { o.position.set(a, b, c); o.rotation.set(rx, ry, rz); return o; }, grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
export const mesh = (geo, col, o) => { const m = new THREE.Mesh(geo, gloss(col, { envMapIntensity: 0, roughness: .5, ...o })); m.castShadow = m.receiveShadow = true; return m; }, lit = c => new THREE.MeshBasicMaterial({ color: c });
const markImg = new Image(); markImg.src = 'assets/mark.png'; await markImg.decode();
export const TABLE = [.5, .93, .62];

// a person's body with a screen for a face. mood: ok, shock, think, happy, shy
export function robot(cafe, mood = 'ok') {
  const g = cafe.person({ shirt: '#F4EADB', skin: '#FFB04A', sit: 1 }), h = g.userData.head; h.children.forEach(c => { c.visible = false; });
  h.add(at(box(.56, .46, .4, '#FFF3E2', .12), 0, .02, 0), at(box(.45, .33, .05, '#17131A', .08), 0, .01, .2), at(mesh(new THREE.CylinderGeometry(.015, .015, .16, 10), '#C98A2C'), 0, .31, 0), at(new THREE.Mesh(new THREE.SphereGeometry(.05, 18, 12), lit('#FFC94A')), 0, .41, 0), at(glow(.5, '#FFB43A', .6), 0, .41, .05), ...[-1, 1].map(s => at(mesh(new THREE.CylinderGeometry(.07, .07, .07, 24), '#FFB04A'), s * .3, .02, 0, 0, 0, PI / 2)));
  const f = K.canvasTex(450, 330, c => { c.strokeStyle = c.fillStyle = mood === 'shy' ? '#FF8A8A' : '#FFC25A'; c.lineWidth = 22; c.lineCap = 'round'; const eye = (X, k) => { c.beginPath(); if (k === 'o') { c.arc(X, 130, 44, 0, 7); c.stroke(); } else if (k === '^') { c.arc(X, 150, 42, PI * 1.1, PI * 1.9); c.stroke(); } else if (k === 'x') { c.moveTo(X - 34, 100); c.lineTo(X + 34, 132); c.lineTo(X - 34, 164); X > 225 && (c.beginPath(), c.moveTo(X + 34, 100), c.lineTo(X - 34, 132), c.lineTo(X + 34, 164)); c.stroke(); } else { c.roundRect(X - 26, 84, 52, 92, 26); c.fill(); } };
    const k = { ok: '|', shock: 'o', think: '|', happy: '^', shy: 'x' }[mood]; eye(130, k); eye(320, mood === 'think' ? '^' : k); c.beginPath(); if (mood === 'shock') { c.ellipse(225, 240, 26, 32, 0, 0, 7); c.fill(); } else if (mood === 'shy') { c.moveTo(165, 245); c.quadraticCurveTo(195, 220, 225, 245); c.quadraticCurveTo(255, 270, 285, 245); c.stroke(); } else if (mood === 'think') { c.moveTo(190, 245); c.lineTo(260, 240); c.stroke(); } else { c.arc(225, 205, 52, .2 * PI, .8 * PI); c.stroke(); } });
  h.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.42, .31), new THREE.MeshBasicMaterial({ map: f, transparent: true })), 0, .01, .23)); if (mood === 'shy') h.add(at(glow(.75, '#FF3B3B', .28), 0, -.02, .24)); return g;
}
export const sheet = (w, h, draw, px = 500) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: K.canvasTex(w * px, h * px, draw), roughness: .8, side: 2, transparent: true })); m.castShadow = true; return m; };

// draw the cafe. pose(api) runs after the cafe's own update, so it can move hands, heads and props
export function scene({ mood = 'ok', guest = 'robot', st = {}, cam = [[.5, 2.0, 8.6], [.02, 1.36, 0]], fov = 30, pose, clear = false, clock = false }) {
  const cafe = iraniCafe(), [chicha, you] = cafe.people, bot = guest === 'robot' ? robot(cafe, mood) : null, s = cafe.scene, c = new THREE.PerspectiveCamera(fov, W / H, .1, 60); if (bot) { you.visible = false; at(bot, .5, -.2, -.3); s.add(bot); }
  cafe.update(1.2, { rent: 1, bill: 0, night: .3, ...st }, c, { render() {} });
  for (const o of s.children) { const p = o.position; if (Math.abs(p.x + .35) < .01 && Math.abs(p.y - 2.34) < .01) o.visible = false; if (!clock && Math.abs(p.x - 1.72) < .01 && Math.abs(p.y - 2.22) < .01) o.visible = false; if (clear && p.y > .9 && p.y < 1.4 && Math.hypot(p.x - .5, p.z - .62) < .75) o.visible = false; }
  const key = new THREE.PointLight('#FFE6CC', 9, 7, 1.3); key.position.set(-.1, 2.3, 3.3); s.add(key);
  const say = (g, w = .9, h = 1) => { g.userData.mouth.scale.set(w, h, .4); }; pose?.({ s, chicha, bot: bot || you, say, add: (o, ...p) => { if (p.length) at(o, ...p); s.add(o); return o; } });
  c.position.set(...cam[0]); c.lookAt(...cam[1]); K.renderer.render(s, c); x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0);
}
export function shade(y0, y1, a = .97, rgb = '24,10,24') { const g = x.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(y0 / y1, `rgba(${rgb},${a * .93})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, W, y1); }
export function foot(y, a = .9) { const g = x.createLinearGradient(0, y, 0, H); g.addColorStop(0, 'rgba(24,10,24,0)'); g.addColorStop(1, `rgba(24,10,24,${a})`); x.fillStyle = g; x.fillRect(0, y, W, H - y); }
export function header(page) {
  x.save(); x.beginPath(); x.arc(100, 84, 36, 0, 7); x.clip(); x.drawImage(markImg, 64, 48, 72, 72); x.restore(); x.strokeStyle = '#FFC46B'; x.lineWidth = 3; x.beginPath(); x.arc(100, 84, 37, 0, 7); x.stroke();
  x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = E.white; x.font = big(31, 700); x.fillText('ai.with.rajat', 156, 86); if (page) { x.textAlign = 'right'; x.font = big(31, 700); x.fillStyle = '#FFC46B'; x.fillText(page, W - 64, 86); }
}
export function title(s, y, px, col = E.ember, max = 950) { x.save(); x.shadowColor = '#FF5A20'; x.shadowBlur = col === E.ember ? 38 : 0; put(x, s, W / 2, y, px, col, max, (p) => big(p, 900)); x.restore(); }
export function wrap(s, px, max, wt = 700) { x.font = body(px, wt); const L = ['']; for (const w of s.split(' ')) { const t = L.at(-1) ? L.at(-1) + ' ' + w : w; if (x.measureText(t).width > max) L.push(w); else L[L.length - 1] = t; } return L; }
// Chicha's paper bill. [[words]] in the text are marked with orange
export function bill({ text, y1 = 1296, px = 42, no, rot = -.012, w = 936, head = 'CHICHA KA AI CAFE', foot: ft }) {
  const LH = px * 1.42, parts = text.split(/(\[\[.*?\]\])/).filter(Boolean).flatMap(p => { const k = p.startsWith('[['), q = k ? p.slice(2, -2) : p; return q.split(' ').filter(Boolean).map(s => ({ s, k })); });
  x.font = body(px, 700); const sp = px * .27, L = [[]]; let X = 0; for (const p of parts) { p.l = x.measureText(p.s).width; if (X + p.l > w - 110) { L.push([]); X = 0; } p.x = X; L.at(-1).push(p); X += p.l + sp; }
  const h = 96 + L.length * LH + 34 + (ft ? 62 : 0), y = y1 - h; x.save(); x.translate(W / 2, y + h / 2); x.rotate(rot); x.translate(-w / 2, -h / 2);
  x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 44; x.shadowOffsetY = 14; x.fillStyle = '#FFFBF0'; x.beginPath(); x.moveTo(0, 0); const n = 36, z = w / n; for (let i = 0; i < n; i++) { x.lineTo(i * z + z / 2, -12); x.lineTo((i + 1) * z, 0); } x.lineTo(w, h); for (let i = n; i > 0; i--) { x.lineTo(i * z - z / 2, h + 12); x.lineTo((i - 1) * z, h); } x.closePath(); x.fill(); x.restore();
  x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = big(25, 800); x.fillStyle = '#A8321A'; x.fillText(head, 55, 44); if (no) { x.textAlign = 'right'; x.font = big(25, 700); x.fillStyle = '#7A6A58'; x.fillText(no, w - 55, 44); } x.strokeStyle = '#C9B79C'; x.lineWidth = 3; x.setLineDash([10, 8]); const dash = Y => { x.beginPath(); x.moveTo(55, Y); x.lineTo(w - 55, Y); x.stroke(); }; dash(76);
  L.forEach((l, i) => { const Y = 96 + LH * (i + .5) + 4; l.forEach((p, j) => { if (p.k) { const nx = l[j + 1]; x.fillStyle = '#FFD27A'; x.fillRect(p.x + 50, Y - px * .62, p.l + (nx?.k ? sp + 6 : 10), px * 1.2); } }); x.font = body(px, 700); x.textAlign = 'left'; x.fillStyle = '#1D1512'; l.forEach(p => x.fillText(p.s, p.x + 55, Y + 2)); });
  if (ft) { dash(h - 72); x.font = body(30, 700); x.fillStyle = '#7A4A2A'; x.textAlign = 'center'; x.fillText(ft, w / 2, h - 34); } x.setLineDash([]); x.restore(); return y;
}
export function bubble(s, X, Y, px, tailX, tailY, bg = '#FFFFFF', fg = '#1D1512') { x.font = big(px, 800); const l = s.split('|'), w = Math.max(...l.map(q => x.measureText(q).width)) + 56, h = l.length * px * 1.32 + 36; x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 20; x.fillStyle = bg; x.beginPath(); x.moveTo(X - 24, Y); x.lineTo(X + 24, Y); x.lineTo(tailX, tailY); x.fill(); x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, 28); x.fill(); x.restore(); l.forEach((q, i) => put(x, q, X, Y + (i - (l.length - 1) / 2) * px * 1.32, px, fg)); }
// big-type paper card, made to be read on a phone (1080 px is about 390 px wide there). [[words]] are marked. logo: { img, text } adds a source row
export function card(text, { y1 = 1290, px = 64, w = 948, logo, note, tag, col = '#C23A10' } = {}) {
  const LH = px * 1.36, pad = 52, sp = px * .26, words = text.split(/(\[\[.*?\]\])/).filter(Boolean).flatMap(p => { const k = p.startsWith('[['); return (k ? p.slice(2, -2) : p).split(' ').filter(Boolean).map(s => ({ s, k })); }); x.font = body(px, 800);
  const L = [[]]; let X = 0; for (const p of words) { p.l = x.measureText(p.s).width; if (X + p.l > w - pad * 2) { L.push([]); X = 0; } p.x = X; L.at(-1).push(p); X += p.l + sp; }
  const h = L.length * LH + 72 + (logo ? 132 : note ? 92 : 0) + (tag ? 26 : 0), T0 = tag ? 62 : 36, y = y1 - h; x.save(); x.translate(W / 2 - w / 2, y); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 44; x.shadowOffsetY = 14; x.fillStyle = '#FFFBF0'; x.beginPath(); x.roundRect(0, 0, w, h, 34); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = col; x.beginPath(); x.roundRect(0, 0, 20, h, [34, 0, 0, 34]); x.fill();
  x.textBaseline = 'middle'; x.textAlign = 'left'; L.forEach((l, i) => { const Y = T0 + LH * (i + .5); l.forEach((p, j) => { if (p.k) { x.fillStyle = '#FFC94A'; x.fillRect(p.x + pad - 8, Y - px * .62, p.l + (l[j + 1]?.k ? sp + 10 : 16), px * 1.2); } }); x.font = body(px, 800); x.fillStyle = '#1D1512'; l.forEach(p => x.fillText(p.s, p.x + pad, Y + 2)); });
  if (logo) { const Y = h - 132, k = 104, lw = k * logo.img.width / logo.img.height; x.fillStyle = '#E6D9C2'; x.fillRect(pad, Y - 2, w - pad * 2, 4); x.font = body(46, 700); x.fillStyle = '#5A4A3A'; x.fillText(logo.text, pad, Y + 68); const lx = pad + x.measureText(logo.text).width + 26; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(lx - 10, Y + 9, lw + 20, k + 10, 14); x.fill(); x.drawImage(logo.img, lx, Y + 14, lw, k); }
  if (note) { x.fillStyle = '#E6D9C2'; x.fillRect(pad, h - 94, w - pad * 2, 4); put(x, note, pad, h - 46, 46, col, w - pad * 2, p => body(p, 800), 'left'); }
  if (tag) { x.font = big(38, 900); const l = x.measureText(tag).width; x.fillStyle = col; x.beginPath(); x.roundRect(pad - 12, -38, l + 56, 76, 38); x.fill(); put(x, tag, pad + 16, 2, 38, '#fff', 1e9, p => big(p, 900), 'left'); }
  x.restore(); return y;
}
// numbered summary: rows of [name, meaning], big enough for a phone
export function list(rows, { y = 290, step = 138, col = '#C23A10' } = {}) {
  const w = 948, X = 66, h = rows.length * step + 36; x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 44; x.fillStyle = '#FFFBF0'; x.beginPath(); x.roundRect(X, y, w, h, 34); x.fill(); x.restore();
  rows.forEach(([a, b], i) => { const Y = y + 18 + step * (i + .5); x.fillStyle = col; x.beginPath(); x.arc(X + 84, Y, 42, 0, 7); x.fill(); put(x, String(i + 1), X + 84, Y + 2, 44, '#FFFBF0'); put(x, a, X + 156, Y - 29, 48, '#C23A10', 750, p => big(p, 900), 'left'); put(x, b, X + 156, Y + 30, 50, '#1D1512', 750, p => body(p, 800), 'left'); if (i < rows.length - 1) { x.fillStyle = '#E6D9C2'; x.fillRect(X + 40, Y + step / 2 - 2, w - 80, 4); } });
}
