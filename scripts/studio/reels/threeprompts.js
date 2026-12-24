// "3 prompts made this reel": a chai stall scene (chai/stall.js) shown finished, rewound to nothing, then rebuilt prompt by prompt.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as M from '../lib/ember.js'; import { chaiStall } from '../chai/stall.js';
const { W, H, g2: x, clamp, lerp, prog, inOut, outBack, outCubic } = K, { w, bump, shake } = R, { E, put, big, body, mark } = M, PI = Math.PI;
const cues = [], hit = (t, k, d) => cues.push([t, k, d]), stall = chaiStall(), total = window.T?.total || 1;
const MD = await fetch('chai/prompts.md').then(r => r.text()), PROMPT = MD.split('**Prompt').slice(1).map(s => s.split('**')[1].trim()), CODE = (await fetch('chai/stall.js').then(r => r.text())).split('\n').filter(l => l.trim().length > 8);

// ---- when things happen, from the spoken words ----
const RW = w(2, 1) - .1, P1 = w(3) - .12, B0 = w(3, 3), B1 = w(3, 11) + 1.1, P2 = w(4) - .12, NI = w(4, 5) - .06, BU = w(4, 6), RA = w(4, 8) - .05, WE = w(4, 10), P3 = w(5) - .12, PO = w(5, 5) - .3, AU = w(5, 11) - .1, WAIT = w(6, 1) - .02, SP = w(7) - .1, CO = w(8) - .12, FO = w(8, 8) - .08;
const autoAt = (t, a, from = -6.4, v = 4.6) => from + Math.max(0, t - a) * v;
function state(t) {
  if (t < RW) return { life: 2.0 + t, autoX: autoAt(t, 0, -2.3, 3.4) };
  if (t < P1) { const k = prog(t, RW, P1 - RW - .12), a = inOut(prog(k, 0, .34)), b = prog(k, .28, .3), c = prog(k, .5, .5); return { life: Math.max(0, lerp(2 + RW, 0, a)), autoX: lerp(8, -9, prog(k, 0, .3)), night: 1 - b, build: 1 - c }; }
  if (t < P2) return { night: 0, build: prog(t, B0, B1 - B0) };
  if (t < P3) return { night: prog(t, NI, .55), bulb: prog(t, BU, .55), rain: prog(t, RA, .4), wetK: prog(t, WE, .5) };
  if (t < CO) return { life: Math.max(0, t - PO), autoX: autoAt(t, AU) };
  return { life: t - CO + 1.6, autoX: autoAt(t, FO + .1, -6.6, 4.4) };
}
// ---- shots: [start, angle from, to, distance from, to, look x, look y, height] ----
const SH = [[0, .5, .1, 12.6, 11.4, .1, 1.95, 3.5], [w(1) - .05, -.35, .1, 6, 5, .35, 1.35, 2.2], [w(1, 2) - .05, .62, .3, 8.2, 7.4, .2, .9, 1.1], [w(1, 5) - .05, -.45, .1, 13.4, 12.6, 0, 1.9, 4], [RW, .1, -2 * PI + .3, 13, 13.4, 0, 2.1, 4],
  [P1, .55, -.2, 14.2, 13.4, 0, 2.55, 4.6], [w(3, 9) - .05, -.55, .25, 11.8, 12.6, 0, 2.4, 3.2], [P2, .35, .12, 13.4, 12.6, 0, 2.4, 4], [BU - .04, -.5, -.15, 7.6, 7, 0, 2.75, 1.9], [RA, .42, .2, 13.4, 12.6, 0, 2.4, 4], [WE + .02, -.55, -.2, 9.2, 8.4, 0, 1.55, 1.5],
  [P3, -.25, .3, 13.2, 12.6, 0, 2.4, 4], [PO + .1, .35, .05, 6.4, 5.4, .3, 1.95, 2.1], [w(5, 8), -.5, -.3, 4.2, 3.6, .5, 1.7, 1.9], [AU, .5, .05, 12.4, 11.4, .2, 2.2, 2.4], [WAIT, .05, -.05, 12, 12.4, 0, 2.1, 3.5], [CO, -.5, -.1, 13, 12.4, 0, 3, 3.4], [FO, .5, .15, 13.2, 12.4, 0, 3.25, 3.4]];
