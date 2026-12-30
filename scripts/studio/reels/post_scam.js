// Single image: three things a real employer never needs, and the 1930 helpline.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import { feed, put } from '../lib/feed.js';
const { C } = K;
const f = feed([{ bg: C.sky, big: 'ALREADY SHARED IT? CALL 1930', small: 'National cybercrime helpline. Also cybercrime.gov.in and Sanchar Saathi', build(s) {
  put(s, R.txt('A REAL JOB', 5.4, 1.15, C.ink, C.white), 0, 2.85, .3); put(s, R.txt('NEVER ASKS FOR', 6, 1, C.coral), 0, 1.85, .4);
  [['DEBIT CARD', C.yellow], ['OTP', C.white], ['JOB FEE', C.pink]].forEach(([n, c], i) => { const y = .55 - i * 1.4; put(s, R.slab(5.7, 1.2, .35, c, (x, W, H) => R.write(x, n, 70, H / 2 + 5, 150, C.ink, 'left', 125, W - 330), .25), 0, y, 0, 0, .08); put(s, R.cross(.95), 2.1, y, .6); });
} }]);
export const stills = f.stills, still = f.still;
