// "Clay studio" reel template: soft 3D objects, extruded type, a day/score tracker instead of a progress bar.
// Every reel is a pure function of time, so frames can be rendered in any order.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };
const STILL = new URLSearchParams(location.search).get('still');  // feed images: a 4:5 window of the same 3D scene
export const W = 1080, H = STILL ? 1350 : 1920;
export const C = { ink: '#14121F', white: '#FFFFFF', yellow: '#FFC91F', blue: '#2447FF', coral: '#FF6B4A', lilac: '#BFA8FF', mint: '#7FE3B4', sky: '#8FD0FF', pink: '#FF9EC4', night: '#1B1147', cream: '#FFF1DC' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, d) => clamp((t - a) / d);
export const outCubic = k => 1 - (1 - k) ** 3;
export const inOut = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
export const inCubic = k => k ** 3;
export const outBack = (k, s = 1.9) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
export const spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(k * 13) * (1 - k * .3);
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const font = (px, wdth = 125, wt = 900) => `${wt} ${px}px "Archivo ${wdth}"`;

export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
export const camera = new THREE.PerspectiveCamera(35, W / 1920, .1, 120);
if (STILL) camera.setViewOffset(1080, 1920, -135, 130, 1350, 1687.5);

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const clay = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .62, metalness: 0, ...o });

export function stage(bg) {
  const s = new THREE.Scene(); s.background = new THREE.Color(bg);
  s.add(new THREE.HemisphereLight(0xffffff, new THREE.Color(bg).lerp(new THREE.Color('#fff'), .6), 2));
  const k = new THREE.DirectionalLight(0xffffff, 2.1); k.position.set(-5, 9, 11); k.castShadow = true;
  k.shadow.mapSize.set(1024, 1024); k.shadow.radius = 4; k.shadow.bias = -.001; k.shadow.normalBias = .03;
  Object.assign(k.shadow.camera, { left: -9, right: 9, top: 11, bottom: -11, near: 1, far: 40 }); s.add(k);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: .2 }));
  wall.position.z = -2.2; wall.receiveShadow = true; s.add(wall); s.userData.wall = wall; s.userData.key = k;
  return s;
}

// extruded text: stacked alpha-cut layers, dark sides and a bright face
export function text3D(str, { size = 1, face = C.white, side = C.ink, depth = .28, wdth = 125, layers = 9, fit = 0 } = {}) {
  const px = 300, m = document.createElement('canvas').getContext('2d'); m.font = font(px, wdth);
  const w = Math.ceil(m.measureText(str).width) + 40, h = Math.round(px * 1.02);
  if (fit) size = Math.min(size, fit / (w / px));
  const tex = col => canvasTex(w, h, g => { g.font = font(px, wdth); g.fillStyle = col; g.textBaseline = 'alphabetic'; g.fillText(str, 20, px * .86); });
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(w / px * size, h / px * size);
  const sm = new THREE.MeshBasicMaterial({ map: tex(side), alphaTest: .5 }), fm = new THREE.MeshBasicMaterial({ map: tex(face), transparent: true, alphaTest: .35 });
  for (let i = 0; i < layers; i++) { const q = new THREE.Mesh(geo, i === layers - 1 ? fm : sm); q.position.z = -depth + depth * i / (layers - 1); q.castShadow = i === layers - 1; g.add(q); }
  g.userData.w = w / px * size; return g;
}
export function box(w, h, d, color, r = .12) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, d / 2.05, w / 2.05, h / 2.05)), clay(color)); m.castShadow = m.receiveShadow = true; return m; }

const KIND = { off: [C.white, C.ink, '#D9D4E6'], hol: [C.blue, C.white, '#1730B8'], leave: [C.yellow, C.ink, '#D99A00'] };
export function tile(day, top, kind = 'off', label = '') {
  const [bg, fg, side] = KIND[kind], m = box(1, 1, .3, side, .13), g = new THREE.Group();
  const t = canvasTex(512, 512, (x, w) => {
    x.fillStyle = bg; x.beginPath(); x.roundRect(6, 6, 500, 500, 66); x.fill(); x.fillStyle = fg; x.textAlign = 'center';
    x.font = font(62, 112, 800); x.globalAlpha = kind === 'off' ? .55 : .85; x.fillText(top, w / 2, 100); x.globalAlpha = 1;
    x.font = font(label ? 236 : 262, 112); x.fillText(day, w / 2, label ? 322 : 368);
    if (label) { let s = 70; do { x.font = font(s--, 100, 900); } while (x.measureText(label).width > 440); x.fillText(label, w / 2, 440); }
  });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(.985, .985), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6 })); f.position.z = .152; f.receiveShadow = true;
  g.add(m, f); return g;
}
export function burst(scene, n, colors, seed = 1, r = .09) {
  const R = rng(seed), im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 10), clay('#fff'), n), P = []; im.castShadow = true; im.frustumCulled = false;
  for (let i = 0; i < n; i++) { const a = R() * 6.283, u = R(); P.push({ a, v: 3 + 9 * R(), z: (R() - .3) * 5, s: .5 + 1.7 * R() ** 3, up: 2 + 5 * u }); im.setColorAt(i, new THREE.Color(colors[i % colors.length])); }
  scene.add(im); const M = new THREE.Object3D();
  return (t, x, y, g = 9, life = 2) => { im.visible = t > 0 && t < life; if (!im.visible) return; const d = (1 - Math.exp(-2.2 * t)) / 2.2;
    P.forEach((p, i) => { M.position.set(x + Math.cos(p.a) * p.v * d, y + (Math.sin(p.a) * p.v + p.up * .5) * d - .5 * g * t * t * .35, p.z * d); M.scale.setScalar(p.s * Math.min(1, t * 14) * clamp((life - t) / .5)); M.updateMatrix(); im.setMatrixAt(i, M.matrix); }); im.instanceMatrix.needsUpdate = true; };
}