function shot(t) {
  const i = SH.findLastIndex(s => t >= s[0]), s = SH[i], q = (SH[i + 1]?.[0] ?? total) - s[0], k = i === 4 ? inOut(prog(t, s[0], q)) : outCubic(prog(t, s[0], q)) * .6 + prog(t, s[0], q) * .4, a = lerp(s[1], s[2], k), d = lerp(s[3], s[4], k), j = shake(t, w(0) + .02, .12) + shake(t, NI, .1) + shake(t, WAIT, .2);
  K.camera.position.set(s[5] + Math.sin(a) * d, s[7] + j, Math.cos(a) * d); K.camera.up.set(0, 1, 0); K.camera.lookAt(s[5], s[6] + j * .5, 0); return t - s[0];
}
SH.slice(1).forEach((s, i) => { if (![4, 15].includes(i + 1)) hit(s[0] - .06, i % 2 ? 'whoosh' : 'swipe'); });

// ---- stills for the "one job per prompt" rows ----
const thumb = (st, a, d, ly) => { K.camera.position.set(Math.sin(a) * d, 3.4, Math.cos(a) * d); K.camera.up.set(0, 1, 0); K.camera.lookAt(0, ly, 0); stall.update(3.3, st, K.camera, K.renderer); const c = document.createElement('canvas'); c.width = 940; c.height = 330; c.getContext('2d').drawImage(K.renderer.domElement, 0, 770, W, 380, 160, 0, 940, 330); return c; };
const TH = [thumb({ night: 0 }, -.3, 15, 1.75), thumb({}, -.3, 15, 1.75), thumb({ life: 2.7, autoX: 1.6 }, -.3, 15, 1.5)];

// ---- 2D pieces ----
const rr = (X, Y, w_, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(X, Y, w_, h, r); x.fill(); };
const stamp = (t, a, d, fn, X, Y, rot = 0, from = 1.7) => { const k = prog(t, a, .16); if (k <= 0 || t > a + d) return; const o = prog(t, a + d - .1, .1); x.save(); x.globalAlpha = Math.min(1, k * 2) * (1 - o); x.translate(X, Y); x.rotate(rot); x.scale(...[lerp(from, 1, outBack(k, 1.6))].flatMap(q => [q, q])); fn(); x.restore(); };
const pill = (s, px, bg, fg, strike) => { x.font = big(px, 800); const l = x.measureText(s).width; rr(-l / 2 - 44, -px * .85, l + 88, px * 1.7, 30, bg); put(x, s, 0, 0, px, fg); if (strike > 0) { x.fillStyle = E.ember; x.fillRect(-l / 2 - 20, -9, (l + 40) * strike, 18); } };
// words that light up on the card as they happen: [regex, time]
const KEY = [[['counter', .16], ['striped awning', .24], ['CHAI sign', .32], ['stove and kettle', .42], ['biscuit jars', .52], ['glasses', .6], ['chaiwala', .68], ['stools', .76], ['street lamp', .86]].map(([s, k]) => [s, lerp(B0, B1, k)]), [['night', NI], ['real colour', NI + .15], ['warm bulbs', BU], ['glowing sign', BU + .3], ['thin rain', RA], ['wet road', WE]], [['Pour chai', PO + .25], ['steam', w(5, 9)], ['auto rickshaw', AU + .15], ['Circle the camera', P3 + .9]]];
const PX = 41, LH = 56, CW = 900, LAY = PROMPT.map((p, n) => { x.font = body(PX, 600); const keys = KEY[n].map(([s, a]) => ({ i: p.indexOf(s), e: p.indexOf(s) + s.length, a })), L = [[]]; let X = 0, i = 0; for (const wd of p.split(' ')) { const l = x.measureText(wd).width; if (X + l > CW) { L.push([]); X = 0; } L.at(-1).push({ s: wd, X, l, i, key: keys.find(k => k.i <= i && i < k.e) }); X += l + 11; i += wd.length + 1; } return { L, n: p.length }; });
function card(t, n, a, b) {
  const k = prog(t, a, .25), o = prog(t, b - .16, .16); if (k <= 0 || o >= 1) return; const { L, n: len } = LAY[n], h = 118 + L.length * LH + 22, y = 196 - (1 - outBack(k, 1.2)) * 420 - o * 640, typed = len * prog(t, a + .2, 1.25);
  x.save(); x.shadowColor = 'rgba(20,8,4,.35)'; x.shadowBlur = 50; x.shadowOffsetY = 18; rr(50, y, 980, h, 44, E.bone); x.restore(); rr(90, y + 32, 262, 62, 31, E.ember); put(x, `PROMPT ${n + 1}`, 221, y + 63, 33, E.white); put(x, ['SHAPE', 'MOOD', 'MOVEMENT'][n], 990, y + 63, 33, E.ink, 500, big, 'right');
  x.textAlign = 'left'; x.textBaseline = 'middle'; let cx = 90, cy = y + 146;
  L.forEach((ln, r) => ln.forEach(d => { if (d.i >= typed) return; const s = d.s.slice(0, Math.ceil(typed - d.i)), Y = y + 146 + r * LH, on = d.key ? prog(t, d.key.a, .12) : 0; if (on) { x.fillStyle = '#FFC9B0'; x.fillRect(90 + d.X - 6, Y - 25, (d.l + 12) * on, 50); } x.font = body(PX, on ? 700 : 600); x.fillStyle = on ? E.deep : E.ink; x.fillText(s, 90 + d.X, Y, d.l + 1); cx = 90 + d.X + x.measureText(s).width; cy = Y; }));
  if (typed < len || t % .5 < .28) rr(cx + 6, cy - 23, 7, 46, 3, E.ember);
}
[[P1, 0], [P2, 1], [P3, 2]].forEach(([a, n]) => { hit(a, 'plop'); hit(a + .2, 'keys', 1.25); });
hit(.02, 'boom'); hit(.12, 'horn'); hit(.0, 'putt', 2.2); hit(w(1, 1), 'thud'); hit(w(1, 3), 'thud'); hit(w(1, 6) - .1, 'power'); hit(RW, 'rewind', P1 - RW - .1);
for (let i = 0; i < stall.N; i++) hit(lerp(B0, B1, (i + 1.7) / (stall.N + 3)), i % 3 ? 'thud' : 'plop'); hit(NI, 'boom'); for (let i = 0; i < 7; i++) hit(BU + i * .066, 'click'); hit(BU + .25, 'ding'); hit(0, 'rain', RW); hit(RA, 'rain', WAIT - RA); hit(WE, 'power'); hit(PO + .35, 'pour', 1.3); hit(w(5, 9), 'steam'); hit(AU + .25, 'horn'); hit(AU, 'putt', 2.1);
hit(WAIT, 'scratch'); hit(w(6, 8), 'fail'); [0, 1, 2].forEach(i => { hit(w(7, i), 'boom'); }); hit(w(7, 4), 'correct'); hit(CO, 'rain', total - CO); hit(w(8, 1) - .05, 'keys', .45); hit(w(8, 3), 'pop'); hit(FO, 'boom'); hit(w(8, 12), 'ding'); hit(FO + .5, 'horn');
export { cues_ as cues }; const cues_ = { ev: cues, S: [] };

