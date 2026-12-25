// "Ember" look for ai.with.rajat: glossy glowing cubes on near-black, bone and orange. Built around the account's cube logo.
import * as K from './kit.js'; import * as R from './reel.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
const { THREE, W, H, clamp, lerp, prog, outBack, outCubic, inOut, g2 } = K;
const range = { latin: 'U+0000-00FF,U+2000-206F,U+2190-2193,U+2212', 'latin-ext': 'U+0100-02BA,U+20A0-20C0' };
for (const k of ['latin', 'latin-ext']) document.fonts.add(await new FontFace('Unbounded', `url(fonts/unbounded-${k}.woff2)`, { weight: '200 900', unicodeRange: range[k] }).load());
document.fonts.add(await new FontFace('Sora', 'url(fonts/sora-latin.woff2)', { weight: '100 800' }).load());
K.camera.fov = 39.5; K.camera.updateProjectionMatrix();
export const E = { black: '#0B0C11', bone: '#F7EBE1', ember: '#F0521F', deep: '#B93A12', salmon: '#FF9A76', white: '#FFFFFF', ink: '#15110F', gold: '#FFC46B' };
export const big = (px, wt = 800) => `${wt} ${px}px Unbounded`, body = (px, wt = 800) => `${wt} ${px}px Sora`;

// soft boxes for the glossy reflections
const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#2a2320');
for (const [x, y, z, w, h, c, k] of [[-6, 5, 5, 5, 7, '#ffffff', 5], [6, 2, 4, 3, 8, '#ffb494', 4], [0, 9, 0, 9, 5, '#ffffff', 5], [0, -7, 3, 9, 3, '#ff6a33', 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m); }
const ENV = new THREE.PMREMGenerator(K.renderer).fromScene(envScene, .03).texture;
export const gloss = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .3, metalness: .05, envMapIntensity: .55, ...o });

