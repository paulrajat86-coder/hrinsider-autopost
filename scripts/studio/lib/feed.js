// 4:5 feed images: one stage per slide, drawn once.
import * as K from './kit.js'; import * as R from './reel.js';
const { THREE, C } = K;
export function feed(slides) {
  return { stills: slides.length, still(n) {
    const { bg, dark, big, small, build, eye = [-2.2, 1.2], look = .1 } = slides[n], s = K.stage(bg), g = K.g2; build(s); R.cam(eye[0], eye[1], 16, 0, look); K.renderer.render(s, K.camera); g.drawImage(K.renderer.domElement, 0, 0);
    const many = slides.length > 1; K.brand(dark, bg === C.yellow, many); K.plate(big, small, many ? `${n + 1}/${slides.length}` : '', dark); } };
}
export const put = (s, o, ...p) => { R.at(o, ...p); s.add(o); return o; };
