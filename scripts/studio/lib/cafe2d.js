// 2D furniture shared by the "Chicha ka AI Cafe" reels: stamps, pills, the typed prompt card, the comment bar, the bill with the prompt on it, captions.
import * as K from './kit.js'; import * as R from './reel.js'; import * as M from './ember.js';
const { W, H, g2: x, clamp, lerp, prog, outBack, outCubic } = K, { bump } = R, { E, put, big, body, cafeMark, logo } = M, PI = Math.PI, ease = k => k * k * (3 - 2 * k);
export const rr = (X, Y, w_, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(X, Y, w_, h, r); x.fill(); };
export const stamp = (t, a, d, fn, X, Y, rot = 0, from = 1.7) => { const k = prog(t, a, .16); if (k <= 0 || t > a + d) return; const o = prog(t, a + d - .1, .1); x.save(); x.globalAlpha = Math.min(1, k * 2) * (1 - o); x.translate(X, Y); x.rotate(rot); const q = lerp(from, 1, outBack(k, 1.6)); x.scale(q, q); fn(); x.restore(); };
export const pill = (s, px, bg, fg) => { x.font = big(px, 800); let l = x.measureText(s).width; if (l > 890) { px *= 890 / l; l = 890; } rr(-l / 2 - 44, -px * .85, l + 88, px * 1.7, 30, bg); put(x, s, 0, 0, px, fg); };
export const shade = (h, a) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(14,6,14,${a})`); g.addColorStop(.6, `rgba(14,6,14,${a * .75})`); g.addColorStop(1, 'rgba(14,6,14,0)'); x.fillStyle = g; x.fillRect(0, 0, W, h); };
export const veil = a => { x.save(); x.globalAlpha = a; x.fillStyle = '#0B0608'; x.fillRect(0, 0, W, H); x.restore(); };
export const glowText = (s, y, px, col, fit = 960) => { x.save(); x.shadowColor = '#FF5A20'; x.shadowBlur = 46; put(x, s, 0, y, px, col, fit); x.restore(); };
export const handle = () => { cafeMark(x, 84, 122, 92, { glowPx: 14 }); x.fillStyle = E.white; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = big(33, 700); x.fillText('ai.with.rajat', 146, 126); };
export const speaking = t => { const l = R.L.find(l => t >= l.words[0].a - .03 && t < l.b); return l ? { [l.who]: 1 } : {}; };
// the prompt typing itself on a card. key: [[words, seconds after it starts typing]]
// app, said: the logo and the credit in the card's top row
export function promptCard(prompt, key, { PX = 56, dur = 1.9, cw = 890, app = 'gemini', said = 'Gemini pe test kiya' } = {}) {
  const LH = Math.round(PX * 1.4); x.font = body(PX, 700); const LAY = [[]]; let X = 0, i = 0; for (const wd of prompt.split(' ')) { const l = x.measureText(wd).width; if (X + l > cw) { LAY.push([]); X = 0; } LAY.at(-1).push({ s: wd, X, l, i, key: key.find(([s]) => { const p = prompt.indexOf(s); return p >= 0 && p <= i && i < p + s.length; }) }); X += l + 13; i += wd.length + 1; }
  return (t, a, b) => {
    const k = prog(t, a, .25), o = prog(t, b - .16, .16); if (k <= 0 || o >= 1) return; const h = 150 + LAY.length * LH + 34, y = 230 - (1 - outBack(k, 1.2)) * 620 - o * 900, len = prompt.length, typed = len * prog(t, a + .2, dur);
    x.save(); x.shadowColor = 'rgba(20,8,4,.5)'; x.shadowBlur = 50; x.shadowOffsetY = 18; rr(50, y, 980, h, 44, E.bone); x.restore(); rr(90, y + 34, 300, 66, 33, E.ember); put(x, 'EK PROMPT', 240, y + 67, 38, E.white, 270); rr(410, y + 29, 76, 76, 18, '#fff'); logo(x, app, 448, y + 67, 56); put(x, said, 502, y + 69, 38, '#6b5f58', 370, p => body(p, 700), 'left'); cafeMark(x, 950, y + 74, 116); x.textAlign = 'left'; x.textBaseline = 'middle'; let cx = 90, cy = y + 172;
    LAY.forEach((ln, r) => ln.forEach(d => { if (d.i >= typed) return; const s = d.s.slice(0, Math.ceil(typed - d.i)), Y = y + 172 + r * LH, on = d.key ? prog(t, a + .2 + d.key[1], .12) : 0; if (on) { x.fillStyle = '#FFC9B0'; x.fillRect(90 + d.X - 6, Y - PX * .62, (d.l + 14) * on, PX * 1.24); } x.font = body(PX, 700); x.fillStyle = on ? E.deep : E.ink; x.fillText(s, 90 + d.X, Y, d.l + 1); cx = 90 + d.X + x.measureText(s).width; cy = Y; }));
    if (typed < len || t % .5 < .28) rr(cx + 6, cy - 26, 7, 52, 3, E.ember);
  };
}
// the end. CM: comment bar and bill start, WA: the comment word is said, SENT: it is sent, LO: logo and FOLLOW
// prompt is one text, or a list of step lines. by draws who made or tested it, at the left of the credit row
const byGemini = y => { rr(-415, y - 37, 74, 74, 18, '#fff'); logo(x, 'gemini', -378, y, 62); put(x, 'Gemini pe test kiya', -330, y + 3, 44, '#6b5f58', 600, p => body(p, 700), 'left'); };
export function ending({ prompt, no, word, CM, WA, SENT, LO, tag = 'FREE', by = byGemini }) {
  const BPX = 51, BLH = 67, steps = Array.isArray(prompt); x.font = body(BPX, 700); const BL = steps ? prompt : ['']; if (!steps) for (const wd of prompt.split(' ')) { const n = (BL.at(-1) + ' ' + wd).trim(); if (x.measureText(n).width > 830) BL.push(wd); else BL[BL.length - 1] = n; }
  return t => {
    if (t < CM) return; const BH = 442 + BL.length * BLH, top = 510, vis = BH * ease(prog(t, CM + .1, .95)); shade(1920, .62); x.save(); x.beginPath(); x.rect(0, top, W, 1400); x.clip(); x.translate(W / 2, top - BH + vis); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 44; x.fillStyle = '#FFFDF6'; x.beginPath(); x.moveTo(-460, 0); x.lineTo(460, 0); x.lineTo(460, BH); for (let i = 1; i <= 20; i++) x.lineTo(460 - i * 46, BH + (i % 2 ? 20 : 0)); x.closePath(); x.fill(); x.shadowBlur = 0; put(x, 'CHICHA KA AI CAFE', 0, 68, 64, '#B4392B', 830); x.fillStyle = E.ink; x.fillRect(-415, 118, 830, 4); put(x, `PROMPT NO. ${no}`, -415, 162, 42, E.ink, 500, big, 'left'); put(x, tag, 415, 162, 42, '#B4392B', 330, big, 'right');
    x.font = body(BPX, 700); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = E.ink; BL.forEach((l, i) => x.fillText(l, -415, 238 + i * BLH)); const y = 222 + BL.length * BLH; x.fillRect(-415, y, 830, 4); by(y + 54); put(x, 'TOTAL: 1 COMMENT', 0, y + 142, 60, E.ink, 830); x.restore(); rr(W / 2 - 505, top - 26, 1010, 50, 25, '#1b1416'); rr(W / 2 - 475, top - 6, 950, 10, 5, '#000');
    const kk = prog(t, CM + .02, .22), o = prog(t, LO - .02, .14), s = word.slice(0, Math.round(word.length * prog(t, WA - .1, .34)));
    if (o < 1) { x.save(); x.globalAlpha = 1 - o; x.translate(W / 2, 350 - (1 - outBack(kk, 1.2)) * 500); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(-470, -85, 940, 170, 85, E.bone); x.shadowBlur = 0; put(x, s || 'Add a comment…', -400, 0, s ? 82 : 52, s ? E.ink : '#9b8a80', 640, s ? big : body, 'left'); if (s && t % .4 < .25) { x.font = big(82); rr(-392 + Math.min(640, x.measureText(s).width), -42, 8, 84, 4, E.ember); } const b = 1 + .25 * bump(t, SENT, .25); x.beginPath(); x.fillStyle = E.ember; x.arc(385, 0, 62 * b, 0, 7); x.fill(); put(x, '↑', 385, -2, 78 * b, E.white, 100, body); x.restore(); }
    const f = prog(t, LO, .3); if (f > 0) { const z = outBack(f, 1.6); x.save(); x.globalAlpha = Math.min(1, f * 2); cafeMark(x, W / 2, 215, 290 * z, { glowPx: 40, spark: 1 + .18 * Math.sin(t * 7) }); put(x, 'ai.with.rajat', W / 2, 410, 88 * z, E.white, 960); x.restore(); const b = prog(t, LO + .35, .2); if (b > 0) { x.save(); x.translate(W / 2, Math.max(1440, top + BH + 100)); const u = outBack(b) * (1 + .05 * Math.sin(t * 8)); x.scale(u, u); x.shadowColor = '#FF5A20'; x.shadowBlur = 40; rr(-250, -58, 500, 116, 58, E.ember); x.shadowBlur = 0; put(x, 'FOLLOW', 0, 0, 58, E.white); x.restore(); } }
  };
}
export const endingSounds = (hit, { CM, WA, SENT, LO }) => { hit(CM, 'pop'); hit(CM + .1, 'ticks'); hit(CM + .55, 'ticks'); hit(WA - .1, 'keys', .35); hit(SENT, 'correct'); hit(LO, 'boom'); hit(LO + .1, 'cash'); hit(LO + .35, 'ping'); hit(LO + 1.4, 'cups'); };
// word captions on a dark plate, with a tag for whoever is not you. tags: { who: colour }
export function talk(t, tags) {
  const l = R.L.find(l => t >= l.a - .03 && t < l.b + .1); if (l) { const i = Math.max(0, l.words.findLastIndex(q => t >= q.a - .03)), c = l.chunks.find(c => i >= c[0] && i <= c[1]); if (!c[2]) { x.font = body(76); const ws = l.words.slice(c[0], c[1] + 1), tw = Math.min(W - 150, ws.reduce((a, q) => a + x.measureText(q.w).width, 0) + 24 * (ws.length - 1)); rr(W / 2 - tw / 2 - 36, 1470, tw + 72, 120, 34, 'rgba(8,8,14,.82)'); if (tags[l.who]) { x.save(); x.translate(W / 2, 1436); x.font = big(30); const z = x.measureText(l.who.toUpperCase()).width / 2 + 34; rr(-z, -28, z * 2, 56, 28, tags[l.who]); put(x, l.who.toUpperCase(), 0, 0, 30, E.ink); x.restore(); } } }
  M.captions(t, 1530, 'black');
}
// the small table robot that stands for the AI
export function tableRobot(cafe) {
  const { THREE } = K, [TX, TY, TZ] = cafe.table, g = new THREE.Group(), rb = R.robot(), S = .155; rb.position.y = 1.87 * S; rb.scale.setScalar(S); g.add(rb); g.position.set(TX + .02, TY, TZ + .42); cafe.scene.add(g); const l = new THREE.PointLight('#59F0FF', 1.2, 1.4, 1.5); l.position.set(0, .35, .35); g.add(l);
  return Object.assign((t, { on = 1, pop = 1, bow = 0, turn = 0, shrug = 0, hop = 0 }) => { g.visible = !!on && pop > 0; g.scale.setScalar(Math.max(.01, pop)); g.rotation.set(bow * .42, turn, shrug * .22 * Math.sin(t * 9)); g.position.y = TY + .05 * hop * Math.abs(Math.sin(t * 8)) + .03 * shrug; const e = (t * .5) % 1 < .05 ? .15 : 1; rb.userData.eyes.forEach((q, i) => q.scale.set(1, bow > .3 ? .2 : shrug ? (i ? .5 : 1.2) : e, .4)); rb.userData.tip.material.color.set(t % .4 < .2 ? '#FF6B4A' : '#FFC91F'); }, { group: g });
}
// the hook: everyday uses stacked as pills, one per spoken word. uses: [[text, background, text colour, time]]
export const useStack = (t, uses, until, y0 = 270, step = 205) => uses.forEach(([s, bg, fg, a], i) => stamp(t, a, until - a, () => pill(s, 104, bg, fg), W / 2, y0 + i * step, i % 2 ? .02 : -.025, 2));
// the reel being sent on WhatsApp. msgs: [[who, text, colour]]
export function waShare(t, a, title, msgs, gap = .3) {
  x.save(); x.translate(W / 2, 0); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(-490, 190, 980, 150, 50, E.white); x.shadowBlur = 0; logo(x, 'whatsapp', -395, 265, 118); put(x, title, 60, 270, 72, E.ink, 760);
  msgs.forEach(([n, s, c], i) => { const k = outBack(prog(t, a + .12 + i * gap, .2), 1.6); if (k <= 0) return; x.save(); x.translate(i % 2 ? 60 : -60, 460 + i * 220); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30; rr(-400, -90, 800, 180, 50, E.bone); x.shadowBlur = 0; x.fillStyle = c; x.beginPath(); x.arc(-305, 0, 60, 0, 7); x.fill(); put(x, n[0], -305, 4, 70, E.ink); put(x, n.toUpperCase(), -215, -36, 40, '#8b7466', 560, big, 'left'); put(x, s, -215, 28, 58, E.ink, 580, q => body(q, 700), 'left'); x.restore(); }); x.restore();
}
