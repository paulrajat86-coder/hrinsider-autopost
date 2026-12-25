// "How gratuity is calculated". Formula: 15/26 x last basic + DA x years. Code on Social Security, 2020, s.53. No people.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as P from '../lib/props.js'; import { waitScene } from '../lib/parts.js';
const { THREE, C, lerp, prog, outCubic, inOut, box, clay } = K, { w, at, add, pop, gone, fall, bump, shake, cam, txt } = R;
const TOTAL = 288462, block = (a, b, col, fg = C.ink, wd = 2.4, h = 1.7) => R.slab(wd, h, .7, col, (x, W, H) => { R.write(x, a, W / 2, H * .3, H * .2, fg, 'center', 112, W - 40); R.write(x, b, W / 2, H * .66, H * .42, fg, 'center', 125, W - 40); }, .2);
const scenes = [
  { bg: C.mint, hook: true, over: 'YOUR GRATUITY', build(s) {
    const a = block('BASIC + DA', '₹50,000', C.white), b = block('YEARS', '10', C.yellow), n = R.live(5, 1.7, (x, v, W, H) => R.write(x, R.inr(v), W / 2, H / 2, 300, C.blue, 'center', 125, W - 60)), st = [0, 1, 2].map(i => { const c = R.coins(12, .62, .15); s.add(c); return c; }), qm = txt('= HOW MUCH?', 4.6, 1, C.coral); add(s, a, b, n, qm);
    return t => { const G = w(0, 7), k = outCubic(prog(t, G - .15, .8)); at(a, -1.28, 2.45 + .2 * bump(t, .1), 0, 0, .2 * Math.sin(t * 2)); at(b, 1.28, 2.45 + .4 * bump(t, w(0, 2)), 0, 0, .2 * Math.sin(t * 2 + 1)); qm.visible = t < G; at(qm, 0, .85, .5, 0, .1 * Math.sin(t * 3)); n.visible = t >= G - .15; n.set(Math.round(TOTAL * k)); at(n, 0, .85, .8); n.scale.setScalar(1 + .12 * bump(t, G + .65)); st.forEach((c, i) => { c.set([5, 7, 4][i] + k * [4, 5, 3][i]); at(c, (i - 1) * 1.6, -1.9, .3, 0, t * .7); });
      cam(lerp(3, -3, inOut(prog(t, 0, 4.6))), 1.1 + shake(t, G + .6, .3), lerp(16.6, 15.2, prog(t, 0, 4)), 0, .45); };
  } },
  { from: 1, bg: C.yellow, build(s) {
    const slip = R.slab(3.9, 3.5, .16, C.white, (x, W, H) => { x.fillStyle = C.blue; x.fillRect(0, 0, W, 120); R.write(x, 'PAYSLIP', W / 2, 64, 76, C.white, 'center', 125); [['BASIC + DA', '₹50,000'], ['HRA', '₹20,000'], ['SPECIAL PAY', '₹15,000'], ['BONUS', '₹5,000']].forEach(([a, b], i) => { const y = 210 + i * 132; x.globalAlpha = i ? .45 : 1; R.write(x, a, 40, y, 50, C.ink, 'left', 112); R.write(x, b, W - 40, y, 50, C.ink, 'right', 112); x.globalAlpha = 1; }); }, .1), hi = box(4.05, .72, .12, C.coral, .05), mg = P.magnifier(C.blue), l = P.chip('LAST BASIC + DA', C.coral, C.white, 4.5, .85); hi.material = clay(C.coral, { transparent: true, opacity: .4 }); hi.castShadow = false; const g = new THREE.Group(); hi.position.set(0, .7, .14); g.add(slip, hi); add(s, g, mg, l);
    return (t, q) => { const B = w(1, 5), D = w(1, 8); at(g, 0, .7 + fall(q, 0), 0, -.05, .25 * Math.sin(q * 1.8)); hi.visible = t > B - .1; hi.scale.x = Math.max(.01, outCubic(prog(t, B - .1, .35))); const k = inOut(prog(t, B - .6, .5)); at(mg, lerp(1.6, -.6 + .8 * Math.sin(q * 2), k), lerp(-1, 1.45, k), 1.3, 0, 0, .15 * Math.sin(q * 3)); pop(l, t, D - .15); at(l, 0, 3.05, .8, 0, .15 * Math.sin(q * 3), -.02);
      cam(lerp(-3, 3, inOut(prog(q, 0, 3.8))), .9 + shake(t, D, .2), lerp(16.6, 15, prog(q, 0, 3.4)), 0, .5); return 0; };
  } },
  { from: 2, bg: C.lilac, build(s) {
    const a = block('BASIC + DA', '₹50,000', C.white, C.ink, 4.4, 1.5), m = txt('× 15', 3.8, 1.7, C.coral), bar = box(4.4, .16, .5, C.ink, .06), d = txt('÷ 26', 3.8, 1.7, C.blue, C.white); add(s, a, m, bar, d);
    return (t, q) => { const M = w(2), D = w(2, 3); at(a, 0, 2.8 + fall(q, 0, .25), 0, 0, .15 * Math.sin(q * 2)); pop(m, t, w(2, 1) - .1); at(m, 0, .95 + .1 * bump(t, w(2, 2)), .6, 0, .25 * Math.sin(q * 3), -.03); pop(bar, t, D - .15); at(bar, 0, -.05, .2); pop(d, t, D); at(d, 0, -1.1, .6, 0, -.25 * Math.sin(q * 3), .03);
      cam(lerp(3, -3, inOut(prog(q, 0, 2.8))), .7 + shake(t, w(2, 2), .3) + shake(t, w(2, 5), .3), lerp(16.4, 15, prog(q, 0, 2.6)), 0, .5); return 0; };
  } },
  { from: 3, bg: C.sky, build(s) {
    const T = Array.from({ length: 30 }, (_, i) => { const off = i % 7 === 6, k = K.tile(String(i + 1), '', off ? 'off' : 'hol'), y = K.tile(String(i + 1), '', 'leave'); k.scale.setScalar(.7); s.add(k, y); return { k, y, off, n: i - Math.floor((i + 1) / 7) }; }), l1 = txt('15 DAYS\' PAY', 4.7, 1, C.white), l2 = txt('26 WORK DAYS', 4.7, 1, C.coral, C.white); add(s, l1, l2);
    return (t, q) => { const F = w(3, 2), M = w(3, 11), Z = w(3, 8); T.forEach(({ k, y, off, n }, i) => { const px = (i % 6 - 2.5) * .84, py = 1.85 - Math.floor(i / 6) * .84, on = t > F - .1 + n * .07 && !off && n < 15 && t < Z, p = prog(t, F - .1 + n * .07, .35), z = prog(t, M - .3 + i * .03, .3); [k, y].forEach(o => { at(o, px, py + fall(q, i * .012, .35, 7), on ? .4 * Math.sin(Math.PI * p) + .1 : .5 * Math.sin(Math.PI * z), 0, on ? 6.283 * p : 6.283 * z); o.scale.setScalar(.78 * (off && t > M ? .55 : 1)); }); y.visible = on && p > .5; k.visible = !y.visible; });
      pop(l1, t, F); gone(l1, t, Z - .05); at(l1, 0, 3.15, .6, 0, .15 * Math.sin(q * 3)); pop(l2, t, M); at(l2, 0, 3.15, .6, 0, .15 * Math.sin(q * 3)); cam(lerp(-3, 3, inOut(prog(q, 0, 5.4))), .8 + shake(t, M, .25), lerp(16.4, 15.4, prog(q, 0, 5)), 0, .55); return 1; };
  } },
  { from: 4, bg: C.coral, build(s) {
    const st = Array.from({ length: 10 }, (_, i) => { const c = R.coins(i + 1, .24, .3); s.add(c); return c; }), n = R.live(5, 1.6, (x, v, W, H) => R.write(x, R.inr(v), W / 2, H / 2, 280, C.white, 'center', 125, W - 60)), l = txt('× 10 YEARS', 4.2, 1, C.yellow); add(s, n, l);
    return (t, q, E) => { const Y = w(4, 4), k = prog(q, .1, Y - w(4) + .1); st.forEach((c, i) => { c.set((i + 1) * outCubic(prog(q, .08 + i * .12, .4))); at(c, (i - 4.5) * .54, -1.7, .3); }); n.set(Math.round(TOTAL * inOut(k))); at(n, 0, 3.0, .5); n.scale.setScalar(1 + .15 * bump(t, Y)); pop(l, t, Y - .15); at(l, -.3, 1.95, .8, 0, 0, .04); cam(lerp(3, -2.6, inOut(prog(q, 0, 2))), 1 + shake(t, Y, .3), lerp(16.4, 15.2, prog(q, 0, 1.8)), 0, .5); return 1 + 9 * k; };
  } },
  waitScene(5, 2, 'WHO?', 10),
  { from: 6, bg: C.pink, build(s) {
    const B = Array.from({ length: 5 }, (_, i) => { const b = R.slab(.95, .95, .6, i === 4 ? C.yellow : C.white, (x, W, H) => R.write(x, String(i + 1), W / 2, H / 2 + 6, 130), .14); s.add(b); return b; }), l = P.chip('PERMANENT STAFF', C.blue, C.white, 4.9, .95), y = txt('5 YEARS', 4.4, 1.5, C.coral); add(s, l, y);
    return (t, q) => { const Y = w(6, 4); at(l, 0, 3.0 + fall(q, 0, .3), 0, 0, .12 * Math.sin(q * 3)); B.forEach((b, i) => { const a = w(6, 1) + i * .18; b.visible = t > a - .1; at(b, (i - 2) * .98, .9 + fall(t, a - .1, .35, 5) + .3 * bump(t, Y + i * .06), .3, 0, .2 * Math.sin(q * 3 + i)); }); B.forEach(b => b.scale.setScalar(.92)); pop(y, t, Y); at(y, 0, -.8, .8, 0, .2 * Math.sin(q * 3), -.03); cam(lerp(-3, 3, inOut(prog(q, 0, 2.6))), .8 + shake(t, Y, .25), lerp(16.2, 15.2, prog(q, 0, 2.2)), 0, .5); return 10; };
  } },
  { from: 7, bg: C.blue, dark: true, build(s) {
    const B = Array.from({ length: 5 }, (_, i) => { const b = R.slab(.95, .95, .6, i ? C.white : C.yellow, (x, W, H) => R.write(x, String(i + 1), W / 2, H / 2 + 6, 130), .14); s.add(b); return b; }), l = P.chip('FIXED-TERM STAFF', C.yellow, C.ink, 4.9, .95), y = txt('1 YEAR', 4.2, 1.7, C.yellow), br = K.burst(s, 120, [C.yellow, C.white, C.coral], 4, .09); add(s, l, y);
    return (t, q) => { const Y = w(7, 3); at(l, 0, 3.0 + fall(q, 0, .3), 0, 0, .12 * Math.sin(q * 3)); B.forEach((b, i) => { const o = i ? prog(t, Y - .35 + i * .07, .6) : 0; b.visible = o < 1; at(b, lerp((i - 2) * .98, i ? (i - 2) * .98 + 1 : 0, i ? o : inOut(prog(t, Y - .1, .35))), 1.0 - 7 * o * o + (i ? 0 : .35 * bump(t, Y)), .3 + o, o * 4, .2 * Math.sin(q * 3 + i), o * 2); b.scale.setScalar(i ? .92 : .92 + .5 * inOut(prog(t, Y - .1, .4))); }); pop(y, t, Y); at(y, 0, -.8, .8, 0, .2 * Math.sin(q * 3), .03); br(t - Y, 0, .8, 8, 1.4); cam(lerp(3, -3, inOut(prog(q, 0, 2.6))), .8 + shake(t, Y, .3), lerp(16.2, 15.2, prog(q, 0, 2.2)), 0, .5); return 10; };
  } },
  { from: 8, bg: C.lilac, build(s) {
    const T = ['BASIC PAY', 'JOINING DATE', 'NOMINEE'].map((n, i) => { const g = new THREE.Group(), c = P.chip(n, C.white, C.ink, 3.9, 1.05), k = R.tick(.85, P.GREEN); c.position.x = .55; k.position.set(-1.8, .05, .3); g.scale.setScalar(.94); g.add(c, k); s.add(g); g.userData.k = k; return g; }), h = txt('CHECK THESE', 4.6, 1, C.coral); add(s, h);
    return (t, q) => { const W = [w(8, 4), w(8, 7), w(8, 10)]; pop(h, t, w(8, 1) - .1); at(h, 0, 3.0, .3, 0, .12 * Math.sin(q * 3)); T.forEach((g, i) => { const a = .25 + i * .15; g.visible = q > a; at(g, 0, 1.55 - i * 1.4 + fall(q, a, .4, -7), .4 + .8 * bump(t, W[i] + .1, .4), 0, .12 * Math.sin(q * 3 + i)); pop(g.userData.k, t, W[i] + .1); }); cam(lerp(-3, 3, inOut(prog(q, 0, 5))), .8 + W.reduce((a, x) => a + shake(t, x + .1, .15), 0), lerp(16.4, 15.2, prog(q, 0, 4.6)), 0, .5); return 10; };
  } },
  { from: 9, bg: C.mint, build(s) {
    const a = txt('SAVE THIS', 4.6, 1.3, C.coral), c = block('× 15 ÷ 26 × YEARS', 'BASIC + DA', C.white, C.ink, 4.8, 2), fo = txt('FOLLOW', 4.2, 1.6, C.yellow), st = [0, 1, 2].map(i => { const k = R.coins(9, .55, .14); s.add(k); return k; }); add(s, a, c, fo);
    return (t, q, E) => { const F = w(9, 8); pop(a, t, w(9)); at(a, 0, 3.0, .5, 0, .15 * Math.sin(q * 3)); gone(a, t, F - .1); at(c, 0, .95 + fall(q, .1) + .2 * bump(t, w(9, 4)), 0, 0, .2 * Math.sin(q * 2)); st.forEach((k, i) => { k.set(9 * prog(q, .4 + i * .3, .7)); at(k, (i - 1) * 1.6, -1.75, .5, 0, q); }); pop(fo, t, F, 1, .6); at(fo, 0, 2.9, 1, 0, .25 * Math.sin((t - F) * 4), .04); cam(lerp(-3.2, 3.2, inOut(prog(q, 0, E - w(9)))), .9 + shake(t, F, .3), 16, 0, .45); return 10; };
  } },
];
const LAW = 'Code on Social Security, 2020, Section 53', EDU = 'Educational only, not legal advice';
const r = R.reel(scenes, { total: 10, unit: '10 YEARS', left: n => R.inr(n * 28846.2), note: { 0: 'Example: ₹50,000 basic + DA, 10 years', 1: 'Example payslip', 2: LAW, 3: LAW, 4: 'Example: ₹50,000 basic + DA, 10 years', 6: LAW, 7: LAW, 8: EDU, 9: EDU },
  hits: [w(0, 7) + .5, w(1, 8), w(2, 2), w(2, 5), w(3, 11), w(4, 4), w(5, 1), w(6, 4), w(7, 3), w(9, 8)], flips: [w(1, 5) - .1, w(3, 2), w(3, 11) - .2, w(5, 2)], click: [w(8, 4) + .1, w(8, 7) + .1, w(8, 10) + .1] });
export const draw = r.draw, cues = r.cues;
