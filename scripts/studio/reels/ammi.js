// "Ammi ka andaaz se": Ammi's recipe has no measurements; one prompt makes the AI ask for what is missing. Cafe (chai/iranicafe.js) and her kitchen (chai/ammikitchen.js).
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as M from '../lib/ember.js'; import { iraniCafe } from '../chai/iranicafe.js'; import { ammiKitchen } from '../chai/ammikitchen.js';
const { THREE, W, H, g2: x, clamp, lerp, prog, inOut, outBack, outCubic } = K, { w, end, bump, shake } = R, { E, put, big, body, cafeMark } = M, PI = Math.PI, ease = k => k * k * (3 - 2 * k);
const cues = [], hit = (t, k, d) => cues.push([t, k, d]), cafe = iraniCafe(), kit = ammiKitchen(cafe.person), total = window.T?.total || 1;
const PROMPT = 'Ye Ammi ki recipe hai, sab "andaaz se". Isko exact recipe banao: gram, chammach, minute. Jo Ammi ne nahi bataya wo poocho, khud se mat maano.';

// ---- props that join the cafe: a chilli for your hand and a small robot for the table ----
const [TX, TY, TZ] = cafe.table, robot = new THREE.Group(), rb = R.robot(), RB = .155; rb.position.y = 1.87 * RB; rb.scale.setScalar(RB); robot.add(rb); robot.position.set(TX + .02, TY, TZ + .42); cafe.scene.add(robot); { const l = new THREE.PointLight('#59F0FF', 1.2, 1.4, 1.5); l.position.set(0, .35, .35); robot.add(l); }
const chilli = (() => { const g = new THREE.Group(), c = new THREE.CatmullRomCurve3([[0, 0, 0], [.02, -.12, .01], [.07, -.25, .02], [.16, -.36, .02]].map(p => new THREE.Vector3(...p))), geo = new THREE.TubeGeometry(c, 24, .05, 14); const pos = geo.attributes.position, V = new THREE.Vector3(); for (let i = 0; i < pos.count; i++) { const u = Math.floor(i / 15) / 24, p = c.getPointAt(Math.min(1, u)); V.fromBufferAttribute(pos, i).sub(p).multiplyScalar(u < .15 ? .8 + u : 1 - .95 * ((u - .15) / .85) ** 1.6).add(p); pos.setXYZ(i, V.x, V.y, V.z); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#E3201B', roughness: .22, emissive: '#400' })), st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .022, .13, 12), new THREE.MeshStandardMaterial({ color: '#3FA34D' })), cap = new THREE.Mesh(new THREE.SphereGeometry(.05, 20, 14), m.material), calyx = new THREE.Mesh(new THREE.SphereGeometry(.047, 20, 10, 0, 7, 0, 1.3), st.material); cap.position.y = -.012; calyx.position.y = .004; st.position.y = .1; m.castShadow = cap.castShadow = true; g.add(m, cap, calyx, st); g.scale.setScalar(1.25); cafe.scene.add(g); return g; })();

// ---- when things happen, from the spoken words ----
const HD = w(0, 1) - .06, KH = w(0, 5) - .08, AN = w(0, 8) - .1, NA = w(1) - .14, SC = w(1, 1) - .06, SM = w(1, 3) - .1, MI = w(2) - .14, HI = w(3) - .12, FI = w(3, 2) + .1, KD = w(4) - .12, KB = w(5) - .12, FL = w(5, 2) + .16, PA = w(6) - .14, PB = w(6, 4) - .06, RW = end(6) + .02, RU = w(7) - .06, PH = w(7, 1) - .08, PR = w(7, 7) - .1, PR2 = PR + 1.45, QA = w(8) - .12, QB = w(8, 4) - .06, SA = w(9) - .12, BO = w(9, 2) - .06, BA = w(9, 6) - .06, NP = w(10) - .12, RC = w(10, 3) - .08, RC2 = RC + 1.7, HS = w(11) - .14, HH = w(11, 2) - .08, WO = w(12) - .14, WS = w(12, 4) - .06, FO = w(13) - .12, FP = w(13, 4) - .02, CM = w(13, 6) - .1, LO = end(13) + .08;
const speaking = t => { const l = R.L.find(l => t >= l.words[0].a - .03 && t < l.b); return l ? { [l.who]: 1 } : {}; };
// ---- shots: [start, camera from, camera to, look at, kitchen?] ----
const C = cafe.CUP, SHT = [
  [0, [.2, 1.75, 4.1], [.3, 1.7, 3.4], [.42, 1.35, 0]], [HD, [-.1, 2.9, 3.9], [-.45, 2.6, 3.1], [-.55, 1.72, .5], 1], [KH, [.9, 2.15, 6.0], [.3, 2.0, 5.2], [0, 1.72, .6], 1], [AN, [-.5, 1.8, 4.6], [0, 1.7, 3.5], [0, 1.5, .9], 1],
  [NA, [.7, 2.35, 5.4], [.45, 2.3, 4.9], [.15, 1.85, 0], 1], [SC, [1.15, 2.05, 3.2], [.8, 1.95, 2.7], [.62, 1.32, .5], 1], [SM, [.2, 2.25, 3.4], [.1, 2.2, 2.9], [0, 2.02, -.3], 1], [MI, [1.05, 1.8, 3.4], [.8, 1.74, 2.9], [.42, 1.5, 0]],
  [HI, [-.2, 2.4, 5.4], [-.45, 2.35, 4.8], [-.2, 1.9, .1], 1], [FI, [-1.7, 2.0, 5.4], [-1.3, 2.05, 5.0], [-.35, 2.05, .2], 1], [KD, [1.1, 2.3, 1.5], [1.5, 2.25, .6], [1.72, 2.22, -1.83]], [KB, [-.6, 2.45, 3.9], [-.5, 2.35, 3.3], [-.25, 2.05, 0], 1], [FL, [.9, 1.9, 4.6], [1.1, 1.7, 4.1], [1.55, 1.35, -1.6]],
  [PA, [-1.15, 2.0, 2.7], [-1.2, 1.95, 2.3], [-1.3, 1.72, -1.2]], [PB, [-.3, 2.2, 2.3], [-.45, 2.15, 1.9], [-1.32, 1.75, -1.2]], [RW, [-1.3, 2.05, 5.0], [-.45, 2.35, 4.8], [-.3, 1.9, .1], 1], [RU, [.45, 1.75, 3.4], [.47, 1.74, 3.0], [.5, 1.5, 0]], [PH, [2.9, 2.6, 7.4], [2.4, 2.5, 6.8], [.2, 1.3, 0]],
  [PR, [3.6, 4.4, 14.2], [2.2, 4.2, 13.6], [0, 3.15, -.5]], [PR2, [-3.2, 4, 13.8], [-2.0, 4.1, 13.4], [0, 3.15, -.5]], [QA, [-.35, 2.0, 3.9], [.05, 1.9, 3.3], [.5, 1.35, .5]], [QB, [1.0, 1.75, 3.6], [.75, 1.72, 3.2], [.5, 1.52, .5]],
  [SA, [-1.2, 2.3, 5.6], [-.8, 2.2, 5.0], [-.05, 1.55, .6]], [BO, [1.15, 1.75, 3.3], [.85, 1.65, 2.8], [.42, 1.3, .8]], [BA, [1.1, 2.0, 3.9], [.9, 1.98, 3.4], [-.5, 1.72, .7]], [NP, [1.1, 2.3, 4.9], [.8, 2.2, 4.3], [.3, 1.8, .1], 1], [RC, [2.6, 3.6, 11.5], [1.4, 3.5, 11], [0, 2.8, -.5]], [RC2, [-2.6, 3.5, 11.5], [-1.4, 3.4, 11], [0, 2.8, -.5]],
  [HS, [0, 2.25, 3.9], [0, 2.18, 3.2], [0, 2.0, -.3], 1], [HH, [.35, 2.3, 3.6], [.2, 2.2, 3.0], [0, 1.88, 0], 1], [WO, [1.2, 2.05, 3.9], [1.0, 2.0, 3.3], [-.5, 1.75, .7]], [WS, [.35, 1.75, 3.2], [.2, 1.65, 2.6], [C.x + .02, 1.38, .75]],
  [FO, [.75, 1.8, 3.9], [.6, 1.76, 3.4], [.45, 1.5, 0]], [FP, [-.4, 2.3, 4.0], [-.15, 2.2, 3.4], [0, 1.98, -.2], 1], [CM, [2.6, 3.8, 13.6], [1.6, 3.8, 13.0], [0, 3.3, -.5]], [LO, [-2.0, 3.6, 12.6], [-.8, 3.6, 12], [0, 3.2, -.5]]];
function shot(t) {
  const i = SHT.findLastIndex(s => t >= s[0]), s = SHT[i], q = (SHT[i + 1]?.[0] ?? total) - s[0], k = outCubic(prog(t, s[0], q)) * .6 + prog(t, s[0], q) * .4, j = shake(t, .02, .05) + shake(t, w(0, 8), .13) + shake(t, FI + .05, .12) + shake(t, FL + .42, .1) + shake(t, RU, .08) + shake(t, w(13, 8), .03) + (t > FI && t < KD ? .012 * Math.sin(t * 60) : 0), p = s[1].map((a, n) => lerp(a, s[2][n], k));
  K.camera.position.set(p[0], p[1] + j, p[2]); K.camera.up.set(0, 1, 0); K.camera.lookAt(s[3][0], s[3][1] + j * .5, s[3][2]); return s[4];
}
// ---- what the cafe is doing ----
function cafeState(t) {
  const talk = speaking(t), s = { talk, bill: 0, hour: 5.1 };
  if (t < HD) return { ...s, wave: 1 };
  if (t >= KD && t < PA) return { ...s, hour: 5.1 + 9 * ease(prog(t, KD, FL - KD)), clockFall: prog(t, FL + .05, .75), look: .5 };
  if (t < RW) return { ...s, look: .1 };
  if (t < PR) return { ...s, look: t > PH ? .45 : 0, wave: t < PH ? 1 : 0 };
  if (t < SA) return { ...s, look: t > QA ? .12 * Math.sin(t * 5) : .3 };
  if (t < NP) return { ...s, rent: 1, look: -.35 };
  if (t >= WO && t < FO) return { ...s, rent: 1, look: -.3, night: .55, hour: 7.3 };
  if (t >= FO) return { ...s, look: 0, night: .55 * (1 - prog(t, FO, .3)), wave: t > CM ? 1 : 0, bill: t > LO ? 1 : 0 };
  return s;
}
function cafeProps(t) {
  const c = t >= MI - .05 && t < HI; chilli.visible = c; if (c) { const k = outBack(prog(t, MI, .3)); chilli.position.set(.06, 1.62 + .02 * Math.sin(t * 9), .42); chilli.rotation.set(0, t * 2.4, -.3 + .1 * Math.sin(t * 8)); chilli.scale.setScalar(1.25 * Math.max(.01, k)); }
  const on = t >= QA && t < NP || t >= RC && t < HS || t >= CM; robot.visible = on; if (!on) return; const k = t < SA ? R.L.length && K.spring(prog(t, QA + .05, .6)) : 1, b = t >= BO && t < NP ? 1.15 * ease(prog(t, BO + .1, .3)) * (1 - .35 * bump(t, BO + .75, .5)) : 0; robot.scale.setScalar(Math.max(.01, k)); robot.rotation.set(b * .42, t < SA ? .3 * Math.sin(t * 5) : t < NP ? -.5 : 0, 0); robot.position.y = TY + (t < SA ? .05 * Math.abs(Math.sin(t * 8)) : 0); const e = (t * .5) % 1 < .05 ? .15 : 1; rb.userData.eyes.forEach(q => { q.scale.set(1, b > .3 ? .2 : e, .4); }); rb.userData.tip.material.color.set(t % .4 < .2 ? '#FF6B4A' : '#FFC91F');
}
// ---- and Ammi ----
function kitState(t) {
  const s = { talk: speaking(t).ammi, steam: .6 };
  if (t < NA) { const n = t < KH ? 0 : t < AN - .1 ? 3 * prog(t, KH, AN - KH - .2) : 3 + prog(t, w(0, 8) - .2, .42); return { ...s, lid: ease(prog(t, HD + .05, .5)), steam: 1, tins: n, look: t > AN ? 0 : .1 }; }
  if (t < MI) return { ...s, salt: prog(t, NA + .05, .5) * (1 - prog(t, SM - .1, .2)), needleTurn: 3.2 * ease(prog(t, NA + .3, SM - NA)), look: t < SC ? .25 : 0, nod: t > SM ? .6 : 0 };
  if (t < KD) return { ...s, chilli: prog(t, HI, .35), fire: t < FI ? 0 : outCubic(prog(t, FI, .22)), look: -.3, lid: 1 };
  if (t < FL) return { ...s, lid: 1, steam: 1.6, look: -.2, nod: .5, salt: 0 };
  if (t < RU) { const b = 1 - prog(t, RW, RU - RW); return { ...s, chilli: b, fire: Math.max(0, b * 1.4 - .4), look: -.3, lid: 1, needleTurn: 5 * b, talk: b > .3 }; }
  if (t < RC) return { ...s, needleTurn: .68 + .1 * Math.exp(-6 * (t - NP)) * Math.sin((t - NP) * 22), salt: .001, look: .2, nod: .8, lid: 0 };
  if (t < WO) { const d = prog(t, HS, .25); return { ...s, dim: d, sad: d, steam: .3, reach: ease(prog(t, HH, .4)) }; }
  return { ...s, nod: 1, steam: .8, look: .05 };
}

// ---- 2D pieces ----
const rr = (X, Y, w_, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(X, Y, w_, h, r); x.fill(); };
const stamp = (t, a, d, fn, X, Y, rot = 0, from = 1.7) => { const k = prog(t, a, .16); if (k <= 0 || t > a + d) return; const o = prog(t, a + d - .1, .1); x.save(); x.globalAlpha = Math.min(1, k * 2) * (1 - o); x.translate(X, Y); x.rotate(rot); const q = lerp(from, 1, outBack(k, 1.6)); x.scale(q, q); fn(); x.restore(); };
const pill = (s, px, bg, fg) => { x.font = big(px, 800); const l = x.measureText(s).width; rr(-l / 2 - 44, -px * .85, l + 88, px * 1.7, 30, bg); put(x, s, 0, 0, px, fg); };
const shade = (h, a) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(14,6,14,${a})`); g.addColorStop(.6, `rgba(14,6,14,${a * .75})`); g.addColorStop(1, 'rgba(14,6,14,0)'); x.fillStyle = g; x.fillRect(0, 0, W, h); };
const glowText = (s, y, px, col, fit = 960) => { x.save(); x.shadowColor = '#FF5A20'; x.shadowBlur = 46; put(x, s, 0, y, px, col, fit); x.restore(); };
function hook(t) {
  if (t >= NA) return;
  if (t < HD) return shade(760, .92), stamp(t, -.2, HD + .15, () => glowText('MIYAN!', 0, 190, E.white), W / 2, 330, -.04, 1.2);
  shade(860, .88);
  if (t < KH) stamp(t, HD, KH - HD, () => { put(x, 'AMMI KI', 0, -75, 100, E.white, 900); glowText('BIRYANI', 80, 165, E.gold); }, W / 2, 350, -.02);
  else if (t < AN) stamp(t, KH, AN - KH, () => { put(x, 'SABSE', 0, -75, 90, E.white, 900); if (t > w(0, 6) - .05) glowText('KHATARNAK', 70, 130, E.ember, 960); if (t > w(0, 7) - .05) put(x, 'MASALA', 0, 200, 90, E.white, 900); }, W / 2, 320, 0);
  else stamp(t, AN, NA - AN, () => glowText('"ANDAAZ SE"', 0, 150, E.ember, 980), W / 2, 330, -.04, 2.4);
}
// video call furniture: her name on top, you in the corner
const mini = document.createElement('canvas'); mini.width = 300; mini.height = 400; const cam2 = new THREE.PerspectiveCamera(30, 300 / 400, .1, 60); cam2.position.set(.35, 1.7, 3.1); cam2.lookAt(.5, 1.45, 0);
function drawYou(t) { const r = K.renderer; robot.visible = chilli.visible = false; r.setViewport(0, 0, 300, 400); r.setScissor(0, 0, 300, 400); r.setScissorTest(true); cafe.update(t + 3, { talk: speaking(t), look: -.1 }, cam2, r); r.setScissorTest(false); r.setViewport(0, 0, W, H); mini.getContext('2d').drawImage(r.domElement, 0, H - 400, 300, 400, 0, 0, 300, 400); }
const inCall = t => t >= NA && t < MI || t >= HI && t < KD || t >= KB && t < FL || t >= HS && t < WO || t >= NP && t < RC;
function callUi(t) {
  if (!inCall(t)) return; shade(420, .7); const s = Math.floor(t * 1.0) + 7; x.save(); x.translate(56, 196); rr(0, 0, 470, 104, 52, 'rgba(10,8,18,.72)'); x.fillStyle = '#FF9AC8'; x.beginPath(); x.arc(54, 52, 36, 0, 7); x.fill(); put(x, 'A', 54, 54, 42, E.ink); put(x, 'AMMI', 110, 40, 40, E.white, 300, big, 'left'); x.fillStyle = '#3ADB76'; x.beginPath(); x.arc(120, 78, 8, 0, 7); x.fill(); put(x, `video call 0:${String(s).padStart(2, '0')}`, 140, 79, 28, '#D6D0DA', 320, p => body(p, 600), 'left'); x.restore();
  x.save(); x.beginPath(); x.roundRect(752, 96, 270, 360, 36); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30; x.fill(); x.shadowBlur = 0; x.beginPath(); x.roundRect(759, 103, 256, 346, 30); x.clip(); x.drawImage(mini, 759, 103, 256, 346); x.restore();
}
function kitText(t) {
  stamp(t, w(1) - .05, SC - w(1), () => pill('NAMAK KITNA?', 74, E.bone, E.ink), W / 2, 620, -.03);
  stamp(t, w(1, 1), SM - w(1, 1), () => pill('ANDAAZ SE', 100, E.ember, E.white), W / 2, 620, .03, 2);
  if (t >= MI && t < HI) { shade(760, .97); stamp(t, MI, HI - MI, () => glowText('MIRCHI?', 0, 170, E.white), W / 2, 330, -.03); }
  stamp(t, w(3, 1), KD - w(3, 1), () => pill('HISAAB SE', 100, E.ember, E.white), W / 2, 620, -.03, 2);
  if (t >= KD && t < KB) { shade(700, .9); stamp(t, KD, KB - KD, () => glowText('KITNI DER?', 0, 140, E.white), W / 2, 330, -.03); }
  stamp(t, w(5), FL - w(5), () => pill('KHUSHBU TAK', 92, E.ember, E.white), W / 2, 620, .03, 2);
  if (t >= PA && t < RW) { shade(760, .9); if (t < PB) stamp(t, PA, PB - PA, () => glowText('RECIPE?', 0, 160, E.white), W / 2, 330, -.03); else stamp(t, w(6, 4) - .04, RW - w(6, 4), () => glowText('PAHELI!', 0, 180, E.ember), W / 2, 330, .03, 2); const r = K.rng(4); for (let i = 0; i < 9; i++) { const a = PA + .1 + i * .16, k = prog(t, a, .25), X = 110 + r() * 860, Y = 560 + r() * 320, z = 70 + r() * 70, q = r(); if (k > 0) { x.save(); x.translate(X, Y - 60 * (t - a)); x.rotate(.3 * Math.sin(t * 3 + i)); x.scale(outBack(k), outBack(k)); put(x, '?', 0, 0, z, q > .5 ? E.gold : E.ember); x.restore(); } } }
  stamp(t, NP + .1, RC - NP - .1, () => pill('750 GRAM ✓', 92, '#2FA36B', E.white), W / 2, 620, -.02, 1.8);
}
function rewindFx(t) { const k = prog(t, RW, .06) * (1 - prog(t, RU - .08, .08)); if (k <= 0) return; const r = K.rng(Math.floor(t * 30) + 5); x.save(); for (let i = 0; i < 7; i++) { const y = ((r() * H + t * 900) % H), h = 14 + r() * 90, dx = (r() - .5) * 90 * k; x.drawImage(K.out, 0, y, W, h, dx, y, W, h); } x.globalAlpha = .13 * k; x.fillStyle = '#000'; for (let y = 0; y < H; y += 8) x.fillRect(0, y, W, 3); x.globalAlpha = .5 * k; x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) x.fillRect(r() * W, r() * H, 30 + r() * 160, 3); x.restore();
  stamp(t, RW, RU - RW, () => { rr(-330, -80, 660, 160, 40, E.ember); x.fillStyle = E.white; for (const X of [-270, -205]) { x.beginPath(); x.moveTo(X + 62, -38); x.lineTo(X, 0); x.lineTo(X + 62, 38); x.fill(); } put(x, 'REWIND', 75, 0, 74, E.white, 400); }, W / 2, 360); }
function ruko(t) { if (t < RU || t >= PH) return; shade(800, .92); stamp(t, RU, PH - RU, () => glowText('RUKO!', 0, 230, E.ember), W / 2, 360, -.05, 2.4); }
// her words go into the phone as notes
const NOTES = [['Namak:', 'andaaz se'], ['Mirchi:', 'hisaab se'], ['Kitni der:', 'khushbu tak']];
function notes(t) {
  if (t < PH || t > PR + .2) return; const z = outBack(prog(t, PH, .26), 1.1), o = prog(t, PR, .18); x.save(); x.globalAlpha = .5 * (1 - o); x.fillStyle = '#0B0608'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.translate(W / 2, 770 + (1 - z) * 1500 - o * 1700); x.rotate(-.03); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60; rr(-375, -590, 750, 1180, 90, '#14121F'); x.shadowBlur = 0; rr(-345, -560, 690, 1120, 66, '#FFF8EA'); rr(-345, -560, 690, 180, 66, '#FFC46B'); x.fillStyle = '#FFC46B'; x.fillRect(-345, -470, 690, 90); put(x, 'AMMI KI BAAT', 0, -462, 62, E.ink, 620);
  NOTES.forEach(([a, b], i) => { const st = [w(7, 1), w(7, 3), w(7, 6)][i] - .06, k = prog(t, st, .3), y = -260 + i * 230; x.strokeStyle = '#E5D3BC'; x.lineWidth = 3; x.beginPath(); x.moveTo(-300, y + 110); x.lineTo(300, y + 110); x.stroke(); if (k <= 0) return; put(x, a, -300, y - 32, 44, '#8b7466', 600, p => body(p, 700), 'left'); put(x, b.slice(0, Math.ceil(k * b.length)), -300, y + 42, 74, E.deep, 600, big, 'left'); }); x.restore();
}
// ---- the prompt, typed on a card ----
const PX = 47, LH = 66, CW = 890, KEY = [['"andaaz se"', .9], ['gram, chammach, minute', 1.35], ['wo poocho', 1.8], ['khud se mat maano', 2.1]], LAY = (() => { x.font = body(PX, 700); const L = [[]]; let X = 0, i = 0; for (const wd of PROMPT.split(' ')) { const l = x.measureText(wd).width; if (X + l > CW) { L.push([]); X = 0; } L.at(-1).push({ s: wd, X, l, i, key: KEY.find(([s]) => { const p = PROMPT.indexOf(s); return p <= i && i < p + s.length; }) }); X += l + 13; i += wd.length + 1; } return L; })();
function card(t) {
  const a = PR, b = QA, k = prog(t, a, .25), o = prog(t, b - .16, .16); if (k <= 0 || o >= 1) return; const h = 130 + LAY.length * LH + 30, y = 230 - (1 - outBack(k, 1.2)) * 520 - o * 800, len = PROMPT.length, typed = len * prog(t, a + .2, 1.9);
  x.save(); x.shadowColor = 'rgba(20,8,4,.5)'; x.shadowBlur = 50; x.shadowOffsetY = 18; rr(50, y, 980, h, 44, E.bone); x.restore(); rr(90, y + 34, 300, 66, 33, E.ember); put(x, 'EK PROMPT', 240, y + 67, 36, E.white); cafeMark(x, 950, y + 74, 116); x.textAlign = 'left'; x.textBaseline = 'middle'; let cx = 90, cy = y + 160;
  LAY.forEach((ln, r) => ln.forEach(d => { if (d.i >= typed) return; const s = d.s.slice(0, Math.ceil(typed - d.i)), Y = y + 160 + r * LH, on = d.key ? prog(t, a + .2 + d.key[1], .12) : 0; if (on) { x.fillStyle = '#FFC9B0'; x.fillRect(90 + d.X - 6, Y - 29, (d.l + 14) * on, 58); } x.font = body(PX, 700); x.fillStyle = on ? E.deep : E.ink; x.fillText(s, 90 + d.X, Y, d.l + 1); cx = 90 + d.X + x.measureText(s).width; cy = Y; }));
  if (typed < len || t % .5 < .28) rr(cx + 6, cy - 26, 7, 52, 3, E.ember);
}
const QS = [['CHAWAL KITNE?', 4], ['DAHI KITNA?', 5], ['AANCH KAISI?', 6]];
function questions(t) {
  if (t < QA || t >= SA) return; shade(900, .85); if (t < QB) return stamp(t, QA, QB - QA, () => put(x, 'AI NE KYA KIYA?', 0, 0, 96, E.white, 940), W / 2, 330, -.02);
  QS.forEach(([s, i], n) => { const a = w(8, i) - .05, k = prog(t, a, .22), o = prog(t, SA - .14, .14); if (k <= 0) return; x.save(); x.globalAlpha = Math.min(1, k * 2) * (1 - o); x.translate(W / 2 + (n % 2 ? 40 : -40), 270 + n * 190); x.rotate([-.04, .03, -.02][n]); const q = lerp(.3, 1, outBack(k, 2)); x.scale(q, q); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30; rr(-420, -78, 840, 156, 50, n === 1 ? E.gold : E.bone); x.shadowBlur = 0; put(x, s, 0, 4, 80, E.ink, 760); x.restore(); });
}
function chichaText(t) { stamp(t, w(9, 5) - .04, NP - w(9, 5), () => pill('AI BHI BACCHA!', 84, E.ember, E.white), W / 2, 400, -.03, 2); if (t >= BO && t < w(9, 5)) stamp(t, BO, w(9, 5) - BO, () => pill('SALAAM, AMMI', 80, E.bone, E.ink), W / 2, 400, .02); }
// ---- the recipe card: her measurements, not the AI's ----
const ROWS = [['GOSHT', 1, 'kilo'], ['CHAWAL', 750, 'gram'], ['DAHI', 250, 'gram'], ['LAAL MIRCHI', 2, 'chhote chammach'], ['ADRAK LEHSUN', 3, 'bade chammach'], ['DUM', 45, 'minute']];
const rowAt = i => RC + .3 + i * .3;
function recipe(t) {
  if (t < RC || t >= HS) return; const z = outBack(prog(t, RC, .28), 1.1), o = prog(t, HS - .14, .14); x.save(); x.globalAlpha = .55 * (1 - o); x.fillStyle = '#0B0608'; x.fillRect(0, 0, W, H); x.globalAlpha = 1 - o; x.translate(W / 2, 800 + (1 - z) * 1400); x.rotate(.012 * Math.sin(t * 2)); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60; rr(-460, -590, 920, 1170, 50, E.bone); x.shadowBlur = 0; rr(-460, -590, 920, 190, 50, '#8E2F6B'); x.fillStyle = '#8E2F6B'; x.fillRect(-460, -480, 920, 80); put(x, 'AMMI KI BIRYANI', 0, -492, 78, E.white, 840);
  ROWS.forEach(([n, v, u], i) => { const a = rowAt(i), k = prog(t, a, .2), y = -318 + i * 140; x.strokeStyle = '#E5D3BC'; x.lineWidth = 3; x.beginPath(); x.moveTo(-410, y + 70); x.lineTo(410, y + 70); x.stroke(); if (k <= 0) { put(x, 'andaaz se', 410, y, 44, '#C9B8AA', 400, p => body(p, 600), 'right'); put(x, n, -410, y, 46, '#C9B8AA', 420, big, 'left'); return; } if (k < 1) { x.fillStyle = `rgba(255,196,107,${1 - k})`; x.fillRect(-440, y - 66, 880, 134); } put(x, n, -410, y, 46, E.ink, 420, big, 'left'); const c = Math.round(v * outCubic(prog(t, a, .25))), long = u.length > 6; put(x, String(c), long ? 90 : 210, y, 78, E.ember, 260, big, 'right'); put(x, u, long ? 112 : 232, y + 8, long ? 39 : 44, E.ink, 330, p => body(p, 700), 'left'); });
  put(x, 'Naap Ammi ka, likhai AI ki', 0, 528, 42, '#8b7466', 800, p => body(p, 700)); stamp(t, rowAt(6), 9, () => { x.strokeStyle = '#2FA36B'; x.lineWidth = 12; x.beginPath(); x.roundRect(-215, -72, 430, 144, 24); x.stroke(); put(x, 'EXACT!', 0, 4, 84, '#2FA36B'); }, 250, -672, .06, 2.4); x.restore();
}
function swaad(t) { if (t < WS || t >= FO) return; shade(620, .6); stamp(t, WS, FO - WS, () => { x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(-450, -120, 900, 240, 44, E.bone); x.shadowBlur = 0; put(x, 'AMMI KE HAATH KA', -405, -44, 46, E.ink, 560, big, 'left'); put(x, 'SWAAD', -405, 44, 84, E.deep, 560, big, 'left'); const s = 1 + .06 * Math.sin(t * 6); x.save(); x.translate(290, 0); x.scale(s, s); x.strokeStyle = E.ember; x.lineWidth = 24; x.lineCap = 'round'; const n = 60, q = Math.ceil(n * prog(t, WS + .15, .7)); x.beginPath(); for (let i = 0; i <= q; i++) { const a = i / n * PI * 2 + PI / 2, d = 1 + Math.sin(a) ** 2, X = 118 * Math.cos(a) / d, Y = 150 * Math.sin(a) * Math.cos(a) / d; x[i ? 'lineTo' : 'moveTo'](X, Y); } x.stroke(); x.restore(); }, W / 2, 380, -.02, 1.3); }
function phone(t) {
  if (t < FO || t >= CM) return; const z = outBack(prog(t, FO, .26), 1.1), got = t >= FP, o = prog(t, FP - .02, .16), sh = Math.sin(t * 80) * 7; if (!got || o < 1) { x.save(); x.globalAlpha = 1 - o; x.translate(W / 2 + sh, 600 + (1 - z) * 1500); x.rotate(-.03); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60; rr(-320, -400, 640, 860, 80, '#14121F'); x.shadowBlur = 0; rr(-292, -372, 584, 804, 58, '#2C1230'); const p = (t * 1.6) % 1; x.strokeStyle = `rgba(255,154,200,${1 - p})`; x.lineWidth = 8; x.beginPath(); x.arc(0, -120, 120 + 90 * p, 0, 7); x.stroke(); x.fillStyle = '#FF9AC8'; x.beginPath(); x.arc(0, -120, 120, 0, 7); x.fill(); put(x, 'A', 0, -112, 140, E.ink); put(x, 'AMMI', 0, 110, 92, E.white); put(x, 'calling…', 0, 195, 44, '#E9C9DC', 500, body); x.fillStyle = '#2FC466'; x.beginPath(); x.arc(0, 325, 62 * (1 + .08 * Math.sin(t * 20)), 0, 7); x.fill(); put(x, '✆', 0, 330, 72, E.white, 100, q => `${q}px sans-serif`); x.restore(); }
  if (got) stamp(t, FP + .1, CM - FP - .1, () => pill('"HELLO, BETA!"', 84, '#FF9AC8', E.ink), W / 2, 420, -.03);
}
// ---- the end: comment word, then the cafe bill with the whole prompt on it ----
const BPX = 39, BLH = 53, BL = (() => { x.font = body(BPX, 700); const o = ['']; for (const wd of PROMPT.split(' ')) { const n = (o.at(-1) + ' ' + wd).trim(); if (x.measureText(n).width > 660) o.push(wd); else o[o.length - 1] = n; } return o; })();
function bill(t) {
  if (t < CM) return; const BH = 330 + BL.length * BLH, k = ease(prog(t, CM + .1, .95)), top = 560, vis = BH * k; shade(1920, .62); x.save(); x.beginPath(); x.rect(0, top, W, 1400); x.clip(); x.translate(W / 2, top - BH + vis); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 44; x.fillStyle = '#FFFDF6'; x.beginPath(); x.moveTo(-370, 0); x.lineTo(370, 0); x.lineTo(370, BH); for (let i = 1; i <= 20; i++) x.lineTo(370 - i * 37, BH + (i % 2 ? 20 : 0)); x.closePath(); x.fill(); x.shadowBlur = 0; put(x, 'CHICHA KA AI CAFE', 0, 62, 50, '#B4392B', 660); x.fillStyle = E.ink; x.fillRect(-330, 104, 660, 4); put(x, 'PROMPT NO. 2', -330, 142, 32, E.ink, 400, big, 'left'); put(x, 'FREE', 330, 142, 32, '#B4392B', 200, big, 'right');
  x.font = body(BPX, 700); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = E.ink; BL.forEach((l, i) => x.fillText(l, -330, 208 + i * BLH)); const y = 208 + BL.length * BLH; x.fillRect(-330, y, 660, 4); put(x, 'TOTAL: 1 COMMENT', 0, y + 50, 44, E.ink, 660); x.restore(); rr(W / 2 - 425, top - 26, 850, 50, 25, '#1b1416'); rr(W / 2 - 390, top - 6, 780, 10, 5, '#000');
}
function finish(t) {
  if (t < CM) return; bill(t); const c0 = CM + .02, kk = prog(t, c0, .22), o = prog(t, LO - .02, .14), wa = w(13, 8), sent = end(13) - .22, s = 'AMMI'.slice(0, Math.round(4 * prog(t, wa - .1, .34)));
  if (o < 1) { x.save(); x.globalAlpha = 1 - o; x.translate(W / 2, 350 - (1 - outBack(kk, 1.2)) * 500); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(-470, -85, 940, 170, 85, E.bone); x.shadowBlur = 0; put(x, s || 'Add a comment…', -400, 0, s ? 82 : 52, s ? E.ink : '#9b8a80', 640, s ? big : body, 'left'); if (s && t % .4 < .25) { x.font = big(82); rr(-392 + x.measureText(s).width, -42, 8, 84, 4, E.ember); } const b = 1 + .25 * bump(t, sent, .25); x.beginPath(); x.fillStyle = E.ember; x.arc(385, 0, 62 * b, 0, 7); x.fill(); put(x, '↑', 385, -2, 78 * b, E.white, 100, body); x.restore(); }
  const f = prog(t, LO, .3); if (f > 0) { const z = outBack(f, 1.6); x.save(); x.globalAlpha = Math.min(1, f * 2); cafeMark(x, W / 2, 215, 290 * z, { glowPx: 40, spark: 1 + .18 * Math.sin(t * 7) }); put(x, 'ai.with.rajat', W / 2, 410, 88 * z, E.white, 960); x.restore(); const b = prog(t, LO + .35, .2); if (b > 0) { x.save(); x.translate(W / 2, 1440); const u = outBack(b) * (1 + .05 * Math.sin(t * 8)); x.scale(u, u); x.shadowColor = '#FF5A20'; x.shadowBlur = 40; rr(-250, -58, 500, 116, 58, E.ember); x.shadowBlur = 0; put(x, 'FOLLOW', 0, 0, 58, E.white); x.restore(); } }
}
// ---- sounds ----
SHT.slice(1).forEach((s, i) => { if (![AN, FI, FL, RW, RU, HS, HH, WO, LO].includes(s[0])) hit(s[0] - .06, i % 2 ? 'whoosh' : 'swipe'); });
hit(0, 'boom'); hit(0, 'cafe', HD); hit(.05, 'cups'); hit(HD + .05, 'cup'); hit(HD + .15, 'steam'); hit(HD + .3, 'steam'); [0, 1, 2].forEach(i => hit(KH + (i + .93) / 3 * (AN - KH - .2), 'thud')); hit(AN - .55, 'rise'); hit(w(0, 8) - .02, 'boom'); hit(w(0, 8), 'cups'); hit(w(0, 8) + .12, 'thud'); hit(w(0, 9) + .1, 'trombone');
hit(NA + .05, 'ping'); hit(NA + .2, 'pour', SM - NA - .3); hit(w(1, 1), 'pop'); hit(SC, 'ticks'); hit(SC + .5, 'ticks'); hit(SM, 'ding'); hit(MI + .05, 'pop'); hit(HI + .15, 'pour', FI - HI); hit(w(3, 1), 'pop'); hit(FI, 'boom'); hit(FI, 'whoosh'); hit(FI + .1, 'steam'); hit(FI + .5, 'steam'); hit(KD, 'ticks'); hit(KD + .4, 'ticks'); hit(KB + .1, 'steam'); hit(w(5), 'pop'); hit(FL + .05, 'snap'); hit(FL + .43, 'thud'); hit(FL + .46, 'cups'); hit(FL + .62, 'cup');
[0, 2, 4, 6].forEach(i => hit(PA + .1 + i * .16, 'pop')); hit(w(6, 4), 'fail'); hit(RW, 'rewind', RU - RW); hit(RU, 'scratch'); hit(RU, 'boom'); hit(RU + .05, 'still', PH - RU); hit(PH, 'plop'); [w(7, 1), w(7, 3), w(7, 6)].forEach(a => hit(a - .06, 'keys', .3)); hit(PR, 'plop'); hit(PR + .2, 'keys', 1.9); KEY.forEach(([, a]) => hit(PR + .2 + a, 'click')); hit(PR + 2.15, 'power');
hit(QA + .05, 'pop'); hit(QA + .2, 'ding'); QS.forEach(([, i]) => hit(w(8, i) - .05, 'plop')); hit(QB + .9, 'ping'); hit(w(9), 'pop'); hit(BO + .1, 'swipe'); hit(BO + .4, 'thud'); hit(w(9, 5) - .04, 'ding'); hit(w(9, 7), 'cups'); hit(NP + .1, 'correct'); ROWS.forEach((_, i) => { hit(rowAt(i), i % 2 ? 'plop' : 'pop'); hit(rowAt(i) + .02, 'click'); }); hit(rowAt(6), 'boom'); hit(rowAt(6) + .05, 'cash');
hit(HS, 'hush', WO - HS); hit(WO, 'cafe', CM - WO); hit(WO + .1, 'cup'); hit(WS, 'plop'); hit(WS + .2, 'steam'); hit(WS + .3, 'ding'); hit(FO, 'vibrate'); hit(FO + .05, 'ring'); hit(FP, 'correct'); hit(FP + .12, 'pop'); hit(CM, 'pop'); hit(CM + .1, 'ticks'); hit(CM + .55, 'ticks'); hit(w(13, 8) - .1, 'keys', .35); hit(end(13) - .22, 'correct'); hit(LO, 'boom'); hit(LO + .1, 'cash'); hit(LO + .35, 'ping'); hit(LO + 1.4, 'cups');
export { cues_ as cues }; const cues_ = { ev: cues, S: [] };

export function draw(t, cover) {
  if (cover) { K.camera.position.set(0, 2.35, 5.9); K.camera.up.set(0, 1, 0); K.camera.lookAt(0, 2.25, 0); kit.update(7.35, { tins: 4, fire: .03, lid: 1, steam: .5, reach: .0, talk: 1, look: .06 }); K.renderer.render(kit.scene, K.camera); x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0); M.bloom(.15); shade(980, .95); cafeMark(x, W / 2, 190, 190, { glowPx: 30 }); x.save(); x.translate(W / 2, 0); put(x, 'AMMI KA', 0, 370, 120, E.white, 900); glowText('"ANDAAZ SE"', 520, 150, E.ember, 960); x.restore(); return; }
  const kitchen = shot(t); if (kitchen) { if (inCall(t)) drawYou(t); kit.update(t, kitState(t)); K.renderer.render(kit.scene, K.camera); } else { cafeProps(t); cafe.update(t + 3, cafeState(t), K.camera, K.renderer); }
  x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0); M.bloom(kitchen ? .12 : .22); shade(230, .8);
  if (t >= FI && t < KD) { x.save(); x.globalAlpha = .5 * (1 - prog(t, FI, .18)); x.fillStyle = '#FFD08A'; x.fillRect(0, 0, W, H); x.restore(); }
  rewindFx(t); callUi(t); hook(t); kitText(t); ruko(t); notes(t); card(t); questions(t); chichaText(t); recipe(t); swaad(t); phone(t); finish(t);
  if (t < LO) { cafeMark(x, 84, 122, 92, { glowPx: 14 }); x.fillStyle = E.white; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = big(33, 700); x.fillText('ai.with.rajat', 146, 126); }
  const l = R.L.find(l => t >= l.a - .03 && t < l.b + .1); if (l) { const i = Math.max(0, l.words.findLastIndex(q => t >= q.a - .03)), c = l.chunks.find(c => i >= c[0] && i <= c[1]); if (!c[2]) { x.font = body(76); const ws = l.words.slice(c[0], c[1] + 1), tw = Math.min(W - 150, ws.reduce((a, q) => a + x.measureText(q.w).width, 0) + 24 * (ws.length - 1)); rr(W / 2 - tw / 2 - 36, 1470, tw + 72, 120, 34, 'rgba(8,8,14,.82)'); if (l.who !== 'you') { x.save(); x.translate(W / 2, 1436); rr(-105, -28, 210, 56, 28, l.who === 'chicha' ? '#FFC46B' : '#FF9AC8'); put(x, l.who.toUpperCase(), 0, 0, 30, E.ink); x.restore(); } } }
  M.captions(t, 1530, 'black');
}
