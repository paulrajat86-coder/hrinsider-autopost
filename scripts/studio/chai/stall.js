// A tiny Indian chai stall, written by Claude from the three prompts in prompts.md. update(t, { build, night, life }, camera, renderer)
// build 0..1: parts drop in one by one. night 0..1: colour, bulbs, rain, wet road. life: seconds since things started moving (0 = still).
import * as THREE from 'three';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
const back = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2, CLAY = new THREE.Color('#D8C3B2'), PI = Math.PI;

export function chaiStall() {
  const scene = new THREE.Scene(), day = new THREE.Color('#EFE3D8'), dark = new THREE.Color('#0A0D1C'), parts = [], paint = [];
  scene.background = day.clone();
  const hemi = new THREE.HemisphereLight('#ffffff', '#c9a88f', 1.7), sun = new THREE.DirectionalLight('#fff4e6', 2.1);
  sun.position.set(-5, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.normalBias = .03; sun.shadow.bias = -.0008;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 }); scene.add(hemi, sun);

  // ---- helpers ----
  const rounded = (w, h, d, r) => { r = Math.min(r, w / 2.05, h / 2.05); const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); s.absarc(x, -y, r, PI * 1.5, PI * 2); const b = Math.min(.03, d / 4), g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -d / 2 + b); return g; };
  const mat = (col, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: CLAY, roughness: .6, ...o }); m.userData = { to: new THREE.Color(col), rough: o.roughness ?? .6, em: o.emissive ? o.glow ?? 1 : 0 }; m.emissiveIntensity = 0; paint.push(m); return m; };
  const mesh = (geo, col, o) => { const m = new THREE.Mesh(geo, col.isMaterial ? col : mat(col, o)); m.castShadow = m.receiveShadow = true; return m; };
  const box = (w, h, d, col, r = .06, o) => mesh(rounded(w, h, d, r), col, o), cyl = (a, b, h, col, o, n = 28) => mesh(new THREE.CylinderGeometry(a, b, h, n), col, o), ball = (r, col, o) => mesh(new THREE.SphereGeometry(r, 24, 18), col, o);
  const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }, grp = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
  const part = (o, x = 0, y = 0, z = 0) => { const g = grp(o); g.position.set(x, y, z); g.userData.home = y; scene.add(g); parts.push(g); return g; };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const soft = tex(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const halo = (s, col) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.scale.setScalar(s); return m; }, halos = [];
  const lamp = (col, power, dist) => { const l = new THREE.PointLight(col, 0, dist, 1.6); l.userData.power = power; lights.push(l); return l; }, lights = [];

  // ---- prompt 1: the parts, in the order they drop ----
  const ground = part(grp(at(box(4.8, 3.3, .42, '#6B5A55', .3), 0, -.21, 0, -PI / 2)), 0, 0, -.75);
  const roadMat = mat('#1B1E29', { roughness: .5 }), road = mesh(new THREE.BoxGeometry(26, .3, 1.7), roadMat), dashes = grp(...Array.from({ length: 17 }, (_, i) => at(box(.75, .012, .09, '#F2E6C8', .004), -12 + i * 1.5, .006, 0))); at(road, 0, -.15, 0); const roadP = part(grp(road, dashes), 0, -.12, 1.8);
  const wall = part(grp(at(box(3.1, 2.1, .12, '#1F8A8C'), 0, 1.05, 0), at(box(2.7, .07, .34, '#8A5A33', .02), 0, 1.55, .2)), 0, 0, -1.45);
  const posts = part(grp(...[-1.5, 1.5].map(x => at(cyl(.055,  .055, 2.62, '#7A4B2A'), x, 1.31, 0))), 0, 0, .12);
  const counter = part(grp(at(box(3.0, .9, .8, '#C4562E', .07), 0, .45, 0), at(box(3.2, .1, .98, '#E9B872', .04), 0, .95, 0), ...[-1, 0, 1].map(i => at(box(.82, .56, .04, i ? '#F3B63F' : '#2E9E93', .05), i * .96, .46, .41))), 0, 0, -.3);
  const stripes = []; for (let i = 0; i < 9; i++) { const c = i % 2 ? '#FFF1DC' : '#E8432E', q = at(box(.385, 1.75, .07, c, .02), (i - 4) * .38, 0, 0, -PI / 2 + .3), v = at(box(.385, .3, .06, c, .15), (i - 4) * .38, -.37, .86); stripes.push(q, v); }
  const awning = part(grp(...stripes), 0, 2.82, -.5);
  const signTex = (bg, fg, em) => tex(1024, 360, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 16; x.beginPath(); x.roundRect(28, 28, w - 56, h - 56, 40); x.stroke(); x.fillStyle = fg; x.font = '900 230px Unbounded, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CHAI', w / 2, h / 2 + 12); });
  const signFace = new THREE.MeshStandardMaterial({ map: signTex('#cdb6a4', '#a98d79'), roughness: .6 }), signLit = new THREE.MeshBasicMaterial({ map: signTex('#3A0D08', '#FFD25A'), transparent: true, opacity: 0 });
  const sign = part(grp(box(2.1, .8, .14, '#5A1710', .08), at(new THREE.Mesh(new THREE.PlaneGeometry(1.98, .7), signFace), 0, 0, .073), at(new THREE.Mesh(new THREE.PlaneGeometry(1.98, .7), signLit), 0, 0, .076), at(cyl(.03, .03, .5, '#333333'), -.8, -.5, -.02), at(cyl(.03, .03, .5, '#333333'), .8, -.5, -.02)), 0, 3.5, -.35);
  const stove = part(grp(at(box(.62, .16, .5, '#3A3F4A', .05), 0, .08, 0), at(cyl(.17, .19, .05, '#15161b'), 0, .185, 0), at(cyl(.035, .035, .05, '#E8432E'), .22, .08, .26, PI / 2)), -.98, 1, -.25);
  const profile = [[0, 0], [.25, 0], [.29, .05], [.27, .22], [.17, .36], [.1, .4], [0, .41]].map(p => new THREE.Vector2(...p)), steel = { roughness: .28, metalness: .35 }, kettleG = grp(mesh(new THREE.LatheGeometry(profile, 36), '#C9D3DC', steel), at(cyl(.03, .055, .34, '#C9D3DC', steel), .33, .25, 0, 0, 0, -.8), at(mesh(new THREE.TorusGeometry(.2, .025, 10, 24, PI), '#222222'), 0, .38, 0), at(ball(.04, '#222222'), 0, .43, 0)), kettle = part(kettleG, -.98, 1.21, -.25);
  const jars = part(grp(...[0, 1, 2, 3].map(i => grp(at(cyl(.17, .17, .36, ['#E8A04A', '#F4D9A0', '#C9713A', '#EBC46E'][i], { roughness: .25 }), 0, .18, 0), at(cyl(.15, .15, .07, ['#E8432E', '#2E9E93', '#F3B63F', '#E8432E'][i]), 0, .4, 0))).map((g, i) => at(g, -.9 + i * .6, 0, 0))), 0, 1.585, -1.22);
  const teas = [], glass = [0, 1, 2, 3].map(i => { const tea = cyl(.068, .056, .16, '#B5652B', { roughness: .3 }); tea.position.y = .09; teas.push(tea); const g = new THREE.Mesh(new THREE.CylinderGeometry(.085, .068, .22, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .32, roughness: .1, side: 2, depthWrite: false })); g.position.y = .11; return at(grp(tea, g), i * .27, 0, 0); });
  const tray = part(grp(at(box(1.16, .035, .36, '#AEB8C2', .015, steel), .405, .017, 0), ...glass.map(g => (g.position.y = .036, g))), .1, 1, 0);
  const skin = { roughness: .7 }, hand = ball(.075, '#A8683F', skin), arm = cyl(.055, .06, 1, '#3E7BD6', {}, 14), man = part(grp(at(mesh(new THREE.CapsuleGeometry(.27, .5, 8, 24), '#3E7BD6'), 0, 1.05, 0), at(ball(.21, '#A8683F', skin), 0, 1.72, 0), at(mesh(new THREE.SphereGeometry(.222, 24, 14, 0, PI * 2, 0, 1.25), '#1a1412'), 0, 1.75, -.02, -.25), ...[-1, 1].map(s => at(box(.12, .045, .05, '#1a1412', .02), s * .05, 1.665, .2, 0, 0, s * .35)), ...[-1, 1].map(s => at(ball(.022, '#120d0b'), s * .075, 1.745, .195)), at(box(.44, .5, .03, '#F3E8D6', .06), 0, .98, .275)), -.35, 0, -.92);
  const stool = () => grp(at(cyl(.2, .2, .07, '#E8432E'), 0, .42, 0), ...[0, 1, 2].map(i => at(cyl(.024, .024, .42, '#3b3b44', {}, 10), Math.cos(i * 2.1) * .13, .2, Math.sin(i * 2.1) * .13)));
  const stools = part(grp(at(stool(), -1.75, 0, 0), at(stool(), -1.15, 0, .12), at(stool(), 1.5, 0, .08)), 0, 0, .5);
  const street = part(grp(at(cyl(.05, .075, 3.5, '#2C3440', {}, 16), 0, 1.75, 0), at(cyl(.035, .035, .75, '#2C3440', {}, 12), -.33, 3.5, .1, 0, -.3, PI / 2), at(cyl(.07, .2, .16, '#2C3440'), -.68, 3.45, .21)), 2.05, 0, .45);
  const N = parts.length;

  // the one who pours
  scene.add(hand, arm);

  // ---- prompt 2: night ----
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#FFF0C0' }), wire = mat('#111111'), bulbs = Array.from({ length: 7 }, (_, i) => { const h = halo(.85, '#FF9A3D'); halos.push([h, .75]); const g = grp(at(new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .2, 6), wire), 0, -.1, 0), at(new THREE.Mesh(new THREE.SphereGeometry(.062, 16, 12), bulbMat), 0, -.25, 0), at(h, 0, -.25, .05)); at(g, (i - 3) * .47, 2.5, .47); scene.add(g); return g; });
  for (const x of [-.9, .9]) { const l = lamp('#FFA048', 7, 7); l.position.set(x, 1.75, .8); scene.add(l); } const inside = lamp('#FFB468', 4, 4); inside.position.set(0, 2, -.75); scene.add(inside);
  const signGlow = halo(3.6, '#FF5A20'), signL = lamp('#FF7A30', 3.5, 5); at(signGlow, 0, 3.5, -1.5); signL.position.set(0, 3.5, .8); halos.push([signGlow, .5]); scene.add(signGlow, signL);
  const sg = halo(1.6, '#BFD4FF'), sl = new THREE.SpotLight('#C9DAFF', 0, 9, .75, .7, 1.4); at(sg, 1.37, 3.36, .66); halos.push([sg, .8]); sl.position.set(1.4, 3.4, .66); sl.target.position.set(1.2, 0, 1.6); sl.userData.power = 26; lights.push(sl); scene.add(sg, sl, sl.target);
  const flame = halo(.4, '#4C8DFF'); at(flame, -.98, 1.2, -.02); halos.push([flame, .8]); scene.add(flame);
  let s = 7; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const drops = Array.from({ length: 420 }, () => [rnd() * 11 - 5.5, rnd() * 8, rnd() * 6 - 3, .7 + rnd() * .6]), rain = new THREE.InstancedMesh(new THREE.BoxGeometry(.011, .36, .011), new THREE.MeshBasicMaterial({ color: '#A9C4FF', transparent: true, opacity: .42, depthWrite: false }), drops.length), M = new THREE.Object3D(); rain.frustumCulled = false; scene.add(rain);
  const rings = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 24), new THREE.MeshBasicMaterial({ color: '#CFE0FF', transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.userData = { p: rnd(), v: .9 + rnd() * .6 }; scene.add(m); return m; });
  // wet road: draw the scene from below the road, then show that picture on the road with ripples
  const rt = new THREE.WebGLRenderTarget(540, 960, { samples: 2 }), mirror = new THREE.PerspectiveCamera(), wet = new THREE.Mesh(new THREE.PlaneGeometry(26, 1.7), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: rt.texture }, k: { value: 0 }, t: { value: 0 }, m: { value: new THREE.Matrix4() } },
    vertexShader: 'uniform mat4 m; varying vec4 u; varying vec3 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; u=m*w; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform sampler2D map; uniform float k,t; varying vec4 u; varying vec3 p;
      float n(vec2 q){ return sin(q.x*3.1+sin(q.y*4.3+t))*sin(q.y*5.7-t*1.3+q.x); }
      void main(){ vec2 q=u.xy/u.w; float r=n(p.xz*4.); float r2=n(p.xz*11.+3.); q+=vec2(r*.006+r2*.003, r*.012); vec3 c=vec3(0.); for(int i=-3;i<=3;i++) c+=texture2D(map,q+vec2(0.,float(i)*.006)).rgb; c/=7.;
        float pud=.55+.45*smoothstep(-.4,.5,n(p.xz*1.3)); gl_FragColor=vec4(c*k*pud,1.);
#include <colorspace_fragment>
      }` })); wet.rotation.x = -PI / 2; wet.position.set(0, -.108, 1.8); wet.renderOrder = 2; scene.add(wet);

  // ---- prompt 3: life ----
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(.016, .011, 1, 10), new THREE.MeshStandardMaterial({ color: '#C27536', roughness: .3, emissive: '#5a2a08' })); scene.add(stream);
  const puffs = Array.from({ length: 30 }, (_, i) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#FFE3C4', transparent: true, depthWrite: false, opacity: 0 })); p.userData = [i % 5, rnd(), rnd() * 6.28]; scene.add(p); return p; });
  const auto = new THREE.Group(); { const Y = '#FFC21A', G = '#1E8A4C', K = '#15171c', gl = new THREE.MeshStandardMaterial({ color: '#0c1118', roughness: .12 });
    const shell = new THREE.Shape([[-.78, .22], [-.78, 1.02], [-.62, 1.2], [.3, 1.2], [.52, .74], [.8, .6], [.84, .26]].map(p => new THREE.Vector2(...p))), body = mesh(new THREE.ExtrudeGeometry(shell, { depth: .7, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }), Y); at(body, 0, 0, -.35); auto.add(body, at(box(1.62, .24, .86, G, .06), .02, .32, 0), at(box(1.08, .1, .86, K, .04), -.15, 1.24, 0));
    for (const z of [-1, 1]) auto.add(at(new THREE.Mesh(rounded(.46, .4, .03, .06), gl), -.42, .84, z * .405), at(new THREE.Mesh(rounded(.4, .5, .03, .06), new THREE.MeshStandardMaterial({ color: '#2b2116', roughness: .6 })), .08, .82, z * .405)); auto.add(at(new THREE.Mesh(rounded(.6, .42, .03, .05), gl), .455, .97, 0, 0, PI / 2, 0).rotateX(-.45)); const fill = new THREE.PointLight('#FFD9A0', 2.2, 2.6, 1.5); fill.position.set(.1, 1.1, 1.2); auto.add(fill, at(ball(.15, '#A8683F'), .1, .86, .37), at(mesh(new THREE.SphereGeometry(.16, 20, 12, 0, PI * 2, 0, 1.3), '#5a3a1c'), .1, .88, .37), at(box(.05, .1, .92, '#F2E6C8', .02), -.15, 1.12, 0));
    auto.wheels = [[-.5, -.36], [-.5, .36], [.62, 0]].map(([x, z]) => { const w = at(grp(at(cyl(.17, .17, .11, K), 0, 0, 0, PI / 2), at(cyl(.08, .08, .13, '#D7DCE2', {}, 6), 0, 0, 0, PI / 2)), x, .17, z); auto.add(w); return w; });
    const lampM = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 12), new THREE.MeshBasicMaterial({ color: '#FFF6D0' })), h = halo(1.3, '#FFE08A'), tail = halo(.55, '#FF2A1A'), beam = new THREE.SpotLight('#FFE6A8', 40, 7, .5, .8, 1.3); beam.position.set(.95, .5, 0); beam.target.position.set(4, -.1, 0); at(lampM, .88, .52, 0); at(h, 1, .52, .02); at(tail, -.88, .5, .3); h.material.opacity = 1; tail.material.opacity = 1; auto.add(lampM, h, tail, beam, beam.target); }
  scene.add(auto); auto.position.set(-20, -.12, 1.8);

  const up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), spout = new THREE.Vector3(), clip = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  // st: { build, night, life } plus optional bulb, rain, wetK (each follows night) and autoX (the auto's place on the road)
  function update(t, st, cam, gl) {
    const { build = 1, night = 1, life = 0, bulb = night, wetK = night } = st, wetR = st.rain ?? night, bn = ease(clamp(bulb)), n = ease(clamp(night)), on = clamp(life / .5);
    parts.forEach((p, i) => { const k = clamp((build * (N + 3) - i) / 3); p.visible = k > 0; p.position.y = p.userData.home + (1 - back(k)) * 4.5; p.scale.set(1, 1 + .16 * Math.sin(k * PI) * (k > .6 ? -1 : 1), 1); });
    const all = clamp(build * (N + 3) - N - 1);
    paint.forEach((m, i) => { const k = ease(clamp(night * 2.2 - (i / paint.length) * 1.2)); m.color.copy(CLAY).lerp(m.userData.to, k); });
    scene.background.copy(day).lerp(dark, n); hemi.intensity = lerp(1.7, .5, n); hemi.color.set('#ffffff').lerp(new THREE.Color('#7f95d8'), n); hemi.groundColor.set('#c9a88f').lerp(new THREE.Color('#2a1c30'), n); sun.intensity = lerp(2.1, .32, n); sun.color.set('#fff4e6').lerp(new THREE.Color('#8fa8ff'), n);
    const flick = 1 + .03 * Math.sin(t * 23) * n; lights.forEach(l => { l.intensity = l.userData.power * bn * flick; }); halos.forEach(([h, a]) => { h.material.opacity = a * bn * flick; h.visible = bn > .01; }); signLit.opacity = bn; bulbMat.color.set('#CDB9A8').lerp(new THREE.Color('#FFF3CF'), bn);
    bulbs.forEach((b, i) => { b.visible = bulb > i * .12; b.rotation.z = on * .2 * Math.sin(t * 2.4 + i * .8); b.rotation.x = on * .12 * Math.sin(t * 1.9 + i); });
    rain.visible = wetR > .02; rain.count = Math.round(drops.length * clamp(wetR)); drops.forEach(([x, y, z, v], i) => { M.position.set(x, (((y - t * 9 * v) % 8) + 8) % 8 - .2, z); M.rotation.set(0, 0, .06); M.scale.setScalar(M.position.distanceTo(cam.position) < 3.2 ? 0 : 1); M.updateMatrix(); rain.setMatrixAt(i, M.matrix); }); rain.instanceMatrix.needsUpdate = true;
    rings.forEach((r, i) => { const c = t * r.userData.v + r.userData.p, f = c % 1, q = Math.floor(c) * 7.31 + i * 3.7; r.visible = wetK > .6; r.position.set((Math.sin(q * 12.9) * 437.5 % 1) * 3.4, -.104, 1.8 + (Math.sin(q * 78.2) * 375.1 % 1) * .8); r.scale.setScalar(.02 + .13 * f); r.material.opacity = .5 * (1 - f); });
    // pouring: 4 glasses, one every .9 s, then the kettle goes home
    const cyc = life > 0 ? (life - .25) % 5.4 : -1, g = clamp(Math.floor(cyc / .9), 0, 3), f = cyc / .9 - g, lift = life > 0 ? ease(clamp(cyc / .35 + .001)) * (1 - ease(clamp((cyc - 3.7) / .5))) : 0, gx = .1 + (cyc < 0 ? 0 : g + (f > .82 && g < 3 ? ease((f - .82) / .18) : 0)) * .27, pour = lift > .95 && f > .12 && f < .8 && cyc < 3.55 ? 1 : 0, high = .5 + .22 * Math.sin(clamp(f) * PI);
    if (life > 0) { kettle.position.set(lerp(-.98, gx - .47, lift), lerp(1.21, 1.42 + high * .42, lift), lerp(-.25, 0, lift)); kettleG.rotation.z = -.62 * lift; } else { kettle.position.x = -.98; kettle.position.z = -.25; kettleG.rotation.z = 0; }
    teas.forEach((c, i) => { const k = life <= 0 ? .02 : life > 5.6 ? 1 : clamp(i < g ? 1 : i > g ? 0 : (f - .12) / .68); c.scale.y = Math.max(.02, k); c.position.y = .012 + .08 * Math.max(.02, k); c.visible = life > 0 && k > .02; });
    kettle.updateMatrixWorld(true); spout.set(.455, .37, 0).applyMatrix4(kettleG.matrixWorld); stream.visible = !!pour; if (pour) { const y1 = 1.08; stream.position.set(gx + .0, (spout.y + y1) / 2, 0); stream.position.x = (spout.x + gx) / 2; A.set(gx, y1, 0).sub(spout); stream.scale.y = A.length(); stream.quaternion.setFromUnitVectors(up, A.normalize().negate()); }
    man.rotation.y = life > 0 ? .25 * lift : .1; hand.visible = arm.visible = man.visible; A.set(-.13, 1.32 + man.position.y, -.76); if (life > 0) B.set(-.03, .57, -.02).applyAxisAngle(new THREE.Vector3(0, 0, 1), kettleG.rotation.z).add(kettle.position); else B.set(.0, 1.08 + man.position.y, -.3); hand.position.copy(B); arm.position.copy(A).add(B).multiplyScalar(.5); arm.scale.y = A.distanceTo(B); arm.quaternion.setFromUnitVectors(up, B.clone().sub(A).normalize());
    puffs.forEach(p => { const [w, q, a] = p.userData, c = (t * .42 + q) % 1; if (w < 4) p.position.set(.1 + w * .27, 1.24 + c * .75, 0); else p.position.copy(kettle.position).add(new THREE.Vector3(.1, .4 + c * 1, 0)); p.position.x += .09 * Math.sin(c * 5 + a); const has = w < 4 ? (life > .25 + w * .9 + .7 ? 1 : 0) : 1; p.material.opacity = .34 * on * has * Math.sin(c * PI); p.scale.setScalar((w < 4 ? .16 : .26) + c * .42); });
    auto.position.x = st.autoX ?? (life > 0 ? ((life * 3.2) % 22) - 9 : -20); auto.visible = Math.abs(auto.position.x) < 9; auto.position.y = -.12 + .012 * Math.sin(t * 38); auto.wheels.forEach(w => { w.rotation.z = -auto.position.x / .17; });
    wet.visible = wetK > .02; wet.material.uniforms.k.value = ease(clamp(wetK)) * .85; wet.material.uniforms.t.value = t * 2;
    if (wet.visible) {
      const Y = -.11; cam.updateMatrixWorld(); mirror.copy(cam, false); mirror.position.y = 2 * Y - cam.position.y; const d = new THREE.Vector3(); cam.getWorldDirection(d); mirror.up.set(0, 1, 0); mirror.lookAt(mirror.position.x + d.x, mirror.position.y - d.y, mirror.position.z + d.z); mirror.updateMatrixWorld(); mirror.projectionMatrix.copy(cam.projectionMatrix); mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
      wet.material.uniforms.m.value.copy(clip).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse); const hide = [wet, ground, roadP, rain, ...rings], was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); const sh = gl.shadowMap.autoUpdate; gl.setRenderTarget(rt); gl.clear(); gl.render(scene, mirror); gl.setRenderTarget(null); gl.shadowMap.autoUpdate = sh; hide.forEach((o, i) => { o.visible = was[i]; });
    }
    gl.render(scene, cam);
  }
  return { scene, update, N, all: () => N };
}
