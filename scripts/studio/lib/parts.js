// Scenes that every people-free reel shares: the "wait" turn and the closing question.
import * as K from './kit.js'; import * as R from './reel.js'; import * as P from './props.js';
const { THREE, C, lerp, prog, inOut, box } = K, { w, at, add, pop, gone, fall, bump, shake, cam, txt } = R;
// a box that shakes, then opens and lets `label` out at word i
export const waitScene = (from, i, label, val, col = P.PURPLE, extra = '?') => ({ from, bg: C.night, dark: true, build(s) {
  s.userData.key.intensity = 1.9; const g = P.giftbox(col, C.yellow), wt = txt('WAIT.', 4.4, 1.9, C.yellow, P.PURPLE, .5), n = txt(label, label.length > 3 ? 4.2 : 2.2, 2, C.coral, C.white, .3), z = [0, 1, 2].map(k => { const m = txt(extra, 1.3, .7 + k * .12, C.white, P.PURPLE, .15); s.add(m); return m; }); add(s, g, wt, n);
  return (t, q) => { const T = w(from, i), k = K.outBack(prog(t, T, .5)); at(wt, 0, 2.8, .4, 0, .2 * Math.sin(q * 3)); wt.scale.setScalar(K.spring(prog(q, .05, .5)) + .001); at(g, 0, -1.1 + fall(q, .1), 0, .1, .4 * Math.sin(q * 2), .05 * Math.sin(q * 28) * (t < T ? 1 : .15)); at(g.userData.lid, 1.7 * k, .72 + .35 * k, .3 * k, 0, 0, -1.1 * k); n.visible = k > 0; at(n, 0, lerp(-1, label.length > 3 ? 1.4 : 1.0, k), .9, 0, .3 * Math.sin(q * 4)); z.forEach((m, j) => { pop(m, t, T + .3 + j * .18); at(m, [-1.9, 1.95, -1.75][j], (label.length > 3 ? [.35, 2.1, -.7] : [1.9, 1.7, -.4])[j] + .15 * Math.sin(q * 4 + j), .3, 0, 0, (j - 1) * .15); });
    cam(lerp(-3, 2.8, inOut(prog(q, 0, 3))), .8 + shake(t, w(from, 1), .3), lerp(16.6, 15, prog(q, 0, 2.6)), 0, .45); return val; };
} });
// question at the start, "comment" at word m, FOLLOW at word f; make(stage) -> (t, q) draws the prop under it
export const ctaScene = (from, bg, q1s, cms, m, f, val, make) => ({ from, bg, build(s) {
  const q1 = txt(q1s, 4.7, 1.2, bg === C.coral ? C.white : C.coral), cm = txt(cms, 4.6, 1, C.ink, C.white), fo = txt('FOLLOW', 4.2, 1.6, bg === C.yellow ? C.white : C.yellow), up = make(s); add(s, q1, cm, fo);
  return (t, q, E) => { const M = w(from, m), F = w(from, f); up(t, q, F); pop(q1, t, w(from)); at(q1, 0, 2.9, .2, 0, .12 * Math.sin(q * 3)); gone(q1, t, F - .1); pop(cm, t, M); at(cm, 0, 1.85, .5, 0, 0, -.03); gone(cm, t, F - .1); pop(fo, t, F, 1, .6); at(fo, 0, 2.5, 1, 0, .25 * Math.sin((t - F) * 4), .04);
    cam(lerp(-3.2, 3.2, inOut(prog(q, 0, E - w(from)))), .9 + shake(t, F, .3), 16, 0, .4); return val; };
} });
export const badge = (s, n, col = C.yellow) => { const m = txt(String(n), 1.6, 1.5, col, C.ink, .4); s.add(m); return (t, a, q, x = -1.6, y = 3.0) => { pop(m, t, a); at(m, x, y, 1, 0, .3 * Math.sin(q * 3), .05); }; };
