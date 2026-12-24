// "Chicha ka udhaar khata": the first reel with a real build. Photos of a handwritten credit book go into Claude Code and come out as a searchable page.
// The Claude Code screen is redrawn (and says so); the prompts, the page and every number are from the real build in khata/.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as M from '../lib/ember.js'; import * as U from '../lib/cafe2d.js'; import { std, mk, box, grp } from '../lib/props.js'; import { iraniCafe } from '../chai/iranicafe.js';
const { THREE, W, H, g2: x, clamp, lerp, prog, outBack, outCubic } = K, { w, end, bump, shake } = R, { E, put, big, body, cafeMark } = M, { rr, stamp, pill, shade, veil, glowText } = U;
const ease = k => k * k * (3 - 2 * k), RED = '#E3261B', GREEN = '#2FA36B', TEAL = '#0B5450', SUN = '#FFC533', CLAY = '#D97757';
const cues = [], hit = (t, k, d) => cues.push([t, k, d]), cafe = iraniCafe(), bot = U.tableRobot(cafe), chicha = cafe.people[0], total = window.T?.total || 1, [TX, TY, TZ] = cafe.table;
const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
const [claude, p1, p2, p3, p4, p5, p6, before, search, final] = await Promise.all(['claude-logo.svg', ...[1, 2, 3, 4, 5, 6].map(i => `photos/khata-${i}.jpg`), 'shots/page-pehle.jpg', 'shots/page-search.jpg', 'shots/page-final.jpg'].map(f => load('khata/' + f))), pages = [p1, p2, p3, p4, p5, p6];
const PROMPTS = [
  'Is folder mein udhaar khate ke photos hain. Har entry ki table banao: page, tareekh, naam, udhaar ya jama, rakam. Jo saaf na dikhe wahan ? likho, andaaza mat lagao. Kati hui entry ko alag likho, gino mat.',
  'Is table se ek page banao jo browser mein khule. Naam se search ho, har aadmi ka baaki dikhe, sabse zyada udhaar upar. Entry pe click karoon toh asli photo dikhe.',
  'Saleem bhai, Salim bhai aur Saleem ek hi aadmi hai. Aise milte-julte naam dhoondo, mujhse poocho, phir ek karo.',
  'Har page ka total photo mein likhe total se milao. Jo match na kare woh laal dikhao aur mujhse poocho, khud se mat badlo.',
  'Sabse zyada udhaar kiska hai, aur aakhri baar paisa kab diya?'];

// ---- 3D: the old red khata, and the phone the robot hides ----
const paperT = K.canvasTex(300, 400, q => q.drawImage(p1, 110, 140, 1310, 1740, 0, 0, 300, 400)), red = std('#A3241C', { roughness: .75 }), gold = std('#F0B94A', { roughness: .4, metalness: .3 });
const khata = grp(mk(box(.78, .035, .58, .015), red, 0, .02, 0), mk(box(.74, .13, .54, .01), std('#EAD9B0'), 0, .1, 0), mk(box(.78, .035, .58, .015), red, 0, .185, 0), mk(box(.05, .2, .59, .015), red, -.385, .1, 0), mk(box(.03, .215, .6, .01), gold, .2, .1, 0), mk(box(.79, .215, .03, .01), gold, 0, .1, .02),
  mk(new THREE.PlaneGeometry(.5, .2), new THREE.MeshBasicMaterial({ map: K.canvasTex(500, 200, q => { q.fillStyle = '#FFF3D6'; q.fillRect(0, 0, 500, 200); put(q, 'UDHAAR', 250, 60, 84, '#7A150E', 460); put(q, 'KHATA', 250, 145, 76, '#7A150E', 460); }) }), -.06, .205, .14, -Math.PI / 2));
khata.position.set(TX - .02, TY + .01, TZ + .05); khata.rotation.y = -.25; cafe.scene.add(khata);
const phone = grp(mk(box(.24, .46, .03, .03), std('#14121F')), mk(new THREE.PlaneGeometry(.21, .42), new THREE.MeshBasicMaterial({ map: K.canvasTex(440, 880, q => q.drawImage(final, 0, 0, 880, 1760, 0, 0, 440, 880)) }), 0, 0, .0165)); bot.group.add(phone);
const dustT = K.canvasTex(128, 128, q => { const g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,235,205,.8)'); g.addColorStop(1, 'rgba(255,235,205,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }), dr = K.rng(9);
const dust = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustT, transparent: true, depthWrite: false })); m.userData = [i / 26 * 6.28, .5 + dr() * .7, dr() * .4]; cafe.scene.add(m); return m; });

