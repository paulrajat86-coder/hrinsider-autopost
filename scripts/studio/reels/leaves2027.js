// "8 leaves = 30 days off in 2027". Dates: DoPT gazetted holiday list 2027 (Delhi offices), Saturday and Sunday off.
import * as K from '../lib/kit.js';
const { THREE, C, W, H, clamp, lerp, prog, outCubic, inOut, inCubic, outBack, spring, tile, text3D, box, stage, burst, clay } = K;
const L = T.lines, w = (l, i) => L[l].words[i].a;          // time a word is spoken
const S = [0, L[2].a - .1, L[4].a - .1, L[7].a - .1, L[9].a - .1, L[11].a - .1, L[13].a - .1, L[14].a - .1, T.total];
const BG = [C.coral, C.sky, C.pink, C.mint, C.lilac, C.night, C.yellow, C.coral];

const DAYS = {
  jan: [['23', 'SAT'], ['24', 'SUN'], ['25', 'MON', 'leave', 'LEAVE'], ['26', 'TUE', 'hol', 'REPUBLIC DAY']],
  mar: [['20', 'SAT'], ['21', 'SUN'], ['22', 'MON', 'leave', 'LEAVE'], ['23', 'TUE', 'hol', 'HOLI'], ['24', 'WED', 'leave', 'LEAVE'], ['25', 'THU', 'leave', 'LEAVE'], ['26', 'FRI', 'hol', 'GOOD FRIDAY'], ['27', 'SAT'], ['28', 'SUN']],
  apr: [['15', 'THU', 'hol', 'RAM NAVAMI'], ['16', 'FRI', 'leave', 'LEAVE'], ['17', 'SAT'], ['18', 'SUN'], ['19', 'MON', 'hol', 'MAHAVIR JAYANTI']],
  may: [['15', 'SAT'], ['16', 'SUN'], ['17', 'MON', 'hol', 'BAKRID*'], ['18', 'TUE', 'leave', 'LEAVE'], ['19', 'WED', 'leave', 'LEAVE'], ['20', 'THU', 'hol', 'BUDDHA PURNIMA'], ['21', 'FRI', 'leave', 'LEAVE'], ['22', 'SAT'], ['23', 'SUN']],
  oct: [['29', 'FRI', 'hol', 'DIWALI'], ['30', 'SAT'], ['31', 'SUN']],
};
const mk = m => DAYS[m].map(d => tile(d[0], d[1], d[2] || 'off', d[3] || ''));
const add = (s, ...o) => (o.flat().forEach(x => s.add(x)), o.flat());
// a leave tile starts as a plain work day, then flips to yellow when it is spoken
function flipper(s, m) { return DAYS[m].map((d, i) => { const g = new THREE.Group(), k = d[2] || 'off', f = tile(d[0], d[1], k, d[3] || ''); g.add(f); if (k !== 'off') { const b = tile(d[0], d[1], 'off'); b.rotation.y = Math.PI; g.add(b); g.userData.flip = true; } s.add(g); g.userData.kind = k; return g; }); }
const setFlip = (g, k) => { if (g.userData.flip) g.rotation.y = Math.PI * (1 - outBack(k, 1.4)); };
const drop = (g, t, a, x, y, z = 0) => { const k = prog(t, a, .42); g.visible = k > 0; g.position.set(x, y + (1 - outBack(k, 1.3)) * 7, z); g.rotation.z = (1 - outCubic(k)) * .7; };
const pop = (g, t, a, d = .5, s = 1) => { const k = spring(prog(t, a, d)); g.visible = t >= a; g.scale.setScalar(Math.max(.001, k * s)); };
const cam = (x, y, z, tx = 0, ty = 0, tz = 0, roll = 0) => { K.camera.position.set(x, y, z); K.camera.up.set(Math.sin(roll), Math.cos(roll), 0); K.camera.lookAt(tx, ty, tz); };
const shake = (t, a, amp = .16) => t < a ? 0 : amp * Math.exp(-(t - a) * 9) * Math.sin((t - a) * 60);

