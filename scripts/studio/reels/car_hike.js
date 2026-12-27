// Carousel: a 9% hike in rupees a month, for five salaries. CTC x 9% / 12, before tax. One coin is Rs 500.
import * as K from '../lib/kit.js'; import * as R from '../lib/reel.js'; import { feed, put } from '../lib/feed.js';
const { C } = K, { txt, coins, inr, slab, write } = R, RATE = .09, CTC = [6, 8, 12, 20, 30], month = l => l * 1e5 * RATE / 12;
const card = (a, b, wd = 5.6) => slab(wd, 1.3, .3, C.white, (x, W, H) => { write(x, a, 50, H / 2 + 5, 78, '#6B6580', 'left'); write(x, b, W - 50, H / 2 + 5, 120, C.ink, 'right'); }, .2);
const stacks = (s, n, y) => { const per = 15, k = Math.ceil(n / per); for (let i = 0; i < k; i++) { const c = coins(Math.min(per, n - i * per), .62, .15); put(s, c, (i - (k - 1) / 2) * 1.55, y, .3); } };
const one = (l, bg) => ({ bg, big: `9% OF ₹${l} LAKH`, small: `${inr(l * 1e5 * RATE)} more a year, before tax. 1 coin = ₹500`, build(s) { put(s, card('CTC', `₹${l} LAKH`), 0, 2.5, 0, 0, .12, .02); put(s, txt('+' + inr(month(l)), 5.6, 1.6, C.yellow, C.ink, .4), 0, 1.05, .6, 0, 0, -.02); put(s, txt('A MONTH', 3, .7, C.ink, C.white, .15), 0, .05, .6); stacks(s, month(l) / 500, -2.85); } });
const f = feed([
  { bg: C.mint, big: 'SWIPE TO YOUR SALARY', small: 'Average hike projected for 2027. Source: Marsh, December 2026', build(s) { put(s, txt('9% HIKE', 6, 1.9, C.coral, C.ink, .5), 0, 2.45, .2, 0, .1); put(s, txt('HOW MUCH A MONTH?', 6, .9, C.ink, C.white, .15), 0, 1.05, .4); [5, 8, 12, 17, 23].forEach((n, i) => put(s, coins(n, .5, .13), (i - 2) * 1.22, -2.8, .2)); } },
  ...CTC.map((l, i) => one(l, [C.sky, C.pink, C.coral, C.lilac, C.mint][i])),
  { bg: C.yellow, big: 'SAVE THIS FOR APPRAISAL DAY', small: 'CTC x 9% / 12. Before tax. Actual hikes differ by company and role', build(s) { put(s, slab(5.9, 5.7, .35, C.white, (x, W, H) => { write(x, 'CTC', 70, 90, 70, '#6B6580', 'left'); write(x, '9% A MONTH', W - 70, 90, 70, '#6B6580', 'right'); CTC.forEach((l, i) => { const y = 235 + i * 185; x.fillStyle = [C.sky, C.pink, C.coral, C.lilac, C.mint][i]; x.beginPath(); x.roundRect(40, y - 78, W - 80, 156, 34); x.fill(); write(x, `₹${l} LAKH`, 85, y + 5, 92, C.ink, 'left'); write(x, inr(month(l)), W - 85, y + 5, 92, C.ink, 'right'); }); }, .3), 0, 0, 0, 0, .08); } },
]);
export const stills = f.stills, still = f.still;
