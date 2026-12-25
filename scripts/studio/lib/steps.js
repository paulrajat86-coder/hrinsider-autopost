// The slow "what do I do" screens shared by the January reels: the step number, the chat with a photo and a typed ask, the reply, rows with ticks, and dressed-up people.
import * as K from './kit.js'; import * as M from './ember.js'; import * as U from './cafe2d.js'; import * as C from './code.js'; import { std, mk, box, cyl, grp, actor } from './props.js';
const { THREE, W, g2: x, prog, outBack, clamp } = K, { E, put, big, body } = M, { rr, stamp, pill, veil } = U;
export const RED = '#E3261B', GREEN = '#2FA36B', MINT = '#5BE39A', PINK = '#FF9EC4', CORAL = '#FF8A6B', AMBER = '#FFC94D', CYAN = '#59F0FF', SKY = '#8FD0FF', GOLD = '#F2B632', BROWN = '#6b5f58';
export const ease = k => k * k * (3 - 2 * k), bold = p => body(p, 800), semi = p => body(p, 700);
export const step = (t, n, a, z) => stamp(t, a, z - a, () => pill('STEP ' + n, 112, E.gold, E.ink), W / 2, 262, -.02, 1.8);
export const tag = (t, s, a, z, Y, px = 70, bg = E.white, fg = E.ink, rot = 0) => t < z && stamp(t, a, z - a, () => pill(s, px, bg, fg), W / 2, Y, rot, 1.8);
export const paper = (w, h, r = 30, col = '#FFFDF6') => { x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 45; rr(-w / 2, -h / 2, w, h, r, col); x.shadowBlur = 0; };
// the app's chat: a photo with two words beside it, then the ask typed line by line. ask: [[text, start, colour]]
export function chat(t, a, z, { app = 'Gemini', pic, name = [], ask = [], cps = 26, Y = 850, picAt = a + .2 }) {
  if (t < a || t >= z) return; veil(.3); const k = outBack(prog(t, a + .02, .3), 1.2), q = outBack(prog(t, picAt, .3), 1.4), top = pic ? 35 : -330, h = 60 + ask.length * 122; x.save(); x.translate(W / 2, Y + (1 - k) * 1300); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 60; rr(-500, -480, 1000, top + h + 530, 60, E.bone); x.shadowBlur = 0; put(x, app, -455, -400, 76, E.ink, 700, bold, 'left');
  if (pic && q > 0) { x.save(); x.translate(-290, -155 - (1 - q) * 600); x.rotate(-.04); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 26; pic(t); x.restore(); name.forEach((s, i) => put(x, s, -105, -205 + i * 92, 74, i ? E.ember : E.ink, 560, bold, 'left')); }
  rr(-460, top, 920, h, 40, E.white); ask.forEach(([s, b, col], i) => { const n = Math.ceil((t - b) * cps); if (n > 0) { put(x, s.slice(0, n), -415, top + 88 + i * 122, 86, col || E.ink, 850, bold, 'left'); if (n < s.length && t % .3 < .2) { x.font = bold(86); rr(-410 + Math.min(850, x.measureText(s.slice(0, n)).width), top + 48 + i * 122, 8, 80, 4, E.ember); } } }); x.restore();
}
// what the AI says back. lines: [[text, time, size, colour]]
export function reply(t, a, z, { app = 'Gemini', lines, Y = 560, dim = .35, lh = 128 }) {
  if (t < a || t >= z) return; veil(dim); const k = outBack(prog(t, a, .26), 1.3), h = 150 + lines.length * lh; x.save(); x.translate(W / 2, Y); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 50; rr(-500, -110, 1000, h, 54, E.white); x.beginPath(); x.moveTo(-330, h - 112); x.lineTo(-230, h - 112); x.lineTo(-340, h - 30); x.fill(); x.shadowBlur = 0; const cl = app !== 'Gemini'; if (cl) C.claudeMark(-415, -42, 74); put(x, app, cl ? -360 : -450, -40, 62, '#7b6c64', 700, bold, 'left');
  lines.forEach(([s, b, px = 92, col = E.ink], i) => { const q = outBack(prog(t, b, .2), 1.5); if (q <= 0) return; x.save(); x.translate(-450, 75 + i * lh); x.scale(q, q); put(x, s, 0, 0, px, col, 900, bold, 'left'); x.restore(); }); x.restore();
}
// rows with a tick each. list: [[text, time, right text, colour]]
export function ticks(t, a, z, list, { Y = 430, dy = 168, px = 92, bad } = {}) {
  if (t < a || t >= z) return; list.forEach(([s, b, r, col], i) => { const k = outBack(prog(t, a + .08 + i * .07, .2), 1.3); if (k <= 0) return; x.save(); x.translate(W / 2 + (1 - k) * -1000, Y + i * dy); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 24; rr(-490, -70, 980, 140, 36, prog(t, b, .1) > 0 ? col || E.white : E.bone); x.shadowBlur = 0; put(x, s, -330, 3, px, E.ink, r ? 480 : 780, bold, 'left'); if (r) put(x, r, 455, 3, px, E.deep, 330, big, 'right'); x.strokeStyle = '#B7A79B'; x.lineWidth = 7; x.beginPath(); x.arc(-410, 0, 44, 0, 7); x.stroke(); C.tick(-410, 0, 48, prog(t, b, .2), bad?.(i)); x.restore(); });
}
export const flash = (t, a) => { const k = 1 - prog(t, a, .3); if (t >= a && k > 0) { x.save(); x.globalAlpha = k * .95; x.fillStyle = '#fff'; x.fillRect(0, 0, W, 1920); x.restore(); } };
export function rays(t, X, Y, r, col = 'rgba(255,210,90,.55)', n = 14) { x.save(); x.translate(X, Y); x.rotate(t * .5); const g = x.createRadialGradient(0, 0, r * .1, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,210,90,0)'); x.fillStyle = g; for (let i = 0; i < n; i++) { x.rotate(Math.PI * 2 / n); x.beginPath(); x.moveTo(0, 0); x.lineTo(r, -r * .11); x.lineTo(r, r * .11); x.fill(); } x.restore(); }
export function hearts(t, a, z, n = 9) { if (t < a || t >= z) return; for (let i = 0; i < n; i++) { const u = ((t - a) * .6 + i * .11) % 1, s = (1 + (i % 3) * .4) * Math.min(1, u * 5) * (1 - Math.max(0, u - .8) * 5); x.save(); x.translate(130 + (i * 379) % 820, 1450 - 800 * u); x.scale(s, s); x.fillStyle = i % 2 ? '#FF4F79' : RED; x.beginPath(); x.moveTo(0, 24); x.bezierCurveTo(-46, -10, -22, -40, 0, -16); x.bezierCurveTo(22, -40, 46, -10, 0, 24); x.fill(); x.restore(); } }
export const magnify = (t, X, Y, r, draw) => { x.save(); x.translate(X, Y); x.rotate(.7); rr(r * .95, -r * .13, r * 1.1, r * .26, r * .12, '#6B3B22'); x.rotate(-.7); x.fillStyle = '#FFFDF6'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.save(); x.clip(); draw(); x.restore(); x.strokeStyle = GOLD; x.lineWidth = r * .12; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.restore(); };
// ---- people ----
const dark = std('#1A1210'), gold = std('#FFD25A', { metalness: .4, roughness: .25 });
const lash = () => [-1, 1].map(q => mk(box(.1, .026, .02, .008), dark, q * .08, .095, .215, 0, 0, q * .45));
export function person(cafe, who) {
  const P = { begum: { shirt: '#B32B6E', hair: '#1A1210' }, lakshmi: { shirt: '#2C8C6A', hair: '#1A1210', skin: '#B97B52' }, pooja: { shirt: '#E0559A', hair: '#1A1210' }, rahul: { shirt: '#3E7BD6', hair: '#241812' }, srinu: { shirt: '#2FA36B', hair: '#15100E', tash: 1, skin: '#A9714B' }, venkat: { shirt: '#E08A2B', hair: '#15100E', tash: 1, skin: '#A9714B' }, faizan: { shirt: '#6D4AC9', hair: '#241812' }, sharma: { shirt: '#F3E3B8', vest: '#5A6B4A', hair: '#D8D3CC', tash: 1, glasses: 1, skin: '#B9835A' } }[who], p = actor(cafe, P), hd = p.userData.head;
  if (who === 'begum') hd.add(mk(new THREE.SphereGeometry(.255, 28, 18, 0, 7, 0, 1.9), std('#F06AA8', { side: 2 }), 0, .03, -.05, -.5), mk(new THREE.SphereGeometry(.014, 10, 8), gold, .03, -.04, .22), ...lash());
  if (who === 'lakshmi') { hd.add(mk(new THREE.SphereGeometry(.235, 24, 18), std('#2A211E'), 0, .01, -.06), mk(new THREE.SphereGeometry(.12, 18, 14), std('#2A211E'), 0, .02, -.29), mk(new THREE.TorusGeometry(.11, .035, 8, 22), std('#FFF6E0', { roughness: .9 }), 0, .02, -.27), mk(new THREE.SphereGeometry(.02, 10, 8), std(RED), 0, .1, .205)); p.add(mk(new THREE.TorusGeometry(.33, .075, 10, 40), std('#F2B632', { roughness: .7 }), 0, 1.1, 0, 1.3, .75, 0), mk(cyl(.3, .4, .62, 32), std('#F2B632', { roughness: .8 }), 0, .4, 0)); }
  if (who === 'pooja') { const h = std('#1A1210'); hd.add(mk(new THREE.SphereGeometry(.235, 24, 18), h, 0, -.02, -.07), mk(new THREE.CapsuleGeometry(.1, .4, 6, 16), h, .13, -.3, -.12), mk(new THREE.SphereGeometry(.018, 10, 8), std(RED), 0, .1, .205), ...lash()); }
  cafe.scene.add(p); p.visible = false;
  // put them somewhere: position, turn, hands, head
  p.pose = (t, on, X, Y, Z, ry, L, Q, hdr = [0, 0, .04 * Math.sin(t * 3)]) => { p.visible = true; p.position.set(X, Y, Z); p.rotation.set(0, ry, 0); if (L) p.reach(0, L); if (Q) p.reach(1, Q); hd.rotation.set(...hdr); p.say(t, on); p.updateMatrixWorld(true); };
  p.wide = () => p.userData.eyes.forEach(e => { e.scale.y = 1.6; }); return p;
}
export { clamp };