// ---- scene 0 and 7: thirty real dates spelling 30 ----
const GRID = ['1111.1111', '0001.1001', '0111.1001', '0001.1001', '0001.1001', '1111.1111'], cells = [];
GRID.forEach((r, j) => [...r].forEach((c, i) => c === '1' && cells.push([(i - (i > 4 ? .5 : 0) - 3.75) * 1.07, (2.5 - j) * 1.07])));
function wall30(s) {
  const all = Object.values(DAYS).flat(), R = K.rng(5), order = all.map((_, i) => i).sort((a, b) => ((a * 7) % 30) - ((b * 7) % 30));
  return cells.map(([x, y], i) => { const d = all[order[i]], g = tile(d[0], d[1], d[2] || 'off', d[3] || ''); g.userData = { x, y, leave: d[2] === 'leave', r: [R() - .5, R() - .5, R() - .5], n: R() }; s.add(g); return g; });
}
const s0 = stage(BG[0]), t0 = wall30(s0), leavesTxt = text3D('8 LEAVES', { fit: 8.7, size: 2.05, face: C.yellow }), eq = text3D('DAYS OFF', { fit: 8.7, size: 2.05 }), y27 = text3D('2027', { fit: 7.6, size: 3.2, face: C.yellow, depth: .5 });
add(s0, leavesTxt, eq, y27);
function scene0(t) {
  const a = w(1, 2), boom = S[1] - .42;
  t0.forEach((g, i) => { const u = g.userData, wv = Math.exp(-(((t - w(0, 2)) * 13 - u.x - 4) ** 2) / 5), lf = u.leave ? 1.1 * Math.sin(Math.PI * prog(t, .12 + u.n * .25, .55)) : 0, e = inCubic(prog(t, boom, .42));
    g.position.set(u.x + u.r[0] * e * 26, u.y + .5 + u.r[1] * e * 30, wv * 1.7 + lf + e * 20 * (u.n + .3)); g.rotation.set(wv * -.5 + u.r[1] * e * 7, lf * .45 + Math.max(0, 1 - Math.abs((t - a) * 2.2 - u.n)) * 0 + u.r[0] * e * 7, u.r[2] * e * 5); });
  leavesTxt.position.set(0, 5.35 + inCubic(prog(t, boom, .4)) * 9, 0); leavesTxt.rotation.x = .1 * Math.sin(t * 2.5);
  eq.position.set(0, -4.25 - inCubic(prog(t, boom, .4)) * 9, 0); eq.scale.setScalar(1 + .12 * Math.sin(Math.PI * prog(t, w(0, 3), .3)));
  pop(y27, t, a, .6); y27.position.set(0, .5, 3.2); y27.rotation.set(0, Math.sin((t - a) * 2.4) * .22, -.06);
  const z = 30.6 - 2.4 * inOut(prog(t, 0, 1.6)) - 1.5 * prog(t, 1.6, 3); cam(lerp(0, -7, inOut(prog(t, 1.3, 1))) + lerp(0, 13, inOut(prog(t, 2.5, 1.7))), shake(t, a, .3) + 1.4 * prog(t, .3, 2), z, 0, .1, 0);
  return { d: 30, l: 8, hook: true };
}
// ---- January ----
const s1 = stage(BG[1]), t1 = flipper(s1, 'jan'), m1 = text3D('JAN', { fit: 4.4, size: 3.5, face: C.coral, depth: .5 }), r1 = text3D('4 DAYS', { fit: 4.4, size: 1.75, face: C.yellow });
const kites = [C.coral, C.yellow, C.pink, C.mint].map((c, i) => { const g = new THREE.Group(), b = box(.95, .95, .07, c, .03); b.rotation.z = Math.PI / 4; g.add(b); const c1 = box(.05, 1.3, .05, C.ink, .02); c1.position.z = .06; g.add(c1); const c2 = c1.clone(); c2.rotation.z = Math.PI / 2; g.add(c2); for (let j = 0; j < 5; j++) { const q = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), clay(C.white)); q.userData.j = j; g.add(q); } s1.add(g); return g; });
add(s1, m1, r1);
function scene1(t) {
  const q = t - S[1], A = w(2, 1), B = w(2, 4), R = w(3, 0);
  t1.forEach((g, i) => { drop(g, q, .05 + i * .1, (i - 1.5) * 1.1, .15); setFlip(g, prog(t, i === 2 ? B : S[1] + .75, .4)); if (i === 2) g.position.z = 1.3 * Math.sin(Math.PI * prog(t, A, B - A + .5)); if (t > R) g.position.y += .55 * Math.sin(Math.PI * prog(t, R + i * .07, .32)); });
  m1.position.set(lerp(-9, 0, outCubic(prog(q, 0, .4))), 2.15, -.5); m1.rotation.y = .2 * Math.sin(q * 1.6);
  pop(r1, t, R, .55); r1.position.set(0, -2.15, .4); r1.rotation.z = -.05;
  kites.forEach((g, i) => { const k = q * .9 + i * 1.7; g.position.set([-2.35, 2.4, -2.1, 2.1][i] + Math.sin(k * 1.7) * .35, [2.9, 3.1, -4.5, -4.7][i] + Math.cos(k * 1.3) * .3 - (1 - outCubic(prog(q, .1 * i, .7))) * 6, -1.2 + i * .1); g.rotation.set(.3 * Math.sin(k * 2), .4 * Math.cos(k * 1.4), .35 * Math.sin(k)); g.children.slice(3).forEach(o => o.position.set(Math.sin(k * 5 + o.userData.j) * .1 * o.userData.j, -.75 - o.userData.j * .19, 0)); });
  cam(lerp(-3.2, 2.6, inOut(prog(q, .2, 3))), .6 + shake(t, R, .2), lerp(16.3, 14.8, inOut(prog(q, 0, 3))), 0, .1, 0);
  return { d: 4 * prog(t, R, .5), l: prog(t, B, .2) };
}
// ---- March: colour powder ----
const s2 = stage(BG[2]), t2 = flipper(s2, 'mar'), m2 = text3D('MARCH', { fit: 4.2, size: 2.15, face: C.blue, depth: .5 }), r2 = text3D('9 DAYS', { fit: 4.2, size: 1.95, face: C.yellow, depth: .45 });
const pw = [C.blue, C.yellow, C.mint, C.lilac].map((c, i) => burst(s2, 150, [c, c, C.white], 11 + i, .1)); add(s2, m2, r2);
function scene2(t) {
  const q = t - S[2], h = w(5, 0), gf = w(5, 4), tk = w(6, 0), R = w(6, 3), lv = [2, 4, 5];
  t2.forEach((g, i) => { const c = i % 3, r = Math.floor(i / 3), x = (c - 1) * 1.17, y = (1 - r) * 1.17 + .15; drop(g, q, .05 + i * .06, x, y); const at = i === 3 ? h : i === 6 ? gf : tk + .1 + lv.indexOf(i) * .22; setFlip(g, prog(t, at, .4)); g.position.z = g.userData.flip ? 1.5 * Math.sin(Math.PI * prog(t, at - .05, .5)) : 0;
    if (t > R) { const k = prog(t, R + i * .03, .5); g.position.z += .9 * Math.sin(Math.PI * k); } });
  m2.position.set(0, 2.72 + (1 - outBack(prog(q, .1, .45))) * 5, -.3); m2.rotation.x = .12 * Math.sin(q * 2);
  pop(r2, t, R, .55); r2.position.set(0, -2.0, 1.2); r2.rotation.z = .05;
  pw[0](t - h, -1.3, .4); pw[1](t - h - .18, 1.4, 1.6); pw[2](t - h - .36, 0, -1); pw[3](t - R, 0, -1.6);
  const o = inOut(prog(q, .3, 2.6)), o2 = inOut(prog(t, tk - .5, 1.6)); cam(lerp(5.5, -5.5, o) + lerp(0, 6.5, o2), lerp(-2, 1.5, o) + shake(t, h, .25) + shake(t, R, .25), lerp(13.6, 13.9, o) - .4 * o2, 0, .3, 0, lerp(.06, -.06, o) + .06 * o2);
  return { d: 4 + 9 * prog(t, R, .7), l: 1 + 3 * prog(t, tk + .1, .7) };
}
// ---- April: stairs and a ball ----
const s3 = stage(BG[3]), t3 = flipper(s3, 'apr'), m3 = text3D('APRIL', { fit: 4.7, size: 2.3, face: C.coral, depth: .5 }), r3 = text3D('5 DAYS', { fit: 4.7, size: 1.85, face: C.yellow }), ball = new THREE.Mesh(new THREE.SphereGeometry(.42, 40, 32), clay(C.coral, { roughness: .35 })); ball.castShadow = true; add(s3, m3, r3, ball);
function scene3(t) {
  const q = t - S[3], B = w(7, 2), R = w(8, 0), X = i => (i - 2) * 1.0, Y = i => -1.1 + i * .55, b0 = .4, st = (S[4] - S[3] - .75) / 5;
  t3.forEach((g, i) => { drop(g, q, i * .06, X(i), Y(i)); setFlip(g, prog(t, i === 1 ? B : S[3] + .45, .35)); const land = b0 + i * st; g.position.y -= .22 * Math.exp(-Math.max(0, q - land) * 8) * (q > land ? 1 : 0); g.scale.setScalar(.92); });
  const u = clamp((q - b0) / st, -1, 5), i = Math.floor(u), f = u - i, sq = f < .12 || f > .9 ? .78 : 1.04; ball.position.set(lerp(X(i), X(i + 1), f), lerp(Y(i), Y(i + 1), f) + .9 + 1.35 * 4 * f * (1 - f), .1); ball.scale.set(2 - sq, sq, 2 - sq);
  m3.position.set(0, 3.0 + (1 - outBack(prog(q, 0, .4))) * 5, -.6); m3.rotation.y = -.18 + .12 * q; pop(r3, t, R, .5); r3.position.set(.1, -2.8, .8); r3.rotation.z = -.05;
  cam(lerp(-4, 3.4, inOut(prog(q, .1, 2.5))), lerp(1.8, .2, inOut(prog(q, 0, 2.4))) + shake(t, R, .2), 15.6, 0, .4, 0, lerp(-.05, .05, prog(q, 0, 2.6)));
  return { d: 13 + 5 * prog(t, R, .5), l: 4 + prog(t, B, .2) };
}
// ---- May: suitcase and plane ----
const s4 = stage(BG[4]), t4 = flipper(s4, 'may'), m4 = text3D('MAY', { fit: 4.7, size: 3.1, face: C.coral, depth: .5 }), r4 = text3D('9 DAYS', { fit: 2.3, size: 1.6, face: C.yellow, depth: .45 }), suit = new THREE.Group(), plane = new THREE.Group();
{ const b = box(1.7, 2.1, .75, C.coral, .22); suit.add(b); [-.5, 0, .5].forEach(x => { const r = box(.12, 1.85, .82, '#E04F30', .05); r.position.x = x; suit.add(r); }); [-.35, .35].forEach(x => { const p = box(.09, .7, .09, C.ink, .03); p.position.set(x, 1.35, 0); suit.add(p); }); const h = box(.85, .13, .15, C.ink, .06); h.position.y = 1.72; suit.add(h); [-.6, .6].forEach(x => { const q = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .16, 20), clay(C.ink)); q.rotation.z = Math.PI / 2; q.position.set(x, -1.15, 0); suit.add(q); }); }
{ const f = new THREE.Mesh(new THREE.CapsuleGeometry(.24, 1.3, 8, 20), clay(C.white)); f.rotation.z = Math.PI / 2; const wg = box(.45, .07, 2.3, C.blue, .03), tl = box(.3, .55, .07, C.blue, .03), t2_ = box(.25, .06, .85, C.blue, .03); tl.position.set(-.75, .32, 0); t2_.position.set(-.75, .05, 0); plane.add(f, wg, tl, t2_); plane.traverse(o => o.castShadow = true); }
add(s4, m4, r4, suit, plane);
function scene4(t) {
  const q = t - S[4], B = w(9, 1), R = w(10, 1), rot = -.55 * q - 2.6 * inOut(prog(t, R - .1, .9)), lv = [3, 4, 6];
  t4.forEach((g, i) => { const a = i / 9 * 6.283 + rot + 1.57, rr = 1.98 * outBack(prog(q, .02 + i * .04, .5), 1.2); g.position.set(Math.cos(a) * rr, Math.sin(a) * rr - .02, Math.sin(a * 2 + q) * .3); g.visible = q > .02 + i * .04; g.scale.setScalar(.98); g.rotation.set(0, 0, Math.sin(a) * .1); setFlip(g, prog(t, lv.includes(i) ? B + lv.indexOf(i) * .16 : S[4] + .35, .35)); });
  suit.position.set(0, -.1 + Math.abs(Math.sin(q * 5.2)) * .28, -.1); suit.rotation.set(0, .5 * Math.sin(q * 2.6), .1 * Math.sin(q * 5.2)); suit.scale.setScalar(Math.max(.001, .66 * spring(prog(q, .1, .6)) * (1 - inCubic(prog(t, R - .12, .15)))));
  const pa = q * 2.5 - 2.4; plane.position.set(Math.cos(pa) * 3.1, .2 + Math.sin(pa) * 3.4, 1.8); plane.rotation.set(.5, 0, pa + Math.PI / 2, 'ZYX'); plane.scale.setScalar(.95);
  m4.position.set(0, 3.3 + (1 - outBack(prog(q, 0, .4))) * 5, -.6); pop(r4, t, R, .5); r4.position.set(.1, 0, 1.2); r4.rotation.z = .05;
  cam(3.2 * Math.sin(q * 1.3 - 1), .6 + shake(t, R, .25), lerp(17.8, 16.4, inOut(prog(q, 0, 2.4))), 0, .35, 0);
  return { d: 18 + 9 * prog(t, R, .7), l: 5 + 3 * prog(t, B, .6) };
}
// ---- Diwali ----
const s5 = stage(BG[5]), t5 = flipper(s5, 'oct'), m5 = text3D('OCT', { fit: 4.7, size: 3.2, face: C.yellow, side: '#7A3BFF', depth: .5 }), z5 = text3D('0 LEAVES', { fit: 4.7, size: 1.62, face: C.pink, side: '#7A1F5C' }), r5 = text3D('3 DAYS', { fit: 4.7, size: 1.95, face: C.yellow, side: '#7A3BFF' });
s5.userData.key.intensity = 1.7; s5.userData.wall.material.opacity = .4;
const fw = [[-2.1, 4.2, C.yellow], [2.2, 3.4, C.pink], [0, 5.2, C.mint], [-2.2, 2.6, C.sky], [2, 5, C.coral]].map((f, i) => { const b = burst(s5, 90, [f[2], C.white], 40 + i, .06); return tt => b(tt, f[0], f[1], 5, 1.3); });
const diyas = [-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => { const g = new THREE.Group(), pts = [[0, -.32], [.3, -.3], [.52, -.02], [.6, .12], [.5, .1], [.3, -.12], [0, -.14]].map(p => new THREE.Vector2(...p)), b = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), clay('#E2703A', { side: THREE.DoubleSide })), fl = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 16), new THREE.MeshBasicMaterial({ color: '#FFE27A' })), gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.canvasTex(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,190,60,.75)'); r.addColorStop(1, 'rgba(255,150,30,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }), depthWrite: false, blending: THREE.AdditiveBlending })); b.castShadow = true; fl.position.y = .3; gl.position.y = .35; g.add(b, fl, gl); g.position.set(x, -4.15, .4); s5.add(g); return { g, fl, gl, i }; });
add(s5, m5, z5, r5);
function scene5(t) {
  const q = t - S[5], Z = w(12, 0), R = w(12, 2);
  t5.forEach((g, i) => { drop(g, q, .05 + i * .1, (i - 1) * 1.45, .05); setFlip(g, prog(t, w(11, 0) + .1, .4)); g.scale.setScalar(1.3); if (t > R) { g.position.y += .5 * Math.sin(Math.PI * prog(t, R + i * .08, .32)); } });
  m5.position.set(0, 2.45 + (1 - outBack(prog(q, 0, .4))) * 5, -.6); m5.rotation.y = .2 * Math.sin(q * 1.8);
  pop(z5, t, Z, .5); z5.position.set(0, -2.1, .7); if (t > R) { const k = prog(t, R, .18); z5.rotation.x = k * 1.6; z5.visible = k < 1; } else z5.rotation.x = 0; pop(r5, t, R + .1, .5); r5.position.set(0, -2.15, .7);
  fw.forEach((f, i) => f(t - S[5] - .35 - i * .62)); diyas.forEach(({ g, fl, gl, i }) => { const on = prog(q, .25 + i * .12, .25), f = 1 + .14 * Math.sin(t * 19 + i * 2); fl.scale.set(on, on * 1.8 * f, on); gl.scale.setScalar(1.9 * on * f + .001); });
  cam(lerp(-3.6, 3.2, inOut(prog(q, 0, 3.3))), -.6 + .8 * prog(q, 0, 3) + shake(t, R, .2), 16, 0, .1, 0);
  return { d: 27 + 3 * prog(t, R + .1, .5), l: 8, dark: true };
}
// ---- check the list, then apply ----
const s6 = stage(BG[6]), card = new THREE.Group(), stampG = text3D('SENT', { fit: 4.4, size: 1.7, face: C.coral, depth: .35 }), confetti = burst(s6, 220, [C.coral, C.blue, C.mint, C.white, C.pink], 77, .1);
const cb = box(5, 6.6, .4, C.white, .35), face = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 6.5), new THREE.MeshStandardMaterial({ transparent: true, roughness: .7, map: K.canvasTex(980, 1300, x => { x.fillStyle = C.ink; x.font = K.font(74, 112); x.fillText('MY 2027 LEAVES', 70, 150); }) })); face.position.z = .21; card.add(cb, face);
const rows = [['25 JAN', '4 DAYS'], ['22, 24, 25 MAR', '9 DAYS'], ['16 APR', '5 DAYS'], ['18, 19, 21 MAY', '9 DAYS']].map((r, i) => { const g = new THREE.Group(), b = box(4.3, .82, .18, [C.sky, C.pink, C.mint, C.lilac][i], .16), f = new THREE.Mesh(new THREE.PlaneGeometry(4.3, .82), new THREE.MeshStandardMaterial({ transparent: true, map: K.canvasTex(860, 164, x => { x.fillStyle = C.ink; x.textBaseline = 'middle'; x.font = K.font(58, 112); x.fillText(r[0], 36, 86); x.textAlign = 'right'; x.fillText(r[1], 824, 86); }) })); f.position.z = .1; g.add(b, f); card.add(g); return g; });
const btn = new THREE.Group(); { const b = box(4.3, .95, .5, C.blue, .24), f = new THREE.Mesh(new THREE.PlaneGeometry(4.3, .95), new THREE.MeshStandardMaterial({ transparent: true, map: K.canvasTex(860, 190, x => { x.fillStyle = C.white; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = K.font(92, 125); x.fillText('APPLY', 430, 102); }) })); f.position.z = .26; btn.add(b, f); card.add(btn); }
const ptr = new THREE.Group(); { const sh = new THREE.Shape([[0, 0], [0, -1.5], [.36, -1.18], [.62, -1.75], [.88, -1.63], [.62, -1.07], [1.08, -1.04]].map(p => new THREE.Vector2(...p))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .22, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }), clay(C.ink)); m.castShadow = true; ptr.add(m); }
add(s6, card, stampG, ptr);
function scene6(t) {
  const q = t - S[6], ck = w(13, 5), P = w(13, 10) + .05;
  card.scale.setScalar(.84); card.position.set(0, 1 + (1 - outBack(prog(q, 0, .5), 1.1)) * -11, 0); card.rotation.set(lerp(-.5, 0, outCubic(prog(q, 0, .8))), .28 * Math.sin(q * 1.35 - .6), .02);
  rows.forEach((g, i) => { const k = prog(q, .35 + i * .3, .4); g.position.set(0, 1.6 - i * .97, .3 + 1.2 * (1 - outCubic(k)) + .55 * Math.sin(Math.PI * prog(t, ck + i * .16, .35))); g.scale.setScalar(Math.max(.001, outBack(k))); });
  const pr = prog(t, P, .1) * (1 - prog(t, P + .14, .16)); btn.position.set(0, -2.45, .4 - .42 * pr); btn.scale.setScalar(Math.max(.001, spring(prog(q, 1.6, .5)) * (1 + .05 * Math.sin(Math.max(0, q - 2) * 9) * (t < P ? 1 : 0))));
  const a = inOut(prog(t, P - .75, .7)); ptr.position.set(lerp(5, .9, a) + 2.5 * inCubic(prog(t, P + .3, .5)), lerp(-6, -.95, a) - 5 * inCubic(prog(t, P + .3, .5)), 1.5 - .5 * pr); ptr.visible = t > P - .8;
  const k = prog(t, P + .22, .22); stampG.visible = k > 0; stampG.scale.setScalar(lerp(3.2, 1, outCubic(k))); stampG.position.set(0, .9, 1.5); stampG.rotation.z = .2; confetti(t - P - .3, 0, -.5, 9, 1.6);
  cam(lerp(2.8, -2.4, inOut(prog(q, 0, 4.4))), .8 + shake(t, P + .36, .3), lerp(18.2, 16, inOut(prog(q, 0, 4))), 0, .25, 0);
  return { d: 30, l: 8 };
}
// ---- 30 rebuilds, and the last frame matches the first ----
const s7 = stage(BG[7]), t7 = wall30(s7), a7 = text3D('8 LEAVES', { fit: 8.7, size: 2.05, face: C.yellow }), b7 = text3D('DAYS OFF', { fit: 8.7, size: 2.05 }), snd = text3D('SEND THIS', { fit: 8.7, size: 1.85, face: C.yellow }), fol = text3D('FOLLOW', { fit: 7.6, size: 2.5, face: C.ink, side: C.yellow, depth: .5 }); add(s7, a7, b7, snd, fol);
function scene7(t) {
  const q = t - S[7], F = w(14, 6), E = T.total - .75, swap = prog(t, E, .4);
  t7.forEach(g => { const u = g.userData, k = inOut(prog(q, u.n * .7, .85)), e = 1 - k, wv = Math.exp(-(((t - F) * 13 - u.x - 4) ** 2) / 5) + Math.exp(-(((q - 1.75) * 13 - u.y - 3) ** 2) / 5); g.position.set(u.x + u.r[0] * e * 24, u.y + .5 + u.r[1] * e * 30, e * 14 * u.n + wv * 1.6); g.rotation.set(e * u.r[1] * 12 + wv * .4, e * u.r[0] * 12, e * u.r[2] * 9); });
  const up = 1 - swap; snd.position.set(0, 5.35 + swap * 8, 0); pop(snd, t, S[7] + .15, .5); a7.position.set(0, 5.35 + (1 - outCubic(swap)) * 8, 0); a7.visible = swap > 0;
  pop(fol, t, F, .5); fol.scale.multiplyScalar(Math.max(.001, 1 - inCubic(swap))); fol.position.set(0, .5, 3); fol.rotation.set(0, .25 * Math.sin((t - F) * 2.6), .05); b7.position.set(0, -4.25, 0); pop(b7, t, S[7] + .8, .5);
  cam(7 * Math.sin(q * 1.25) * (1 - inOut(prog(t, E - .5, 1.1))), shake(t, F, .3), lerp(32, 30.6, inOut(prog(q, 0, 3))), 0, .1, 0);
  return { d: 30, l: 8, hook: true };
}

