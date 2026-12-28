// A gully cricket pitch seen side-on, like a third umpire's camera. Every run-out is computed, so the right answer is known to the frame.
// A clip is { line, wicket, air?, miss? }: seconds when the bat passes the crease, when the ball breaks the wicket, whether the bat is off the ground, whether the ball misses.
import * as K from './kit.js'; import { std, mk, cyl, box, grp, V, actor } from './props.js';
const { THREE, lerp, clamp, prog } = K, PI = Math.PI;
export const STUMPS = .95, CREASE = -.27, SPEED = 4.2;   // the popping crease is 1.22 m in front of the stumps
export const isOut = c => !c.miss && (c.air ? c.wicket < c.land : c.wicket < c.line);
export function gully(cafe) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#F3C98B');
  const sun = new THREE.DirectionalLight('#FFE2B0', 3.1); sun.position.set(-4, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -3 }); s.add(sun, new THREE.HemisphereLight('#FFF3DC', '#8A5B3A', 1.25));
  const r = K.rng(11), earth = K.canvasTex(2048, 1024, (q, w, h) => { q.fillStyle = '#C08B58'; q.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { q.fillStyle = ['rgba(90,55,30,.16)', 'rgba(255,225,180,.14)', 'rgba(120,75,40,.2)'][i % 3]; const z = 1 + r() * 5; q.fillRect(r() * w, r() * h, z * 2, z); } for (let i = 0; i < 26; i++) { q.fillStyle = 'rgba(80,48,26,.09)'; q.beginPath(); q.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, 0, 0, 7); q.fill(); } });
  s.add(mk(new THREE.PlaneGeometry(16, 14), std('#FFFFFF', { map: earth, roughness: 1 }), 0, 0, 4, -PI / 2));
  const chalk = std('#FFFFFF', { roughness: 1 }), line = mk(new THREE.PlaneGeometry(.06, 2.5), chalk, CREASE, .006, .1, -PI / 2); s.add(line, mk(new THREE.PlaneGeometry(.05, 1.7), chalk, STUMPS, .006, .1, -PI / 2));
  // old houses at the back
  const wall = (X, w, h, c, trim) => { const t = K.canvasTex(1024, 1024, q => { q.fillStyle = c; q.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 240; i++) { q.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(60,30,20,.06)'; q.beginPath(); q.ellipse(r() * 1024, r() * 1024, 10 + r() * 90, 10 + r() * 60, r() * 3, 0, 7); q.fill(); } q.fillStyle = 'rgba(70,40,25,.28)'; q.fillRect(0, 880, 1024, 144); }); s.add(mk(new THREE.BoxGeometry(w, h, .4), std('#FFFFFF', { map: t, roughness: .95 }), X, h / 2, -2.6), mk(box(w + .1, .14, .55, .02), std(trim), X, h, -2.55)); };
  wall(-3.1, 2.6, 4.6, '#5FA8A0', '#F6E7C6'); wall(-.35, 2.8, 5.4, '#E7A0A0', '#FFF3DC'); wall(2.5, 2.8, 4.2, '#8FB7DE', '#F6E7C6');
  const door = (X, c, w = .85, h = 1.9) => s.add(mk(box(w + .16, h + .12, .08, .02), std('#F6E7C6'), X, h / 2, -2.39), mk(box(w / 2 - .02, h, .1, .02), std(c), X - w / 4, h / 2, -2.36), mk(box(w / 2 - .02, h, .1, .02), std(c), X + w / 4, h / 2, -2.36)); door(-1.05, '#2F6E5A'); door(2.6, '#7A3B22');
  const win = (X, Y, c) => { s.add(mk(box(.86, 1.0, .06, .02), std('#F6E7C6'), X, Y, -2.39), mk(box(.7, .84, .08, .01), std('#33211B'), X, Y, -2.38)); for (let i = 0; i < 5; i++) s.add(mk(cyl(.014, .014, .84, 8), std(c), X - .28 + i * .14, Y, -2.32)); }; win(.4, 1.6, '#D9A13B'); win(-1.05, 3.3, '#D9A13B'); win(.4, 3.3, '#D9A13B'); win(2.5, 3.0, '#C8402F');
  ['#F0521F', '#FFFFFF', '#3E7BD6', '#F2B632', '#B32B6E'].forEach((c, i) => s.add(mk(new THREE.PlaneGeometry(.4, .55), std(c, { side: THREE.DoubleSide, roughness: 1 }), -1.5 + i * .55, 2.42 - .05 * Math.sin(i / 4 * PI), -1.9))); s.add(mk(cyl(.008, .008, 3.2, 6), std('#4A3B36'), -.4, 2.72, -1.9, 0, 0, PI / 2));
  // two friends watching
  const fans = [['#F2B632', -1.6], ['#5A4FCF', 1.75]].map(([shirt, X]) => { const p = actor(cafe, { shirt, hair: '#1A1210' }); p.position.set(X, 0, -1.55); s.add(p); return p; });
  // wicket
  const wood = std('#F0D29A', { roughness: .5 }), stumps = [-.1, 0, .1].map(z => { const g = grp(mk(cyl(.019, .019, .71, 16), wood, 0, .355, 0)); g.position.set(STUMPS, 0, z); s.add(g); return g; }), bails = [-.05, .05].map(z => { const m = mk(cyl(.013, .013, .1, 10), std('#D8261C'), STUMPS, .722, z, PI / 2); s.add(m); return m; });
  const ball = mk(new THREE.SphereGeometry(.05, 24, 18), std('#C9E23C', { roughness: .8 })); s.add(ball);
  // the batter
  const cloth = std('#33405E', { roughness: .9 }), shoe = std('#FFFFFF');
  // a person whose legs can run
  const runner = o => { const man = actor(cafe, o); man.children.filter(o => o.isMesh && o.position.y < .3 && o.position.y > 0).forEach(o => { o.visible = false; }); const legs = [-1, 1].map(q => { const u = grp(mk(new THREE.CapsuleGeometry(.09, .26, 6, 14), cloth, 0, -.18, 0)), l = grp(mk(new THREE.CapsuleGeometry(.075, .26, 6, 14), cloth, 0, -.17, 0), mk(box(.15, .1, .28, .04), shoe, 0, -.36, .06)); l.position.y = -.34; u.add(l); u.position.set(q * .13, .76, 0); man.add(u); return [u, l]; }); man.legs = f => legs.forEach(([u, l], i) => { [u.rotation.x, l.rotation.x] = f(i); }); return man; };
  const man = runner({ shirt: '#F0521F', hair: '#1A1210' }), lean = grp(man); s.add(lean);
  const makeBat = () => grp(mk(box(.11, .58, .045, .018), std('#E9C48C', { roughness: .5 }), 0, .29, 0), mk(cyl(.017, .017, .3, 12), std('#2447FF'), 0, .73, 0)), bat = makeBat(); s.add(bat);   // origin: the toe of the bat
  const state = (t, c) => {
    const past = t - c.line, d = past < 0 ? past * SPEED : 1.5 * (1 - Math.exp(-past * SPEED / 1.5)), tip = CREASE + d, up = c.air ? .3 * (1 - prog(t, c.land - .12, .12)) : 0; return { tip, up, d };
  };
  const G = { scene: s, state, man, lean, bat, makeBat, runner, fans, stumps, bails, ball, line, pose(t, c) {
    const { tip, up } = state(t, c), k = tip / .62;
    bat.position.set(tip, .012 + up, .02); bat.rotation.set(0, 0, 1.12); const hand = V(0, .8, 0).applyEuler(bat.rotation).add(bat.position);
    lean.position.set(hand.x - .52, -.1 + .03 * Math.abs(Math.sin(k * PI)), 0); lean.rotation.set(0, PI / 2, 0); man.rotation.x = .52; lean.updateMatrixWorld(true);
    const p = man.worldToLocal(hand.clone()); man.reach(0, p.clone().add(V(-.02, 0, 0))); man.reach(1, p.clone().add(V(.02, .05, -.02))); man.legs(i => { const a = Math.sin(k * PI + i * PI); return [-.35 - .8 * a, .5 + .6 * Math.max(0, -a)]; }); man.say(t, t > c.wicket);
    const Y = c.miss ? .98 : .5, u = t - c.wicket, from = V(5.4, 1.5, .9), to = V(STUMPS + .06, Y, .04); if (u < 0 || c.miss) ball.position.copy(from).addScaledVector(to.clone().sub(from), 1 + u / .42).setY(lerp(from.y, to.y, clamp(1 + u / .42)) + (u > 0 ? -.8 * u : 0)); else ball.position.set(STUMPS + .06 + u * 1.1, Math.max(.05, .5 + .9 * u - 4.9 * u * u), .04 + .9 * u);
    const hit = !c.miss && u >= 0; stumps.forEach((g, i) => { g.rotation.z = hit ? (.5 - .12 * i) * (1 - Math.exp(-u * 9)) : 0; g.rotation.x = hit ? (i - 1) * .14 * (1 - Math.exp(-u * 9)) : 0; }); bails.forEach((m, i) => { m.position.set(STUMPS - (hit ? u * (.9 + .5 * i) : 0), hit ? Math.max(.02, .722 + (2.1 + .4 * i) * u - 4.9 * u * u) : .722, (i ? .05 : -.05) + (hit ? u * (i ? .7 : -.4) : 0)); m.rotation.set(PI / 2 + (hit ? u * 9 : 0), 0, hit ? u * 7 : 0); });
    fans.forEach((f, i) => { f.rotation.y = i ? -.5 : .35; f.say(t, t > c.wicket); const h = t > c.wicket ? .5 * prog(t, c.wicket, .2) : 0; f.reach(0, V(-.4, .82 + 2 * h, .12)); f.reach(1, V(.4, .82 + 2 * h, .12)); });
  },
  // the umpire's camera. crop: [middle x, middle y, zoom] of the same picture, in its own pixels
  shoot(cam, crop) { const C = cam || [[0, 1.25, 8.9], [0, .95, 0]]; K.camera.fov = 35; K.camera.updateProjectionMatrix(); K.camera.position.set(...C[0]); K.camera.up.set(0, 1, 0); if (crop) { const [X, Y, z] = crop; K.camera.setViewOffset(1080, 1920, X - 540 / z, Y - 960 / z, 1080 / z, 1920 / z); } else K.camera.clearViewOffset(); K.camera.lookAt(...C[1]); K.renderer.render(s, K.camera); },
  draw(t, c, cam) { G.pose(t, c); G.shoot(cam); K.g2.globalAlpha = 1; K.g2.drawImage(K.renderer.domElement, 0, 0); } }; return G;
}
// the test set, 30 pictures a second. f(n): the event falls between two pictures, and picture n is the first to show it
const f = n => (n - .5) / 30;
export const CLIPS = [
  { id: 'A', line: f(36), wicket: f(43) }, { id: 'B', line: f(44), wicket: f(37) }, { id: 'C', line: f(38), wicket: f(41) }, { id: 'D', line: f(42), wicket: f(39) },
  { id: 'E', line: f(39), wicket: f(40) }, { id: 'F', line: f(41), wicket: f(40) }, { id: 'G', line: f(46), wicket: f(38), miss: 1 }, { id: 'H', line: f(36), wicket: f(38), air: 1, land: f(45) }];
export const DUR = 2.6;