// ---- when things happen, from the spoken words ----
const SN = w(0, 8) - .1, C1 = w(1) - .12, SL = w(1, 1) - .1, KI = w(1, 4) - .1, MB = w(1, 6) - .08, PH = w(2) - .1, CL = [w(2, 1) - .05, w(2, 1) + .4], TO = w(2, 2) - .08, CO = w(3) - .12, NA = w(4) - .16, LG = w(4, 1) - .1;
const S1 = w(5) - .14, HW = w(6) - .55, S2 = w(7) - .14, PG = w(7, 5) + .25, SA = w(8) - .14, TT = w(8, 3) - .06, S3 = end(8) + .1, MG = w(9) - .1, ONE = w(9, 2) - .08, NINE = w(9, 4) - .08, RK = w(10) - .1, AN = w(10, 5) - .08, QM = w(10, 10) - .08, S4 = end(10) + .12, TL = w(11) - .1, TWO = w(11, 5) - .08, OK = end(11) + .02;
const AB = w(12) - .14, DR = w(12, 2) - .05, YE = w(13) - .3, MS = w(13, 3) - .1, BW = w(14) - .2, DE = w(14, 3) - .08, CM = w(15) - .2, SAY = w(15, 3), LO = end(15) + .1;
const near = [[-.1, 2.0, 2.7], [-.28, 1.95, 2.15], [-.6, 1.75, .7]], SHT = [
  [0, [.6, 1.9, 4.6], [.55, 1.8, 3.9], [.5, 1.6, 0]], [SN, [.5, 1.8, 3.3], [.5, 1.75, 2.9], [.5, 1.55, 0]], [C1, [.7, 2.4, 5.2], [.4, 2.3, 4.7], [-.1, 1.5, .4]], [SL, [.5, 2.3, 4.0], [.35, 2.15, 3.3], [.16, 1.4, .5]], [KI, ...near], [PH, [.5, 2.6, 2.4], [.5, 2.5, 1.9], [.5, .95, .5]], [TO, [.55, 1.85, 3.0], [.5, 1.8, 2.5], [.5, 1.7, -.2]],
  [CO, [-.3, 1.95, 1.95], [-.4, 1.92, 1.72], [-.62, 1.84, .72]], [NA, [.5, 1.8, 2.7], [.5, 1.75, 2.3], [.5, 1.7, -.2]], [LG, [.9, 1.75, 3.0], [.7, 1.65, 2.5], [.5, 1.35, .6]], [S1, [1.3, 2.1, 4.6], [.9, 2.0, 4.2], [.5, 1.5, 0]], [HW, [-.2, 2.0, 3.2], [-.3, 1.95, 2.7], [-.6, 1.5, .7]], [S2, [.2, 2.1, 4.6], [.5, 2.0, 4.2], [.5, 1.5, 0]],
  [SA, ...near], [S3, [1.3, 2.1, 4.6], [.9, 2.0, 4.2], [.5, 1.5, 0]], [MG, [.2, 1.9, 3.8], [.4, 1.85, 3.3], [.5, 1.5, 0]], [RK, [.5, 2.6, 2.4], [.5, 2.5, 1.9], [.5, .95, .5]], [S4, [1.3, 2.1, 4.6], [.9, 2.0, 4.2], [.5, 1.5, 0]], [TL, [.2, 1.9, 3.8], [.4, 1.85, 3.3], [.5, 1.5, 0]], [AB, [1.0, 2.1, 4.6], [.7, 2.0, 3.6], [.5, 1.4, .4]],
  [YE, [-.25, 1.95, 2.2], [-.4, 1.9, 1.45], [-.62, 1.78, .72]], [MS, [.5, 2.0, 4.6], [.5, 1.9, 4.0], [.3, 1.5, 0]], [BW, [-.1, 1.95, 2.4], [-.3, 1.92, 1.9], [-.62, 1.76, .72]], [DE, [.0, 1.95, 4.5], [.02, 1.85, 4.0], [-.03, 1.55, .5]], [CM, [2.6, 3.8, 13.6], [1.6, 3.8, 13], [0, 3.3, -.5]], [LO, [-2, 3.6, 12.6], [-.8, 3.6, 12], [0, 3.2, -.5]]];
function shot(t) {
  const i = SHT.findLastIndex(s => t >= s[0]), s = SHT[i], q = (SHT[i + 1]?.[0] ?? total) - s[0], u = prog(t, s[0], q), k = outCubic(u) * .6 + u * .4, p = s[1].map((a, n) => lerp(a, s[2][n], k)), j = shake(t, SN, .08) + shake(t, SL + .2, .16) + shake(t, TT, .08) + shake(t, MS, .12) + shake(t, BW, .06) + shake(t, SAY, .03);
  K.camera.position.set(p[0], p[1] + j, p[2]); K.camera.up.set(0, 1, 0); K.camera.lookAt(s[3][0], s[3][1] + j * .5, s[3][2]);
}
function cafeState(t) {
  const s = { talk: U.speaking(t), bill: 0, hour: 5.1, rent: 1, look: -.15 };
  if (t < C1) return { ...s, rent: 0, look: 0, wave: 1 }; if (t < PH) return { ...s, clear: 1, look: -.35, rent: lerp(.55, 1, prog(t, C1 - .1, .4)) }; if (t < CO) return { ...s, clear: 1, look: 0, wave: t > TO ? 1 : 0 }; if (t < S1) return { ...s, clear: t < LG ? 1 : 0, look: 0, wave: t < LG ? 1 : 0 };
  if (t < CM) return { ...s, bowed: t > BW && t < DE ? .15 : 0 }; return { ...s, wave: 1, rent: 0, bill: t > LO ? 1 : 0, night: .3 };
}
function props(t) {
  const book = t >= SL && t < LG, d = prog(t, SL, .2); khata.visible = book; khata.position.y = TY + .01 + (1 - d * d) * 1.6; khata.rotation.z = (1 - d) * .5; khata.scale.setScalar(1.08);
  dust.forEach(m => { const [a, v, h] = m.userData, k = prog(t, SL + .18, .9); m.visible = k > 0 && k < 1; const r = .35 + v * outCubic(k); m.position.set(khata.position.x + Math.cos(a) * r, TY + .08 + h * k, khata.position.z + Math.sin(a) * r * .6); m.scale.setScalar(.25 + .6 * k); m.material.opacity = .6 * (1 - k); });
  const hide = t >= DE && t < CM; bot(t, { on: t >= LG, pop: K.spring(prog(t, LG, .5)), hop: t < S1 || hide || t >= CM ? 1 : 0, turn: hide ? .5 + .25 * Math.sin(t * 13) : .15 * Math.sin(t * 4), shrug: hide ? 1 : 0 });
  phone.visible = t >= AB && t < CM; const k = hide ? outBack(prog(t, DE + .15, .3), 1.3) : 0; phone.position.set(lerp(-.02, .3, k), .3 + .25 * Math.sin(Math.PI * clamp(k)), lerp(.3, -.16, k)); phone.rotation.set(-.15, 0, lerp(0, -.35, k));
  const br = t >= CO && t < NA ? outBack(prog(t, CO + .15, .25), 2) : 0, head = chicha.userData.head; head.children[7].position.y = .085 + .06 * br; head.children[7].rotation.z = .08 + .25 * br;
}

