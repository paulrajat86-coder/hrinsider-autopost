// "Charminar baarish mein": opens on the finished rainy Charminar, then the poor one from "make it look realistic", then seven things to ask for, one by one, each changing the scene.
// Every Charminar on screen is a real render of a page written by Claude Opus 5.5 from the prompts in builds/baarish/. For the steps, one finished page is shown with its parts switched on one after another.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as M from '../lib/ember.js'; import * as U from '../lib/cafe2d.js'; import * as T from '../lib/steps.js'; import { direct, title, CC } from '../lib/scene.js'; import { std, mk, cyl, box, grp, V, steam } from '../lib/props.js'; import { iraniCafe } from '../chai/iranicafe.js';
const { THREE, W, H, g2: x, clamp, lerp, prog, outBack } = K, { w, end } = R, { E, put, big, body, cafeMark } = M, { rr, stamp, pill } = U, { ease, MINT, CORAL } = T, PI = Math.PI;
const cues = [], hit = (t, k, d) => cues.push([t, k, d]), cafe = iraniCafe(), [TX, TY, TZ] = cafe.table, S = cafe.scene, venkat = T.person(cafe, 'venkat');
// ---- the rendered shots ----
const NF = { hook: 96, s0: 28, s1: 79, s2: 60, s3: 96, s4: 75, s5: 63, s6: 69, s7: 54, weak: 102, split: 81, end: 138, cov: 2 }, F = {};
await Promise.all(Object.entries(NF).flatMap(([n, k]) => { F[n] = []; return Array.from({ length: k }, (_, i) => new Promise((ok, no) => { const m = F[n][i] = new Image(); m.onload = ok; m.onerror = () => no(new Error(n + ' ' + i)); m.src = `work/baarish/f/${n}/${String(i).padStart(4, '0')}.jpg`; })); }));
const fr = (n, s) => F[n][clamp(Math.round(s * 30), 0, NF[n] - 1)];
const full = (n, s, z = 1, cy = .5) => { const h = H / z, wd = W / z; x.drawImage(fr(n, s), (W - wd) / 2, (H - h) * cy, wd, h, 0, 0, W, H); };
// ---- when things happen, from the spoken words ----
const V1 = w(1) - .1, MB = w(1, 1) - .06, WK = w(1, 4) - .06, AG = w(2, 4) - .08, CL = w(3) - .14, SB = w(3, 4) - .1, S0 = w(4) - .16, SW = [S0, w(4, 1), w(5) + .22, w(6) + .2, w(8, 1) - .1, w(9) + .1, w(10) + .1, w(11) + .1], SP = end(11) + .06, V2 = w(12) - .08, AS = w(12, 3) - .06, HA = w(13) - .14, WP = w(13, 4) - .08, CM = w(14) - .12, SAY = w(14, 5), SENT = SAY + .5, LO = end(14) + .1;
const WORDS = [['PBR materials', 'Patthar, patthar dikhna', '#FFB27A'], ['Night lighting', 'Din ku raat karo', '#8FB4FF'], ['Reflections', 'Geeli sadak ka aaina', '#8FE3FF'], ['Particle system', 'Yeich tumhari baarish', '#A9C8FF'], ['Bloom', 'Battiyaan chamakna', '#FFD25A'], ['Fog', 'Door ka saaman dhundla', '#D5DCE8'], ['Cinematic camera', 'Ab picture banri', '#FF9A76']];
// ---- props: Venkat's phone, and four agarbattis in a glass ----
const scr = K.canvasTex(540, 960, q => q.drawImage(F.weak[20], 0, 0, 540, 960)), phone = grp(mk(box(.42, .74, .035, .03), std('#0E0D12', { roughness: .3 })), mk(new THREE.PlaneGeometry(.385, .69), new THREE.MeshBasicMaterial({ map: scr }), 0, 0, .019)); S.add(phone);
const tip = std('#FF5A20', { emissive: '#FF4A10', emissiveIntensity: 2.4 }), sticks = grp(mk(cyl(.1, .08, .2, 24), new THREE.MeshStandardMaterial({ color: '#D9A441', metalness: .5, roughness: .3 }), 0, .1, 0), ...[[-.06, .24], [-.02, .08], [.02, -.08], [.06, -.24]].flatMap(([X, a]) => [mk(cyl(.013, .013, .62, 8), std('#5A3420', { roughness: 1 }), X - Math.sin(a) * .3, .48, 0, 0, 0, a), mk(new THREE.SphereGeometry(.028, 12, 10), tip, X * 1 - Math.sin(a) * .61, .48 + Math.cos(a) * .31, 0)])); S.add(sticks);
const TAGS = { chicha: '#FFC46B', venkat: '#FF9A5A' };
const shots = [
  [0, ...CC], [V1, [.25, 1.75, 4.6], [.2, 1.72, 4.1], [.12, 1.6, .8]], [MB, [0, 1.75, 3.8], [.1, 1.72, 3.4], [.12, 1.66, .9]], [WK, ...CC], [AG, [.5, 1.75, 4.6], [.35, 1.72, 3.9], [.12, 1.72, .9]], [CL, [.6, 1.75, 4.4], [.5, 1.7, 4.1], [.5, 1.7, 0]],
  [HA, ...CC], [WP - .55, [.3, 1.7, 3.8], [.1, 1.68, 3.2], [-.05, 1.6, .85]], [CM, ...CC]];
