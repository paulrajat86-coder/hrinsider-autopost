// Look check for the January Muse and widget scenes: node render.mjs janprops sheet 0 1 2 3 4 5
import * as K from '../lib/kit.js'; import * as M from '../lib/ember.js'; import * as U from '../lib/cafe2d.js'; import { iraniCafe } from '../chai/iranicafe.js'; import * as P from '../lib/janprops.js';
const { g2: x, W } = K, { E, put } = M, cafe = iraniCafe(), [TX, TY, TZ] = cafe.table, pair = P.rishta(cafe), dh = P.dhaniya(1.1), box = P.galla(), bag = P.jhola(); cafe.scene.add(dh, box, bag); dh.position.set(TX, TY, TZ + .2); box.position.set(TX, TY, TZ + .15); bag.position.set(TX, TY, TZ + .15);
export const cues = { ev: [], S: [] }, base = { talk: {}, bill: 0, hour: 8, rent: 1, look: -.1, night: .75, cups: 0, clear: 1 };
const SH = [
  [[.2, 2.05, 5.0], [.2, 1.62, .3], { talk: 1 }, 'SAMOSA LAUN?', { talk: { chicha: 1 } }], [[.5, 1.75, 2.9], [.5, 1.3, .5], { wed: 1, shy: 1 }, 'TIME PAKKA!', {}],
  [[.05, 2.05, 5.0], [.12, 1.62, .3], 0, 'DHANIYA MUFT!', { talk: { chicha: 1 } }, dh], [[.35, 2.35, 5.2], [.15, 1.6, .3], 0, 'KITNA? BAHUT!', {}, box], [[-.05, 2.0, 5.1], [.12, 1.6, .3], 0, 'MANDI JA RAA!', {}, bag]];
export function draw(t) {
  const s = SH[Math.min(SH.length - 1, Math.floor(t))]; K.camera.position.set(...s[0]); K.camera.up.set(0, 1, 0); K.camera.lookAt(...s[1]); pair(t, { on: !!s[2], ...(s[2] || {}) }); [dh, box, bag].forEach(o => { o.visible = o === s[5]; }); box.open(.8); cafe.update(t + 3, { ...base, ...s[4] }, K.camera, K.renderer);
  x.globalAlpha = 1; x.drawImage(K.renderer.domElement, 0, 0); M.bloom(.18); U.shade(760, .9); x.save(); x.translate(W / 2, 0); U.glowText(s[3], 370, 130, E.gold); x.restore(); U.handle();
}