const SC = [scene0, scene1, scene2, scene3, scene4, scene5, scene6, scene7], ST = [s0, s1, s2, s3, s4, s5, s6, s7];
const NOTE = { 1: 'If your company follows this list, with Sat and Sun off', 4: '*Bakrid date can move with the moon', 6: 'Source: DoPT holiday list 2027, Delhi offices' };
export function draw(t, cover) {
  let i = S.findLastIndex(s => t >= s); i = Math.min(i, 7); const r = SC[i](t); K.renderer.render(ST[i], K.camera);
  const x = K.g2; x.drawImage(K.renderer.domElement, 0, 0);
  K.brand(r.dark, i === 6); if (!r.hook) K.tracker(r.d, 30, `DAYS OFF  ${Math.round(r.d)}/30`, `LEAVES USED  ${Math.round(r.l)}/8`, r.dark);
  else { x.fillStyle = C.ink; x.font = K.font(40, 112); x.textAlign = 'center'; x.fillText('INDIA, 2027', W / 2, 232); }
  if (NOTE[i]) { x.fillStyle = r.dark ? C.white : C.ink; x.globalAlpha = .8; x.font = K.font(30, 100, 700); x.textAlign = 'center'; x.fillText(NOTE[i], W / 2, 1600); x.globalAlpha = 1; }
  if (!cover) K.captions(t, T.lines, r.hook ? 1572 : 1500, r.dark);
  if (i < 7) K.wipe(prog(t, S[i + 1] - .2, .2), BG[i + 1], W / 2, 860);
}
export const cues = { S, hits: [w(1, 2), w(3, 0), w(6, 3), w(8, 0), w(10, 1), w(12, 2) + .1, w(13, 10) + .4, w(14, 6)], flips: [w(2, 4), w(5, 4), w(6, 0) + .1, w(6, 0) + .32, w(6, 0) + .54, w(7, 2), w(9, 1), w(9, 1) + .16, w(9, 1) + .32, w(12, 0)], booms: [w(5, 0), S[5] + .35, S[5] + .97, S[5] + 1.59, S[5] + 2.2], click: [w(13, 10) + .05], bounces: [0, 1, 2, 3, 4].map(k => S[3] + .4 + k * (S[4] - S[3] - .75) / 5) };

