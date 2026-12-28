// "Recruiters give your CV 7 seconds". Ladders eye-tracking study (2018, via HR Dive) and its earlier study (via the World Economic Forum).
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js';
const { THREE, C, lerp, prog, outCubic, inCubic, inOut, box, clay } = K, { w, at, add, pop, gone, fall, bump, shake, cam, txt } = R;
// a stopwatch whose hand and wedge follow the seconds left
function clock(r = 1.5) {
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .45, 64), clay(C.coral)), f = R.live(r * 1.75, r * 1.75, (x, v, W) => { const c = W / 2; x.fillStyle = C.white; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill(); x.fillStyle = C.yellow; x.beginPath(); x.moveTo(c, c); x.arc(c, c, c * .94, -Math.PI / 2, -Math.PI / 2 + 6.2832 * Math.min(1, v / 7.4)); x.fill(); R.write(x, v >= 7.05 && v % 1 > .05 ? v.toFixed(1) : String(Math.ceil(v)), c, c + 8, v > 7.05 && v % 1 > .05 ? W * .42 : W * .62, C.ink, 'center', 125); }, 220), k = box(.4, .45, .35, C.ink, .1);
  b.rotation.x = Math.PI / 2; b.castShadow = b.receiveShadow = true; f.position.z = .235; k.position.y = r + .15; g.add(b, f, k); g.set = v => f.set(Math.round(v * 10) / 10); return g;
}
function eye(r = .75) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), clay(C.white, { roughness: .3 })), i = new THREE.Mesh(new THREE.SphereGeometry(r * .52, 32, 24), clay(C.blue)), p = new THREE.Mesh(new THREE.SphereGeometry(r * .3, 32, 24), clay(C.ink)), h = new THREE.Mesh(new THREE.SphereGeometry(r * .09, 12, 12), new THREE.MeshBasicMaterial({ color: '#fff' })); a.castShadow = true; i.position.z = r * .58; p.position.z = r * .88; h.position.set(r * .12, r * .14, r * 1.15); g.add(a, i, p, h); return g; }
// where each spot sits on the good CV (units from the centre of a 3.4 x 4.5 page)
const SPOT = { name: [-.45, 1.88, 2.1, .5], cur: [-.62, 1.24, 1.95, .62], curd: [1.02, 1.32, 1.1, .34], prev: [-.62, -.06, 1.95, .62], prevd: [1.02, .02, 1.1, .34], edu: [-.95, -1.32, 1.3, .42] };
const frame = (k, col) => { const [x, y, a, b] = SPOT[k], g = new THREE.Group(); for (const s of [-1, 1]) { const h = box(a + .1, .09, .16, col, .04), v = box(.09, b + .1, .16, col, .04); h.position.y = s * b / 2; v.position.x = s * a / 2; g.add(h, v); } g.position.set(x, y, .2); return g; };
const chip = (s, col, fg = C.ink, wd = 4.6) => R.slab(wd, .9, .35, col, (x, W, H) => R.write(x, s, W / 2, H / 2 + 4, 100, fg, 'center', 112, W - 50), .2);
const scenes = [
  { bg: C.blue, dark: true, hook: true, over: 'BEFORE YOU APPLY', build(s) {
    const pg = R.cv('good'), c = clock(1.35), a = txt('YOUR CV GETS', 5, 1.1, C.white), b = txt('7 SECONDS', 4.5, 1.35, C.yellow), beam = box(3.9, .1, .4, C.coral, .04); add(s, pg, c, a, b, beam);
    return (t) => { const N = w(0, 3); at(a, 0, 3.05, .4); at(b, 0, -2.45, 1.2); b.scale.setScalar(1 + .15 * bump(t, N, .35)); at(pg, -.75, .5, 0, 0, .32 + .15 * Math.sin(t * 2), .05); pg.scale.setScalar(.9); at(c, 1.35, .1, 1.3, 0, -.25 + .2 * Math.sin(t * 2.4), .04 * Math.sin(t * 40) * (t > N ? 1 : .3)); c.scale.setScalar(1 + .1 * bump(t, .05, .3)); c.set(7 - Math.max(0, Math.min(1, t - N)) * 1); at(beam, -.7, .5 + 1.9 * Math.cos(t * 3.2), .5);
      cam(lerp(3, -3, inOut(prog(t, 0, 2.2))), .6 + shake(t, N, .25), lerp(16, 14.8, prog(t, 0, 2)), 0, .3); };
  } },
  { from: 1, bg: C.coral, build(s) {
    const c = clock(1.65), d = txt('2018 STUDY', 3.8, .8, C.white), P = Array.from({ length: 5 }, () => { const e = eye(.4); s.add(e); return e; }); c.children[0].material = clay(C.ink); add(s, c, d);
    return (t, q) => { at(c, 0, 1.2 + fall(q, 0), 0, 0, .3 * Math.sin(q * 2), .03 * Math.sin(q * 45) * bump(t, w(1, 3), .5)); c.set(7.4 * prog(q, .05, .7)); c.scale.setScalar(1 + .12 * bump(t, w(1, 0) + .5)); const E = w(1, 7); P.forEach((e, i) => { pop(e, t, E + i * .1); at(e, (i - 2) * 1.08, -1.2 + .12 * Math.sin(q * 6 + i), 1.1, .3 * Math.sin(q * 3), .6 * Math.sin(q * 4)); }); pop(d, t, w(1, 4)); at(d, 0, 3.4, .5, 0, .2 * Math.sin(q * 2));
      cam(lerp(-3, 3, inOut(prog(q, 0, 3.6))), .8 + shake(t, w(1, 0) + .5, .25), lerp(17, 15, inOut(prog(q, 0, 3))), 0, .5); return 14.8 * prog(q, .05, .7); };
  } },
  { from: 2, bg: C.mint, build(s) {
    const pg = R.cv('good'), e = [eye(.8), eye(.8)], six = txt('6 SPOTS', 4.1, 1.5, C.coral), ORD = Object.keys(SPOT); add(s, pg, e, six);
    return (t, q) => { const N = w(2, 9), i = Math.floor(q * 2.6), f = inOut(Math.min(1, (q * 2.6 % 1) * 2.4)), A = SPOT[ORD[i % 6]], B = SPOT[ORD[(i + 1) % 6]], lx = lerp(A[0], B[0], f), ly = lerp(A[1], B[1], f); at(pg, 0, -.2 + fall(q, 0), -.6, -.12, .18 * Math.sin(q * 1.6)); pg.scale.setScalar(.92); e.forEach((g, k) => { at(g, (k ? 1 : -1) * .9, 2.35 + fall(q, .1 + k * .1), 1.2, .42 - ly * .22, lx * .35); g.scale.y = Math.sin(q * 3.1) > .985 ? .15 : 1; }); pop(six, t, N); at(six, 0, -.4, 1.6, 0, .25 * Math.sin((t - N) * 4), -.05);
      cam(lerp(2.6, -2.8, inOut(prog(q, 0, 3.6))), .7 + shake(t, N, .25), lerp(16.4, 14.8, prog(q, 0, 3.2)), 0, .4); return 14.8; };
  } },
  ...[[3, C.lilac, [['name', 0, 0, C.coral], ['cur', 0, 3, C.blue], ['prev', 0, 6, C.yellow]]], [4, C.pink, [['curd', 0, 1, C.coral], ['prevd', 0, 3, C.coral], ['edu', 0, 5, C.blue]]]].map(([ln, bg, K2]) => ({ from: ln, bg, build(s) {
    const g = new THREE.Group(), pg = R.cv('good'), F = K2.map(([k, , , c]) => { const f = frame(k, c); g.add(f); return f; }), num = K2.map(([k, , , c], i) => { const n = txt(String(i + 1 + (ln - 3) * 3), 1, 1, C.coral, C.ink, .2); s.add(n); return n; }); g.add(pg); s.add(g);
    return (t, q) => { let fx = 0, fy = .4, zz = 0; K2.forEach(([k, , wi], i) => { const a = w(ln, wi) - .05, p = K.outBack(prog(t, a, .3)); F[i].visible = p > 0; F[i].scale.setScalar(lerp(1.7, 1, Math.min(1, p))); F[i].position.z = .2 + (1 - Math.min(1, p)) * 3 + .25 * bump(t, a + .3); const m = inOut(prog(t, a - .15, .35)); fx = lerp(fx, SPOT[k][0] * .55, m); fy = lerp(fy, SPOT[k][1] * .75 + .3, m); zz = lerp(zz, 1, m); num[i].visible = p > 0 && t < (K2[i + 1] ? w(ln, K2[i + 1][2]) - .05 : 1e9); at(num[i], SPOT[k][0] > .5 ? .1 : 1.1, SPOT[k][1] * 1.05 - .3, 1.1, 0, .3 * Math.sin(q * 4)); num[i].scale.setScalar(Math.max(.01, p) * 1.2); });
      at(g, 0, .4 + (ln === 3 ? fall(q, 0) : 0), 0, -.08, .22 * Math.sin(q * 1.7)); g.scale.setScalar(1.05); cam(fx + 2.6 * Math.sin(q * 1.5), fy + .6, lerp(16, 13.4, zz), fx * .6, lerp(.4, fy * .5 + .15, zz)); return 14.8; };
  } })),
  { from: 5, bg: C.coral, build(s) {
    const pg = R.cv('bad'), T = [['CLUTTER', C.white], ['TWO COLUMNS', C.yellow], ['LONG SENTENCES', C.sky]].map(([n, c]) => { const g = chip(n, c); s.add(g); return g; }), bits = Array.from({ length: 40 }, (_, i) => { const b = box(.5 + (i % 4) * .15, .12, .1, i % 3 ? '#C9C4D6' : C.pink, .04); s.add(b); return b; }), Q = K.rng(5), V = bits.map(() => [Q() - .5, Q() - .5, Q()]); add(s, pg);
    return (t, q) => { const W = [w(5, 3), w(5, 4), w(5, 6)]; at(pg, 0, .65 + fall(q, 0), -.4, 0, .25 * Math.sin(q * 2), .05 * Math.sin(q * 5)); pg.scale.setScalar(1.12); bits.forEach((b, i) => { const u = t - W[0]; b.visible = u > 0; at(b, V[i][0] * 5 + Math.sin(q * 2 + i) * .15, .7 + V[i][1] * 4.6 + Math.cos(q * 2.4 + i) * .15, .1 + V[i][2] * 1.2, 0, 0, V[i][0] * 2 + q * .3); b.scale.setScalar(K.outCubic(prog(u, 0, .3)) + .001); });
      T.forEach((g, i) => { pop(g, t, W[i], .92); at(g, 0, 2.6 - i * 1.35, 1.6, 0, .15 * Math.sin(q * 3 + i), (i - 1) * .05); }); cam(lerp(-3, 3, inOut(prog(q, 0, 3.4))), .6 + W.reduce((a, x) => a + shake(t, x, .22), 0), lerp(16.2, 15, prog(q, 0, 3)), 0, .4); return 14.8; };
  } },
  { from: 6, bg: C.sky, build(s) {
    const pg = R.cv('good'), T = ['CLEAR SECTIONS', 'BOLD JOB TITLES', 'SHORT BULLETS'].map((n, i) => { const g = new THREE.Group(), c = chip(n, C.white, C.ink, 4.1), k = R.tick(.75, '#1FAF72'); c.position.x = .35; k.position.set(-2.05, .05, .3); g.add(c, k); s.add(g); return g; }); add(s, pg);
    return (t, q) => { const W = [w(6, 3), w(6, 5), w(6, 8)]; at(pg, 0, .65, -.4, 0, 6.283 * (1 - outCubic(prog(q, 0, .7))) * -1 + .22 * Math.sin(q * 2)); pg.scale.setScalar(1.12); T.forEach((g, i) => { pop(g, t, W[i], .78); at(g, 0, 2.6 - i * 1.35, 1.6, 0, .12 * Math.sin(q * 3 + i)); }); cam(lerp(3, -3, inOut(prog(q, 0, 3.8))), .7 + W.reduce((a, x) => a + shake(t, x, .12), 0), lerp(16.2, 15, prog(q, 0, 3)), 0, .4); return 14.8; };
  } },
  { from: 7, bg: C.yellow, build(s) {
    const a = R.person(C.blue), b = R.person(C.coral, '#8D5A3B'), pg = R.cv('good', 'YOUR CV'), c = clock(.95); add(s, a, b, pg, c);
    return (t, q) => { const N = w(7, 8), H = w(7, 3); at(a, -1.75, -1.1 + fall(q, 0) + .1 * Math.sin(q * 6), .5, 0, .7); a.scale.setScalar(1.6); at(b, 1.75, -1.1 + fall(q, .12), .5, 0, -.6 + .15 * Math.sin(q * 4)); b.scale.setScalar(1.6); const k = inOut(prog(t, H, .4)); at(pg, lerp(-1.6, .1, k), 1.15 + fall(q, .1), lerp(.2, .1, k), 0, lerp(.5, .3 * Math.sin(q * 2), k)); pg.scale.setScalar(lerp(.45, .72, k)); pop(c, t, N - .15); at(c, 1.55, 2.2, 1, 0, -.2, .05 * Math.sin(q * 40)); c.set(7 - 1.2 * Math.max(0, t - N));
      cam(lerp(-3, 2.8, inOut(prog(q, 0, 3.2))), .7 + shake(t, N, .15), 15.6, 0, .4); return 14.8 * (1 - .3 * prog(t, N, .6)); };
  } },
  { from: 8, bg: C.night, dark: true, build(s) {
    s.userData.key.intensity = 1.9; const b = R.person(C.coral, '#8D5A3B'), pg = R.cv('good', 'YOUR CV'), q3 = Array.from({ length: 3 }, (_, i) => { const m = txt('?', 1.6, 2, [C.yellow, C.sky, C.pink][i], '#7A3BFF', .4); s.add(m); return m; }), bub = R.slab(4.5, 1.4, .3, C.white, (x, W, H) => R.write(x, 'WHAT DO I DO?', W / 2, H / 2 + 4, 110, C.ink, 'center', 112, W - 60), .4); add(s, b, pg, bub);
    return (t, q) => { const Y = w(8, 3), A = w(8, 4); at(b, 0, -1.15, .3, 0, .4 * Math.sin(q * 3)); b.scale.setScalar(2); const k = inCubic(prog(t, Y - .1, .4)); at(pg, .2 + k * 7, .9 + k * 3, 1.4, 0, -.3, -k); pg.scale.setScalar(.7); pg.visible = k < 1; q3.forEach((m, i) => { pop(m, t, Y + .3 + i * .1); at(m, (i - 1) * 1.7, 2.4 + .25 * Math.sin(q * 4 + i), .3, 0, .4 * Math.sin(q * 3 + i)); gone(m, t, A + .45); }); pop(bub, t, A + .6); at(bub, 0, 2.5, .6, 0, 0, .04 * Math.sin(q * 5));
      cam(lerp(3, -2.6, inOut(prog(q, 0, 2.8))), .7 + shake(t, Y, .2), lerp(16.2, 14.8, prog(q, 0, 2.6)), 0, .4); return 14.8 * .7 * (1 - prog(q, 0, 1.2)); };
  } },
  { from: 9, bg: C.lilac, build(s) {
    const pg = R.cv('good', 'YOUR CV'), hi = box(3.5, 1.5, .1, C.yellow, .05), top = txt('FIX THE TOP', 4.9, 1.1, C.coral), sv = txt('SAVE THIS', 4.9, 1.3, C.coral), fo = txt('FOLLOW', 4.3, 1.6, C.yellow); hi.material = clay(C.yellow, { transparent: true, opacity: .45 }); hi.castShadow = false; add(s, pg, hi, top, sv, fo);
    return (t, q, E) => { const T = w(9, 6), S2 = w(9, 10), F = w(9, 13); at(pg, 0, .1 + fall(q, 0), -.4, 0, .25 * Math.sin(q * 2.2)); pg.scale.setScalar(.98 + .05 * bump(t, S2)); hi.visible = t > T - .1; at(hi, 0, 1.4, .1, 0, pg.rotation.y); hi.scale.x = Math.max(.01, outCubic(prog(t, T - .1, .35))); pop(top, t, T); at(top, 0, 3.15, .5, 0, .15 * Math.sin(q * 3)); gone(top, t, S2 - .1); pop(sv, t, S2); at(sv, 0, 3.1, .6, 0, 0, -.04); gone(sv, t, F - .1); pop(fo, t, F, 1, .6); at(fo, 0, .9, 1.8, 0, .25 * Math.sin((t - F) * 4), .05);
      cam(lerp(-3, 3, inOut(prog(q, 0, E - w(9)))), .8 + shake(t, F, .3), 16, 0, .4); return 14.8; };
  } },
];
const r = R.reel(scenes, { total: 15, unit: 'PER CV', left: n => `${(n / 2).toFixed(1)} SECONDS`, note: { 1: 'Ladders Inc. eye-tracking study, 2018, via HR Dive', 2: 'Earlier study of 30 recruiters, via World Economic Forum', 5: 'Source: Ladders study, 2018, via HR Dive', 6: 'Source: Ladders study, 2018, via HR Dive' },
  hits: [w(0, 3), w(1, 0) + .5, w(2, 9), w(5, 3), w(5, 4), w(5, 6), w(6, 3), w(6, 5), w(6, 8), w(7, 8), w(9, 13)], flips: [w(3, 0), w(3, 3), w(3, 6), w(4, 1), w(4, 3), w(4, 5), w(8, 3), w(9, 6)] });
export const draw = r.draw, cues = r.cues, scene = r;