const radial = (a, b) => K.canvasTex(540, 960, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, h * .62); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const BG = { black: radial('#2A1510', '#08090D'), bone: radial('#FFF9F3', '#EBD5C6'), ember: radial('#FF6A35', '#C83C0E') };
export function stage(kind) {
  const s = new THREE.Scene(); s.background = BG[kind]; s.environment = ENV; s.userData.kind = kind;
  s.add(new THREE.HemisphereLight('#ffffff', kind === 'black' ? '#4a1c0c' : '#ffd9c4', kind === 'black' ? .9 : 1.5));
  const k = new THREE.DirectionalLight('#ffffff', kind === 'black' ? 2 : 1.9); k.position.set(-5, 9, 10); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.radius = 5; k.shadow.bias = -.001; k.shadow.normalBias = .03;
  Object.assign(k.shadow.camera, { left: -9, right: 9, top: 11, bottom: -11, near: 1, far: 40 }); s.add(k);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: kind === 'black' ? .45 : .2 })); wall.position.z = -2.4; wall.receiveShadow = true; s.add(wall);
  // drifting sparks: tiny cubes with parallax
  const n = 34, r = K.rng(11), im = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .09, .09), new THREE.MeshBasicMaterial({ color: kind === 'black' ? '#FF7A45' : kind === 'bone' ? '#F0A586' : '#FFD2BE' }), n), P = Array.from({ length: n }, () => [r() * 9 - 4.5, r() * 13, r() * 2.6 - 2.2, r()]), M = new THREE.Object3D(); im.frustumCulled = false; s.add(im);
  s.userData.sparks = t => { P.forEach(([x, y, z, q], i) => { M.position.set(x, (y + t * (.5 + q)) % 13 - 6.5, z); M.rotation.set(t * (1 + q), t * 1.3 + i, 0); M.scale.setScalar(.4 + q); M.updateMatrix(); im.setMatrixAt(i, M.matrix); }); im.instanceMatrix.needsUpdate = true; };
  return s;
}
export function box(w, h, d, color, r = .12, o) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, d / 2.05, w / 2.05, h / 2.05)), gloss(color, o)); m.castShadow = m.receiveShadow = true; return m; }
export const glow = (size, color = '#FF5A20', a = .75) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: a, blending: THREE.AdditiveBlending, map: K.canvasTex(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, color); g.addColorStop(.35, color + '66'); g.addColorStop(1, color + '00'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }) })); return m; };
// draw centred lines of text that always fit
export const put = (x, s, X, Y, px, col = E.white, max = 1e9, f = big, align = 'center') => { x.fillStyle = col; x.textAlign = align; x.textBaseline = 'middle'; do x.font = f(px--); while (x.measureText(s).width > max); x.fillText(s, X, Y + px * .03); };
export function slab(w, h, d, color, draw, r = .16, px = 200) {
  const g = new THREE.Group(), b = box(w, h, d, color, r), f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: K.canvasTex(w * px, h * px, draw), transparent: true })); f.position.z = d / 2 + .008; g.add(b, f); g.userData.b = b; return g;
}
// cube with something drawn on chosen faces: { f: front, b: back, r: right, l: left, t: top }
export function cube(s, color, faces = {}, r = .13) {
  const g = new THREE.Group(); g.add(box(s, s, s, color, s * r)); const RT = { f: [0, 0], b: [0, Math.PI], r: [0, Math.PI / 2], l: [0, -Math.PI / 2], t: [-Math.PI / 2, 0] };
  for (const [k, dr] of Object.entries(faces)) { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(s * .94, s * .94), new THREE.MeshBasicMaterial({ map: K.canvasTex(512, 512, dr), transparent: true })); m.position.z = s / 2 + .008; p.rotation.set(...RT[k], 0); p.add(m); g.add(p); } return g;
}
// the account's logo cube: flat shaded, lighter top
export const logoCube = s => new THREE.Mesh(new THREE.BoxGeometry(s, s, s), ['#AD3711', '#AD3711', '#F08E6E', '#8E2B0C', '#D2451A', '#D2451A'].map(color => new THREE.MeshBasicMaterial({ color })));
export const face = (s, col = E.white, px = 300, sub) => x => { put(x, s, 256, sub ? 225 : 256, px, col, 440); if (sub) put(x, sub, 256, 385, 70, col, 430); };
export function text(str, fit, size, col = E.white, side = E.deep, depth = .3, layers = 9) {
  const px = 260, m = document.createElement('canvas').getContext('2d'); m.font = big(px, 900); const w = Math.ceil(m.measureText(str).width) + 40, h = Math.round(px * 1.15); size = Math.min(size, fit / (w / px));
  const tex = c => K.canvasTex(w, h, x => { x.font = big(px, 900); x.fillStyle = c; x.textBaseline = 'middle'; x.fillText(str, 20, h / 2 + 6); }), g = new THREE.Group(), geo = new THREE.PlaneGeometry(w / px * size, h / px * size), sm = new THREE.MeshBasicMaterial({ map: tex(side), alphaTest: .5 }), fm = new THREE.MeshBasicMaterial({ map: tex(col), transparent: true, alphaTest: .3 });
  for (let i = 0; i < layers; i++) { const q = new THREE.Mesh(geo, i === layers - 1 ? fm : sm); q.position.z = -depth + depth * i / (layers - 1); q.castShadow = i === layers - 1; g.add(q); } return g;
}
export function burst(s, n, seed = 1, cols = [E.ember, E.salmon, E.gold], size = .16) {
  const r = K.rng(seed), im = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size), new THREE.MeshBasicMaterial(), n), P = Array.from({ length: n }, (_, i) => { im.setColorAt(i, new THREE.Color(cols[i % cols.length])); return [r() * 6.283, 4 + 10 * r(), (r() - .75) * 6, .4 + 1.4 * r() ** 2]; }), M = new THREE.Object3D(); im.frustumCulled = false; s.add(im);
  return (t, x, y, life = 1.3) => { im.visible = t > 0 && t < life; if (!im.visible) return; const d = (1 - Math.exp(-3 * t)) / 3; P.forEach(([a, v, z, k], i) => { M.position.set(x + Math.cos(a) * v * d, y + Math.sin(a) * v * d - 2.4 * t * t, z * d); M.rotation.set(t * 6 + i, t * 5, i); M.scale.setScalar(k * clamp((life - t) / .5)); M.updateMatrix(); im.setMatrixAt(i, M.matrix); }); im.instanceMatrix.needsUpdate = true; };
}
export function shock(s, col = '#FF8A55') { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 72), new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false })); s.add(m); return (t, x, y, z = -.5, r = 5) => { m.visible = t > 0 && t < .55; m.position.set(x, y, z); m.scale.setScalar(.01 + r * outCubic(clamp(t / .55))); m.material.opacity = .8 * (1 - clamp(t / .55)); }; }