// ---------- 2D overlay ----------
export const out = document.getElementById('out'); out.width = W; out.height = H; export const g2 = out.getContext('2d');
export function brand(dark, onYellow, handleLeft) {
  const x = g2; x.save(); const fg = dark ? C.white : C.ink; x.textBaseline = 'middle';
  x.fillStyle = onYellow ? C.ink : C.yellow; x.beginPath(); x.arc(80, 122, 30, 0, 7); x.fill(); x.fillStyle = onYellow ? C.yellow : C.ink; x.beginPath(); x.arc(80, 114, 9.5, 0, 7); x.fill(); x.beginPath(); x.moveTo(80, 112); x.lineTo(90, 138); x.lineTo(70, 138); x.fill();
  x.fillStyle = fg; x.textAlign = 'left'; x.font = font(35, 112, 900); x.fillText('HR INSIDER', 124, 124); x.font = font(31, 100, 700); if (handleLeft) x.fillText('@hrinsider.official', 385, 124); else { x.textAlign = 'right'; x.fillText('@hrinsider.official', W - 50, 124); } x.restore();
}
export function tracker(n, total, label, right, dark) {
  const x = g2, x0 = 50, gap = 5, w = (W - 100 - gap * (total - 1)) / total, y = 184; x.save();
  for (let i = 0; i < total; i++) { const k = clamp(n - i); x.fillStyle = dark ? 'rgba(255,255,255,.22)' : 'rgba(20,18,31,.16)'; x.beginPath(); x.roundRect(x0 + i * (w + gap), y, w, 20, 7); x.fill();
    if (k > 0) { const h = 20 + 16 * Math.sin(k * Math.PI); x.fillStyle = dark ? C.yellow : C.ink; x.beginPath(); x.roundRect(x0 + i * (w + gap), y + 10 - h / 2, w, h, 7); x.fill(); } }
  x.fillStyle = dark ? C.white : C.ink; x.font = font(34, 112, 900); x.textBaseline = 'top'; x.textAlign = 'left'; x.fillText(label, x0, y + 38); x.textAlign = 'right'; x.fillText(right, W - x0, y + 38); x.restore();
}
// spoken words: current word is boxed and punches in, no dark pill
export function captions(t, lines, y, dark) {
  const l = lines.find(l => t >= l.a - .03 && t < l.b + .1); if (!l) return; const x = g2; let i = l.words.findLastIndex(w => t >= w.a - .03); if (i < 0) i = 0;
  const c = l.chunks.find(c => i >= c[0] && i <= c[1]); if (c[2]) return; const ws = l.words.slice(c[0], c[1] + 1), px = 66; x.save(); x.font = font(px, 112, 900); x.textBaseline = 'middle';
  const sp = 22, wd = ws.map(w => x.measureText(w.w).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let X = W / 2 - tot / 2;
  const sc = Math.min(1, (W - 130) / tot); x.translate(W / 2, y); x.scale(sc, sc); x.translate(-W / 2, 0);
  ws.forEach((w, j) => { const on = c[0] + j === i, k = outBack(prog(t, w.a - .03, .16), 2.6); x.save(); x.translate(X + wd[j] / 2, 0);
    if (on) { x.save(); x.scale(k, k); x.rotate(-.025); x.fillStyle = dark ? C.yellow : C.ink; x.beginPath(); x.roundRect(-wd[j] / 2 - 16, -46, wd[j] + 32, 88, 20); x.fill(); x.restore(); }
    x.globalAlpha = c[0] + j > i ? .5 : 1; x.fillStyle = on && k > .4 ? (dark ? C.ink : C.white) : (dark ? C.white : C.ink); x.textAlign = 'center'; x.fillText(w.w, 0, 2); x.restore(); X += wd[j] + sp; });
  x.restore();
}
export function wipe(k, color, cx = W / 2, cy = H / 2) { if (k <= 0) return; g2.fillStyle = color; g2.beginPath(); g2.arc(cx, cy, inCubic(k) * 1250, 0, 7); g2.fill(); }

// feed image furniture: a headline line, a small line and the page number
export function plate(big, small, page, dark) {
  const x = g2, fg = dark ? C.white : C.ink; x.save(); x.textAlign = 'center'; x.fillStyle = fg; let s = 58; do x.font = font(s--, 112); while (x.measureText(big).width > W - 120); x.fillText(big, W / 2, small ? 1262 : 1282);
  if (small) { x.font = font(29, 100, 700); x.globalAlpha = .85; x.fillText(small, W / 2, 1312); x.globalAlpha = 1; }
  if (page) { x.font = font(30, 112); x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(page, W - 50, 124); } x.restore();
}
