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
