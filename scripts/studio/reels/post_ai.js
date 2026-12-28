// Single image: nine in ten US employers think they turned away real people. Greenhouse, November 2026.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import { feed, put } from '../lib/feed.js';
const { C } = K, SK = ['#E8A878', '#C98752', '#8D5A3B', '#F0BE94'];
const f = feed([{ bg: C.coral, big: 'THEY REJECTED REAL PEOPLE AS AI', small: 'Source: Greenhouse, November 2026. US recruiters and hiring managers', build(s) {
  put(s, R.txt('9 IN 10', 6, 2, C.yellow, C.ink, .55), 0, 2.45, .3, 0, .1); put(s, R.txt('US EMPLOYERS THINK', 6, .8, C.white, C.ink, .2), 0, 1.05, .5);
  const r = put(s, R.robot(), 0, -.75, -.4, 0, .15); r.scale.setScalar(1.05); [-2.35, -1.2, 1.2, 2.35].forEach((x, i) => { const p = put(s, R.person([C.blue, C.yellow, C.mint, C.lilac][i], SK[i]), x, -2.15, .9, 0, -.12 * Math.sign(x)); p.scale.setScalar(1.05); put(s, R.cross(.62, C.ink), x, -2.2, 1.55); });
} }]);
export const stills = f.stills, still = f.still;
