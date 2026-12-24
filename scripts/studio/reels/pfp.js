// Profile picture for ai.with.rajat: Chicha with a glass of steaming chai. Rendered on the reel canvas, cropped to the middle square.
import * as K from '../lib/kit.js'; import * as M from '../lib/ember.js'; import { iraniCafe } from '../chai/iranicafe.js';
const { THREE, W, H, g2: x } = K, cafe = iraniCafe(), LOOK = [['#FF7A3D', '#C2330A', '#FFC46B'], ['#3A1A10', '#0B0C11', '#FF5A20']];
export const stills = LOOK.length;
export function still(i) {
  const [inner, outer, rim] = LOOK[i], s = new THREE.Scene();
  s.background = K.canvasTex(540, 960, c => { const g = c.createRadialGradient(270, 480, 0, 270, 480, 290); g.addColorStop(0, inner); g.addColorStop(1, outer); c.fillStyle = g; c.fillRect(0, 0, 540, 960); });
  s.add(new THREE.HemisphereLight('#fff4ea', '#5a2a1c', 1.5)); const key = new THREE.DirectionalLight('#ffffff', 2.1); key.position.set(-2.5, 4, 5); s.add(key);
  for (const X of [-1.6, 1.6]) { const l = new THREE.PointLight(rim, 14, 6, 1.4); l.position.set(X, 2.3, -.9); s.add(l); }
  const p = cafe.person({ shirt: '#F3EBDD', vest: '#7A2430', hair: '#B9B4AE', tash: 1, glasses: 1 }), u = p.userData; p.traverse(o => { if (o.isMesh && o.material.userData.to) o.material.color.copy(o.material.userData.to); });
  u.mouth.scale.set(1.25, .55, .4); u.head.rotation.set(0, .1, .07); p.reach(0, new THREE.Vector3(-.34, .95, .3)); p.reach(1, new THREE.Vector3(.36, 1.33, .42)); s.add(p);
  const std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .25, ...o }), cup = new THREE.Group(), prof = [[0, 0], [.09, 0], [.1, .02], [.155, .1], [.175, .22], [.165, .22], [.145, .1], [.09, .03], [0, .03]].map(q => new THREE.Vector2(...q));
  cup.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 48), std('#FFFDF8', { side: 2 }))); const tea = new THREE.Mesh(new THREE.CircleGeometry(.16, 40), std('#C07A3E')); tea.rotation.x = -Math.PI / 2; tea.position.y = .19; const band = new THREE.Mesh(new THREE.TorusGeometry(.172, .008, 8, 40), std('#D8401A')); band.rotation.x = Math.PI / 2; band.position.y = .19; cup.add(tea, band); cup.position.set(.36, 1.38, .5); cup.rotation.x = .12; s.add(cup);
  const cam = new THREE.PerspectiveCamera(30, W / H, .1, 40); cam.position.set(.13, 1.7, 2.85); cam.lookAt(.13, 1.6, 0); cam.updateMatrixWorld(); K.renderer.render(s, cam); x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0);
  x.save(); x.lineCap = 'round'; x.strokeStyle = 'rgba(255,245,235,.85)'; x.lineWidth = 24; const v = new THREE.Vector3(.36, 1.62, .5).project(cam), X = (v.x + 1) * W / 2, Y = (1 - v.y) * H / 2; for (const d of [-62, 0, 62]) { x.beginPath(); x.moveTo(X + d, Y - 6); x.bezierCurveTo(X + d + 40, Y - 56, X + d - 40, Y - 98, X + d + 6, Y - 150 - (d ? 0 : 34)); x.stroke(); } x.restore();
}
export const draw = still, cues = [];