// carousel: the same scenes as 4:5 images
const R = l => L[l].b, SLIDES = [
  [0, 0, 'SAVE THIS LEAVE CALENDAR', 'Swipe for the exact dates'],
  [1, R(3) + .1, 'TAKE LEAVE: MON 25 JAN', '1 leave, with Republic Day on Tuesday'],
  [2, R(6) + .3, 'TAKE LEAVE: 22, 24, 25 MAR', '3 leaves, between Holi and Good Friday'],
  [3, R(8) + .2, 'TAKE LEAVE: FRI 16 APR', '1 leave, between Ram Navami and Mahavir Jayanti'],
  [4, R(10) + .15, 'TAKE LEAVE: 18, 19, 21 MAY', '3 leaves. *Bakrid date can move with the moon'],
  [5, R(12) + .3, 'NO LEAVE NEEDED', 'Independence Day and Christmas fall on a weekend in 2027'],
  [6, w(13, 10) - .8, "CHECK YOUR COMPANY'S LIST FIRST", 'Source: DoPT holiday list 2027, Delhi offices. Assumes Sat and Sun off'],
];
export const stills = SLIDES.length;
// small moves so that nothing sits under the header or the text plate in the 4:5 crop
const FIT = {
  1: () => kites.forEach((g, k) => { g.visible = k === 0; }),
  3: () => { r3.position.y += .5; },
  4: () => { plane.visible = false; m4.scale.setScalar(.88); m4.position.y -= .1; },
  5: () => { r5.position.y += .75; diyas.forEach(({ g }) => { g.position.y += 1.15; }); },
  6: () => { ptr.visible = false; card.position.y -= .3; },
};
export function still(n) {
  const [i, t, big, small] = SLIDES[n], r = SC[i](t); FIT[i]?.();
  K.renderer.render(ST[i], K.camera); K.g2.drawImage(K.renderer.domElement, 0, 0);
  K.brand(r.dark, i === 6, true); K.plate(big, small, `${n + 1}/${SLIDES.length}`, r.dark);
}
