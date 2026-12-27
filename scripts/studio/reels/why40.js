// "Why 40 is the risky age". General career advice; bars show an idea, not data. No people.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as P from '../lib/props.js'; import { waitScene, ctaScene, badge } from '../lib/parts.js';
const { THREE, C, lerp, prog, outCubic, inOut, box, clay } = K, { w, at, add, pop, gone, fall, bump, shake, cam, txt } = R;
const IL = 'Illustration, not data';
const scenes = [
  { bg: C.blue, dark: true, hook: true, over: 'MID-CAREER CHECK', build(s) {
    const n = txt('40', 4.2, 3.6, C.yellow, C.ink, .8), a = txt('WHY IS', 3.2, .95, C.white, C.ink), b = txt('THE RISKY AGE?', 5, 1.05, C.white, C.ink), st = R.slab(4.6, 1.15, .4, C.coral, (x, W, H) => R.write(x, 'NOT YOUR AGE', W / 2, H / 2 + 5, 130, C.white, 'center', 125, W - 50), .15), z = Array.from({ length: 6 }, (_, i) => { const m = txt('!', .6, .7, i % 2 ? C.coral : C.pink, C.ink, .15); s.add(m); return m; }); add(s, n, a, b, st);
    return t => { const N = w(0, 8), k = prog(t, N, .35); at(a, 0, 3.2, .3); at(n, 0, 1.35 + .08 * Math.sin(t * 4), .2, 0, .35 * Math.sin(t * 2) + 6.283 * inOut(prog(t, .1, .8))); n.scale.setScalar(1 + .1 * bump(t, .1, .35)); at(b, 0, -.7, .5); b.scale.setScalar(1 + .1 * bump(t, w(0, 4), .35)); z.forEach((m, i) => at(m, (i % 2 ? 1 : -1) * 2.15, 2.4 - (i >> 1) * 1.05 + .15 * Math.sin(t * 5 + i), .2, 0, .4 * Math.sin(t * 4 + i), (i % 2 ? -1 : 1) * .15)); st.visible = k > 0; st.scale.setScalar(.84); at(st, 0, 1.35, lerp(6, 1.7, outCubic(k)), 0, 0, -.12);
      cam(lerp(2.8, -2.8, inOut(prog(t, 0, 3.2))), .8 + shake(t, N + .2, .35), lerp(16.4, 15.2, prog(t, 0, 3)), 0, .45); };
  } },
  { from: 1, bg: C.yellow, build(s) {
    const B = [1, 2, 3, 4, 5].map((v, i) => { const b = box(.82, .5 + i * .55, .9, C.coral, .12); s.add(b); b.h = .5 + i * .55; return b; }), l = txt('YOUR PAY', 4.4, 1.15, C.coral), y = P.chip('YEAR AFTER YEAR', C.white, C.ink, 4.6, .7), co = R.coins(3, .36, .13); add(s, l, y, co);
    return (t, q) => { at(l, 0, 3.05 + fall(q, 0, .3), .3, 0, .12 * Math.sin(q * 3)); at(y, 0, -1.35 + fall(q, .1), .6); B.forEach((b, i) => { const k = K.outBack(prog(q, .15 + i * .2, .4)); b.visible = k > .01; b.scale.y = Math.max(.01, k); at(b, (i - 2) * .98, -.75 + b.h * k / 2, 0); }); const u = Math.min(4, prog(q, .5, 1.1) * 4), i = Math.floor(u), f = u - i; co.set(3); at(co, (u - 2) * .98, -.65 + .5 + u * .55 + .5 * Math.sin(Math.PI * f), .1);
      cam(lerp(-3, 3, inOut(prog(q, 0, 2))), .9, lerp(16.4, 15.4, prog(q, 0, 1.8)), 0, .5); return 0; };
  } },
  { from: 2, bg: C.pink, build(s) {
    const D = [['PAY', 3.4, C.coral, -1.25], ['IMPACT', 1.3, C.blue, 1.25]].map(([n, h, c, x]) => { const b = box(1.7, h, 1.2, c, .15), l = P.chip(n, C.white, C.ink, 2.1, .7); add(s, b, l); return { b, l, h, x }; }), g = txt('THE GAP', 2.3, .9, C.yellow), up = R.arrow(C.yellow, C.ink), dn = R.arrow(C.yellow, C.ink); add(s, g, up, dn);
    return (t, q) => { const S = w(2, 6), G = w(2, 9), grow = inOut(prog(t, w(2, 2), .9)); D.forEach((d, i) => { const h = i ? 1 : lerp(1.3 / 3.4, 1, grow); d.b.scale.y = h; at(d.b, d.x, -1.1 + d.h * h / 2 + fall(q, i * .1), 0, 0, .12 * Math.sin(q * 2)); at(d.l, d.x, -1.5 + fall(q, .1 + i * .1), .9); }); D[1].b.rotation.z = .05 * Math.sin(q * 22) * (t > S && t < S + .5 ? 1 : 0); pop(g, t, G); at(g, 1.25, 1.15, .6, 0, .15 * Math.sin(q * 3)); pop(up, t, G + .1, .42); at(up, 1.25, 1.95 + .1 * Math.sin(q * 8), .4); pop(dn, t, G + .1, .42); at(dn, 1.25, .55 - .06 * Math.sin(q * 8), .4, 0, 0, Math.PI);
      cam(lerp(3, -3, inOut(prog(q, 0, 3))), .9 + shake(t, G, .3), lerp(16.4, 15.2, prog(q, 0, 2.8)), 0, .5); return 0; };
  } },
  { from: 3, bg: C.lilac, build(s) {
    const c = R.slab(4.6, 3.4, .3, C.white, (x, W, H) => { x.fillStyle = C.ink; x.fillRect(0, 0, W, 150); R.write(x, 'COST REVIEW', W / 2, 80, 90, C.yellow, 'center', 125, W - 60); ['PAY', 'IMPACT'].forEach((n, i) => { R.write(x, n, 50, 265 + i * 190, 74, C.ink, 'left', 112, 330); x.fillStyle = i ? C.blue : C.coral; x.beginPath(); x.roundRect(390, 215 + i * 190, i ? 170 : 470, 100, 24); x.fill(); }); x.setLineDash([18, 14]); x.lineWidth = 9; x.strokeStyle = '#8D86A8'; x.strokeRect(580, 405, 280, 100); }, .12), m = P.magnifier(C.coral), g = P.chip('GAP', C.yellow, C.ink, 1.9, .85); add(s, c, m, g);
    return (t, q) => { const G = w(3, 7), k = inOut(prog(t, G - .4, .5)); at(c, 0, .7 + fall(q, 0), 0, -.04, .15 * Math.sin(q * 2)); pop(m, t, w(3, 3), .85); at(m, lerp(-1 + .5 * Math.sin(q * 3), 1.3, k), lerp(1.2, .15, k), 1.2); pop(g, t, G); at(g, 1.05, 2.95, .8, 0, .2 * Math.sin(q * 4), .04); cam(lerp(-2.8, 2.8, inOut(prog(q, 0, 3))), .8 + shake(t, G, .25), lerp(16.4, 15, prog(q, 0, 2.8)), 0, .5); return 0; };
  } },
  waitScene(4, 3, 'CLOSE IT', 0, C.blue, '!'),
  { from: 5, bg: C.sky, build(s) {
    const B = badge(s, 1), a = P.chip('"I WORKED HARD"', C.white, C.ink, 4.7, 1), c = R.slab(4.6, 1.9, .4, C.blue, (x, W, H) => { R.write(x, '12 HOURS', W / 2, H * .36, 150, C.white, 'center', 125, W - 70); R.write(x, 'SAVED A WEEK', W / 2, H * .75, 76, C.yellow, 'center', 112, W - 70); }, .2), k = R.tick(1, P.GREEN); add(s, a, c, k);
    return (t, q) => { const N = w(5, 2); B(t, w(5), q); at(a, 0, 1.3 + fall(q, .05), .2, 0, .1 * Math.sin(q * 3), -.02); const u = prog(t, N, .3); a.scale.setScalar(1 - .22 * u); a.position.y += .35 * u; pop(c, t, N); at(c, 0, -.35, .6, 0, .12 * Math.sin(q * 3)); pop(k, t, N + .45, .9); at(k, 1.7, 2.75, 1); cam(lerp(3, -3, inOut(prog(q, 0, 2.2))), .9 + shake(t, N + .1, .25), lerp(16.4, 15.4, prog(q, 0, 2)), 0, .5); return prog(t, w(5), .3); };
  } },
  { from: 6, bg: C.mint, build(s) {
    const B = badge(s, 2, C.coral), L = ['SKILL 2025', 'SKILL 2026', 'SKILL 2027'].map((n, i) => { const c = R.slab(3.2 + (2 - i) * .55, 1, 1.3, [C.lilac, C.yellow, C.coral][i], (x, W, H) => R.write(x, n, W / 2, H / 2 + 4, 96, i === 2 ? C.white : C.ink, 'center', 112, W - 40), .14); s.add(c); return c; });
    return (t, q) => { const T = [w(6), w(6, 1), w(6, 4)]; B(t, w(6), q); L.forEach((c, i) => { c.visible = t > T[i] - .1; at(c, .06 * Math.sin(q * 3 + i), -1.2 + i * 1.03 + fall(t, T[i] - .1, .4), 0, 0, .15 * Math.sin(q * 2 + i * .5)); }); cam(lerp(-3, 3, inOut(prog(q, 0, 2.4))), .9 + T.reduce((a, x) => a + shake(t, x + .3, .15), 0), lerp(16.4, 15.4, prog(q, 0, 2.2)), 0, .5); return 1 + prog(t, w(6), .3); };
  } },
  { from: 7, bg: C.coral, build(s) {
    const B = badge(s, 3), S = [0, 1, 2].map(i => { const b = box(1.6, .7 + i * .75, 1.6, [C.white, C.yellow, C.mint][i], .12); b.h = .7 + i * .75; s.add(b); return b; }), c = P.chair(C.blue), l = P.chip('NEXT LEVEL', C.ink, C.yellow, 3.2, .8); add(s, c, l);
    return (t, q) => { const M = w(7, 1); B(t, w(7), q); S.forEach((b, i) => at(b, (i - 1) * 1.62, -1.55 + b.h / 2 + fall(q, i * .08), -.2)); const u = Math.min(2, 2 * prog(t, M, 1)), i = Math.floor(u), f = u - i; c.scale.setScalar(.62); at(c, (u - 1) * 1.62, -1.55 + .7 + u * .75 + .65 + .6 * Math.sin(Math.PI * f) + fall(q, .1), .1, 0, .3 * Math.sin(q * 3)); pop(l, t, w(7, 3)); at(l, .85, 3.05, .4, 0, .15 * Math.sin(q * 3)); cam(lerp(3, -3, inOut(prog(q, 0, 2.2))), .9, lerp(16.4, 15.4, prog(q, 0, 2)), 0, .5); return 2 + prog(t, w(7), .3); };
  } },
  { from: 8, bg: C.night, dark: true, build(s) {
    s.userData.key.intensity = 1.9; const a = txt('EXPERIENCE', 4.8, 1.2, C.white, P.PURPLE), b = txt('YOUR EDGE', 4.8, 1.5, C.yellow, P.PURPLE), g = new THREE.Mesh(new THREE.OctahedronGeometry(1.05), clay(C.sky)), m = P.magnifier(C.coral), br = K.burst(s, 150, [C.yellow, C.white, C.sky], 8, .09); g.castShadow = true; add(s, a, b, g, m);
    return (t, q) => { const X = w(8, 2), E = w(8, 5), S = w(8, 8); pop(a, t, X); at(a, 0, 3.0, .4, 0, .1 * Math.sin(q * 3)); pop(b, t, E); at(b, 0, 1.85, .5, 0, .12 * Math.sin(q * 3)); at(g, 0, -.35 + fall(q, 0) + .1 * Math.sin(q * 4), 0, 0, q * 1.8); g.scale.setScalar(1 + .15 * bump(t, E) + .2 * prog(t, S, .4)); br(t - E, 0, .5, 7, 1); pop(m, t, S - .15, 1.25); at(m, .1 + .15 * Math.sin(q * 4), -.35, 2); cam(lerp(-3, 3, inOut(prog(q, 0, 3.6))), .8 + shake(t, E, .3), lerp(16.4, 15, prog(q, 0, 3.2)), 0, .5); return 3; };
  } },
  ctaScene(9, C.lilac, 'NEAR 40?', 'YOUR AGE BAND?', 4, 8, 3, s => { const B = ['UNDER 35', '35 TO 40', 'OVER 40'].map((n, i) => { const b = P.chip(n, [C.white, C.yellow, C.coral][i], i === 2 ? C.white : C.ink, 3.6, .82); s.add(b); return b; }); return (t, q) => B.forEach((b, i) => at(b, .25 * Math.sin(q * 2.4 + i * 1.2), .65 - i * .98 + fall(q, i * .1), .3 + .5 * bump(t, w(9, 5) + i * .15), 0, .15 * Math.sin(q * 3 + i))); }),
];
const r = R.reel(scenes, { total: 3, unit: 'WAYS TO CLOSE IT', left: n => n < .5 ? 'THE GAP' : `STEP ${Math.min(3, Math.round(n))}`, note: { 0: 'General career advice', 1: IL, 2: IL, 3: IL, 5: 'Example' },
  hits: [w(0, 8) + .2, w(2, 9), w(3, 7), w(4, 1), w(5, 2), w(6, 4) + .3, w(7, 3), w(8, 5), w(9, 8)], flips: [w(2, 2), w(3, 3), w(4, 3), w(7, 1), w(8, 8)] });
export const draw = r.draw, cues = r.cues;
