// Single image: 9% average hike vs the 31%+ that half of job switchers want. Bars are to scale.
import * as K from '../lib/kit.js';
const { THREE, C, box, text3D, stage, clay } = K, s = stage(C.mint), u = .118;
const bar = (x, v, col) => { const b = box(1.75, v * u, 1.3, col, .16); b.position.set(x, -2.05 + v * u / 2, 0); b.rotation.y = -.18; s.add(b); return -2.05 + v * u; };
const put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; s.add(o); };
const a = bar(-1.2, 9, C.white), b = bar(1.2, 31, C.coral);
put(text3D('9%', { size: 1.25, fit: 2, face: C.ink, side: C.white }), -1.2, a + .75, .2, -.12); put(text3D('31%+', { size: 1.1, fit: 2.25, face: C.yellow }), 1.2, b + .62, .2, -.12);
// coin stacks, one coin per 1.5 points or so
const R = K.rng(4); for (const [x, n] of [[-2.5, 5], [2.5, 17]]) for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .1, 36), clay(C.yellow, { roughness: .4 })); c.castShadow = c.receiveShadow = true; c.position.set(x + (R() - .5) * .07, -2 + i * .105, .3); s.add(c); }
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .2 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.06; floor.receiveShadow = true; s.add(floor);
export const stills = 1;
export function still() {
  K.camera.position.set(-1.6, 1.4, 14.2); K.camera.lookAt(0, .35, 0); K.renderer.render(s, K.camera); const x = K.g2; x.drawImage(K.renderer.domElement, 0, 0); K.brand(false);
  x.fillStyle = C.ink; x.textAlign = 'center'; x.font = K.font(66, 112); x.fillText('YOUR HIKE VS THEIR ASK', 540, 252);
  x.font = K.font(31, 112, 800); [['AVERAGE HIKE', 'PROJECTED FOR 2027', 285], ['WHAT HALF SURVEYED', 'WANT TO SWITCH JOBS', 795]].forEach(([a, b, c]) => { x.fillText(a, c, 1140); x.fillText(b, c, 1180); });
  K.plate('WHAT WOULD MAKE YOU MOVE?', 'Marsh, Dec 2026: 1,646 companies  |  foundit, Nov 2026: 9,951 people');
}
