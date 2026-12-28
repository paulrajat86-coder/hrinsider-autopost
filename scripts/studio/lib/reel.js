// Shared motion helpers, clay props and the scene runner for studio reels.
import * as K from './kit.js';
const { THREE, C, W, clamp, lerp, prog, outCubic, inOut, outBack, spring, box, stage, clay } = K;
export const L = window.T?.lines || [];
export const w = (l, i = 0) => L[l].words[i].a, end = l => L[l].b;   // time a word is spoken, time a line ends
export const at = (o, x, y, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const add = (s, ...o) => { o.flat().forEach(x => s.add(x)); };
export const pop = (g, t, a, s = 1, d = .5) => { g.visible = t >= a; g.scale.setScalar(Math.max(.001, spring(prog(t, a, d)) * s)); };
export const gone = (g, t, b, d = .18) => { const k = prog(t, b, d); if (k > 0) { g.scale.multiplyScalar(Math.max(.001, 1 - k)); if (k >= 1) g.visible = false; } };
export const fall = (t, a, d = .42, h = 8) => (1 - outBack(prog(t, a, d), 1.2)) * h;
export const bump = (t, a, d = .35) => Math.sin(Math.PI * prog(t, a, d));
export const shake = (t, a, amp = .2) => t < a ? 0 : amp * Math.exp(-(t - a) * 9) * Math.sin((t - a) * 60);
export const cam = (x, y, z, tx = 0, ty = 0, roll = 0) => { K.camera.position.set(x, y, z); K.camera.up.set(Math.sin(roll), Math.cos(roll), 0); K.camera.lookAt(tx, ty, 0); };
export const txt = (s, fit, size, face = C.white, side = C.ink, depth = .35) => K.text3D(s, { fit, size, face, side, depth });

// a slab with a drawn face; px = pixels per unit
export function slab(wd, h, d, col, draw, r = .16, px = 200) {
  const g = new THREE.Group(), b = box(wd, h, d, col, r), f = new THREE.Mesh(new THREE.PlaneGeometry(wd * .985, h * .985), new THREE.MeshStandardMaterial({ map: K.canvasTex(wd * px, h * px, draw), transparent: true, roughness: .65 }));
  f.position.z = d / 2 + .006; f.receiveShadow = true; g.add(b, f); return g;
}
// text that changes with time (counters)
export function live(wd, h, draw, px = 200) {
  let last; const c = document.createElement('canvas'); c.width = wd * px; c.height = h * px; const x = c.getContext('2d'), m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(wd, h), new THREE.MeshBasicMaterial({ map: m, transparent: true }));
  o.set = v => { if (v === last) return; last = v; x.clearRect(0, 0, c.width, c.height); draw(x, v, c.width, c.height); m.needsUpdate = true; }; return o;
}
export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
export const write = (x, s, X, Y, px, col = C.ink, align = 'center', wdth = 112, max = 1e9, wt = 900) => { x.fillStyle = col; x.textAlign = align; x.textBaseline = 'middle'; do x.font = K.font(px--, wdth, wt); while (x.measureText(s).width > max); x.fillText(s, X, Y); };
const ball = (r, col, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), clay(col)); m.scale.y = sy; m.castShadow = m.receiveShadow = true; return m; };
export function person(col, skin = '#E8A878', hair = C.ink) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.CapsuleGeometry(.36, .42, 8, 24), clay(col)), head = ball(.31, skin), top = new THREE.Mesh(new THREE.SphereGeometry(.325, 32, 16, 0, 6.3, 0, 1.35), clay(hair));
  body.castShadow = body.receiveShadow = true; body.position.y = .1; head.position.y = .86; top.position.set(0, .89, -.03); top.rotation.x = -.25; g.add(body, head, top);
  for (const s of [-1, 1]) { const e = ball(.042, C.ink); e.position.set(s * .11, .87, .285); g.add(e); } return g;
}
export function robot() {
  const g = new THREE.Group(), head = box(2.3, 1.75, 1.3, '#DDE3F2', .35), visor = box(1.85, 1.05, .2, C.ink, .1); visor.position.set(0, .02, .62);
  const eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#59F0FF' })); e.position.set(s * .42, .08, .7); e.scale.z = .4; g.add(e); return e; });
  const rod = box(.1, .5, .1, C.ink, .04); rod.position.y = 1.08; const tip = ball(.17, C.coral); tip.position.y = 1.4;
  g.add(head, visor, rod, tip); for (const s of [-1, 1]) { const ear = box(.25, .7, .6, C.blue, .1); ear.position.set(s * 1.25, 0, 0); g.add(ear); }
  const body = box(1.6, .9, 1, '#BFC8DE', .25); body.position.y = -1.42; g.add(body); g.userData = { eyes, tip }; return g;
}
// coins: set(n) shows the first n (the last one drops in)
export function coins(max, r = .42, h = .13) {
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h * .9, 36), clay(C.yellow, { roughness: .4 }), max), M = new THREE.Object3D(), R = K.rng(7), j = Array.from({ length: max }, () => [R() - .5, R() - .5]);
  im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  im.set = n => { for (let i = 0; i < max; i++) { const k = clamp(n - i); M.position.set(j[i][0] * .08, i * h + (1 - k) * 2.5, j[i][1] * .08); M.scale.setScalar(k > 0 ? 1 : .0001); M.updateMatrix(); im.setMatrixAt(i, M.matrix); } im.instanceMatrix.needsUpdate = true; }; im.set(max); return im;
}
export function arrow(col, side) {
  const s = new THREE.Shape([[0, 1.5], [1.15, .25], [.5, .25], [.5, -1.5], [-.5, -1.5], [-.5, .25], [-1.15, .25]].map(p => new THREE.Vector2(...p))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .45, bevelSize: .08, bevelThickness: .08, bevelSegments: 4 }), [clay(col), clay(side || col)]); m.castShadow = m.receiveShadow = true; return m;
}
export function cross(size = 1, col = C.coral) { const g = new THREE.Group(); for (const s of [-1, 1]) { const b = box(size * 1.3, size * .32, size * .3, col, .08); b.rotation.z = s * Math.PI / 4; g.add(b); } return g; }
export function tick(size = 1, col = C.mint) { const g = new THREE.Group(), a = box(size * .62, size * .3, size * .3, col, .08), b = box(size * 1.15, size * .3, size * .3, col, .08); at(a, -.33 * size, -.12 * size, 0, 0, 0, -Math.PI / 4); at(b, .22 * size, .07 * size, 0, 0, 0, Math.PI / 4); g.add(a, b); return g; }
// a CV drawn as a page. style 'bad' is cluttered in two columns, 'good' is one clean column. Units: 3.4 x 4.5
export function drawCV(x, style, name = 'ASHA RAO') {
  const bar = (X, Y, l, h = 10, c = '#C9C4D6') => { x.fillStyle = c; x.beginPath(); x.roundRect(X, Y, l, h, 5); x.fill(); };
  const t = (s, X, Y, px, c = C.ink, wd = 112) => write(x, s, X, Y, px, c, 'left', wd);
  if (style === 'bad') {
    t(name, 40, 60, 34); for (let i = 0; i < 26; i++) bar(40, 105 + i * 29, 230 + (i * 53) % 50, 13); for (let i = 0; i < 27; i++) bar(355, 60 + i * 30, 230 + (i * 37) % 60, 13);
    x.fillStyle = C.lilac; x.beginPath(); x.arc(560, 90, 60, 0, 7); x.fill(); for (let i = 0; i < 4; i++) bar(360, 690 + i * 40, 90 + i * 45, 22, C.pink); return;
  }
  t(name, 50, 72, 56); bar(50, 112, 330, 12);
  const job = (y, a, b, d) => { t(a, 50, y, 36); t(b, 50, y + 40, 27, '#5B5670', 100); write(x, d, 632, y, 26, C.blue, 'right', 100); for (let i = 0; i < 3; i++) { x.fillStyle = C.ink; x.beginPath(); x.arc(60, y + 88 + i * 36, 6, 0, 7); x.fill(); bar(80, y + 82 + i * 36, 440 - (i * 83) % 150, 13); } };
  job(185, 'HR MANAGER', 'Company A', '2023 - NOW'); job(445, 'HR EXECUTIVE', 'Company B', '2020 - 2023'); t('MBA, HR', 50, 710, 36); bar(50, 742, 300, 13); bar(50, 790, 420, 13); bar(50, 826, 360, 13);
}
export const cv = (style, name) => slab(3.4, 4.5, .16, C.white, x => drawCV(x, style, name), .1);