// ---- 2D pieces ----
const mark = (X, Y, h) => x.drawImage(claude, X - h / 2, Y - h / 2, h, h);
const note = (s, y, a = 1) => { x.save(); x.globalAlpha *= a; x.font = body(36, 600); const l = x.measureText(s).width; rr(W / 2 - l / 2 - 26, y - 32, l + 52, 64, 32, 'rgba(8,8,14,.72)'); put(x, s, W / 2, y, 36, '#F3E3D6', 960, p => body(p, 600)); x.restore(); };
function lay(text, px, cw, key) { x.font = body(px, 700); const L = [[]]; let X = 0, i = 0; for (const wd of text.split(' ')) { const l = x.measureText(wd).width; if (X + l > cw) { L.push([]); X = 0; } L.at(-1).push({ s: wd, X, l, i, key: key.find(([s]) => { const p = text.indexOf(s); return p >= 0 && p <= i && i < p + s.length; }) }); X += l + px * .24; i += wd.length + 1; } return L; }
// Claude Code's screen, redrawn large: title bar, the prompt typing itself, then what it reported. key: [[words, time]], log: [[line, time]]
function codeWindow(tag, text, a, b, dur, key, log, px = 52) {
  const LH = Math.round(px * 1.36), L = lay(text, px, 850, key), h = 196 + L.length * LH + (log.length ? 34 + log.length * 74 : 0), Y0 = 225;
  return t => {
    const k = prog(t, a, .22), o = prog(t, b - .13, .13); if (k <= 0 || o >= 1) return; const y = Y0 - (1 - outBack(k, 1.1)) * 700, typed = text.length * prog(t, a + .12, dur);
    veil(.45 * k * (1 - o)); x.save(); x.globalAlpha = 1 - o; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60; rr(40, y, 1000, h, 40, '#1F1E1D'); x.shadowBlur = 0; x.strokeStyle = '#5A4A42'; x.lineWidth = 3; x.beginPath(); x.roundRect(40, y, 1000, h, 40); x.stroke(); mark(116, y + 76, 84); put(x, 'Claude Code', 178, y + 78, 56, '#F5F0E8', 480, p => body(p, 800), 'left'); rr(760, y + 34, 240, 84, 42, E.ember); put(x, tag, 880, y + 76, 46, E.white, 200); x.fillStyle = '#3A3532'; x.fillRect(40, y + 146, 1000, 3);
    x.textAlign = 'left'; x.textBaseline = 'middle'; const y1 = y + 206; x.font = body(px, 800); x.fillStyle = CLAY; x.fillText('>', 78, y1); let cx = 128, cy = y1;
    L.forEach((ln, r) => ln.forEach(d => { if (d.i >= typed) return; const s = d.s.slice(0, Math.ceil(typed - d.i)), Y = y1 + r * LH, on = d.key ? prog(t, d.key[1], .12) : 0; if (on) { x.fillStyle = SUN; x.fillRect(128 + d.X - 6, Y - px * .62, (d.l + px * .24 + 2) * on, px * 1.24); } x.font = body(px, 700); x.fillStyle = on > .5 ? E.ink : '#F5F0E8'; x.fillText(s, 128 + d.X, Y); cx = 128 + d.X + x.measureText(s).width; cy = Y; }));
    if (typed < text.length || t % .5 < .28) rr(cx + 8, cy - px * .5, px * .42, px, 4, '#F5F0E8');
    log.forEach(([s, at], i) => { const q = prog(t, at, .12); if (q <= 0) return; const Y = y1 + L.length * LH + 26 + i * 74; x.save(); x.globalAlpha *= q; x.fillStyle = '#5BD08A'; x.beginPath(); x.arc(92, Y, 13, 0, 7); x.fill(); put(x, s, 128, Y, 50, '#BFE9CF', 860, p => body(p, 700), 'left'); x.restore(); });
    note('Screen dobara banayi hai, kaam asli hai', Math.min(1390, y + h + 62)); x.restore();
  };
}
// a phone holding a screenshot of the real page. sy: scroll in screenshot pixels
function phonePage(img, cx, y, wd, ht, sy = 0, rot = 0) { x.save(); x.translate(cx, y + ht / 2); x.rotate(rot); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60; rr(-wd / 2 - 22, -ht / 2 - 22, wd + 44, ht + 44, 66, '#0E0D12'); x.shadowBlur = 0; x.beginPath(); x.roundRect(-wd / 2, -ht / 2, wd, ht, 46); x.clip(); const s = img.naturalWidth / wd; x.drawImage(img, 0, clamp(sy, 0, img.naturalHeight - ht * s), img.naturalWidth, ht * s, -wd / 2, -ht / 2, wd, ht); x.restore(); }
const paper = (X, Y, r, wd, ht, fn) => { x.save(); x.translate(X, Y); x.rotate(r); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30; x.fillStyle = '#FFFDF6'; x.fillRect(-wd / 2, -ht / 2, wd, ht); x.shadowBlur = 0; fn(wd, ht); x.restore(); };
const form = (title, col) => (a, b) => { x.fillStyle = col; x.fillRect(-a / 2, -b / 2, a, 96); put(x, title, 0, -b / 2 + 49, 52, E.white, a - 40); for (let i = 0; i < 6; i++) { rr(-a / 2 + 28, -b / 2 + 130 + i * 56, a * .5 - (i * 37) % 60, 20, 10, '#D9CDBF'); rr(a / 2 - 120, -b / 2 + 130 + i * 56, 92, 20, 10, '#B9A99A'); } };
const tick = (X, Y, r, k = 1) => { if (k <= 0) return; x.save(); x.translate(X, Y); x.scale(outBack(k, 1.8), outBack(k, 1.8)); x.fillStyle = GREEN; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.strokeStyle = E.white; x.lineWidth = r * .28; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-r * .42, r * .02); x.lineTo(-r * .1, r * .36); x.lineTo(r * .46, -r * .32); x.stroke(); x.restore(); };

