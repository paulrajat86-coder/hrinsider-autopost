// "Aaj ki khabar" post for ai.with.rajat: one AI update, told in the cafe. Facts: Google India blog, 22 Dec 2026.
import * as C from '../lib/cafe.js'; import * as D from '../lib/dishes.js';
const { W, H, x, E, V, put, big, body, sheet, title, shade, header, scene, wrap, TABLE: [TX, TY, TZ] } = C;
// Logos: unaltered crops from Google's own announcement picture (blog.google, 22 Dec 2026), used only to name the apps in the news.
const logo = await Promise.all(['gemini', 'instamart', 'zepto', 'bigbasket'].map(async n => { const i = new Image(); i.src = `assets/logo_${n}.png`; await i.decode(); return i; }));
function logos(y) {
  const h = 88, cw = h * logo[1].width / logo[1].height, pill = 262, gap = 14, plus = 46; let X = (W - pill - plus - 3 * cw - 2 * gap) / 2;
  x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 20; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X, y, pill, h, 19); x.fill(); x.shadowBlur = 0; x.drawImage(logo[0], X + 10, y + 8, 72, 72); put(x, 'Gemini', X + 88, y + h / 2, 42, '#1D1512', 164, p => body(p, 700), 'left'); X += pill;
  put(x, '+', X + plus / 2, y + h / 2 - 2, 50, E.white); X += plus; x.shadowBlur = 20; logo.slice(1).forEach(i => { x.drawImage(i, X, y, cw, h); X += cw + gap; }); x.restore();
}
export const stills = 1, cues = []; export function still() {
  scene({ mood: 'happy', clear: true, cam: [[.4, 2.1, 7.9], [.0, 1.41, 0]], pose: ({ chicha, bot, say, add }) => { say(chicha, 1.2, 1.1); chicha.userData.head.rotation.set(0, .28, .08); chicha.reach(1, V(.42, 1.15, .5)); add(D.groceries(), TX + .43, TY, TZ + .08).scale.setScalar(.62); bot.position.x = .3; bot.reach(0, V(-.45, 1.75, .3)); bot.reach(1, V(.44, 1.45, .4)); } });
  shade(370, 600); header(); x.font = big(27, 800); const l = x.measureText('AAJ KI KHABAR').width; x.fillStyle = '#E5261A'; x.beginPath(); x.roundRect(W - 64 - l - 44, 55, l + 44, 60, 14); x.fill(); put(x, 'AAJ KI KHABAR', W - 64 - l / 2 - 22, 86, 27);
  title('CART AI BHAREGA', 200, 100, E.white); title('PAISE TUM', 318, 142); logos(398);
  const w = 936, h = 474, X = 72, Y = 834; x.save(); x.translate(W / 2, Y + h / 2); x.rotate(.01); x.translate(-W / 2, -Y - h / 2); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 44; x.fillStyle = '#F3ECDD'; x.fillRect(X, Y, w, h); x.shadowBlur = 0; put(x, 'CHICHA TIMES', X + 50, Y + 52, 42, '#1D1512', 500, p => big(p, 900), 'left'); put(x, '22 Dec 2026', X + w - 50, Y + 52, 31, '#6A5C4C', 300, p => body(p, 700), 'right'); x.fillStyle = '#1D1512'; x.fillRect(X + 50, Y + 88, w - 100, 5); x.fillRect(X + 50, Y + 98, w - 100, 2);
  let y = Y + 142; ['Gemini app mein English mein likho:', '#@bigbasket Add everything for biryani for 6 people', 'Cart ban jayega. Check karo, phir payment usi app mein karo.'].forEach(s => { const q = s[0] === '#', L = wrap(q ? s.slice(1) : s, 39, w - (q ? 150 : 100)); if (q) { x.fillStyle = '#FFD27A'; x.beginPath(); x.roundRect(X + 50, y - 32, w - 100, L.length * 54 + 12, 14); x.fill(); } L.forEach(t => { put(x, t, X + (q ? 74 : 50), y, 39, '#1D1512', 1e9, p => body(p, q ? 800 : 700), 'left'); y += 54; }); y += q ? 18 : 6; });
  put(x, 'Source: Google India blog. Dheere dheere sab ku mil raha. Ye khabar hai, ad nahi.', X + 50, Y + h - 34, 28, '#6A5C4C', w - 100, p => body(p, 700), 'left'); x.restore();
}
export const draw = still;
