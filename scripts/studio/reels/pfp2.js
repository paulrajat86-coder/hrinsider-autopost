// Profile pictures for ai.with.rajat that stand for the whole account, AI + Hyderabad. Rendered on the reel canvas, cropped to the middle square.
import * as K from '../lib/kit.js'; import * as M from '../lib/ember.js';
const { THREE, W, H, g2: x } = K, { E, gloss, box } = M, PI = Math.PI, at = (m, X, Y, Z = 0) => (m.position.set(X, Y, Z), m), grp = (...c) => { const g = new THREE.Group(); g.add(...c); return g; };
const mesh = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; return o; }, lit = c => new THREE.MeshBasicMaterial({ color: c });
const turn = (p, m) => mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 40), m);
// one minaret, h tall from its foot: shaft, two balconies, bulb dome, finial
const minaret = (h, r, m) => { const b = h * .62, c = h * .8; return turn([[0, 0], [r, 0], [r, b - .12], [r * 1.5, b], [r * 1.5, b + .1], [r * .86, b + .12], [r * .86, c - .12], [r * 1.34, c], [r * 1.34, c + .1], [r * .7, c + .12], [r * .72, h - r * 1.7], [r * 1.02, h - r * 1.25], [r * .95, h - r * .7], [r * .5, h - r * .2], [r * .16, h + r * .1], [r * .1, h + r * .75], [0, h + r * .8]], m); };
const arch = (w, h, X = 0, Y = 0) => { const p = new THREE.Path(), s = h - w * .62; p.moveTo(X - w / 2, Y); p.lineTo(X - w / 2, Y + s); p.quadraticCurveTo(X - w / 2, Y + h - w * .16, X, Y + h); p.quadraticCurveTo(X + w / 2, Y + h - w * .16, X + w / 2, Y + s); p.lineTo(X + w / 2, Y); p.closePath(); return p; };
const wall = (w, h, d, m, holes, door) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); door && door.getPoints(24).slice(0, -1).forEach(q => s.lineTo(q.x, q.y)); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); s.holes.push(...holes); return mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }), m); };
// the four-point sparkle people know as the AI sign
const spark = (r, c, e = .9) => { const s = new THREE.Shape(); s.moveTo(0, r); for (const [X, Y] of [[r, 0], [0, -r], [-r, 0], [0, r]]) s.quadraticCurveTo(X * .09 + (Y ? 0 : 0), Y * .09, X, Y); return mesh(new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 20 }), gloss(c, { emissive: c, emissiveIntensity: e })); };
function set(inner, outer) {
  const s = new THREE.Scene(); s.environment = M.stage('black').environment; s.background = K.canvasTex(540, 960, c => { const g = c.createRadialGradient(270, 470, 0, 270, 480, 300); g.addColorStop(0, inner); g.addColorStop(1, outer); c.fillStyle = g; c.fillRect(0, 0, 540, 960); });
  s.add(new THREE.HemisphereLight('#ffffff', '#8a4a30', 1.1)); const k = new THREE.DirectionalLight('#ffffff', 2.2); k.position.set(-4, 6, 8); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.001; k.shadow.normalBias = .03; Object.assign(k.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); s.add(k); return s;
}
const OPT = [
  // 1. the AI sparkle glowing inside Charminar's arch
  () => { const s = set('#5A2412', '#0B0C11'), m = gloss('#EBCFA6', { roughness: .5 }), b = grp(at(wall(2.7, 2.5, .5, m, [], arch(1.75, 2.15)), 0, -1.75, -.25), at(box(3, .2, .8, '#EBCFA6', .05), 0, .82), at(wall(2.5, .55, .4, m, [-.88, -.44, 0, .44, .88].map(X => arch(.28, .4, X, .06))), 0, .95, -.2), at(box(2.75, .14, .6, '#EBCFA6', .04), 0, 1.58)); for (const X of [-1.52, 1.52]) b.add(at(minaret(4.5, .27, m), X, -1.8, .1)); for (const X of [-.62, .62]) b.add(at(minaret(1.5, .15, m), X, 1.55, -.4));
    const c = at(spark(.8, '#FFB43A'), 0, -.78, .1); const l = new THREE.PointLight('#FF6A28', 16, 5, 1.3); l.position.set(0, -.8, 1.2); s.add(b, c, at(M.glow(3.8, '#FF7A20', .9), 0, -.8, -.5), l); return s; },
  // 2. a robot whose head is Charminar
  () => { const s = set('#FF7A3D', '#C2330A'), w = '#FFF3E2', m = gloss(w, { roughness: .4 }), g = grp(at(box(3, 2.2, 1, w, .3), 0, -.55), at(box(2.45, 1.3, .2, '#17131A', .24), 0, -.55, .5), at(box(3.2, .2, 1.1, '#FFC46B', .08), 0, .68), at(wall(2.3, .52, .4, gloss(w, { roughness: .4 }), [-.76, -.25, .25, .76].map(X => arch(.3, .38, X, .06))), 0, .78, -.2));
    for (const X of [-1.66, 1.66]) g.add(at(minaret(4.05, .27, m), X, -1.75, .1)); for (const X of [-.55, .55]) g.add(at(minaret(1.25, .15, m), X, 1.25, -.3));
    for (const X of [-.55, .55]) { const e = new THREE.Shape(); const p = arch(.5, .66, 0, 0).getPoints(20); e.setFromPoints(p); g.add(at(new THREE.Mesh(new THREE.ShapeGeometry(e), lit('#FFB04A')), X, -.78, .612), at(M.glow(1.1, '#FF8A2A', .55), X, -.45, .62)); }
    const sm = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 10, 30, PI), lit('#FFB04A')); sm.rotation.z = PI; g.add(at(sm, 0, -.82, .63)); g.rotation.set(.04, -.13, 0); s.add(g); return s; },
  // 3. "AI" with an arch in the A and a minaret for the I
  () => { const s = set('#17867C', '#07443F'), m = gloss('#FFF3E2', { roughness: .4 }), a = new THREE.Shape(); [[-1.3, 0], ...arch(1.0, 1.75).getPoints(24).slice(0, -1).map(q => [q.x, q.y]), [1.3, 0], [.38, 3.3], [-.38, 3.3]].forEach((p, i) => a[i ? 'lineTo' : 'moveTo'](...p)); a.closePath(); const A = mesh(new THREE.ExtrudeGeometry(a, { depth: .6, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4 }), m);
    const c = spark(.42, '#FFB43A', .8); s.add(at(A, -.68, -1.6, -.3), at(minaret(3.75, .4, gloss('#FFB04A', { roughness: .35 })), 1.32, -1.65), at(c, -.68, -1.0, .1), at(M.glow(1.5, '#FFB43A', .5), -.68, -1.0, -.35)); return s; },
];
export const stills = OPT.length, draw = still, cues = [];
export function still(i) { const s = OPT[i](), cam = new THREE.PerspectiveCamera(20, W / H, .1, 60); cam.position.set(0, .55, [23.6, 22.6, 21.5][i]); cam.lookAt(0, [.62, .42, .3][i], 0); K.renderer.render(s, cam); x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0); if (i === 0) M.bloom(.08); }