// ---------- 2D layer ----------
// the logo: an isometric-ish cube that can spin
export function mark(x, cx, cy, s, ry = -.6, rx = .5, glowPx = 0) {
  const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([a, b, c]) => { const X = a * Math.cos(ry) + c * Math.sin(ry), Z = -a * Math.sin(ry) + c * Math.cos(ry); return [X * s, -(b * Math.cos(rx) - Z * Math.sin(rx)) * s, b * Math.sin(rx) + Z * Math.cos(rx)]; });
  x.save(); x.translate(cx, cy); x.rotate(-.3); if (glowPx) { x.shadowColor = '#FF5A20'; x.shadowBlur = glowPx; } x.lineJoin = 'round';
  for (const [f, n] of [[[7, 6, 2, 3], 't'], [[4, 5, 6, 7], 0], [[1, 0, 3, 2], Math.PI], [[5, 1, 2, 6], Math.PI / 2], [[0, 4, 7, 3], -Math.PI / 2]]) { if (n !== 't' && Math.cos(ry + n) <= .01) continue; const lit = n === 't' ? 0 : Math.sin(ry + n); x.fillStyle = n === 't' ? '#F08E6E' : lit < 0 ? '#D2451A' : '#AD3711'; x.strokeStyle = x.fillStyle; x.lineWidth = s * .12; x.beginPath(); f.forEach((i, j) => x[j ? 'lineTo' : 'moveTo'](V[i][0], V[i][1])); x.closePath(); x.fill(); x.stroke(); }
  x.restore();
}
const small = document.createElement('canvas'); small.width = 135; small.height = 240; const sx = small.getContext('2d');
export function bloom(k) { sx.globalCompositeOperation = 'source-over'; sx.filter = 'none'; sx.drawImage(K.out, 0, 0, 135, 240); sx.globalCompositeOperation = 'multiply'; sx.drawImage(K.out, 0, 0, 135, 240); sx.drawImage(K.out, 0, 0, 135, 240); sx.globalCompositeOperation = 'copy'; sx.filter = 'blur(5px)'; sx.drawImage(small, 0, 0); g2.save(); g2.globalCompositeOperation = 'screen'; g2.globalAlpha = k; g2.imageSmoothingQuality = 'high'; g2.drawImage(small, 0, 0, W, H); g2.restore(); }
export function captions(t, y, kind) {
  const l = R.L.find(l => t >= l.a - .03 && t < l.b + .1); if (!l) return; const x = g2, i = Math.max(0, l.words.findLastIndex(w => t >= w.a - .03)), c = l.chunks.find(c => i >= c[0] && i <= c[1]); if (c[2]) return;
  const ws = l.words.slice(c[0], c[1] + 1), px = 76, sp = 24, on = { black: E.ember, bone: E.ember, ember: E.ink }[kind], off = kind === 'bone' ? E.ink : E.white; x.save(); x.font = body(px); x.textBaseline = 'middle'; x.textAlign = 'center';
  const wd = ws.map(w => x.measureText(w.w).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), sc = Math.min(1, (W - 150) / tot); let X = -tot / 2; x.translate(W / 2, y); x.scale(sc, sc);
  ws.forEach((w, j) => { const now = c[0] + j === i, k = prog(t, w.a - .03, .14), said = k > 0; x.save(); x.translate(X + wd[j] / 2, said ? (1 - outBack(k, 2.5)) * 34 : 0); x.globalAlpha = said ? 1 : .28; x.fillStyle = now ? on : off; if (kind === 'black') { x.shadowColor = now ? '#FF5A20' : '#000'; x.shadowBlur = now ? 34 : 14; } x.fillText(w.w, 0, 0); x.restore(); X += wd[j] + sp; }); x.restore();
}
// squares sweep in on the diagonal in the next scene's colour
function blocks(k, col) { if (k <= 0) return; const n = 6, s = W / n; g2.fillStyle = col; for (let r = 0; r < Math.ceil(H / s); r++) for (let c = 0; c < n; c++) { const q = outCubic(clamp(k * 2.1 - (c + r) / 16 * 1.1)); if (q > 0) { const z = (s + 2) * q; g2.fillRect(c * s + (s - z) / 2, r * s + (s - z) / 2, z, z); } } }
const FLAT = { black: '#170F0E', bone: '#FAF0E8', ember: '#EC5A28' };
// scenes: [{ from, word, bg, src, build(stage) -> (t, q) }]
export function reel(scenes, cues) {
  const S = [...scenes.map((s, i) => i ? R.w(s.from, s.word || 0) - .1 : 0), window.T?.total || 1], ST = scenes.map(s => stage(s.bg)), UP = scenes.map((s, i) => s.build(ST[i]));
  function draw(t) {
    const i = Math.max(0, S.findLastIndex((s, j) => j < scenes.length && t >= s)), s = scenes[i], light = s.bg === 'bone', fg = light ? E.ink : E.white; ST[i].userData.sparks(t); UP[i](t, t - S[i]); K.renderer.render(ST[i], K.camera);
    const x = g2; x.drawImage(K.renderer.domElement, 0, 0); if (s.bg === 'black') bloom(.42);
    if (!s.bare) { const k = i ? 1 - outCubic(prog(t, S[i], .5)) : 0; mark(x, 88, 128, 25, -.6 + k * Math.PI, .5, light ? 0 : 22); x.fillStyle = fg; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = big(33, 700); x.fillText('ai.with.rajat', 140, 129); }
    if (s.src) { x.fillStyle = fg; x.globalAlpha = .72; x.font = body(29, 600); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.src, W / 2, 1604); x.globalAlpha = 1; }
    captions(t, 1500, s.bg); if (i < scenes.length - 1) blocks(prog(t, S[i + 1] - .2, .2), FLAT[scenes[i + 1].bg]);
  }
  return { draw, S, cues: { S, ev: cues } };
}
// the page's mark: Chicha over the AI CAFE sign, in a gold ring. (cx, cy) is the middle, h the height. Waits for the picture before a reel starts.
const chicha = new Image(); chicha.src = 'assets/chicha-mark.jpg'; await chicha.decode().catch(() => {});
// real app logos, never redrawn or recoloured: logo(x, 'gemini', cx, cy, h)
const APPS = {}; for (const [n, src] of Object.entries({ gemini: 'assets/logo_gemini.png', whatsapp: 'assets/logo_whatsapp.png', claude: 'khata/claude-logo.svg', muse: 'assets/logo_muse.png', instamart: 'assets/logo_instamart.png', bigbasket: 'assets/logo_bigbasket.png' })) { const i = APPS[n] = new Image(); i.src = src; await i.decode().catch(() => {}); }
export const logo = (x, n, cx, cy, h) => { const i = APPS[n], q = i.naturalWidth / i.naturalHeight; if (q) x.drawImage(i, cx - h * q / 2, cy - h / 2, h * q, h); };
export function cafeMark(x, cx, cy, h, { glowPx = 0, spark = 1 } = {}) {
  const r = h / 2 * (1 + (spark - 1) * .25); x.save(); x.translate(cx, cy); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = '#FFC46B'; if (glowPx) { x.shadowColor = '#FF8A2A'; x.shadowBlur = glowPx; } x.fill(); x.shadowBlur = 0; x.beginPath(); x.arc(0, 0, r * .945, 0, 7); x.clip(); x.drawImage(chicha, -r, -r, r * 2, r * 2); x.restore();
}
