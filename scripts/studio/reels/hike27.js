// "2027 salary hike by sector". Figures: Aon Annual Salary Increase and Turnover Survey 2026-27, India (1,200+ companies). No people.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as P from '../lib/props.js'; import { waitScene, ctaScene, badge } from '../lib/parts.js';
const { THREE, C, lerp, prog, outCubic, inOut, box, clay } = K, { w, at, add, pop, gone, fall, bump, shake, cam, txt } = R;
const SRC = 'Aon Salary Survey 2026-27, India';
const pct = (n, col, wd = 2.4, h = 1) => R.slab(wd, h, .4, col, (x, W, H) => R.write(x, n, W / 2, H / 2 + 5, H * .62, C.white, 'center', 125, W - 40), .15);
const scenes = [
  { bg: C.yellow, hook: true, over: 'YOUR 2027 HIKE', build(s) {
    const t1 = txt('6.6% OR 10.1%?', 5, 1.35, C.coral), a = box(1.75, 1.95, 1.2, C.blue, .15), b = box(1.75, 3.0, 1.2, C.coral, .15), l1 = pct('6.6%', C.blue), l2 = pct('10.1%', C.coral), q1 = txt('?', .9, 1.5, C.white), q2 = txt('?', .9, 1.5, C.white); add(s, t1, a, b, l1, l2, q1, q2);
    return t => { const A = w(0, 5), B = w(0, 10); at(t1, 0, 3.15, .3, 0, .1 * Math.sin(t * 3)); t1.scale.setScalar(1 + .1 * bump(t, .08, .3)); const k = .85 + .15 * Math.sin(t * 5), m = .9 + .1 * Math.sin(t * 5 + 2); a.scale.y = k; b.scale.y = m; at(a, -1.2, -1.1 + 1.95 * k / 2, 0, 0, .15 * Math.sin(t * 2)); at(b, 1.2, -1.1 + 3 * m / 2, 0, 0, .15 * Math.sin(t * 2)); at(q1, -1.2, -.2, .75, 0, .4 * Math.sin(t * 4)); at(q2, 1.2, .3, .75, 0, .4 * Math.sin(t * 4 + 1)); at(l1, -1.2, -1.5, .9); at(l2, 1.2, -1.5, .9); [l1, l2].forEach(l => l.scale.setScalar(.95 + .1 * bump(t, A) + .1 * bump(t, B)));
      cam(lerp(2.8, -2.8, inOut(prog(t, 0, 4.8))), .9 + shake(t, A, .2), lerp(16.4, 15.4, prog(t, 0, 4.4)), 0, .45); };
  } },
  { from: 1, bg: C.sky, build(s) {
    const B = Array.from({ length: 40 }, (_, i) => { const h = .5 + ((i * 53) % 90) / 100, b = box(.42, h, .42, [C.white, C.blue, C.coral, C.yellow, C.lilac][i % 5], .06); b.h = h; s.add(b); return b; }), n = R.live(4.9, 1.6, (g, u, W, H) => R.write(g, u.toLocaleString('en-IN') + '+', W / 2, H / 2 + 6, 270, C.ink, 'center', 125, W - 20)), l = P.chip('COMPANIES ASKED', C.coral, C.white, 4.6, .8); add(s, n, l);
    return (t, q) => { n.set(Math.round(12 * outCubic(prog(q, .1, 1.2))) * 100); at(n, 0, 2.9, .3); at(l, 0, 1.85 + fall(q, .2), .4, 0, .1 * Math.sin(q * 3)); B.forEach((b, i) => { const k = K.outBack(prog(q, .05 + i * .03, .35)); b.visible = k > .01; b.scale.y = Math.max(.01, k); at(b, (i % 8 - 3.5) * .58, -1.75 + b.h * k / 2 + Math.floor(i / 8) * .42, 1 - Math.floor(i / 8) * .6); }); cam(lerp(-3, 3, inOut(prog(q, 0, 2.6))), 1.3, lerp(16.4, 15.4, prog(q, 0, 2.4)), 0, .5); return 0; };
  } },
  { from: 2, bg: C.blue, dark: true, build(s) {
    const n = R.live(4.8, 2.2, (g, u, W, H) => R.write(g, (u / 10).toFixed(1) + '%', W / 2, H / 2 + 8, 380, C.yellow, 'center', 125, W - 20)), l = P.chip('AVERAGE, PLANNED', C.white, C.ink, 4.7, .85), co = [0, 1, 2].map(() => { const c = R.coins(9, .55, .16); s.add(c); return c; }); add(s, n, l);
    return (t, q) => { const N = w(2, 4) - .1; n.visible = t > N; n.set(Math.round(91 * outCubic(prog(t, N, .7)))); at(n, 0, 1.75, .4, 0, .08 * Math.sin(q * 3)); at(l, 0, 3.1 + fall(q, 0, .3), .3, 0, .12 * Math.sin(q * 3)); co.forEach((c, i) => { c.set(Math.round(2 + (3 + i * 2) * prog(t, N, .7))); at(c, (i - 1) * 1.55, -1.7 + fall(q, .1 + i * .1), 0); }); cam(lerp(3, -3, inOut(prog(q, 0, 2.8))), .8 + shake(t, N + .6, .3), lerp(16.4, 15.2, prog(q, 0, 2.6)), 0, .5); return 0; };
  } },
  { from: 3, bg: C.pink, build(s) {
    const D = [['NBFCs', 101, C.coral, -1.25], ['TECH SERVICES', 66, C.blue, 1.25]].map(([n, v, c, x]) => { const h = v / 100 * 2.7, b = box(1.8, h, 1.2, c, .15), l = P.chip(n, C.white, C.ink, 2.4, .72), m = R.live(2.4, 1, (g, u, W, H) => R.write(g, (u / 10).toFixed(1) + '%', W / 2, H / 2 + 4, 170, C.white, 'center', 125, W - 60)); add(s, b, l, m); return { b, l, m, h, v, x }; }), av = box(5.2, .07, .07, C.ink, .02), al = P.chip('AVERAGE 9.1%', C.yellow, C.ink, 2.6, .55); add(s, av, al);
    return (t, q) => { const T = [w(3, 3) - .1, w(3, 7) - .1]; D.forEach((d, i) => { const k = outCubic(prog(t, T[i] - .2, .5)); d.b.visible = d.m.visible = k > .01; d.b.scale.y = Math.max(.01, k); at(d.b, d.x, -1.1 + d.h * k / 2, 0); d.m.set(Math.round(d.v * k)); at(d.m, d.x, -1.1 + d.h * k * .55, .66); at(d.l, d.x, -1.5 + fall(q, .1 + i * .1), .9); }); const u = outCubic(prog(q, .1, .5)); av.scale.x = Math.max(.01, u); at(av, 0, -1.1 + .91 * 2.7, .75); at(al, 0, -1.1 + .91 * 2.7 + .95 + fall(q, .3), .8); al.visible = t < T[1] + 9; cam(lerp(-2.6, 2.6, inOut(prog(q, 0, 4))), .9 + shake(t, T[0] + .3, .2) + shake(t, T[1] + .3, .2), lerp(16.4, 15.4, prog(q, 0, 3.6)), 0, .5); return 0; };
  } },
  waitScene(4, 4, 'BUDGET SET', 0, P.PURPLE, '₹'),
  { from: 5, bg: C.mint, build(s) {
    const B = badge(s, 1, C.coral), D = ['SALES UP 14%', '2 NEW CLIENTS', '30 HOURS SAVED'].map((n, i) => { const c = P.chip(n, [C.white, C.yellow, C.sky][i], C.ink, 4.4, .98); s.add(c); return c; });
    return (t, q) => { const T = [w(5, 2), w(5, 4), w(5, 6)]; B(t, w(5, 1), q); D.forEach((c, i) => { const k = outCubic(prog(t, T[i] - .1, .35)); c.visible = k > 0; at(c, lerp(i % 2 ? 6 : -6, 0, k), 1.5 - i * 1.2, .3, 0, .12 * Math.sin(q * 3 + i)); }); cam(lerp(3, -3, inOut(prog(q, 0, 2.4))), .8 + T.reduce((a, x) => a + shake(t, x + .2, .15), 0), lerp(16.4, 15.4, prog(q, 0, 2.2)), 0, .5); return prog(t, w(5), .3); };
  } },
  { from: 6, bg: C.lilac, build(s) {
    const B = badge(s, 2, C.coral), H = [.8, 1.4, 2.1, 1.5, .9].map((h, i) => { const b = box(.75, h, .8, i === 2 ? C.coral : C.white, .1); b.h = h; s.add(b); return b; }), y = P.chip('YOUR ROLE', C.yellow, C.ink, 2.6, .7), m = P.magnifier(C.blue); add(s, y, m);
    return (t, q) => { const M = w(6, 3); B(t, w(6), q); H.forEach((b, i) => { const k = K.outBack(prog(q, .1 + i * .1, .35)); b.visible = k > .01; b.scale.y = Math.max(.01, k); at(b, (i - 2) * .92, -1.2 + b.h * k / 2, 0); }); pop(y, t, M); at(y, .2, 1.5 + .08 * Math.sin(q * 5), .6); pop(m, t, w(6, 1), .8); at(m, 1.1 * Math.sin(q * 2.6), -.1, 1.7); cam(lerp(-3, 3, inOut(prog(q, 0, 2))), .8 + shake(t, M, .2), lerp(16.4, 15.4, prog(q, 0, 1.8)), 0, .5); return 1 + prog(t, w(6), .3); };
  } },
  { from: 7, bg: C.coral, build(s) {
    const B = badge(s, 3), M = ['JAN', 'FEB', 'MAR', 'APR'].map((n, i) => { const c = R.slab(1.12, 1.25, .35, i ? C.white : C.yellow, (x, W, H) => R.write(x, n, W / 2, H / 2 + 4, 100, C.ink, 'center', 112, W - 20), .14); s.add(c); return c; }), b = P.bubble(['CAN WE TALK', 'ABOUT 2027?'], C.white, C.ink, 4.2, 1.5), e = P.chip('EARLY', C.blue, C.white, 2.2, .75); add(s, b, e);
    return (t, q) => { const T = w(7, 1), E = w(7, 5); B(t, w(7), q, -1.75, 3.2); pop(b, t, T); at(b, .1, 1.55, .3, 0, .12 * Math.sin(q * 3)); M.forEach((c, i) => at(c, (i - 1.5) * 1.2, -.55 + fall(q, i * .07) + (i ? 0 : .3 * bump(t, E, .5)), .1, 0, .12 * Math.sin(q * 3 + i))); pop(e, t, E); at(e, -1.55, -1.5, .9, 0, 0, -.04); cam(lerp(3, -3, inOut(prog(q, 0, 2))), .8 + shake(t, E, .25), lerp(16.4, 15.4, prog(q, 0, 1.8)), 0, .5); return 2 + prog(t, w(7), .3); };
  } },
  ctaScene(8, C.lilac, 'YOUR HIKE?', 'COMMENT IT', 5, 12, 3, s => { const a = P.chip('SECTOR', C.yellow, C.ink, 2.4, 1.2), b = P.chip('___ %', C.coral, C.white, 2.4, 1.2), p = txt('+', .8, .9, C.ink, C.white); add(s, a, b, p); return (t, q) => { at(a, -1.35, -.3 + fall(q, .05) + .5 * bump(t, w(8, 7)), .3, 0, .2 * Math.sin(q * 3)); at(b, 1.35, -.3 + fall(q, .15) + .5 * bump(t, w(8, 10)), .3, 0, .2 * Math.sin(q * 3 + 1)); at(p, 0, -.3, .6, 0, 0, q); }; }),
];
const r = R.reel(scenes, { total: 3, unit: 'MOVES TO MAKE', left: n => n < .5 ? '2027 HIKES' : `MOVE ${Math.min(3, Math.round(n))}`, note: { 0: SRC, 1: SRC, 2: SRC, 3: SRC, 5: 'Examples', 6: 'Illustration, not data' },
  hits: [w(0, 5), w(2, 4) + .5, w(3, 3) + .2, w(3, 7) + .2, w(4, 1), w(5, 4) + .2, w(6, 3), w(7, 5), w(8, 12)], flips: [w(1, 1), w(4, 4), w(5, 2), w(7, 1)] });
export const draw = r.draw, cues = r.cues;