// ---- hook: three piles of paper become one list ----
const USES = [['DUKAAN KA UDHAAR', E.bone, E.ink, -.3], ['SOCIETY KA HISAAB', E.gold, E.ink, w(0, 3) - .08], ['PURANE BILL', '#8FE3B0', E.ink, w(0, 6) - .08]];
const PILES = [[230, -.1, (a, b) => x.drawImage(p1, 110, 140, 1310, 1740, -a / 2, -b / 2, a, b)], [540, .05, form('SOCIETY', '#3E7BD6')], [850, .12, form('BILL', '#B4392B')]];
function hook(t) {
  if (t >= C1) return; shade(1000, .95); const s = ease(prog(t, SN - .04, .26));
  PILES.forEach(([X, r, fn], i) => { if (s >= 1) return; for (let j = 0; j < 4; j++) { const k = outCubic(prog(t, USES[i][3] + j * .06, .2)); if (k <= 0) continue; paper(lerp(X + (j - 1.5) * 16, W / 2, s), lerp(1130 - j * 22, 900, s) - (1 - k) * 1300, (r + (j - 1.5) * .09) * (1 - s), 330 * (1 - .4 * s), 430 * (1 - .4 * s), fn); } });
  if (t < SN) U.useStack(t, USES, SN);
  if (t >= SN) { stamp(t, SN, 9, () => { put(x, 'PHOTO SE', 0, -110, 130, E.white, 900); glowText('LIST!', 80, 250, E.gold); }, W / 2, 400, -.02, 2.2); const k = outBack(prog(t, SN + .12, .25), 1.3); x.save(); x.translate(W / 2, 1010); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60; rr(-430, -300, 860, 620, 44, E.bone); x.shadowBlur = 0; [['Udhaar', 0], ['Hisaab', 1], ['Bill', 2]].forEach(([n, i]) => { const y = -190 + i * 200; if (i) { x.fillStyle = '#E0CFC0'; x.fillRect(-380, y - 100, 760, 4); } put(x, n.toUpperCase(), -370, y, 92, E.ink, 560, big, 'left'); tick(320, y, 58, prog(t, SN + .3 + i * .16, .2)); }); x.restore(); const f = 1 - prog(t, SN, .25); if (f > 0) { x.save(); x.globalAlpha = f * .6; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.restore(); } }
}
// ---- the camera, and photos going into a folder ----
function camera(t) {
  if (t < PH || t >= TO) return; const n = CL.filter(a => t >= a).length, i = Math.min(5, n * 2), im = pages[i], z = 1.05 + .06 * prog(t, PH, TO - PH), bw = 820, bh = 1093; x.fillStyle = 'rgba(8,8,14,.94)'; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.rect(130, 210, bw, bh); x.clip(); x.translate(W / 2, 210 + bh / 2); x.scale(z, z); x.drawImage(im, -bw / 2, -bh / 2, bw, bh); x.restore();
  x.strokeStyle = SUN; x.lineWidth = 12; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = 170 + a * 740, Y = 250 + b * 1013, d = a ? -1 : 1, e = b ? -1 : 1; x.beginPath(); x.moveTo(X, Y + e * 100); x.lineTo(X, Y); x.lineTo(X + d * 100, Y); x.stroke(); }
  CL.forEach((a, j) => { const f = 1 - prog(t, a, .16); if (t >= a && f > 0) { x.save(); x.globalAlpha = f * .55; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.restore(); } }); stamp(t, PH, 9, () => pill('PHOTO KHEENCHO', 92, E.ember, E.white), W / 2, 330, -.02, 1.8); note('Namoona khata, naam farzi hain', 1390);
}
function folder(t) {
  if (t < TO || t >= CO) return; shade(820, .95); stamp(t, TO, 9, () => { put(x, 'MAIN', -10, -110, 110, E.white, 900); glowText('TOOL', 60, 230, E.gold); put(x, 'BANATA', 0, 220, 110, E.white, 900); }, W / 2, 400, -.02, 2); x.save(); x.translate(W / 2, 1210); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(-330, -190, 260, 90, 24, '#D99A2B'); rr(-330, -150, 660, 370, 34, '#D99A2B'); x.shadowBlur = 0;
  pages.forEach((im, i) => { const k = ease(prog(t, TO + i * .07, .28)); if (k <= 0) return; const X = lerp((i % 2 ? 700 : -700), -220 + i * 88, k), Y = lerp(-600, -130 - (i % 2) * 20, k); x.save(); x.translate(X, Y); x.rotate((1 - k) * 2 + (i - 2.5) * .05); x.drawImage(im, 110, 140, 1310, 1740, -90, -120, 180, 240); x.restore(); }); rr(-350, -80, 700, 310, 34, SUN); put(x, '6 PHOTOS', 0, 75, 100, E.ink, 620); x.restore();
}
function claudeCode(t) {
  if (t < NA || t >= S1) return; shade(1000, .95); if (t < LG) { stamp(t, NA, LG - NA, () => pill('NAI!', 230, RED, E.white), W / 2, 380, -.05, 2.6); return; } const k = outBack(prog(t, LG, .3), 1.5); x.save(); x.translate(W / 2, 560); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 60; rr(-490, -350, 980, 600, 70, E.bone); x.shadowBlur = 0; mark(0, -165, 270); put(x, 'CLAUDE', 0, 45, 130, E.ink, 880); put(x, 'CODE', 0, 170, 130, CLAY, 880); x.restore();
}
// ---- step 1: handwriting in, table out ----
const ROWS = [['19/8', 'Masterji', '₹145'], ['19/8', 'Venkat anna', '₹135'], ['20/8', 'Imran auto', '₹120'], ['22/8', 'Rafeeq (saala)', '₹110'], ['24/8', 'Salim bhai', '₹25']];
function table(t) {
  if (t < HW || t >= S2) return; veil(.6); const D = .34, at = i => HW + .15 + i * D, i = clamp(Math.floor((t - at(0)) / D), 0, 4); x.save(); const k = outBack(prog(t, HW, .22), 1.1); x.translate(0, (1 - k) * -600); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.drawImage(p2, 100, 345, 1320, 470, 30, 215, 1020, 363); x.shadowBlur = 0; const y = 215 + (365 - 345 + i * 89) * .7727; x.fillStyle = 'rgba(255,197,51,.38)'; x.fillRect(30, y, 1020, 68); x.strokeStyle = SUN; x.lineWidth = 7; x.strokeRect(34, y, 1012, 68); x.restore();
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(30, 612, 1020, 545, 36, '#FFFFFF'); x.shadowBlur = 0; ROWS.forEach(([d, n, r], j) => { const q = outCubic(prog(t, at(j) + .1, .18)), y = 670 + j * 107; if (j) { x.fillStyle = '#D5E4E1'; x.fillRect(60, y - 55, 960, 3); } if (q <= 0) return; x.save(); x.globalAlpha = q; x.translate((1 - q) * 160, 0); put(x, d, 65, y, 50, '#53706C', 160, p => body(p, 700), 'left'); put(x, n, 225, y, 62, '#10211F', 540, p => body(p, 800), 'left'); put(x, r, 1015, y, 68, TEAL, 240, p => body(p, 800), 'right'); x.restore(); });
  const c = Math.round(71 * ease(prog(t, HW + .1, 1.7))); x.save(); x.translate(W / 2, 1275); const b = 1 + .1 * bump(t, HW + 1.8, .3); x.scale(b, b); rr(-330, -78, 660, 156, 78, E.ember); put(x, `${c} ENTRY`, 0, 0, 98, E.white, 580); x.restore();
}
// ---- step 2: the real page ----
function openPage(t) { if (t < PG || t >= SA) return; veil(.35); const k = outBack(prog(t, PG, .28), 1.2), s = ease(prog(t, PG + .55, 1.0)); phonePage(before, W / 2, 330 + (1 - k) * 1500, 700, 1070, s * 900, .015 * Math.sin(t * 2)); stamp(t, PG + .1, 9, () => pill('PAGE TAIYAAR!', 92, GREEN, E.white), W / 2, 265, -.02, 2); note('Asli page, sample naam', 1450); }
// ---- step 3: three Saleems ----
const SAL = [['Saleem bhai', '₹165', 0], ['Salim bhai', '₹65', 1], ['Saleem', '−₹125', 2]];
function saleem(t) {
  const A = t >= SA && t < S3, B = t >= MG && t < RK; if (!A && !B) return; veil(A ? .4 : .5); shade(560, .9); const m = B ? ease(prog(t, ONE - .05, .3)) : 0;
  if (A) stamp(t, t < TT ? SA : TT, 9, () => glowText(t < TT ? 'SALEEM?' : 'TEEN BAAR?!', 0, t < TT ? 170 : 150, t < TT ? E.white : E.ember), W / 2, 320, -.03, 2); else if (t < ONE) stamp(t, MG, 9, () => glowText('3 SPELLING', 0, 150, E.white), W / 2, 320, -.03, 2); else if (t < NINE) stamp(t, ONE, 9, () => glowText('1 AADMI', 0, 190, E.gold), W / 2, 320, -.03, 2); else stamp(t, NINE, 9, () => glowText('THEEK!', 0, 190, '#5BE39A'), W / 2, 320, -.03, 1.6);
  if (m < 1) SAL.forEach(([n, r, i]) => { const k = A ? outBack(prog(t, SA + .25 + i * .22, .2), 1.4) : 1; if (k <= 0) return; const hot = A && t >= TT, y = lerp(560 + i * 235, 795, m), j = hot ? 6 * Math.sin(t * 50 + i) * (1 - prog(t, TT, .5)) : 0; x.save(); x.translate(W / 2 + j, y); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30; rr(-480, -98, 960, 196, 34, hot ? RED : '#FFFFFF'); x.shadowBlur = 0; put(x, n, -430, 4, 92, hot ? E.white : '#10211F', 540, p => body(p, 800), 'left'); put(x, r, 435, 4, 104, hot ? E.white : i === 2 ? '#C4271D' : TEAL, 340, p => body(p, 800), 'right'); x.restore(); });
  else { const k = outBack(prog(t, ONE + .22, .22), 1.6); x.save(); x.translate(W / 2, 700); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(-490, -130, 980, 260, 44, SUN); x.shadowBlur = 0; put(x, 'Saleem bhai', -435, 4, 112, E.ink, 510, p => body(p, 800), 'left'); put(x, '₹105', 440, 4, 130, E.ink, 330, p => body(p, 800), 'right'); x.restore();
    const q = prog(t, NINE, .55), n = Math.round(lerp(20, 9, ease(q))), z = outBack(prog(t, NINE - .05, .22), 1.3); if (z > 0) { x.save(); x.translate(W / 2, 1090); x.scale(z, z); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; rr(-430, -170, 860, 340, 60, E.bone); x.shadowBlur = 0; put(x, `${n} NAAM`, 0, -30, 170, q >= 1 ? GREEN : E.ink, 780); put(x, 'pehle 20 the', 0, 108, 62, '#6b5f58', 700, p => body(p, 700)); x.restore(); } }
}
// ---- step 4: the amount nobody could read ----
function unread(t) {
  if (t < RK || t >= S4) return; const z = ease(prog(t, RK + .05, .7)), sw = lerp(1330, 470, z), sh = sw * 1.05, cx = lerp(770, 985, z), cy = lerp(780, 668, z); x.fillStyle = '#1a100b'; x.fillRect(0, 0, W, H); x.drawImage(p3, clamp(cx - sw / 2, 0, 1500 - sw), cy - sh / 2, sw, sh, 0, 260, W, 1134); const g = x.createLinearGradient(0, 180, 0, 420); g.addColorStop(0, '#1a100b'); g.addColorStop(1, 'rgba(26,16,11,0)'); x.fillStyle = g; x.fillRect(0, 180, W, 240); const s = W / sw, X = (1065 - clamp(cx - sw / 2, 0, 1500 - sw)) * s, Y = 260 + (670 - (cy - sh / 2)) * s; const r = prog(t, RK + .6, .3);
  if (r > 0 && t < QM) { x.strokeStyle = RED; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.ellipse(X, Y, 178, 120, -.05, -1.8, -1.8 + 6.5 * r); x.stroke(); }
  if (t < AN) stamp(t, w(10, 2) - .08, 9, () => pill('PADHI NAI GAYI', 96, RED, E.white), W / 2, 340, -.03, 2); else if (t < QM) stamp(t, AN, 9, () => { put(x, 'ANDAAZA', 0, -80, 130, E.white, 940); pillAt('NAI LAGAYA', 80); }, W / 2, 380, -.02, 2); else { stamp(t, QM, 9, () => { put(x, 'AI NE LIKHA', 0, 0, 110, E.white, 940); }, W / 2, 330, -.02, 1.6); stamp(t, QM, 9, () => { x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 50; rr(-210, -250, 420, 500, 70, SUN); x.shadowBlur = 0; put(x, '?', 0, 6, 430, E.ink); }, W / 2, 850, .04 * Math.sin(t * 7), 2.6); }
}
const pillAt = (s, y) => { x.save(); x.translate(0, y); pill(s, 104, GREEN, E.white); x.restore(); };
function sums(t) {
  if (t < TL || t >= AB) return; veil(.5); const row = (s, n, y, at, col = '#10211F') => { const k = outBack(prog(t, at, .2), 1.3); if (k <= 0) return; x.save(); x.translate(W / 2, y); x.scale(k, k); put(x, s, -430, 0, 66, '#53706C', 430, p => body(p, 700), 'left'); put(x, n, 435, 0, 122, col, 420, big, 'right'); x.restore(); };
  if (t < OK) { x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 50; rr(40, 230, 1000, 800, 50, '#FFFFFF'); x.shadowBlur = 0; put(x, 'PAGE 3', W / 2, 320, 84, TEAL, 900); row('Khate ka total', '1,320', 480, TL + .05); row('AI ne gina', '1,100', 640, w(11, 2) - .08); x.fillStyle = '#10211F'; x.fillRect(100, 735, 880 * prog(t, w(11, 4) - .15, .2), 8); const k = prog(t, TWO, .2); if (k > 0) { x.save(); x.translate(W / 2, 885); const q = outBack(k, 2) * (1 + .03 * Math.sin(t * 14)); x.scale(q, q); rr(-330, -115, 660, 230, 60, GREEN); put(x, '₹220!', 0, 4, 190, E.white, 600); x.restore(); } stamp(t, TWO + .2, 9, () => pill('MIL GAYI!', 110, E.ember, E.white), W / 2, 1190, -.03, 2.2); }
  else { stamp(t, OK, 9, () => glowText('SAB MATCH!', 0, 150, '#5BE39A'), W / 2, 320, -.02, 1.6); for (let i = 0; i < 6; i++) { const X = 290 + (i % 2) * 500, Y = 560 + Math.floor(i / 2) * 285, k = prog(t, OK + .02 + i * .05, .16); if (k <= 0) continue; x.save(); x.translate(X, Y); x.scale(outBack(k, 1.4), outBack(k, 1.4)); rr(-232, -125, 464, 250, 40, '#FFFFFF'); put(x, `PAGE ${i + 1}`, -40, 4, 78, TEAL, 290); tick(165, 0, 44, 1); x.restore(); } }
}
// ---- the answer ----
function answer(t) {
  if (t >= YE && t < MS) { shade(760, .95); stamp(t, w(13) - .06, 9, () => { put(x, 'YE TOH...', 0, 0, 160, E.white, 940); }, W / 2, 330, -.02, 1.4); }
  if (t >= MS && t < BW) { const k = outBack(prog(t, MS, .2), 1.2); x.fillStyle = SUN; x.save(); x.globalAlpha = prog(t, MS, .1); x.fillRect(0, 0, W, H); x.globalAlpha = .5; x.translate(W / 2, 800); x.rotate(t * .25); x.fillStyle = '#FFD76E'; for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(-150, -1500); x.lineTo(150, -1500); x.fill(); } x.restore(); x.save(); x.translate(W / 2, 800); x.scale(k, k); put(x, 'RAFEEQ', 0, -350, 180, E.ink, 960); put(x, 'SAALA', 0, -130, 270, RED, 980); put(x, '₹1,490', 0, 150, 260, E.ink, 980); rr(-440, 330, 880, 130, 65, E.ink); put(x, 'Aakhri baar diya: 10/10', 0, 396, 62, E.white, 800, p => body(p, 700)); x.restore(); }
  if (t >= BW && t < CM) { shade(820, .95); if (t < DE) stamp(t, BW + .02, 9, () => { put(x, 'BIWI DEKH', 0, -100, 140, E.white, 940); glowText('LEGI!', 70, 210, E.ember); }, W / 2, 380, -.03, 2.2); else stamp(t, DE, 9, () => { pill('DELETE', 150, RED, E.white); put(x, 'KIDHAR HAI?', 0, 215, 110, E.white, 900); }, W / 2, 330, .02, 2); }
}
function texts(t) {
  if (t >= C1 && t < PH) { shade(860, .95); if (t < KI) { stamp(t, C1 + .02, 9, () => put(x, 'CHAALIS SAAL', 0, 0, 112, E.white, 940), W / 2, 300, -.02, 2); stamp(t, w(1, 2) - .1, 9, () => glowText('KA UDHAAR!', 0, 134, E.gold), W / 2, 440, -.02, 2); } else if (t >= MB) stamp(t, MB, 9, () => { put(x, 'MEREKU BHI', 0, -95, 120, E.white, 900); glowText('NAI MALOOM', 65, 130, E.ember); }, W / 2, 390, .02, 1.8); else stamp(t, KI, 9, () => { put(x, 'KISKA', 0, -100, 160, E.white, 900); glowText('KITNA?', 80, 200, E.gold); }, W / 2, 390, -.03, 2); }
  if (t >= CO && t < NA) { shade(760, .95); stamp(t, CO + .1, 9, () => { put(x, 'CODING?', 0, 0, 190, E.white, 960); }, W / 2, 350, -.03, 2.2); }
}
const wins = [
  codeWindow('STEP 1', PROMPTS[0], S1, HW, 2.5, [['Har entry ki table banao:', w(5, 5)], ['andaaza mat lagao.', w(5, 8)]], [['6 photos padhe', w(5, 10)]], 52),
  codeWindow('STEP 2', PROMPTS[1], S2, PG, 1.15, [['ek page banao', w(7, 4)], ['Naam se search ho,', w(7, 2)]], [], 56),
  codeWindow('STEP 3', PROMPTS[2], S3, MG, .85, [['ek hi aadmi hai.', S3 + .75], ['mujhse poocho,', S3 + 1.0]], [], 60),
  codeWindow('STEP 4', PROMPTS[3], S4, TL + .02, .85, [['total se milao.', S4 + .75], ['khud se mat badlo.', S4 + .98]], [], 60),
  codeWindow('POOCHO', PROMPTS[4], AB, YE, 1.7, [['Sabse zyada udhaar kiska hai,', w(12, 4)]], [], 68)];
