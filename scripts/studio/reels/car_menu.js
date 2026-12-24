// Carousel for ai.with.rajat: Chicha's menu, where every dish is an AI prompt.
import * as C from '../lib/cafe.js'; import * as D from '../lib/dishes.js';
const { THREE, W, H, x, E, V, box, at, grp, put, big, body, sheet, title, shade, foot, header, card, list, bubble, scene, TABLE: [TX, TY, TZ] } = C, TEAL = '5,40,38', GOLD = '#FFC94A';
const top = (dish, line) => { shade(350, 590, .97, TEAL); title(dish, 215, 160, GOLD, 940); put(x, line, W / 2, 352, 58, E.white, 940, p => body(p, 800)); }, ask = (t, o) => card(t, { tag: 'AI KU BOLO', col: '#1F7F7C', ...o });
const serve = (dish, k, mood, more) => scene({ mood, clear: true, pose: a => { const { chicha, bot, say, add } = a, d = add(dish, TX, TY + .005, TZ + .12); d.scale.setScalar(k); say(chicha, 1.1, .9); chicha.reach(1, V(.44, 1.22, .5)); chicha.userData.head.rotation.set(0, .22, .06); bot.reach(0, V(-.45, 1.55, .3)); more?.(a); } });
const ITEMS = [['CUTTING CHAI', 'Lambi baat, chhota matlab'], ['BUN MASKA', 'Sakht baat, naram lafz'], ['OSMANIA BISCUIT', 'Bada kaam, chhote tukde'], ['LUKHMI', 'Chhupi shartein dikhao'], ['DUM BIRYANI', 'Interview ki practice']];
const S = [
  () => { scene({ mood: 'happy', clear: true, clock: true, cam: [[.9, 2.2, 10.2], [.02, 1.9, 0]], pose: ({ chicha, bot, say, add }) => { say(chicha); chicha.userData.head.rotation.set(0, .25, .06); chicha.reach(1, V(.42, 1.6, .4)); bot.reach(0, V(-.5, 1.62, .25)); add(D.bunMaska(), TX - .3, TY, TZ + .15).scale.setScalar(.6); add(D.chaiGlass(), TX + .16, TY, TZ + .3).scale.setScalar(.75); add(D.biryani(), TX + .42, TY, TZ - .1).scale.setScalar(.62); } });
    shade(420, 690, .97, TEAL); foot(1080, .97); header('1/7'); title('CHICHA KA', 218, 120, E.white); title('AI MENU', 350, 172, GOLD); put(x, '5 dish, 5 kaam ke prompt', W / 2, 458, 58, '#FF9A76', 950, p => body(p, 800)); bubble('Kya loge|miyan?', 235, 592, 46, 330, 725); put(x, 'Swipe karo, order karo  →', W / 2, 1272, 58, E.white, 900, p => body(p, 800)); },
  () => { serve(D.chaiGlass(), 1.0, 'happy'); top('CUTTING CHAI', 'Lambi baat, chhota matlab'); header('2/7'); ask('Ye message [[3 line mein samjhao.]] Mereku kya karna hai?'); },
  () => { serve(D.bunMaska(), .92, 'ok'); top('BUN MASKA', 'Sakht baat, naram lafz'); header('3/7'); ask('Ye message [[izzat se dobara likho.]] Matlab mat badalna.'); },
  () => { serve(D.biscuits(), .98, 'happy'); top('OSMANIA BISCUIT', 'Bada kaam, chhote tukde'); header('4/7'); ask('Ghar shift karna hai. [[Chhote kaamon mein todo.]] Aaj kya karoon?'); },
  () => { serve(D.lukhmi(), .95, 'shock'); top('LUKHMI', 'Andar kya chhupa hai?'); header('5/7'); ask('Ye rent agreement padho. [[Mehengi shartein dikhao.]]', { note: 'Sign se pehle jaankaar ku dikhao' }); },
  () => { serve(D.biryani(), .74, 'think'); top('DUM BIRYANI', 'Interview ki practice'); header('6/7'); ask('Mera interview lo. [[Ek baar mein ek sawaal.]] Phir meri kami batao.'); },
  () => { scene({ mood: 'happy', clear: true, cam: [[.5, 2.2, 10.5], [.02, 3.4, 0]], pose: ({ chicha, bot, say, add }) => { say(chicha); chicha.reach(1, V(.44, 1.72, .35)); bot.reach(0, V(-.5, 1.62, .25)); add(D.bunMaska(), TX - .3, TY, TZ + .15).scale.setScalar(.6); add(D.chaiGlass(), TX + .16, TY, TZ + .3).scale.setScalar(.75); add(D.biryani(), TX + .42, TY, TZ - .1).scale.setScalar(.62); } }); shade(300, 1000, .97, TEAL); header('7/7'); title('PURA MENU', 200, 126, GOLD);
    list(ITEMS, { col: '#1F7F7C' });
    foot(1090, .97); foot(1160, .97); put(x, 'Kya order karoge? Number bolo', W / 2, 1276, 58, E.white, 960, p => body(p, 800)); },
];
export const stills = S.length, still = i => S[i](), draw = still, cues = [];
