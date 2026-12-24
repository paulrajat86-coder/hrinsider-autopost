// Single post for ai.with.rajat: ordered a phone, got a brinjal. AI writes the complaint.
import * as C from '../lib/cafe.js';
const { THREE, W, H, x, E, V, at, grp, mesh, box, put, body, sheet, title, shade, header, bill, scene, TABLE: [TX, TY, TZ] } = C, PI = Math.PI;
function baigan() {
  const p = [[0, 0], [.13, .015], [.2, .08], [.225, .18], [.2, .3], [.15, .42], [.115, .54], [.1, .6], [0, .61]].map(q => new THREE.Vector2(...q)), g = new THREE.LatheGeometry(new THREE.SplineCurve(p.slice(1, 8)).getPoints(30).concat([p[8]]), 40); g.computeVertexNormals();
  const b = mesh(g, '#4B1A66', { roughness: .16 }), leaf = i => at(mesh(new THREE.ConeGeometry(.055, .2, 8), '#4E9A3A'), Math.cos(i * PI / 3) * .095, .54, Math.sin(i * PI / 3) * .095, Math.sin(i * PI / 3) * -.3 + PI, 0, Math.cos(i * PI / 3) * -.3);
  return grp(b, at(mesh(new THREE.SphereGeometry(.118, 24, 12, 0, PI * 2, 0, PI / 2), '#4E9A3A'), 0, .565, 0), ...[0, 1, 2, 3, 4, 5].map(leaf), at(mesh(new THREE.CylinderGeometry(.03, .04, .18, 12), '#6BB04E'), .01, .73, 0, 0, 0, -.2));
}
export const stills = 1, cues = []; export function still() {
  scene({ guest: 'you', clear: true, cam: [[.4, 2.1, 7.3], [.06, 1.4, 0]], pose: ({ chicha, bot, say, add }) => {
    say(chicha, 1.3, 1.5); chicha.userData.head.rotation.set(-.2, .3, .12); chicha.reach(1, V(.52, 1.35, .42)); say(bot, 1.0, 1.7); bot.position.set(-.06, .1, 0); bot.userData.head.rotation.set(.12, .1, 0); bot.reach(0, V(-.3, 1.84, .1)); bot.reach(1, V(.3, 1.84, .1));
    const c = '#C99255', w = .78, h = .32, d = .5, z = TZ + .08; add(grp(at(box(w, .03, d, c, .01), 0, .015, 0), at(box(w, h, .03, c, .01), 0, h / 2, d / 2), at(box(w, h, .03, c, .01), 0, h / 2, -d / 2), at(box(.03, h, d, c, .01), -w / 2, h / 2, 0), at(box(.03, h, d, c, .01), w / 2, h / 2, 0), at(box(.3, .02, d, '#D8A468', .008), w / 2 + .12, h - .05, 0, 0, 0, -.45), at(box(.3, .02, d, '#D8A468', .008), -w / 2 - .12, h - .05, 0, 0, 0, .45), at(sheet(.62, .22, (k, a, b) => { k.fillStyle = '#FFFDF6'; k.fillRect(0, 0, a, b); put(k, 'NEW PHONE', a / 2, b / 2, 60, '#1D1512', a - 24); }), 0, .16, d / 2 + .02)), TX + .2, TY + .01, z).scale.setScalar(.82);
    add(baigan(), TX + .24, TY + .06, z, .05, 0, -.42).scale.setScalar(.92);
  } });
  shade(380, 540); header(); title('PHONE MANGAYA', 200, 100, E.white); title('BAIGAN AAYA', 315, 130); put(x, 'Gussa tumhara, English AI ki', W / 2, 412, 46, '#FFC46B', 940, p => body(p, 800));
  bill({ px: 41, no: '1 PROMPT', text: 'Phone mangaya, baigan aaya! Company ku English mein complaint likho. [[Gussa nakko, seedhi baat.]] Paisa wapas chahiye. [[Order number, date, jo bhi chahiye, pehle mereku poocho.]]' });
}
export const draw = still;
