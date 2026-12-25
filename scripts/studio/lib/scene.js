// The parts every cafe reel repeats: camera shots, big two-line titles, automatic swipe sounds, the cover and the draw order. A reel gives its own people, props and drawings.
import * as K from './kit.js'; import * as R from './reel.js'; import * as M from './ember.js'; import * as U from './cafe2d.js';
const { lerp, prog, outCubic, W, g2: x } = K, { E, put, cafeMark } = M;
export const CC = [[-1.0, 1.9, 1.9], [-1.15, 1.85, 1.45], [-1.42, 1.78, -1.2]];   // Chicha behind his counter
export const total = window.T?.total || 1;
// two big lines at the top of the screen. c: second line's colour. one line: leave b empty
export function title(t, a, z, top, bot, c = E.gold, { rot = 0, Y = 380, p1 = 150, p2 = 210, c1 = E.white, from = 2.2, dim = .95 } = {}) {
  if (t < a || t >= z) return; U.shade(760, dim);
  U.stamp(t, a, 9, () => { if (!bot) return U.glowText(top, 0, p2, c, 960); put(x, top, 0, -96, p1, c1, 950); U.glowText(bot, 74, p2, c, 960); }, W / 2, Y, rot, from);
}
// shots: [[start, camera from, camera to, look at]]; shakes: [[time, strength]]; quiet: shot times without a swipe; titles: [[start, end, top, bottom, colour, options]]
export function direct({ cafe, shots, shakes = [], quiet = [], hit, titles = [], state, people, over, finish, LO, tags, cover }) {
  shots.slice(1).forEach((s, i) => { if (!quiet.includes(s[0])) hit(s[0] - .06, i % 2 ? 'whoosh' : 'swipe'); });
  titles.forEach(([a], i) => { if (a > .2 && !quiet.includes(a)) hit(a + .02, i % 3 === 2 ? 'plunk' : 'pop'); });
  const cam = (p, l) => { K.camera.position.set(...p); K.camera.up.set(0, 1, 0); K.camera.lookAt(...l); }, show = () => { x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0); M.bloom(.18); };
  return (t, isCover) => {
    if (isCover) { const c = cover.setup(); cam(c.cam, c.look); cafe.update(3.4, { rent: 0, hour: 10.6, night: .7, look: 0, ...c.state }, K.camera, K.renderer); show(); U.shade(1000, .95); cafeMark(x, W / 2, 170, 170, { glowPx: 30 }); x.save(); x.translate(W / 2, 0); put(x, cover.top, 0, 350, cover.p1 || 110, E.white, 960); U.glowText(cover.bottom, 545, cover.p2 || 230, cover.colour || E.ember, 960); x.restore(); c.over?.(); return; }
    const i = shots.findLastIndex(s => t >= s[0]), s = shots[i], q = (shots[i + 1]?.[0] ?? total) - s[0], u = prog(t, s[0], q), k = outCubic(u) * .6 + u * .4, j = shakes.reduce((a, [b, z]) => a + R.shake(t, b, z), 0);
    cam(s[1].map((a, n) => lerp(a, s[2][n], k) + (n === 1 ? j : 0)), [s[3][0], s[3][1] + j * .5, s[3][2]]);
    people(t); cafe.update(t + 3, { talk: U.speaking(t), bill: t > LO ? 1 : 0, hour: 10.6, rent: 0, night: .7, cups: 0, look: 0, wave: 0, ...state(t) }, K.camera, K.renderer);
    show(); U.shade(230, .8); titles.forEach(q => title(t, ...q)); over(t); finish(t); if (t < LO) U.handle(); U.talk(t, tags);
  };
}