const by = y => { mark(-378, y, 66); put(x, 'Claude Code se bana (paid plan)', -330, y + 3, 44, '#6b5f58', 740, p => body(p, 700), 'left'); };
const last = { prompt: ['1. Photos se table', '2. Search wala page', '3. Milte-julte naam ek karo', '4. Page ke total se milao'], no: 8, word: 'KHATA', tag: '4 STEP', by, CM, WA: SAY, SENT: end(15) - .16, LO }, finish = U.ending(last);

// ---- sounds ----
SHT.slice(1).forEach((s, i) => { if (![SN, SL, PH, TT, MS, LO, RK].includes(s[0])) hit(s[0] - .06, i % 2 ? 'whoosh' : 'swipe'); });
hit(0, 'boom'); hit(0, 'cafe', C1); hit(.05, 'riffle'); USES.slice(1).forEach(u => { hit(u[3], 'pop'); hit(u[3] + .05, 'riffle'); }); hit(SN, 'snap'); hit(SN + .04, 'boom'); [0, 1, 2].forEach(i => hit(SN + .3 + i * .16, i < 2 ? 'click' : 'correct')); hit(SL + .18, 'boom'); hit(SL + .2, 'thud'); hit(KI, 'pop'); CL.forEach(a => hit(a, 'snap')); hit(TO, 'riffle3'); hit(TO + .4, 'plop'); hit(CO + .15, 'rise'); hit(NA, 'buzz'); hit(LG, 'power'); hit(LG + .08, 'ding');
hit(S1 + .12, 'keys', 2.5); hit(w(5, 5), 'click'); hit(w(5, 8), 'click'); hit(w(5, 10), 'ping'); [0, 1, 2, 3, 4].forEach(i => hit(HW + .25 + i * .34, 'click')); hit(HW + 1.8, 'correct'); hit(S2 + .12, 'keys', 1.15); hit(PG, 'plop'); hit(PG + .1, 'ding'); hit(SA, 'scratch'); hit(SA + .05, 'still', TT - SA); [0, 1, 2].forEach(i => hit(SA + .25 + i * .22, 'thud')); hit(TT, 'buzz'); hit(S3 + .12, 'keys', .85); hit(ONE, 'swipe'); hit(ONE + .22, 'cash'); hit(NINE, 'ticks'); hit(NINE + .55, 'correct');
hit(RK, 'whoosh'); hit(RK + .6, 'scratch'); hit(w(10, 2) - .08, 'fail'); hit(AN, 'pop'); hit(QM, 'boom'); hit(QM + .05, 'ping'); hit(S4 + .12, 'keys', .85); hit(TL + .05, 'click'); hit(w(11, 2) - .08, 'click'); hit(TWO, 'cash'); hit(TWO + .2, 'correct'); [0, 1, 2, 3, 4, 5].forEach(i => hit(OK + .02 + i * .05, 'click')); hit(OK + .32, 'ding'); hit(AB + .12, 'keys', 1.7); hit(DR + .6, 'rise'); [0, .14, .28, .42, .56, .7, .8, .9].forEach(a => hit(end(12) + a, 'thud')); hit(YE + .1, 'still', MS - YE - .15); hit(MS, 'boom'); hit(MS + .04, 'horn'); hit(MS + .1, 'cash'); hit(BW, 'scratch'); hit(DE, 'thud'); hit(DE + .15, 'swipe'); hit(DE + .5, 'trombone'); U.endingSounds(hit, last);
export { cues_ as cues }; const cues_ = { ev: cues, S: [] };