const state = t => ({ look: t < CL ? .4 : t >= HA && t < CM ? .4 : 0, cups: 0 });
function people(t) {
  const say = U.speaking(t); venkat.visible = phone.visible = sticks.visible = false;
  if (t >= V1 && t < CL) { const f = t >= AG, k = prog(t, MB, .3); venkat.pose(t, say.venkat, -.05, 0, .65, .1, V(-.32, f ? 1.55 : 1.1, .32), f ? V(.42, 1.28, .4) : V(.26, lerp(1.25, 1.42, k), .45), f ? [.1, 0, .05 * Math.sin(t * 9)] : [.05, 0, .06 * Math.sin(t * 6)]);
    if (!f) { phone.visible = true; phone.position.copy(venkat.localToWorld(V(.26, lerp(1.32, 1.5, k), .56))); phone.rotation.set(-.08, .1, .05 * Math.sin(t * 5)); } else { sticks.visible = true; sticks.scale.setScalar(outBack(prog(t, AG, .25), 1.6) * .95); sticks.position.copy(venkat.localToWorld(V(.42, 1.2, .5))); } }
  if (t >= HA && t < CM) { const g = t >= WP, b = g ? prog(t, WP, .35) : 0; venkat.pose(t, 0, -.05, 0, .65, .1, V(-.12, 1.1, .45), V(.14, 1.1, .45), [.12 + .3 * Math.sin(PI * b), 0, .03 * Math.sin(t * 6)]); sticks.visible = true; sticks.scale.setScalar(.72); sticks.position.copy(venkat.localToWorld(V(.02, .98, .55))); sticks.rotation.z = .06 * Math.sin(t * 8); }
}
// ---- drawing over the scene ----
const PV = new THREE.Vector3(); function smoke(t) { if (!sticks.visible) return; x.save(); const pt = [.24, .08, -.08, -.24].map((a, i) => { PV.copy(sticks.localToWorld(V([-.06, -.02, .02, .06][i] - Math.sin(a) * .61, .48 + Math.cos(a) * .31, 0))).project(K.camera); return [(PV.x + 1) * W / 2, (1 - PV.y) * H / 2]; }); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const u = ((t * .7 + j / 7 + i * .13) % 1); x.globalAlpha = .2 * (1 - u) * Math.min(1, u * 5); x.fillStyle = '#EDE6F2'; x.beginPath(); x.arc(pt[i][0] + 26 * u * Math.sin(u * 6 + i), pt[i][1] - 330 * u, 9 + 34 * u, 0, 7); x.fill(); } x.restore(); }
const edge = (X, a) => { const g = x.createLinearGradient(X - 90, 0, X + 90, 0); g.addColorStop(0, 'rgba(255,196,107,0)'); g.addColorStop(.5, `rgba(255,244,214,${a})`); g.addColorStop(1, 'rgba(255,196,107,0)'); x.fillStyle = g; x.fillRect(X - 90, 0, 180, H); };
const bottom = a => { const g = x.createLinearGradient(0, 1300, 0, H); g.addColorStop(0, 'rgba(8,8,14,0)'); g.addColorStop(1, `rgba(8,8,14,${a})`); x.fillStyle = g; x.fillRect(0, 1300, W, H - 1300); };
const note = (s, y) => { x.font = body(36, 700); const l = x.measureText(s).width; rr(W / 2 - l / 2 - 28, y - 34, l + 56, 68, 34, 'rgba(8,8,14,.74)'); put(x, s, W / 2, y, 36, '#FFFFFF', 980, p => body(p, 700)); };
function hook(t) { if (t >= V1) return; full('hook', t, 1 + .1 * Math.exp(-t * 5)); U.shade(760, .55); bottom(.5); const q = w(0, 3) - .1; if (t < q) { title(t, -.3, q, 'YE CHARMINAR', 'AI NE BANAYA', E.gold, { p1: 104, p2: 118, dim: 0, from: 2.4 }); } else { title(t, q, V1, 'AI KU MAT BOLO', '"ASLI JAISA"', CORAL, { p1: 104, p2: 142, dim: 0, rot: -.02 }); const n = prog(t, w(0, 8) - .06, .18); if (n > 0) { x.save(); x.strokeStyle = '#E3261B'; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.moveTo(110, 470); x.lineTo(110 + 860 * n, 470 - 40 * n); x.stroke(); x.restore(); } } }
function bad(t) {
  if (t >= MB && t < WK) stamp(t, MB, 9, () => { rr(-470, -105, 940, 210, 60, E.bone); put(x, 'MAIN LIKHA:', 0, -48, 48, '#8b7466', 860); put(x, '"Make it look realistic"', 0, 36, 74, E.ink, 860, body); }, W / 2, 400, -.02, 1.8);
  if (t < WK || t >= AG) return; const k = ease(prog(t, WK, .3)), a = t - WK; x.save(); x.beginPath(); x.roundRect(lerp(420, 0, k), lerp(760, 0, k), lerp(240, W, k), lerp(420, H, k), 60 * (1 - k)); x.clip(); full('weak', a, 1 + .06 * a); x.restore(); if (k < 1) return; U.shade(760, .75); bottom(.6);
  title(t, WK + .2, AG, 'AI NE', 'YE DIYA!', CORAL, { p1: 120, p2: 170, dim: 0, rot: .03, from: 2.6 });
}
function slots(t) {   // the empty list: seven places to fill
  if (t < CL || t >= S0) return; U.veil(.5); if (t < SB) { const k = outBack(prog(t, CL + .02, .28), 1.5); x.save(); x.translate(W / 2, 830); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 60; rr(-400, -400, 800, 760, 90, E.bone); x.shadowBlur = 0; put(x, 'KHOLO', 0, -230, 80, '#6b5f58', 700); rr(-340, -140, 680, 270, 60, '#1F1E1D'); put(x, 'CLAUDE', 0, 0, 150, E.white, 600); put(x, 'AI app', 0, 230, 72, '#6b5f58', 700, p => body(p, 700)); x.restore(); return; }
  title(t, SB, S0, 'LIKHO YE', '7 CHEEZAAN', E.gold, { p1: 110, p2: 170, dim: 0, from: 2.4 }); rr(90, 590, 900, 800, 50, 'rgba(255,253,246,.97)'); WORDS.forEach((q, i) => { const k = outBack(prog(t, SB + .14 + i * .13, .18), 1.7); if (k <= 0) return; x.save(); x.translate(150, 662 + i * 109); x.scale(k, k); x.fillStyle = E.ember; x.beginPath(); x.arc(30, 0, 38, 0, 7); x.fill(); put(x, String(i + 1), 30, 1, 46, E.white); rr(100, -36, 640, 72, 22, '#E9DFD2'); x.restore(); }); note('Claude ek file deta, browser mein kholo', 1650);
}
function steps(t) {
  if (t < S0 || t >= SP) return; let i = SW.findLastIndex(a => t >= a), a = SW[i], z = 1 + .035 * Math.exp(-(t - a) * 6) * (i ? 1 : 0); const k = i ? ease(prog(t, a, .28)) : 1, X = W * k;
  if (k < 1) { full('s' + (i - 1), t - SW[i - 1]); x.save(); x.beginPath(); x.rect(0, 0, X, H); x.clip(); full('s' + i, t - a, z); x.restore(); edge(X, .95); } else full('s' + i, t - a, z);
  U.shade(760, .5); bottom(.45);
  // the word just spoken: from its own line's start
  const n = [w(4), w(5), w(6), w(8), w(9), w(10), w(11)].findLastIndex(b => t >= b - .14), [en, hi, col] = WORDS[Math.max(0, n)], b = [S0, w(5), w(6), w(8), w(9), w(10), w(11)][Math.max(0, n)] - .14;
  const u = outBack(prog(t, b, .22), 1.6); x.save(); x.translate(W / 2, 410); x.scale(u, u); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 30; put(x, en.toUpperCase(), 0, 0, 124, col, 920); x.restore();
  stamp(t, b + .5, 9, () => pill(hi, 54, 'rgba(255,253,246,.95)', E.ink), W / 2, 545, 0, 1.4);
  x.save(); x.translate(W / 2, 265); rr(-120, -52, 240, 104, 52, E.ember); put(x, `${n + 1}/7`, 0, 2, 72, E.white); x.restore();
  for (let j = 0; j < 7; j++) rr(150 + j * 113, 650, 100, 14, 7, j < i ? E.gold : 'rgba(255,255,255,.35)');
  note('Ek-ich scene, ek ek cheez chalu ki', 1650);
}
function versus(t) {
  if (t < SP || t >= HA) return; const s = t - SP, k = ease(prog(t, SP, .3)), D = 760, L = H - D, z = 1 + .06 * ease(prog(t, AS, .25)); full('s7', t - SW[7]);
  x.drawImage(fr('weak', s + .6), 0, 170, W, D, 0, -D * (1 - k), W, D); x.drawImage(fr('split', s), (W - W / z) / 2, 270 + (L - L / z) / 2, W / z, L / z, 0, H - L * k, W, L); rr(0, D - 8, W, 16, 0, E.gold);
  U.shade(260, .7); bottom(.4); stamp(t, SP + .2, 9, () => pill('"Make it look realistic"', 56, '#E3261B', E.white), W / 2, 670, 0, 1.6); stamp(t, SP + .55, 9, () => pill(t >= AS ? '7 CHEEZAAN: ASLI LAGRA!' : '7 CHEEZAAN WALA', 62, t >= AS ? MINT : E.gold, E.ink), W / 2, 850, 0, 1.8); note('Claude Opus 5.5 (paid plan) pe test kiya', 1650);
}
function finish(t) {
  if (t < CM) return; const s = t - CM; full('end', s, 1.08 - .06 * Math.min(1, s)); U.shade(760, .5); bottom(.5);
  const kk = outBack(prog(t, CM + .05, .25), 1.2), word = 'BAARISH', o = prog(t, LO, .2), txt = word.slice(0, Math.round(7 * prog(t, SAY - .06, .4)));
  title(t, CM, 99, 'POORA PROMPT', 'FREE!', E.gold, { p1: 112, p2: 200, dim: 0, Y: 400 });
  x.save(); x.translate(W / 2, 725 + (1 - kk) * 900); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 44; rr(-480, -95, 960, 190, 95, E.bone); x.shadowBlur = 0; put(x, txt || 'Comment karo…', -410, 0, txt ? 100 : 58, txt ? E.ink : '#8b7a70', 680, txt ? big : body, 'left'); const b = 1 + .3 * R.bump(t, SENT, .3); x.fillStyle = E.ember; x.beginPath(); x.arc(385, 0, 68 * b, 0, 7); x.fill(); put(x, '↑', 385, -2, 84 * b, E.white, 110, body); x.restore();
  stamp(t, SENT + .1, 9, () => pill('PROMPT DM MEIN AATA', 58, MINT, E.ink), W / 2, 905, 0, 1.5);
  if (o > 0) { x.save(); x.globalAlpha = o; const z = outBack(prog(t, LO, .3), 1.5); cafeMark(x, W / 2, 1130, 250 * z, { glowPx: 40 }); put(x, 'ai.with.rajat', W / 2, 1330, 76 * z, E.white, 900); x.restore(); stamp(t, LO + .3, 9, () => pill('FOLLOW', 50, E.ember, E.white), W / 2, 1460, 0, 1.5); }
}
const over = t => { smoke(t); if (t >= AG && t < CL) title(t, AG, CL, 'CHARMINAR YA', 'AGARBATTI?!', E.gold, { p1: 112, p2: 140, rot: -.03, from: 2.6 }); if (t >= HA && t < CM) U.shade(960, .92); if (t >= HA && t < CM) title(t, t < WP - .55 ? HA : WP - .55, CM, t < WP - .55 ? 'HAU!' : 'AMMI KU', t < WP - .55 ? '' : 'WAPAS DO!', E.gold, { p2: t < WP - .55 ? 260 : 160, p1: 130, rot: .02 }); hook(t); bad(t); slots(t); steps(t); versus(t); };
const inner = direct({ cafe, shots, hit, state, people, over, finish, LO, tags: TAGS, quiet: shots.map(s => s[0]), shakes: [[AG, .12], [WP, .05]] });
export function draw(t, cover) { if (!cover && t >= .27) { if (t < V1 || t >= WK + .32 && t < AG || t >= S0 && t < HA || t >= CM) { x.globalAlpha = 1; over(t); finish(t); if (t < LO) U.handle(); U.talk(t, TAGS); return; } return inner(t); } x.globalAlpha = 1; x.drawImage(F.split[34], 0, 0, W, H); U.shade(1000, .62); bottom(.5); cafeMark(x, W / 2, 330, 170, { glowPx: 30 }); x.save(); x.translate(W / 2, 0); put(x, 'AI KU YE BOLO', 0, 510, 100, E.white, 940); U.glowText('7 CHEEZAAN', 670, 170, E.gold, 960); x.restore(); stampless(); }
function stampless() { x.save(); x.translate(W / 2, 1480); pill('CHARMINAR BAARISH MEIN', 64, E.ember, E.white); x.restore(); }
// ---- sounds ----
hit(0, 'boom'); hit(0, 'rain', V1); hit(w(0, 3) - .1, 'pop'); hit(w(0, 8), 'scratch'); hit(V1, 'swipe'); hit(V1, 'cafe', WK - V1); hit(MB, 'pop'); hit(WK, 'whoosh'); hit(WK + .3, 'fail'); hit(AG, 'boom'); hit(AG + .1, 'trombone'); hit(CL, 'power'); hit(SB, 'pop'); for (let i = 0; i < 7; i++) hit(SB + .14 + i * .13, 'click');
SW.slice(1).forEach((a, i) => { hit(a - .08, 'whoosh'); hit(a + .2, i === 6 ? 'correct' : 'ding'); }); [5, 6, 8, 9, 10, 11].forEach(l => hit(w(l) - .12, 'pop')); hit(SW[2], 'thud'); hit(SW[4], 'rain', SP - SW[4]); hit(SW[5], 'cup'); hit(SW[7], 'rise');
hit(SP, 'whoosh'); hit(SP + .55, 'pop'); hit(SP, 'rain', HA - SP); hit(AS, 'boom'); hit(AS + .05, 'correct'); hit(HA, 'swipe'); hit(HA + .06, 'thud'); hit(WP - .5, 'plunk'); hit(WP + .2, 'cups'); hit(CM, 'whoosh'); hit(CM, 'rain', R.L.length ? window.T.total - CM : 1); hit(CM + .15, 'pop'); hit(SAY - .06, 'keys', .4); hit(SENT, 'correct'); hit(LO, 'boom'); hit(LO + .3, 'ping');
export { cues_ as cues }; const cues_ = { ev: cues, S: [] };
