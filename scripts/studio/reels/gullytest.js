// The clips shown to the AI: plain video, no words, no score. Clip n fills seconds n * DUR to (n + 1) * DUR
import { iraniCafe } from '../chai/iranicafe.js'; import { gully, CLIPS, DUR } from '../lib/gully.js';
const G = gully(iraniCafe()); export const cues = [];
export const draw = t => { const i = Math.min(CLIPS.length - 1, Math.floor(t / DUR + 1e-6)); G.draw(t - i * DUR, CLIPS[i]); };
