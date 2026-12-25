// 3D things for the Muse and Claude widget reels: the rishta of two robots, Chicha's galla, dhaniya, the jhola.
import * as K from './kit.js'; import * as R from './reel.js'; import { std, mk, cyl, box, grp, V } from './props.js';
const { THREE } = K, PI = Math.PI;
const garland = (r, seed) => { const g = new THREE.Group(), n = 22, q = K.rng(seed); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; g.add(mk(new THREE.IcosahedronGeometry(.034 + .008 * q(), 1), std(i % 2 ? '#FF8A1F' : '#FFC91F', { roughness: .85 }), Math.cos(a) * r, Math.sin(a) * r * 1.15, 0)); } g.add(mk(new THREE.IcosahedronGeometry(.055, 1), std('#E3261B', { roughness: .85 }), 0, -r * 1.2, .02)); return g; };
// two robots facing each other over a plate of samosas. state: { a, b: 0..1 popped in, talk: 0 | 1 | 2, wed: 0..1 garlands down, shy: 0..1 }
export function rishta(cafe) {
  const [TX, TY, TZ] = cafe.table, S = .145, make = (side, ear) => { const g = new THREE.Group(), rb = R.robot(); rb.scale.setScalar(S); rb.position.y = 1.87 * S; rb.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHexString() === new THREE.Color(K.C.blue).getHexString()) { o.material = o.material.clone(); o.material.color.set(ear); } }); const m = garland(.17, side + 5); g.add(rb, m); g.position.set(TX + side * .36, TY, TZ + .1); g.rotation.y = -side * .75; g.userData = { rb, m, side }; cafe.scene.add(g); return g; };
  const A = make(-1, '#F0521F'), B = make(1, '#3E7BD6'), plate = grp(mk(cyl(.26, .2, .03, 40), std('#D6DEE6', { roughness: .22, metalness: .5 }), 0, .015, 0));
  [[-.09, .04, .2], [.09, .05, 1.4], [0, -.08, 2.6], [.01, .02, .7, .1]].forEach(([x, z, r, y = 0]) => plate.add(mk(new THREE.ConeGeometry(.105, .15, 3, 1), std('#D8923A', { roughness: .8 }), x, .1 + y, z, 0, r, 0))); plate.position.set(TX, TY, TZ + .42); cafe.scene.add(plate);
  return (t, { on = 1, a = 1, b = 1, talk = 0, wed = 0, shy = 0 }) => { plate.visible = !!on; [[A, a, 1], [B, b, 2]].forEach(([g, k, id]) => { const u = g.userData, me = talk === id; g.visible = !!on && k > 0; g.scale.setScalar(Math.max(.01, k)); g.position.y = TY + (me ? .035 * Math.abs(Math.sin(t * 9)) : 0); g.rotation.set(shy * .28, -u.side * (.75 - .35 * shy), me ? .05 * Math.sin(t * 7) : 0); u.rb.userData.eyes.forEach(e => e.scale.set(1, shy > .5 ? .25 : (t * .5 + id * .3) % 1 < .05 ? .15 : 1, .4)); u.rb.userData.tip.material.color.set(me && t % .3 < .15 ? '#FFFFFF' : '#FF6B4A'); u.m.visible = wed > 0; u.m.position.set(0, .2 + (1 - wed) * 1.3, .125); }); };
}
export function dhaniya(s = 1) {
  const g = new THREE.Group(), q = K.rng(9), stem = std('#7DB65A'), leaf = [std('#2F8F3A', { roughness: .8 }), std('#46A94A', { roughness: .8 })];
  for (let i = 0; i < 26; i++) { const a = q() * 2 * PI, r = .15 * Math.sqrt(q()), h = .38 + .16 * q(), x = Math.cos(a) * r, z = Math.sin(a) * r; g.add(mk(cyl(.007, .009, h, 6), stem, x * .6, h / 2, z * .6, z * .7, 0, -x * .7)); for (let j = 0; j < 4; j++) { const l = mk(new THREE.SphereGeometry(.042, 8, 6), leaf[(i + j) % 2], x * 1.35 + .05 * Math.cos(j * 1.57), h + .025 * (j % 2), z * 1.35 + .05 * Math.sin(j * 1.57), q(), q(), q()); l.scale.set(1, .35, .8); g.add(l); } }
  g.add(mk(new THREE.TorusGeometry(.085, .014, 8, 24), std('#E3261B'), 0, .13, 0, PI / 2)); g.scale.setScalar(s); return g;
}
// the wooden cash box. lid 0..1
export function galla() {
  const wood = std('#8A4B2A'), brass = std('#D9A441', { roughness: .28, metalness: .45 }), lid = grp(mk(box(.72, .07, .5, .02), wood, 0, .035, .25), mk(box(.1, .1, .03, .01), brass, 0, 0, .51)); lid.position.set(0, .36, -.25);
  const g = grp(mk(box(.7, .04, .48, .01), wood, 0, .02, 0), mk(box(.7, .36, .04, .01), wood, 0, .18, .23), mk(box(.7, .36, .04, .01), wood, 0, .18, -.23), mk(box(.04, .36, .48, .01), wood, -.33, .18, 0), mk(box(.04, .36, .48, .01), wood, .33, .18, 0), lid), q = K.rng(4);
  for (let i = 0; i < 16; i++) g.add(mk(cyl(.05, .05, .014, 24), brass, (q() - .5) * .5, .2 + .06 * q(), (q() - .5) * .34, q() * .8, 0, q() * .8)); for (let i = 0; i < 5; i++) g.add(mk(box(.26, .008, .12, .003), std(i % 2 ? '#9FC79A' : '#D9A7C0'), (q() - .5) * .3, .27 + i * .012, (q() - .5) * .2, .1 * q(), q() * 2, .2 * q()));
  g.open = k => { lid.rotation.x = -1.9 * k; }; return g;
}
export function jhola() { const c = std('#C8402F', { roughness: .95 }), g = grp(mk(box(.5, .52, .2, .07), c, 0, .26, 0), mk(box(.51, .07, .21, .02), std('#FFC46B'), 0, .16, 0), mk(new THREE.TorusGeometry(.17, .018, 8, 28, PI), c, 0, .5, 0)); const d = dhaniya(.7); d.position.set(.1, .36, 0); g.add(d); return g; }
