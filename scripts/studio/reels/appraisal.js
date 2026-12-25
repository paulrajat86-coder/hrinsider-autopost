// "Never say this in your appraisal". General career advice; numbers are examples. No people.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as P from '../lib/props.js'; import { waitScene, ctaScene, badge } from '../lib/parts.js';
const { THREE, C, lerp, prog, outCubic, inOut, box, clay } = K, { w, at, add, pop, gone, fall, bump, shake, cam, txt } = R;
const strike = () => R.slab(4.9, .22, .5, C.coral, () => {}, .1);
const scenes = [
  { bg: C.blue, dark: true, hook: true, over: 'APPRAISAL SEASON', build(s) {
    const t1 = txt('NEVER SAY THIS', 5, 1.25, C.yellow, C.ink), b = P.bubble(['"I WORKED', 'REALLY HARD"'], C.white, C.ink, 4.7, 2.2), a = P.chair(C.coral), c = P.chair(C.yellow), l = P.chip('YOUR APPRAISAL', C.coral, C.white, 4.1, .8); add(s, t1, b, a, c, l);
    return t => { const S = w(0, 6), A = w(0, 5); at(t1, 0, 3.05, .3, 0, .1 * Math.sin(t * 3)); t1.scale.setScalar(1 + .1 * bump(t, .08, .3)); at(b, 0, 1.45 + .07 * Math.sin(t * 4), .3, 0, .12 * Math.sin(t * 2)); b.scale.setScalar(1 + .1 * bump(t, S, .4)); at(a, -1.5, -.75, -.3, 0, .7 + .15 * Math.sin(t * 3)); at(c, 1.5, -.75, -.3, 0, -.7 - .15 * Math.sin(t * 3)); [a, c].forEach(o => o.scale.setScalar(.72)); at(l, 0, -1.65, .9, 0, 0, .02 * Math.sin(t * 5)); l.scale.setScalar(1 + .1 * bump(t, A));
      cam(lerp(2.6, -2.6, inOut(prog(t, 0, 3.6))), .8 + shake(t, S, .25), lerp(16.4, 15.2, prog(t, 0, 3.4)), 0, .45); };
  } },
  { from: 1, bg: C.coral, build(s) {
    const a = P.chip('HARD WORK', C.white, C.ink, 4.3, 1.15), st = strike(), rz = txt('RESULTS', 4.8, 1.7, C.yellow), pr = P.chip('= PROOF', P.GREEN, C.white, 3.1, .95), B = badge(s, 1); st.material && 0; add(s, a, st, rz, pr);
    return (t, q) => { const N = w(1, 3), Z = w(1, 4), k = outCubic(prog(t, N - .1, .3)); B(t, w(1), q); at(a, 0, 1.55 + fall(q, 0), .2, 0, .12 * Math.sin(q * 3)); st.visible = k > 0; st.scale.x = Math.max(.01, k); at(st, 0, 1.55, .7, 0, 0, .08); pop(rz, t, Z); at(rz, 0, .05, .5, 0, .15 * Math.sin(q * 3)); pop(pr, t, Z + .3); at(pr, 0, -1.3, .6, 0, 0, -.03); cam(lerp(3, -3, inOut(prog(q, 0, 2.4))), .8 + shake(t, N, .2) + shake(t, Z, .3), lerp(16.4, 15.2, prog(q, 0, 2.2)), 0, .5); return prog(t, w(1), .3); };
  } },
  { from: 2, bg: C.mint, build(s) {
    const l = P.chip('SAY THIS', C.coral, C.white, 3.4, .9), n = R.live(4.8, 2, (g, u, W, H) => R.write(g, u + '%', W / 2, H / 2 + 8, 330, C.blue, 'center', 125, W - 20)), c = P.chip('COSTS DOWN', C.white, C.ink, 4.2, 1), ar = R.arrow(P.GREEN, C.ink), H = [1.9, 1.5, 1.05, .6].map((h, i) => { const b = box(.55, h, .5, [C.lilac, C.pink, C.yellow, C.coral][i], .08); b.h = h; s.add(b); return b; }); add(s, l, n, c, ar);
    return (t, q) => { const S = w(2, 2), N = w(2, 4) - .15; at(l, 0, 3.05 + fall(q, 0, .3), .3, 0, .12 * Math.sin(q * 3)); pop(c, t, S); at(c, 0, 2.0, .3, 0, .1 * Math.sin(q * 3)); n.visible = t > N; n.set(Math.round(12 * outCubic(prog(t, N, .5)))); at(n, 0, .75, .4); H.forEach((b, i) => { const k = K.outBack(prog(t, S + i * .12, .35)); b.visible = k > .01; b.scale.y = Math.max(.01, k); at(b, (i - 2) * .72, -1.95 + b.h * k / 2, 0); }); pop(ar, t, N, .5); at(ar, 1.75, -.95 - .15 * Math.sin(q * 7), .4, 0, 0, Math.PI); cam(lerp(-3, 3, inOut(prog(q, 0, 2.4))), .8 + shake(t, N + .4, .2), lerp(16.4, 15.2, prog(q, 0, 2.2)), 0, .5); return 1; };
  } },
  { from: 3, bg: C.pink, build(s) {
    const B = badge(s, 2), b = P.bubble(['"NOT MY FAULT"'], C.white, C.ink, 4.8, 1.5), D = Array.from({ length: 5 }, (_, i) => { const d = box(.32, 1.5, .85, [C.coral, C.blue, C.yellow, C.lilac, C.mint][i], .07); s.add(d); return d; }); add(s, b);
    return (t, q) => { const F = w(3, 2); B(t, w(3), q); pop(b, t, F); at(b, 0, 1.5, .4, 0, .12 * Math.sin(q * 3)); D.forEach((d, i) => { const k = inOut(prog(t, F + .35 + i * .13, .3)), a = 1.05 * k; at(d, (i - 2) * .85 - .3 + Math.sin(a) * .7, -.9 + .75 * (Math.cos(a) - 1) + fall(q, i * .05), 0, 0, 0, -a); }); cam(lerp(3, -3, inOut(prog(q, 0, 2.4))), .8 + shake(t, F, .2) + shake(t, F + 1, .2), lerp(16.4, 15.4, prog(q, 0, 2.2)), 0, .5); return 1 + prog(t, w(3), .3); };
  } },
  { from: 4, bg: C.yellow, build(s) {
    const l = P.chip('SAY THIS', C.coral, C.white, 3.4, .9), b = P.bubble(['"I FIXED IT.', 'HERE\'S HOW."'], C.white, C.ink, 4.7, 2.1), k = R.tick(1.5, P.GREEN), D = Array.from({ length: 5 }, (_, i) => { const d = box(.32, 1.2, .85, [C.coral, C.blue, C.white, C.lilac, C.mint][i], .07); s.add(d); return d; }); add(s, l, b, k);
    return (t, q) => { const F = w(4, 3); at(l, 0, 3.05 + fall(q, 0, .3), .3, 0, .12 * Math.sin(q * 3)); D.forEach((d, i) => { const a = 1.05 * (1 - inOut(prog(t, w(4, 1) + (4 - i) * .1, .3))); at(d, (i - 2) * .8 - .2 + Math.sin(a) * .55, -1.4 + .6 * (Math.cos(a) - 1), 0, 0, 0, -a); }); pop(b, t, F); at(b, 0, 1.2, .3, 0, .12 * Math.sin(q * 3)); pop(k, t, F + .4, .8); at(k, 1.75, .1, 1.1); cam(lerp(-3, 3, inOut(prog(q, 0, 2))), .8 + shake(t, F, .25), lerp(16.4, 15.3, prog(q, 0, 1.8)), 0, .5); return 2; };
  } },
  waitScene(5, 3, '3', 2, C.coral),
  { from: 6, bg: C.lilac, build(s) {
    const B = badge(s, 3, C.coral), b = P.bubble(['"MY FRIEND', 'GOT MORE"'], C.white, C.ink, 4.7, 2.1), a = R.coins(3, .62, .17), c = R.coins(8, .62, .17), l1 = P.chip('YOU', C.blue, C.white, 1.6, .6), l2 = P.chip('FRIEND', C.coral, C.white, 2, .6); add(s, b, a, c, l1, l2);
    return (t, q) => { const M = w(6, 3); B(t, w(6), q, -1.75, 3.2); at(b, .1, 1.7 + fall(q, 0), .3, 0, .12 * Math.sin(q * 3)); a.set(3); c.set(Math.round(3 + 5 * prog(t, M - .2, .5))); at(a, -1.2, -1.3 + fall(q, .1), 0); at(c, 1.2, -1.3 + fall(q, .16), 0); at(l1, -1.2, -1.65 + fall(q, .1), .9); at(l2, 1.2, -1.65 + fall(q, .16), .9); cam(lerp(3, -3, inOut(prog(q, 0, 1.6))), .8 + shake(t, M, .3), lerp(16.4, 15.4, prog(q, 0, 1.4)), 0, .5); return 2 + prog(t, w(6), .3); };
  } },
  { from: 7, bg: C.sky, build(s) {
    const h = P.chip('MARKET DATA', C.blue, C.white, 4.5, 1), H = [1.0, 1.6, 2.3, 1.5, .8].map((h, i) => { const b = box(.72, h, .8, i === 2 ? C.coral : C.white, .1); b.h = h; s.add(b); return b; }), y = P.chip('YOUR ROLE', C.yellow, C.ink, 2.7, .7), no = P.chip('NOT PEOPLE', C.ink, C.white, 3.4, .75); add(s, h, y, no);
    return (t, q) => { const M = w(7, 2), N = w(7, 4); at(h, 0, 3.05 + fall(q, 0, .3), .3, 0, .12 * Math.sin(q * 3)); h.scale.setScalar(1 + .1 * bump(t, M)); H.forEach((b, i) => { const k = K.outBack(prog(q, .15 + i * .12, .4)); b.visible = k > .01; b.scale.y = Math.max(.01, k); at(b, (i - 2) * .92, -1.05 + b.h * k / 2, 0); }); pop(y, t, M + .1); at(y, 0, 1.75 + .08 * Math.sin(q * 5), .6); pop(no, t, N); at(no, 0, -1.45, .8, 0, 0, -.03); cam(lerp(-3, 3, inOut(prog(q, 0, 2.8))), .8 + shake(t, N, .2), lerp(16.4, 15.3, prog(q, 0, 2.6)), 0, .5); return 3; };
  } },
  { from: 8, bg: C.night, dark: true, build(s) {
    s.userData.key.intensity = 1.9; const D = ['1  RESULTS', '2  FIXES', '3  MARKET DATA'].map((n, i) => { const c = P.chip(n, [C.yellow, C.mint, C.coral][i], i === 2 ? C.white : C.ink, 4.6, 1.05); s.add(c); return c; }), h = txt('NEW SCRIPT', 4.6, 1.2, C.white, P.PURPLE), br = K.burst(s, 140, [C.yellow, C.white, C.coral], 8, .09); add(s, h);
    return (t, q) => { const T = [w(8), w(8, 1), w(8, 2)], N = w(8, 6); D.forEach((c, i) => { c.visible = t > T[i] - .08; at(c, 0, 1.5 - i * 1.25 + fall(t, T[i] - .08, .35), .3, 0, .12 * Math.sin(q * 3 + i)); c.scale.setScalar(.96); }); pop(h, t, N); at(h, 0, 3.05, .4, 0, .15 * Math.sin(q * 3)); br(t - N, 0, 2.6, 7, 1); cam(lerp(-3, 3, inOut(prog(q, 0, 3.6))), .8 + T.reduce((a, x) => a + shake(t, x + .25, .18), 0) + shake(t, N, .25), lerp(16.4, 15.2, prog(q, 0, 3.2)), 0, .5); return 3; };
  } },
  ctaScene(9, C.yellow, 'WHICH LINE?', 'COMMENT IT', 5, 10, 3, s => { const B = [1, 2, 3].map((n, i) => { const b = R.slab(1.45, 1.5, .6, [C.coral, C.white, C.blue][i], (x, W, H) => R.write(x, String(n), W / 2, H / 2 + 8, 210, i === 1 ? C.ink : C.white), .25); s.add(b); return b; }); return (t, q) => B.forEach((b, i) => at(b, (i - 1) * 1.65, -.3 + fall(q, i * .08) + .6 * bump(t, w(9, 6) + i * .25), .3, 0, .25 * Math.sin(q * 3 + i))); }),
];
const r = R.reel(scenes, { total: 3, unit: 'OF 3 LINES', left: n => n < .5 ? 'NEVER SAY' : `LINE ${Math.min(3, Math.round(n))}`, note: { 0: 'General career advice', 2: 'Example', 6: 'Illustration', 7: 'Illustration, not data' },
  hits: [w(0, 6), w(1, 4), w(2, 4), w(3, 2), w(4, 3), w(5, 1), w(6, 3), w(8, 6), w(9, 10)], flips: [w(1, 3), w(2, 2), w(3, 2) + .5, w(5, 3), w(7, 4)], click: [w(8) + .2, w(8, 1) + .2, w(8, 2) + .2] });
export const draw = r.draw, cues = r.cues;