// scenes: [{ from: line index, bg, dark, build(stage) -> (t, q, S) => { n } }]; n fills the tracker
export function reel(scenes, { total, unit, left, note = {}, hits = [], flips = [], click = [], booms = [] }) {
  const S = [...scenes.map((s, i) => i ? w(s.from, s.word || 0) - .1 : 0), window.T?.total || 1], ST = scenes.map(s => stage(s.bg)), UP = scenes.map((s, i) => s.build(ST[i]));
  const at_ = t => Math.max(0, S.findLastIndex((s, i) => i < scenes.length && t >= s));
  function draw(t, cover) {
    const i = at_(t), s = scenes[i], n = UP[i](t, t - S[i], S[i + 1]) || 0; K.renderer.render(ST[i], K.camera);
    const x = K.g2; x.drawImage(K.renderer.domElement, 0, 0); K.brand(s.dark, s.bg === C.yellow);
    if (!s.hook) K.tracker(n, total, left(n), unit, s.dark); else if (s.over) { x.fillStyle = s.dark ? C.white : C.ink; x.font = K.font(40, 112); x.textAlign = 'center'; x.fillText(s.over, W / 2, 232); }
    if (note[i]) { x.fillStyle = s.dark ? C.white : C.ink; x.globalAlpha = .85; x.font = K.font(30, 100, 700); x.textAlign = 'center'; x.fillText(note[i], W / 2, 1612); x.globalAlpha = 1; }
    if (!cover) K.captions(t, L, 1510, s.dark);
    const nx = scenes[(i + 1) % scenes.length].bg; K.wipe(prog(t, S[i + 1] - .2, .2), nx, W / 2, 860);
  }
  return { draw, S, ST, UP, cues: { S, hits, flips, click, booms } };
}