function rewindFx(t) { const k = prog(t, RW, .1) * (1 - prog(t, P1 - .2, .15)); if (k <= 0) return; const r = K.rng(Math.floor(t * 30) + 5); x.save(); for (let i = 0; i < 7; i++) { const y = ((r() * H + t * 900) % H), h = 14 + r() * 90, dx = (r() - .5) * 90 * k; x.drawImage(K.out, 0, y, W, h, dx, y, W, h); } x.globalAlpha = .13 * k; x.fillStyle = '#000'; for (let y = 0; y < H; y += 8) x.fillRect(0, y, W, 3); x.globalAlpha = .5 * k; x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) x.fillRect(r() * W, r() * H, 30 + r() * 160, 3); x.restore();
  stamp(t, RW, P1 - RW - .1, () => { rr(-330, -80, 660, 160, 40, E.ember); x.fillStyle = E.white; const b = 6 * Math.sin(t * 20); for (const X of [-270 - b, -205 - b]) { x.beginPath(); x.moveTo(X + 62, -38); x.lineTo(X, 0); x.lineTo(X + 62, 38); x.fill(); } put(x, 'REWIND', 75, 0, 74, E.white, 400); }, W / 2, 330); }
const MINI = [[E.ember, 'SHAPE'], ['#FFB03A', 'MOOD'], ['#FF9A76', 'MOVEMENT']];
function wait(t) {
  const k = prog(t, WAIT, .12) * (1 - prog(t, CO - .12, .12)); if (k <= 0) return; x.save(); x.globalAlpha = .8 * k; x.fillStyle = '#0B0608'; x.fillRect(0, 0, W, H); x.restore(); stamp(t, WAIT, w(6, 2) - WAIT + .1, () => put(x, 'BUT WAIT', 0, 0, 190, E.ember, 980), W / 2, 840, -.05, 2.4);
  const c0 = w(6, 2) + .05, q = prog(t, c0, .22); if (q > 0 && t < SP + .15) { const o = prog(t, SP, .15), sh = shake(t, w(6, 8), 26); x.save(); x.globalAlpha = 1 - o; x.translate(W / 2 + sh, 830 + (1 - outBack(q, 1.3)) * 900); x.rotate(-.03 + sh * .001); rr(-470, -420, 940, 840, 50, E.bone); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = E.ink; x.font = body(34, 600); const all = PROMPT.join(' ').split(' '); let X = -420, Y = -360; const typed = all.length * prog(t, c0 + .05, .9); all.forEach((s, i) => { const l = x.measureText(s).width; if (X + l > 420) { X = -420; Y += 52; } if (i < typed) x.fillText(s, X, Y); X += l + 10; });
    const xk = prog(t, w(6, 8), .16); if (xk > 0) { x.strokeStyle = '#E3261B'; x.lineWidth = 60; x.lineCap = 'round'; for (const [s, d] of [[1, 0], [-1, .5]]) { const z = clamp(xk * 2 - d * 2); if (z > 0) { x.beginPath(); x.moveTo(-300 * s, -300); x.lineTo(lerp(-300, 300, z) * s, lerp(-300, 300, z)); x.stroke(); } } } x.restore(); }
  MINI.forEach(([col, s], i) => { const a = w(7, i) - .05, z = prog(t, a, .22); if (z <= 0) return; const y = 250 + i * 390, X = (1 - outBack(z, 1.1)) * (i % 2 ? 1100 : -1100), p = 1 + .04 * bump(t, w(7, 3) + i * .13, .3); x.save(); x.translate(W / 2 + X, y + 180); x.scale(p, p); x.beginPath(); x.roundRect(-490, -175, 980, 350, 46); x.clip(); x.drawImage(TH[i], -490 - 30 * Math.sin(t + i), -185, 1050, 370); const g = x.createLinearGradient(-490, 0, 330, 0); g.addColorStop(0, 'rgba(14,8,8,.96)'); g.addColorStop(.5, 'rgba(14,8,8,.72)'); g.addColorStop(1, 'rgba(14,8,8,0)'); x.fillStyle = g; x.fillRect(-490, -175, 980, 350); rr(-440, -48, 96, 96, 26, col); put(x, String(i + 1), -392, 0, 60, E.ink); put(x, s, -310, 0, 74, E.white, 560, big, 'left'); x.restore(); });
}
function finish(t) {
  if (t < CO) return; const o = prog(t, FO - .1, .12), k = prog(t, CO + .05, .22), sent = w(8, 3), s = 'CHAI'.slice(0, Math.round(4 * prog(t, w(8, 1) - .05, .42)));
  if (o < 1) { x.save(); x.globalAlpha = 1 - o; x.translate(W / 2, 340 - (1 - outBack(k, 1.2)) * 500); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(-470, -85, 940, 170, 85, E.bone); x.shadowBlur = 0; put(x, s || 'Add a comment…', -400, 0, s ? 82 : 52, s ? E.ink : '#9b8a80', 640, s ? big : body, 'left'); if (s && t % .4 < .25) { x.font = big(82); rr(-392 + x.measureText(s).width, -42, 8, 84, 4, E.ember); } const b = 1 + .25 * bump(t, sent, .25); x.beginPath(); x.fillStyle = E.ember; x.arc(385, 0, 62 * b, 0, 7); x.fill(); put(x, '↑', 385, -2, 78 * b, E.white, 100, body);
    x.restore(); const up = ['1  SHAPE', '2  MOOD', '3  MOVEMENT']; up.forEach((q, i) => { const a = sent + .1 + i * .14, z = prog(t, a, .22); if (z <= 0) return; x.save(); x.globalAlpha = 1 - o; x.translate(W / 2 + (1 - outBack(z)) * 600, 505 + i * 98); x.font = big(40); rr(-230, -40, 700, 82, 28, E.ember); put(x, q, -190, 0, 40, E.white, 620, big, 'left'); x.restore(); }); }
  const f = prog(t, FO, .3); if (f > 0) { const z = outBack(f, 1.6); x.save(); x.globalAlpha = Math.min(1, f * 2); mark(x, W / 2, 330, 92 * z, -.6 + (1 - outCubic(prog(t, FO, 1.1))) * PI * 3 + .12 * Math.sin(t * 3), .5, 60); put(x, 'ai.with.rajat', W / 2, 560, 96 * z, E.white, 960); const b = prog(t, w(8, 9) + .1, .2); if (b > 0) { x.translate(W / 2, 700); const u = outBack(b) * (1 + .05 * Math.sin(t * 8)); x.scale(u, u); rr(-230, -55, 460, 110, 55, E.ember); put(x, 'FOLLOW', 0, 0, 56, E.white); } x.restore(); }
}
function hook(t) {
  if (t >= RW) return; const o = 1 - prog(t, w(1) - .16, .12); if (o > 0) { const p = 1 + .06 * bump(t, w(0, 1), .3); x.save(); x.globalAlpha = o; const g = x.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, 'rgba(6,8,18,.85)'); g.addColorStop(1, 'rgba(6,8,18,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 700); x.translate(W / 2, 340); x.scale(p, p); x.shadowColor = '#FF5A20'; x.shadowBlur = 50; put(x, '3 PROMPTS', 0, 0, 160, E.ember, 960); x.shadowBlur = 0; put(x, 'MADE THIS REEL', 0, 150, 90, E.white, 900); x.restore(); }
  const A = w(1, 1) - .06, B = w(1, 3) - .06, C = w(1, 5) - .04; stamp(t, A, RW - A - .05, () => pill('CAMERA', 84, E.bone, E.ink, prog(t, A + .16, .14)), W / 2, 340, -.04); stamp(t, B, RW - B - .05, () => pill('EDITING APP', 84, E.bone, E.ink, prog(t, B + .16, .14)), W / 2, 510, .03);
  const k = prog(t, C, .12) * (1 - prog(t, RW - .1, .1)); if (k > 0) { x.save(); x.globalAlpha = .78 * k; x.fillStyle = '#08090F'; x.fillRect(0, 600, W, 1000); x.globalAlpha = k; x.beginPath(); x.rect(0, 600, W, 1000); x.clip(); x.textAlign = 'left'; x.textBaseline = 'middle'; const off = Math.max(0, t - C) * 1500; CODE.slice(20, 80).forEach((l, i) => { const y = 640 + i * 46 - off % 1200; if (y < 580 || y > 1620) return; x.font = '500 27px monospace'; x.fillStyle = ['#FF9A76', '#F7EBE1', '#FFC46B', '#9FD0FF'][i % 4]; x.fillText(l.trim().slice(0, 72), 40, y); }); x.restore(); stamp(t, C, RW - C - .05, () => pill('JUST CODE', 100, E.ember, E.white, 0), W / 2, 720, 0); }
}
export function draw(t, cover) {
  const s = cover ? { life: 2.75, autoX: -2.3 } : state(t); if (cover) { K.camera.position.set(Math.sin(-.3) * 13, 3.6, Math.cos(-.3) * 13); K.camera.up.set(0, 1, 0); K.camera.lookAt(0, 2.75, 0); } else shot(t);
  stall.update(t + 3, s, K.camera, K.renderer); x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0); const n = s.night ?? 1, light = n < .5; if (!light) M.bloom(.3 * n);
  if (cover) { const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(6,8,18,.9)'); g.addColorStop(1, 'rgba(6,8,18,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760); x.shadowColor = '#FF5A20'; x.shadowBlur = 50; put(x, '3 PROMPTS', W / 2, 400, 160, E.ember, 960); x.shadowBlur = 0; put(x, 'MADE THIS REEL', W / 2, 550, 90, E.white, 900); mark(x, W / 2, 215, 52, -.6, .5, 40); return; }
  if (!light) { const g = x.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, 'rgba(6,8,18,.8)'); g.addColorStop(1, 'rgba(6,8,18,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 230); }
  rewindFx(t); hook(t); wait(t); card(t, 0, P1, P2 - .02); card(t, 1, P2, P3 - .02); card(t, 2, P3, WAIT); finish(t);
  if (t < FO) { mark(x, 88, 122, 25, -.6 + .15 * Math.sin(t * 2), .5, light ? 0 : 22); x.fillStyle = light ? E.ink : E.white; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = big(33, 700); x.fillText('ai.with.rajat', 140, 123); }
  // a dark plate keeps the words readable on the bright wet road
  const l = R.L.find(l => t >= l.a - .03 && t < l.b + .1); if (l && !light) { const i = Math.max(0, l.words.findLastIndex(q => t >= q.a - .03)), c = l.chunks.find(c => i >= c[0] && i <= c[1]); if (!c[2]) { x.font = body(76); const ws = l.words.slice(c[0], c[1] + 1), tw = Math.min(W - 150, ws.reduce((a, q) => a + x.measureText(q.w).width, 0) + 24 * (ws.length - 1)); rr(W / 2 - tw / 2 - 36, 1470, tw + 72, 120, 34, 'rgba(8,8,14,.82)'); } }
  M.captions(t, 1530, light ? 'bone' : 'black');
}
