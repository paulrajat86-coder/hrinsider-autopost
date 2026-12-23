// "Stay for 9% or leave for 31%?" Marsh (Dec 2026) and foundit (Nov 2026). The seesaw is the running image.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js';
const { THREE, C, lerp, prog, outCubic, inOut, clamp, box, clay } = K, { w, end, at, add, pop, gone, fall, bump, shake, cam, txt } = R;
function seesaw(s) {
  const g = new THREE.Group(), plank = new THREE.Group(), a = box(1.5, 1.15, 1.1, C.white, .2), b = box(1.9, 1.9, 1.3, C.coral, .24), ta = txt('9%', 1.25, .85, C.ink, C.white, .1), tb = txt('31%', 1.7, 1, C.yellow, C.ink, .16), piv = new THREE.Mesh(new THREE.ConeGeometry(.75, 1.25, 4), clay(C.blue));
  piv.castShadow = piv.receiveShadow = true; at(piv, 0, -.75, 0, 0, Math.PI / 4); plank.add(box(5.5, .24, 1.3, C.ink, .1), at(a, -1.85, .7), at(b, 1.7, 1.07), at(ta, -1.85, .66, .66), at(tb, 1.7, 1.02, .82)); g.add(plank, piv); s.add(g); g.userData = { plank, a, b, ta, tb }; return g;
}
const building = (h, col, i) => R.slab(.82, h, .7, col, (x, W, H) => { x.fillStyle = 'rgba(20,18,31,.5)'; for (let y = 30; y < H - 40; y += 56) for (let k = 0; k < 3; k++) { x.globalAlpha = (y * 7 + k * 5 + i) % 4 ? 1 : .35; x.fillRect(24 + k * 42, y, 28, 32); } x.globalAlpha = 1; }, .06);
const SHIRT = [C.blue, C.yellow, C.lilac, C.mint, C.pink], SKIN = ['#E8A878', '#C98752', '#8D5A3B', '#F0BE94'];
const scenes = [
  { bg: C.mint, hook: true, over: 'INDIA, 2027', build(s) {
    const g = seesaw(s), a = txt('STAY FOR 9%?', 5.1, 1.3, C.ink, C.white), b = txt('LEAVE FOR 31%?', 5.1, 1.3, C.coral); add(s, a, b);
    return (t, q, E) => { const O = w(0, 3), k = outCubic(prog(t, O, .35)); at(a, 0, 3.15 + .1 * bump(t, .1)); a.scale.setScalar(1 + .08 * bump(t, w(0, 2), .3)); at(b, 0, 2.1, .1); b.scale.setScalar(1 + .14 * bump(t, w(0, 6), .35));
      g.position.set(0, -1.05, 0); g.scale.setScalar(.88); g.userData.plank.rotation.z = lerp(.16, -.2, k) + .05 * Math.sin(t * 9) * Math.exp(-Math.max(0, t - O) * 2.5) * (t > O ? 1 : .35); g.userData.a.position.y = g.userData.ta.position.y = .68 + .9 * bump(t, O + .05, .6);
      cam(lerp(3.4, -3.6, inOut(prog(t, .2, 3))), 1.6 + shake(t, O + .2, .3), lerp(16.5, 14.8, inOut(prog(t, 0, 2.6))), 0, .35); };
  } },
  { from: 1, bg: C.sky, build(s) {
    const R2 = K.rng(3), B = Array.from({ length: 21 }, (_, i) => { const h = 1 + 2.6 * R2(), b = building(h, [C.white, C.lilac, C.pink, C.yellow, C.mint][i % 5], i); b.userData = { h, x: (i % 7 - 3) * .98, z: -Math.floor(i / 7) * 1.5 + .4 }; s.add(b); return b; });
    const n = R.live(5, 1.7, (x, v, W, H) => R.write(x, v.toLocaleString('en-IN'), W / 2, H / 2, 300, C.blue, 'center', 125, W - 110), 200), sub = txt('COMPANIES', 3.6, .7, C.white); add(s, n, sub);
    return (t, q, E) => { B.forEach((b, i) => { const u = b.userData, k = K.outBack(prog(q, i * .04, .4), 1.5); b.visible = k > .01; b.scale.y = Math.max(.01, k); at(b, u.x, -2.2 + u.h / 2 * k + .35 * bump(t, w(1, 2) + i * .03), u.z); });
      n.set(Math.round(1646 * outCubic(prog(q, .1, w(1, 3) - w(1) + .2)))); at(n, 0, 2.75, .8); n.scale.setScalar(1 + .12 * bump(t, w(1, 3) + .1)); pop(sub, t, w(1, 4)); at(sub, 0, 1.72, .9);
      cam(lerp(-4.5, 3.8, inOut(prog(q, 0, 3))), lerp(3.4, 1.2, inOut(prog(q, 0, 2.6))), 16.4, 0, .35); return 9 * 0; };
  } },
  { from: 2, bg: C.lilac, build(s) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, .32, 20, 90), clay(C.white)), arcs = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(2.15, .37, 20, 8, 6.283 * .0092), clay(C.coral)); m.castShadow = true; s.add(m); return m; }), g = new THREE.Group();
    const y = txt('2027', 3.4, 1.4, C.white), nine = txt('9%', 3.1, 2.4, C.yellow, C.ink, .5), last = txt('2026 ACTUAL: 8.6%', 4.6, .5, C.ink, C.white, .12); ring.castShadow = ring.receiveShadow = true; add(s, ring, y, nine, last);
    return (t, q) => { const Y = w(2, 6), N = w(2, 7); at(ring, 0, .75, 0, .1 * Math.sin(q * 2), .35 * Math.sin(q * 1.6 - .6)); ring.scale.setScalar(K.outBack(prog(q, 0, .4))); arcs.forEach((m, i) => { m.visible = t > Y - .5 + i * .09; m.position.copy(ring.position); m.rotation.set(ring.rotation.x, ring.rotation.y, Math.PI / 2 - (i + 1) * 6.283 * .01); m.scale.setScalar(1 + .1 * bump(t, Y - .5 + i * .09, .25)); });
      pop(y, t, Y); gone(y, t, N - .12, .12); at(y, 0, .75, .6, 0, .3 * Math.sin(q * 2)); pop(nine, t, N); at(nine, 0, .75, 1, 0, .25 * Math.sin((t - N) * 4), -.05); pop(last, t, N + .45); at(last, 0, -2.1, .6);
      cam(lerp(3.5, -2.5, inOut(prog(q, 0, 3.4))), .8 + shake(t, N, .3), lerp(17, 14.6, inOut(prog(q, 0, 3))), 0, .4); return 9 * prog(t, Y - .5, .9); };
  } },
  { from: 3, bg: C.yellow, build(s) {
    const pay = R.slab(3.9, 1.25, .25, C.white, (x, W, H) => { R.write(x, 'CTC', 40, 62, 50, '#6B6580', 'left'); R.write(x, '₹12,00,000', 40, 165, 108, C.ink, 'left'); }), st = R.coins(9, .62, .2), amt = R.live(4.8, 1.4, (x, v, W, H) => R.write(x, '+' + R.inr(v), W / 2, H / 2, 230, C.ink, 'center', 125, W - 70)), mo = txt('A MONTH', 3, .75, C.coral), tax = R.slab(2.3, .72, .25, C.coral, (x, W, H) => R.write(x, 'BEFORE TAX', W / 2, H / 2, 68, C.white, 'center', 112, W - 40)); add(s, pay, st, amt, mo, tax);
    return (t, q) => { const A = w(3, 6), X = w(3, 10); at(pay, 0, lerp(.7, 2.85, inOut(prog(t, A - .9, .5))) + fall(q, 0), .2, 0, .25 * Math.sin(q * 1.8), .02); const k = 9 * prog(t, A - .45, .9); st.set(k); at(st, 0, -2.1, .4, .0, q * .8); st.visible = k > 0;
      amt.set(Math.round(k) * 1000); amt.visible = k > 0; at(amt, 0, 1.35, .7); amt.scale.setScalar(1 + .12 * bump(t, A + .35)); pop(mo, t, w(3, 8)); at(mo, 0, .35, .7, 0, 0, -.03); pop(tax, t, X); at(tax, 1.55, -1.35, 1.6, 0, -.25, .1);
      cam(lerp(-3.4, 2.8, inOut(prog(q, 0, 3.8))), 2 + shake(t, X, .2), lerp(16.4, 15, inOut(prog(q, 0, 3))), 0, .45); return 9; };
  } },
  { from: 4, bg: C.pink, build(s) {
    const P = Array.from({ length: 45 }, (_, i) => { const p = R.person(SHIRT[i % 5], SKIN[(i * 7) % 4]); s.add(p); return p; }), n = R.live(5, 1.7, (x, v, W, H) => R.write(x, v.toLocaleString('en-IN'), W / 2, H / 2, 300, C.blue, 'center', 125, W - 110)), sub = txt('PROFESSIONALS', 4.4, .7, C.white); add(s, n, sub);
    return (t, q) => { const N = w(4, 7); P.forEach((p, i) => { const r = Math.floor(i / 9), c = i % 9 - 4; at(p, c * .78 + (r % 2) * .36, -2.1 + r * .52 + fall(q, .03 * ((i * 7) % 23), .4, 9) + .3 * Math.max(0, Math.sin(q * 7 + c * .8 + r)), 1.4 - r * 1.05, 0, .5 * Math.sin(q * 2 + i)); });
      n.set(Math.round(9951 * outCubic(prog(t, w(4, 4), N - w(4, 4) + .15)))); n.visible = t > w(4, 4); at(n, 0, 2.85, .4); n.scale.setScalar(1 + .12 * bump(t, N)); pop(sub, t, N + .1); at(sub, 0, 1.85, .5);
      cam(lerp(4, -3, inOut(prog(q, 0, 3))), lerp(4.6, 2.2, inOut(prog(q, 0, 2.5))), 16.2, 0, .3); return 9; };
  } },
  { from: 5, bg: C.night, dark: true, build(s) {
    s.userData.key.intensity = 1.9; const P = Array.from({ length: 10 }, (_, i) => { const p = new THREE.Group(), a = R.person(C.lilac, SKIN[i % 4]), b = R.person(C.yellow, SKIN[i % 4]), bag = box(.42, .34, .16, C.coral, .06); at(bag, .42, -.18, .22); b.add(bag); p.add(a, b); p.userData = { a, b }; s.add(p); return p; }), big = txt('7 IN 10', 4.6, 1.7, C.yellow, '#7A3BFF', .5); add(s, big);
    return (t, q) => { const N = w(5, 1), M = w(5, 6); P.forEach((p, i) => { const c = i % 5 - 2, r = Math.floor(i / 5), on = i < 7 ? prog(t, N + i * .11, .3) : 0, go = i < 7 ? prog(t, M + i * .05, .9) : 0; at(p, c * 1.04 + go * go * 1.1, -1.5 + (1 - r) * 1.75 + fall(q, i * .03) + .55 * Math.sin(on * Math.PI) + (i < 7 ? .16 * Math.abs(Math.sin((t - M) * 11 + i)) * (t > M ? 1 : 0) : 0), .3, 0, on * 6.283 + go * .7); p.scale.setScalar(.95); p.userData.a.visible = on < .5; p.userData.b.visible = on >= .5; });
      pop(big, t, N); at(big, 0, 2.7, .3, 0, .2 * Math.sin(q * 2.2)); cam(lerp(-3, 3, inOut(prog(q, 0, 3))), .6 + shake(t, N, .2), lerp(16.6, 15, inOut(prog(q, 0, 2.6))), 0, .35); return 9; };
  } },
  { from: 6, bg: C.coral, build(s) {
    const half = R.slab(4.6, .95, .4, C.white, (x, W, H) => { x.fillStyle = C.blue; x.beginPath(); x.roundRect(10, 10, W * .515, H - 20, 26); x.fill(); R.write(x, '51.5%', W * .26, H / 2 + 4, 100, C.white); }, .2), big = txt('31%', 4.5, 2.7, C.yellow, C.ink, .6), more = txt('OR MORE', 4, 1, C.white), br = K.burst(s, 160, [C.yellow, C.white, C.blue], 9, .1); add(s, half, big, more);
    return (t, q) => { const N = w(6, 6), M = w(6, 7); at(half, 0, lerp(.8, 2.9, inOut(prog(t, N - .4, .4))) + fall(q, 0), 0, 0, .3 * Math.sin(q * 2)); pop(big, t, N, 1, .6); at(big, 0, .85, .8, 0, .3 * Math.sin((t - N) * 3.4), -.04); big.position.y += .12 * bump(t, M); pop(more, t, M); at(more, 0, -1.2, 1, 0, 0, .04); br(t - N, 0, .8, 8, 1.6);
      cam(lerp(3, -3, inOut(prog(q, 0, 3.2))), .6 + shake(t, N, .4), lerp(17.5, 14.8, inOut(prog(t, N - .5, .7))), 0, .4); return 9 + 22 * prog(t, N - .1, .8); };
  } },
  { from: 7, bg: C.sky, build(s) {
    const a = R.coins(9, .6, .12), b = R.coins(31, .6, .115), ta = txt('₹9,000', 2.2, .8, C.white), tb = txt('₹31,000', 2.6, .9, C.yellow), la = txt('STAY', 1.7, .55, C.ink, C.white, .12), lb = txt('SWITCH', 2, .55, C.ink, C.white, .12), f = box(5.6, .25, 2, C.blue, .1); add(s, a, b, ta, tb, la, lb, f);
    return (t, q) => { const N = w(7, 4); at(f, 0, -1.2, 0); a.set(9 * prog(q, 0, .5)); at(a, -1.45, -1, .2, 0, q); const k = 31 * inOut(prog(t, w(7, 3) - .2, 1.1)); b.set(k); b.visible = k > 0; at(b, 1.35, -1, .2, 0, q); pop(ta, t, w(7) + .25); at(ta, -1.45, .65, .5); pop(tb, t, N + .3); at(tb, 1.2, 3.2, .5, 0, 0, .04); pop(la, t, w(7) + .1); at(la, -1.45, -1.72, 1.2); pop(lb, t, w(7, 3)); at(lb, 1.35, -1.72, 1.2);
      cam(lerp(-4, 3.2, inOut(prog(q, 0, 3))), lerp(.2, 2.4, inOut(prog(q, .5, 2))) + shake(t, N + .4, .2), 15.8, 0, .5); return 31; };
  } },
  { from: 8, bg: C.lilac, build(s) {
    const D = [['BETTER BALANCE', 20.3, C.mint], ['MORE SALARY', 29.7, C.yellow], ['CAREER GROWTH', 40.3, C.coral]], g = D.map(([n, v, c]) => { const h = v * .094, b = R.slab(1.62, h, 1.2, c, (x, W, H) => R.write(x, v + '%', W / 2, 70, 92, C.ink), .12), l = R.slab(1.68, .5, .16, C.white, (x, W, H) => { const [p, r] = n.split(' '); R.write(x, p, W / 2, 28, 36, C.ink, 'center', 112, W - 16); R.write(x, r, W / 2, 70, 40, C.ink, 'center', 112, W - 16); }, .06); b.userData.h = h; add(s, b, l); return [b, l]; }), p = R.person(C.blue), flag = txt('GROWTH', 3.4, 1.05, C.white); add(s, p, flag);
    return (t, q) => { const G = w(8, 8), T = [q > 0 ? w(8) : 0, w(8, 1), G - .1], X = [-1.78, 0, 1.78]; g.forEach(([b, l], i) => { const h = b.userData.h, k = K.outBack(prog(t, T[i], .45), 1.3); b.visible = l.visible = k > .01; b.scale.y = Math.max(.01, k); at(b, X[i], -1.2 + h / 2 * k, 0); at(l, X[i], -1.5, .8); });
      const st = prog(t, w(8, 2), .4), up = prog(t, G + .15, .5), px = lerp(-1.78, 0, inOut(st)) + 1.78 * inOut(up), py = lerp(2.03, 2.97, st) + (4.03 - 2.97) * up + 1.3 * Math.sin(Math.PI * st) + 1.2 * Math.sin(Math.PI * up); at(p, px, -1.2 + py * .94 + .5, .1, 0, 6.283 * up); p.scale.setScalar(.8 * K.spring(prog(q, .15, .5)) + .001);
      pop(flag, t, G + .55); at(flag, -1, 3.1, .4, 0, .2 * Math.sin(q * 2), .03); cam(lerp(-4, 3, inOut(prog(q, 0, 3.4))), lerp(1, 2.6, inOut(prog(q, 0, 3))) + shake(t, G + .6, .15), 16.2, 0, .55); return 31; };
  } },
  { from: 9, bg: C.mint, build(s) {
    const g = seesaw(s), q1 = txt('YOUR NUMBER?', 5, 1.2, C.coral), cm = txt('COMMENT IT', 4.8, 1.1, C.ink, C.white), fo = txt('FOLLOW', 4.8, 1.6, C.yellow); add(s, q1, cm, fo);
    return (t, q, E) => { const Q = w(9, 2), M = w(9, 6), F = w(9, 9); at(g, 0, -.75, 0); g.userData.plank.rotation.z = .2 * Math.sin(q * 2.4 + 2.6); g.userData.a.position.y = g.userData.ta.position.y = .68 + .5 * Math.max(0, Math.sin(q * 2.4)); pop(q1, t, Q); at(q1, 0, 2.75, .2, 0, .15 * Math.sin(q * 3)); gone(q1, t, F - .1); pop(cm, t, M); at(cm, 0, 1.65, .5, 0, 0, -.03); gone(cm, t, F - .1); pop(fo, t, F, 1, .6); at(fo, 0, 2.4, 1, 0, .25 * Math.sin((t - F) * 4), .04);
      cam(lerp(-3.5, 3.4, inOut(prog(q, 0, E - w(9)))), 1.6 + shake(t, F, .3), 16.2, 0, .35); return 31; };
  } },
];
const r = R.reel(scenes, { total: 31, unit: 'THE ASK  31%+', left: n => `HIKE  ${Math.round(n)}%`, note: { 1: 'Source: Marsh, December 2026', 2: 'Source: Marsh, December 2026', 4: 'Source: foundit, November 2026', 5: 'Source: foundit, November 2026', 6: 'Source: foundit, November 2026', 8: 'Main reason to switch jobs. Source: foundit, November 2026' },
  hits: [w(0, 3) + .15, w(1, 3), w(2, 7), w(3, 6) + .4, w(4, 7), w(5, 1), w(6, 6), w(7, 4) + .3, w(8, 8) + .5, w(9, 9)], flips: [w(3, 10), w(5, 6), w(8, 2), w(9, 6)] });
export const draw = r.draw, cues = r.cues;