export function draw(t, cover) {
  if (cover) { props(SL + .4); dust.forEach(m => { m.visible = false; }); K.camera.position.set(.25, 2.2, 4.5); K.camera.up.set(0, 1, 0); K.camera.lookAt(-.05, 1.75, .4); cafe.update(3.4, { clear: 1, rent: 1, hour: 5.1, look: -.3, talk: { chicha: 1 } }, K.camera, K.renderer); x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0); M.bloom(.18); shade(1050, .95); cafeMark(x, W / 2, 170, 170, { glowPx: 30 }); x.save(); x.translate(W / 2, 0); put(x, 'UDHAAR KHATA', 0, 350, 120, E.white, 960); glowText('PHOTO SE LIST', 490, 130, E.gold, 980); rr(-330, 590, 660, 130, 65, E.bone); mark(-250, 655, 96); put(x, 'Claude Code', 50, 658, 74, E.ink, 460, p => body(p, 800)); x.restore(); return; }
  shot(t); props(t); cafe.update(t + 3, cafeState(t), K.camera, K.renderer); x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0); M.bloom(.18);
  hook(t); camera(t); table(t); unread(t); sums(t); shade(230, .8); folder(t); claudeCode(t); openPage(t); saleem(t); texts(t); wins.forEach(f => f(t)); answer(t); finish(t); if (t < LO && !(t >= MS && t < BW)) U.handle(); U.talk(t, { chicha: '#FFC46B' });
}
