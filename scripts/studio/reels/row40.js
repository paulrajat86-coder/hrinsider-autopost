// "At 40, you're one row in a spreadsheet". General career advice; all figures are marked as examples. No people.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import * as P from '../lib/props.js';
const { THREE, C, lerp, prog, outCubic, inOut, box, clay } = K, { w, at, add, pop, gone, fall, bump, shake, cam, txt } = R;
const DATA = [['A', '29', '₹9L'], ['B', '33', '₹14L'], ['C', '26', '₹7L'], ['YOU', '40', '₹26L'], ['D', '31', '₹12L'], ['E', '45', '₹24L'], ['F', '28', '₹8L']];
function sheet(s) { const head = P.row(['NAME', 'AGE', 'COST'], C.ink, C.white), rows = DATA.map((d, i) => P.row(d, i === 3 ? C.coral : C.white, i === 3 ? C.white : C.ink)), g = new THREE.Group(); head.position.y = 2.2; rows.forEach((r, i) => r.position.y = 1.56 - i * .62); g.add(head, ...rows); s.add(g); g.userData = { rows, head }; return g; }
const num = (s, n, col) => { const m = txt(String(n), 1.7, 2, col || C.yellow, C.ink, .45); s.add(m); return m; };
const scenes = [
  { bg: C.blue, dark: true, hook: true, over: 'IN A COST REVIEW', build(s) {
    const g = sheet(s), a = txt('AGE 40. ₹26 LAKH.', 5.1, 1.1, C.white), b = txt('YOU\'RE ONE ROW', 4.8, 1.2, C.yellow); add(s, a, b);
    return t => { const N = w(0, 9), k = outCubic(prog(t, N - .1, .45)); at(g, 0, -.45, -.5, -.12, .3 * Math.sin(t * 1.5 + 1)); g.scale.setScalar(.82); g.userData.rows.forEach((r, i) => { r.position.z = i === 3 ? .5 + 1.6 * k + .12 * Math.sin(t * 5) : 0; r.rotation.x = i === 3 ? 0 : .5 * bump(t, .35 + i * .13, .5); r.position.x = i === 3 ? 0 : k * (i % 2 ? .5 : -.5) * .4; });
      at(a, 0, 3.15, .4); a.scale.setScalar(1 + .1 * bump(t, w(0, 1), .3) + .1 * bump(t, w(0, 2), .3)); at(b, 0, 2.2, .7); b.scale.setScalar(1 + .16 * bump(t, N, .4)); cam(lerp(2.6, -2.6, inOut(prog(t, 0, 4.5))), .7 + shake(t, N, .3), lerp(16.4, 14.9, prog(t, 0, 4.4)), 0, .3); };
  } },
  { from: 1, bg: C.yellow, build(s) {
    const a = R.slab(2, 3.6, 1.3, C.coral, (x, W, H) => { R.write(x, '₹26L', W / 2, 110, 130, C.white, 'center', 112, W - 40); }, .16), b = R.slab(2, 3.6, 1.3, C.blue, (x, W, H) => R.write(x, '?', W / 2, 190, 260, C.white), .16), la = P.chip('COST', C.white, C.ink, 2.2, .7), lb = P.chip('OUTPUT', C.white, C.ink, 2.2, .7), m = P.magnifier(C.ink); add(s, a, b, la, lb, m);
    return (t, q) => { const A = w(1, 5), B = w(1, 8), ka = K.outBack(prog(t, A - .7, .5)), kb = K.outBack(prog(t, B - .5, .5)) * (.62 + .07 * Math.sin(q * 5)); [[a, ka, -1.3], [b, kb, 1.3]].forEach(([o, k, x]) => { o.visible = k > .01; o.scale.y = Math.max(.01, k); at(o, x, -.95 + 1.8 * k, 0, 0, .15 * Math.sin(q * 2)); }); pop(la, t, w(1) + .1); at(la, -1.3, -1.35, 1); pop(lb, t, w(1) + .25); at(lb, 1.3, -1.35, 1); const h = inOut(prog(t, A + .5, .6)); at(m, lerp(-1.6, 1.35, h) + .25 * Math.sin(q * 3), 2.3 - .1 * h + .2 * Math.cos(q * 3), 1.8, 0, 0, .1 * Math.sin(q * 4));
      cam(lerp(-3, 3, inOut(prog(q, 0, 3.4))), 1.1 + shake(t, A - .4, .2) + shake(t, B - .2, .2), lerp(16.6, 15.4, prog(q, 0, 3)), 0, .5); return 0; };
  } },
  { from: 2, bg: C.pink, build(s) {
    const g = sheet(s), m = new THREE.Group(), d = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .3, 48), clay(C.yellow)), l = txt('LOYALTY', 1.75, .5, C.ink, C.white, .06), r1 = box(.45, 1.2, .1, C.blue, .04), no = txt('NO COLUMN', 4.5, 1.3, C.coral); d.rotation.x = Math.PI / 2; d.castShadow = true; l.position.z = .25; r1.position.set(0, 1.4, -.05); m.add(d, l, r1); add(s, m, no);
    return (t, q) => { const N = w(2, 2), y = t < N + .1 ? 1 - Math.abs(Math.cos(q * 5)) : 0, off = Math.max(0, t - N - .55); at(g, 0, .1, -1, -.1, .2 * Math.sin(q * 2)); g.scale.setScalar(.86); at(m, lerp(3.4, .6, outCubic(prog(q, 0, .5))) + off * 3.2, .4 + 1.3 * y - off * off * 7, 1.6, 0, .4 * Math.sin(q * 4), -off * 3); m.scale.setScalar(1.05); pop(no, t, N); at(no, 0, 3.1, .8, 0, .15 * Math.sin(q * 3), -.03);
      cam(lerp(2.8, -2.4, inOut(prog(q, 0, 2.4))), .7 + shake(t, N, .3), lerp(16, 14.9, prog(q, 0, 2)), 0, .45); return 0; };
  } },
  { from: 3, bg: C.sky, build(s) {
    const lap = P.laptop((x, W, H) => { R.write(x, 'YOUR FULL', W / 2, H * .36, 120, C.yellow, 'center', 112, W - 60); R.write(x, 'PROCESS', W / 2, H * .68, 120, C.white, 'center', 112, W - 60); }), pg = Array.from({ length: 12 }, (_, i) => { const p = P.page('STEP ' + (i + 1), [C.blue, C.coral, P.PURPLE][i % 3], 1.5, 1.9); s.add(p); return p; }), n = num(s, 1), three = txt('3 SIGNS', 4.4, 1.4, C.white); add(s, lap, three);
    return (t, q) => { const T = w(3, 3), O = w(3, 5), D = w(3, 9); pop(three, t, T); gone(three, t, O - .12); at(three, 0, 2.7, .4, 0, .2 * Math.sin(q * 3)); pop(n, t, O); at(n, -1.3, 3.05, 1.9, 0, .3 * Math.sin(q * 3), .06); n.scale.multiplyScalar(.85); at(lap, 0, -1.6 + fall(q, 0), .3, .1, .35 * Math.sin(q * 1.4)); pg.forEach((p, i) => { const a = D - .5 + i * .16, k = prog(t, a, .55); p.visible = k > 0; at(p, lerp(0, (i % 4 - 1.5) * 1.15, outCubic(k)), lerp(-.3, .75 + (i % 3) * .5, K.outBack(k)) , lerp(-.4, .6 + i * .09, k), 0, 6.283 * (1 - outCubic(k)) , (i % 5 - 2) * .1 + .05 * Math.sin(q * 4 + i)); p.scale.setScalar(.35 + .5 * k); });
      cam(lerp(-3, 3, inOut(prog(q, 0, 5))), 1 + shake(t, O, .3), lerp(16.6, 15.2, prog(q, 0, 4.6)), 0, .5); return prog(t, O, .3); };
  } },
  { from: 4, bg: C.lilac, build(s) {
    const a = P.chair(C.coral), b = P.chair(C.blue), la = P.chip('YOU', C.white, C.ink, 1.9, .7), lb = P.chip('JUNIOR', C.yellow, C.ink, 2.2, .7), n = num(s, 2), d = box(5.4, .22, 1.5, C.white, .08), l1 = P.laptop((x, W, H) => R.write(x, 'YOUR WORK', W / 2, H / 2, 110, C.yellow, 'center', 112, W - 60)); add(s, a, b, la, lb, d, l1);
    return (t, q) => { const J = w(4, 2), S2 = w(4, 4), k = outCubic(prog(t, J, .7)); at(d, 0, -1.35 + fall(q, .05), 1.2); at(l1, .0, -1.15 + fall(q, .12), 1.1, .05, .2 * Math.sin(q * 2)); l1.scale.setScalar(.5); at(a, lerp(0, -1.25, k), .1 + fall(q, 0), -.6, 0, .3 * Math.sin(q * 2)); a.scale.setScalar(1.15); at(b, lerp(6, 1.4 + .15 * Math.sin(q * 6), k), .1, -.6 + .2 * bump(t, S2), 0, -.4 + 6.283 * (1 - k)); b.scale.setScalar(.92); pop(la, t, w(4) + .15); at(la, lerp(0, -1.25, k), 2.35, .2); pop(lb, t, J + .35); at(lb, 1.4, 2.05 + .1 * Math.sin(q * 5), .2); pop(n, t, w(4)); at(n, 0, 3.3, .6, 0, .3 * Math.sin(q * 3), -.05); n.scale.multiplyScalar(.75);
      cam(lerp(3, -3, inOut(prog(q, 0, 3))), 1.2 + shake(t, J + .5, .2), lerp(16.4, 15.2, prog(q, 0, 2.8)), 0, .5); return 1 + prog(t, w(4), .3); };
  } },
  { from: 5, bg: C.night, dark: true, build(s) {
    s.userData.key.intensity = 1.9; const g = P.giftbox(P.PURPLE, C.yellow), wt = txt('WAIT.', 4.6, 1.9, C.yellow, P.PURPLE, .5), n = txt('3', 1.7, 2.2, C.coral, C.white, .3), z = Array.from({ length: 3 }, (_, i) => { const m = txt('SHH', 1.3, .6 + i * .12, C.white, P.PURPLE, .15); s.add(m); return m; }); add(s, g, wt, n);
    return (t, q) => { const T = w(5, 3), Q = w(5, 6), k = K.outBack(prog(t, T, .5)); at(wt, 0, 2.7, .4, 0, .2 * Math.sin(q * 3)); wt.scale.setScalar(K.spring(prog(q, .05, .5)) + .001); at(g, 0, -1.1 + fall(q, .1), 0, .1, .4 * Math.sin(q * 2), .05 * Math.sin(q * 28) * (t < T ? 1 : .2)); at(g.userData.lid, 1.55 * k, .72 + .35 * k, .3 * k, 0, 0, -1.1 * k); n.visible = k > 0; at(n, 0, lerp(-1, 1.0, k), .7, 0, .4 * Math.sin(q * 4)); z.forEach((m, i) => { pop(m, t, Q - .3 + i * .16); at(m, [-1.9, 1.95, -1.7][i], [.9, .4, -.6][i] + .15 * Math.sin(q * 4 + i), .8, 0, 0, (i - 1) * .15); });
      cam(lerp(-3, 2.8, inOut(prog(q, 0, 3))), .8 + shake(t, w(5, 1), .3), lerp(16.6, 15, prog(q, 0, 2.6)), 0, .45); return 2; };
  } },
  { from: 6, bg: C.coral, build(s) {
    const st = [9, 5, 2].map(k => { const c = R.coins(k, .62, .27); s.add(c); return c; }), l = ['YEAR 1', 'YEAR 2', 'YEAR 3'].map(x => { const c = P.chip(x, C.white, C.ink, 1.65, .55); s.add(c); return c; }), n = num(s, 3, C.yellow), ti = txt('RAISES', 2.9, 1, C.white), wk = R.slab(5, .85, .5, C.ink, (x, W, H) => R.write(x, 'SAME WORKLOAD', W / 2, H / 2 + 4, 100, C.white, 'center', 112, W - 60), .15), dn = R.arrow(C.ink); add(s, ti, wk, dn);
    return (t, q) => { const A = w(6, 2), S2 = w(6, 4), M = w(6, 5); pop(n, t, w(6)); at(n, -1.7, 2.9, .6, 0, .3 * Math.sin(q * 3)); pop(ti, t, A - .05); at(ti, .75, 2.95, .4, 0, .1 * Math.sin(q * 3)); st.forEach((c, i) => { const a = w(6) + .2 + i * .3; c.visible = t > a; c.set([9, 5, 2][i] * prog(t, a, .4)); at(c, (i - 1) * 1.75, -.75, 0, .0, q); at(l[i], (i - 1) * 1.75, -1.2, 1); pop(l[i], t, a); }); pop(dn, t, S2, .55); at(dn, 1.6, 1.6 - .25 * Math.sin(q * 7), .8, Math.PI, 0, .5); pop(wk, t, M); at(wk, 0, -1.8 + .08 * Math.sin(q * 6), 1.3);
      cam(lerp(3, -2.8, inOut(prog(q, 0, 3.8))), lerp(1.8, .9, prog(q, 0, 3)) + shake(t, M, .3), 16, 0, .45); return 2 + prog(t, w(6), .3); };
  } },
  { from: 7, bg: C.mint, build(s) {
    const you = P.row(['YOU', '40', '₹26L'], C.coral, C.white, 5, .8), bl = [['EXPERIENCE', C.white], ['PEOPLE SKILLS', C.lilac], ['NEW SKILL', C.yellow]].map(([n, c], i) => { const b = R.slab(4.3 - i * .35, .95, 1.2, c, (x, W, H) => R.write(x, n, W / 2, H / 2 + 4, 110, C.ink, 'center', 112, W - 60), .14); s.add(b); return b; }), pl = txt('+1', 1.8, 1.4, C.white), sc = P.magnifier(C.blue); add(s, you, pl);
    return (t, q) => { const N = w(7, 8), H = w(7, 5); at(you, 0, -1.4 + .1 * bump(t, H), .6, 0, .12 * Math.sin(q * 3)); bl.forEach((b, i) => { const a = i < 2 ? .12 + i * .35 : N + .1; b.visible = i < 2 ? q > a : t > a; at(b, 0, -.5 + i * 1.02 + (i < 2 ? fall(q, a) : fall(t, a)), 0, 0, (i < 2 ? 0 : 1.2 * (1 - outCubic(prog(t, a, .5)))) + .14 * Math.sin(q * 2 + i)); }); pop(pl, t, N + .5); at(pl, 1.2, 2.95, 1.2, 0, .3 * Math.sin(q * 4), .1);
      cam(lerp(-3, 3, inOut(prog(q, 0, 3.6))), .8 + shake(t, N + .4, .3), lerp(16.4, 15, prog(q, 0, 3.4)), 0, .5); return 3; };
  } },
  { from: 8, bg: C.yellow, build(s) {
    const a = P.chip('"I WORKED HARD"', C.white, C.ink, 4.9, 1.05), x = box(5, .09, .3, C.coral, .04), n = R.live(4.8, 1.9, (c, v, W, H) => R.write(c, v + ' HOURS', W / 2, H / 2, 260, C.blue, 'center', 125, W - 40)), l = txt('SAVED A WEEK', 4.7, .85, C.white); add(s, a, x, n, l);
    return (t, q) => { const N = w(8, 4); at(a, 0, 2.5 + fall(q, 0), 0, 0, .12 * Math.sin(q * 3), .02); const k = outCubic(prog(q, .45, .3)); x.visible = k > 0; x.scale.x = Math.max(.01, k); at(x, 0, 2.44, .4, 0, 0, .05); n.visible = q > .7; n.set(Math.round(12 * outCubic(prog(q, .7, N - w(8) - .5)))); at(n, 0, .7, .8); n.scale.setScalar(1 + .16 * bump(t, N)); pop(l, t, N); at(l, 0, -.6, .6, 0, 0, -.03);
      cam(lerp(2.6, -2.4, inOut(prog(q, 0, 2))), .8 + shake(t, N, .2), lerp(16, 15, prog(q, 0, 1.8)), 0, .55); return 3; };
  } },
  { from: 9, bg: C.blue, dark: true, build(s) {
    const g = P.network([[0, .6], [-1.8, 2.2], [1.75, 2.35], [-2, -.7], [1.95, -.5], [0, 2.95], [.1, -1.6]]), y = txt('YOU', 1, .5, C.ink, C.white, .05), ms = ['HI!', 'COFFEE?', 'THANKS'].map((m, i) => { const b = P.bubble([m], [C.white, C.yellow, C.white][i], C.ink, 1.7, .75); s.add(b); return b; }); add(s, g, y);
    return (t, q) => { const N = w(9, 6); g.set(1 + Math.floor(7 * prog(q, .3, N - w(9) - .1))); g.userData.N.forEach((m, i) => m.scale.setScalar(K.spring(prog(q, i * .06, .4)) * (1 + .1 * Math.sin(q * 5 + i)) + .001)); at(g, 0, 0, 0, 0, .3 * Math.sin(q * 2)); at(y, 0, .6, .95); ms.forEach((b, i) => { pop(b, t, w(9) + .5 + i * .35); at(b, [-1.1, 1.3, -.9][i], [2.95, 1.35, -.9][i] + .1 * Math.sin(q * 4 + i), 1.3); });
      cam(lerp(-2.6, 2.8, inOut(prog(q, 0, 2.6))), .7, lerp(16.2, 15, prog(q, 0, 2.4)), 0, .5); return 3; };
  } },
  { from: 10, bg: C.lilac, build(s) {
    const T = [1, 2, 3].map(i => { const g = new THREE.Group(), b = box(1.5, 1.5, .8, [C.coral, C.yellow, C.blue][i - 1], .2), n = txt(String(i), 1, 1.3, i === 2 ? C.ink : C.white, i === 2 ? C.white : C.ink, .12); n.position.z = .5; g.add(b, n); s.add(g); return g; }), q1 = txt('SEEN A SIGN?', 5, 1.2, C.coral), cm = txt('COMMENT IT', 4.8, 1.1, C.ink, C.white), fo = txt('FOLLOW', 4.2, 1.6, C.yellow); add(s, q1, cm, fo);
    return (t, q, E) => { const M = w(10, 3), F = w(10, 8), Z = [4, 5, 7].map(i => w(10, i)); T.forEach((g, i) => { at(g, (i - 1) * 1.75, -.3 + fall(q, i * .08) + .9 * bump(t, Z[i], .4), .3, 0, .25 * Math.sin(q * 3 + i) + 6.283 * inOut(prog(t, Z[i], .5))); }); pop(q1, t, w(10)); at(q1, 0, 2.6, .2, 0, .12 * Math.sin(q * 3)); gone(q1, t, F - .1); pop(cm, t, M); at(cm, 0, 1.45, .5, 0, 0, -.03); gone(cm, t, F - .1); pop(fo, t, F, 1, .6); at(fo, 0, 2.2, 1, 0, .25 * Math.sin((t - F) * 4), .04);
      cam(lerp(-3.2, 3.2, inOut(prog(q, 0, E - w(10)))), .9 + shake(t, F, .3), 16, 0, .4); return 3; };
  } },
];
const EX = 'Example figures';
const r = R.reel(scenes, { total: 3, unit: 'OF 3 SIGNS', left: n => n < .5 ? 'WATCH FOR' : `SIGN ${Math.min(3, Math.round(n))}`, note: { 0: EX, 1: EX, 3: 'One sign alone is not proof', 4: 'One sign alone is not proof', 6: 'Example. One sign alone is not proof', 8: 'Example' },
  hits: [w(0, 9), w(1, 5) - .4, w(2, 2), w(3, 5), w(4, 2) + .5, w(5, 1), w(6, 5), w(7, 8) + .4, w(8, 4), w(10, 8)], flips: [w(1, 8) - .5, w(5, 3), w(6, 2), w(3, 9)] });
export const draw = r.draw, cues = r.cues;
