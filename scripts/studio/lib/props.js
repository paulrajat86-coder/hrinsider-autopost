// small 3D building blocks shared by the cafe reels
import * as K from './kit.js';
const { THREE } = K;
export const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...o });
export const mk = (geo, m, X = 0, Y = 0, Z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(X, Y, Z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; return o; };
export const cyl = (a, b, h, n = 36) => new THREE.CylinderGeometry(a, b, h, n), box = (a, b, c, r = .05) => new K.RoundedBoxGeometry(a, b, c, 4, r), grp = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
export const V = (a, b, c) => new THREE.Vector3(a, b, c);
export const softT = K.canvasTex(128, 128, q => { const g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.4, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); });
export const halo = (s, color, opacity = .8) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity })); m.scale.setScalar(s); return m; };
export function steam(scene, n, seed, color = '#FFF1E0') { const r = K.rng(seed), P = Array.from({ length: n }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT, color, transparent: true, depthWrite: false })); m.userData = [r(), r() * 6.28]; scene.add(m); return m; }); return (t, on, X, Y, Z, h = 1, s = .5, v = .5, wide = .12) => P.forEach(m => { const [p, a] = m.userData, k = (t * v + p) % 1; m.visible = on; m.position.set(X + wide * Math.sin(k * 6 + a) * (.4 + k), Y + k * h, Z + .02); m.scale.setScalar(s * (.35 + k)); m.material.opacity = .7 * Math.sin(k * Math.PI); }); }
// a person outside the cafe: real colours at once, and a mouth that moves while they talk
export function actor(cafe, o) { const p = cafe.person(o); p.traverse(m => { if (m.isMesh && m.material.userData.to) m.material.color.copy(m.material.userData.to); }); p.say = (t, on) => { const u = p.userData, bl = (t * .37) % 1 < .035 ? .1 : 1; u.mouth.scale.set(on ? .95 : 1.15, on ? .35 + .8 * Math.abs(Math.sin(t * 17) * Math.sin(t * 6.1 + 1)) : .22, .4); u.eyes.forEach(e => { e.scale.y = bl; }); }; return p; }

// one mesh out of several geometries, each with its own colour: [[geometry, colour]]. Use with vertexColors
export function merged(list) { const P = [], N = [], C = [], c = new THREE.Color(); for (let [g, col] of list) { if (g.index) g = g.toNonIndexed(); c.set(col); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); } const o = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) o.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), 3)); return o; }
// a rose, about .3 across, facing up
export function rose() { const L = []; for (const [n, r, y, s, col] of [[6, .1, -.02, .085, '#B5142B'], [5, .058, .035, .07, '#D81E3A'], [3, .024, .075, .05, '#F0435C']]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r * 20, g = new THREE.SphereGeometry(s, 9, 7); g.scale(1, .8, .5); g.rotateX(-.5); g.rotateY(-a + Math.PI / 2); g.translate(Math.cos(a) * r, y, Math.sin(a) * r); L.push([g, i % 2 ? col : '#C51A33']); } for (const q of [0, 2.1, 4.2]) { const g = new THREE.SphereGeometry(.07, 7, 5); g.scale(1.3, .2, .6); g.translate(.15, -.06, 0); g.rotateY(q); L.push([g, '#2F8F4A']); } return merged(L); }
// the Charminar, about 2.4 high. userData.paint: the walls' material, for a new coat of colour
export function charminar() {
  const wall = std('#E3BE8C', { roughness: .8 }), trim = std('#F7DDB0', { roughness: .7 }), dark = std('#6B3A2A', { roughness: 1 }), g = new THREE.Group();
  const arch = (w, h, z, X = 0, Y = 0) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * .55); s.quadraticCurveTo(-w / 2, h * .85, 0, h); s.quadraticCurveTo(w / 2, h * .85, w / 2, h * .55); s.lineTo(w / 2, 0); return mk(new THREE.ShapeGeometry(s, 12), dark, X, Y, z); };
  g.add(mk(box(1.1, 1.05, .8, .02), wall, 0, .52, 0), arch(.56, .84, .405), mk(box(1.18, .06, .88, .02), trim, 0, 1.07, 0), mk(box(1.0, .32, .7, .02), wall, 0, 1.25, 0), mk(box(1.08, .05, .8, .02), trim, 0, 1.43, 0)); for (const i of [-2, -1, 0, 1, 2]) g.add(arch(.12, .2, .356, i * .19, 1.14));
  for (const X of [-.58, .58]) for (const Z of [-.4, .4]) { g.add(mk(cyl(.085, .1, 2.0, 20), wall, X, 1.0, Z), mk(new THREE.SphereGeometry(.105, 18, 14), trim, X, 2.1, Z), mk(cyl(.006, .01, .14, 8), trim, X, 2.25, Z)); for (const y of [.9, 1.27, 1.62, 1.95]) g.add(mk(cyl(.135, .11, .05, 20), trim, X, y, Z)); }
  g.userData.paint = wall; return g;
}
