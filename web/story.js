// Shot plan for «Алмазная афера 1871» — timed to voice.mp3 (117.47 s, 30 fps).
// Sets are switched per shot so no actor can ever cross a wall of another set.
import { CAPS } from './captions.js';
import { drawCast, blinkAt } from './toon.js';

export const FPS = 30, TOTAL = 3524;
export const SHOTS = [
  { id: 'hook',         a: 0,    b: 187,  set: 'desert',  light: 'day' },
  { id: 'jewel_proof',  a: 188,  b: 305,  set: 'jeweler', light: 'warm' },
  { id: 'sf_street',    a: 306,  b: 501,  set: 'street',  light: 'day' },
  { id: 'duo',          a: 503,  b: 608,  set: 'street',  light: 'day' },
  { id: 'vault',        a: 610,  b: 746,  set: 'bank',    light: 'warm' },
  { id: 'sack',         a: 748,  b: 901,  set: 'bank',    light: 'warm' },
  { id: 'shrug',        a: 902,  b: 957,  set: 'bank',    light: 'warm' },
  { id: 'whispers',     a: 958,  b: 1080, set: 'bank',    light: 'warm' },
  { id: 'laugh_desert', a: 1081, b: 1176, set: 'bank',    light: 'warm' },
  { id: 'laugh_garden', a: 1177, b: 1250, set: 'bank',    light: 'warm' },
  { id: 'week_later',   a: 1251, b: 1316, set: 'bank',    light: 'warm' },
  { id: 'spill',        a: 1318, b: 1423, set: 'bank',    light: 'warm' },
  { id: 'to_jeweler',   a: 1425, b: 1579, set: 'jeweler', light: 'warm' },
  { id: 'genuine',      a: 1580, b: 1633, set: 'jeweler', light: 'warm' },
  { id: 'news',         a: 1634, b: 1705, set: 'street',  light: 'day' },
  { id: 'negotiate',    a: 1707, b: 1856, set: 'hall',    light: 'warm' },
  { id: 'ny_valuation', a: 1857, b: 2012, set: 'jeweler', light: 'warm' },
  { id: 'london_cost',  a: 2013, b: 2112, set: 'jeweler', light: 'cool' },
  { id: 'refuse',       a: 2113, b: 2226, set: 'hall',    light: 'dusk' },
  { id: 'waiting',      a: 2227, b: 2301, set: 'hall',    light: 'dusk' },
  { id: 'wallet_find',  a: 2308, b: 2400, set: 'street',  light: 'day' },
  { id: 'wallet_bid',   a: 2401, b: 2554, set: 'street',  light: 'gold' },
  { id: 'company',      a: 2555, b: 2679, set: 'hall',    light: 'warm' },
  { id: 'payday',       a: 2680, b: 2838, set: 'bank',    light: 'warm' },
  { id: 'kentucky',     a: 2839, b: 2884, set: 'desert',  light: 'gold' },
  { id: 'geologist',    a: 2885, b: 3049, set: 'desert',  light: 'day' },
  { id: 'knife_cracks', a: 3050, b: 3170, set: 'desert',  light: 'day' },
  { id: 'cut_gem',      a: 3172, b: 3234, set: 'desert',  light: 'day' },
  { id: 'not_nature',   a: 3235, b: 3311, set: 'desert',  light: 'gold' },
  { id: 'final_table',  a: 3312, b: 3429, set: 'final',   light: 'dusk' },
  { id: 'final_pull',   a: 3430, b: 3523, set: 'final',   light: 'dusk' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights ----------
export const LIGHTS = {
  day:  { az: 38,  el: 50, sky: '#dfedf6', ground: '#cbb084', hemi: 1.25, sun: '#fff4dc', sunI: 2.45,
          fog: '#e0edf3', fogNear: 30, fogFar: 155, skyTop: '#4e94d2', skyHor: '#d4e8f2', sat: 1.08,
          vig: 0.14, shadowExt: 11, lampI: 1.0 },
  warm: { az: 50,  el: 38, sky: '#f3e0c6', ground: '#b49268', hemi: 1.10, sun: '#ffdfad', sunI: 2.5,
          fog: '#eedcc0', fogNear: 24, fogFar: 130, skyTop: '#5b8cc0', skyHor: '#efd2a9', sat: 1.12,
          gain: '#fff3e4', vig: 0.18, shadowExt: 10, lampI: 1.9 },
  cool: { az: 120, el: 42, sky: '#d5e4ef', ground: '#9ba5ab', hemi: 1.05, sun: '#e6f1ff', sunI: 2.1,
          fog: '#d7e2eb', fogNear: 24, fogFar: 130, skyTop: '#41678f', skyHor: '#c7d9e8', sat: 1.04,
          vig: 0.19, shadowExt: 10, lampI: 1.4 },
  gold: { az: 68,  el: 22, sky: '#f7d8a8', ground: '#b07d55', hemi: 1.05, sun: '#ffc47e', sunI: 2.7,
          fog: '#f0c99b', fogNear: 25, fogFar: 130, skyTop: '#5f78a8', skyHor: '#f5b984', sat: 1.14,
          gain: '#fff0db', vig: 0.20, shadowExt: 11, lampI: 1.6 },
  dusk: { az: 72,  el: 16, sky: '#a5a8c8', ground: '#7a625c', hemi: 0.90, sun: '#ffb478', sunI: 2.1,
          fog: '#cfb09c', fogNear: 22, fogFar: 115, skyTop: '#394674', skyHor: '#e2a07a', sat: 1.10,
          gain: '#f7e3d0', lift: '#0b0710', vig: 0.25, shadowExt: 10, lampI: 2.6 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// All interior cameras stay inside room bounds; distances to characters >= 3.2 m
// except the two motivated reaction close-ups (genuine / cut_gem), where the hero
// object or face is the sole subject and no object is blocked.
const CAMS = {
  // Desert hook: two prospectors + giant check + empty "mine" hole + sign
  hook: [
    { f: 0,   pos: [2.2, 2.70, 7.80], look: [-0.15, 1.20, 0.10], fov: 54, roll: -2 },
    { f: 85,  pos: [0.8, 2.20, 6.90], look: [-0.15, 1.15, -0.25], fov: 52, roll: 1 },
    { f: 140, pos: [-0.7, 1.85, 6.10], look: [0.10, 1.05, -0.45], fov: 50, roll: -1 },
    { f: 187, pos: [-1.4, 1.60, 5.45], look: [0.30, 0.95, -0.60], fov: 48, roll: 2 },
  ],
  // Jeweler confirms the stones
  jewel_proof: [
    { f: 188, pos: [2.35, 2.15, 2.80], look: [-0.10, 1.25, -0.80], fov: 54, roll: -2 },
    { f: 245, pos: [1.45, 1.95, 2.60], look: [-0.15, 1.20, -0.85], fov: 52, roll: 1 },
    { f: 305, pos: [0.75, 1.80, 2.50], look: [-0.20, 1.15, -0.90], fov: 50, roll: -1 },
  ],
  // 1871 San Francisco street, duo walks toward bank
  sf_street: [
    { f: 306, pos: [-2.4, 2.55, 8.60], look: [0.20, 1.55, 0.60], fov: 54, roll: -2 },
    { f: 380, pos: [-0.9, 2.35, 7.70], look: [0.20, 1.50, 0.20], fov: 52, roll: 1 },
    { f: 450, pos: [0.8, 2.20, 7.10], look: [0.30, 1.50, -0.15], fov: 50, roll: -1 },
    { f: 501, pos: [2.0, 2.05, 6.60], look: [0.40, 1.50, -0.35], fov: 48, roll: 2 },
  ],
  duo: [
    { f: 503, pos: [-0.6, 2.10, 6.40], look: [0.10, 1.45, 1.15], fov: 48, roll: 2 },
    { f: 555, pos: [0.3, 2.00, 6.10], look: [0.05, 1.45, 1.15], fov: 46, roll: -1 },
    { f: 608, pos: [1.2, 1.95, 5.85], look: [0.00, 1.45, 1.15], fov: 46, roll: 1 },
  ],
  // Bank vault and sack handover
  vault: [
    { f: 610, pos: [-2.4, 2.55, 3.25], look: [1.60, 1.40, -2.00], fov: 54, roll: -2 },
    { f: 665, pos: [-1.4, 2.40, 3.20], look: [1.20, 1.35, -1.50], fov: 52, roll: 1 },
    { f: 715, pos: [-0.3, 2.30, 3.15], look: [0.60, 1.25, -1.10], fov: 50, roll: -1 },
    { f: 746, pos: [0.5, 2.20, 3.05], look: [0.20, 1.10, -0.90], fov: 48, roll: 2 },
  ],
  // Insert: burlap sack with rough diamonds on the table
  sack: [
    { f: 748, pos: [0.55, 1.85, 1.20], look: [0.00, 0.98, -0.95], fov: 44, roll: -2 },
    { f: 820, pos: [0.10, 1.62, 0.85], look: [0.00, 0.98, -0.95], fov: 40, roll: 1 },
    { f: 901, pos: [-0.35, 1.48, 0.65], look: [-0.10, 0.98, -0.95], fov: 38, roll: 2 },
  ],
  shrug: [
    { f: 902, pos: [-1.8, 2.25, 3.15], look: [0.40, 1.45, -0.35], fov: 52, roll: 2 },
    { f: 930, pos: [-0.7, 2.15, 3.15], look: [0.40, 1.42, -0.35], fov: 50, roll: -1 },
    { f: 957, pos: [0.3, 2.05, 3.10], look: [0.35, 1.40, -0.35], fov: 50, roll: 1 },
  ],
  whispers: [
    { f: 958, pos: [2.8, 2.10, 3.15], look: [-0.85, 1.42, -0.40], fov: 52, roll: -3 },
    { f: 1015, pos: [1.3, 1.95, 3.15], look: [-0.85, 1.40, -0.40], fov: 50, roll: 1 },
    { f: 1080, pos: [-0.5, 2.05, 3.15], look: [-0.80, 1.40, -0.45], fov: 50, roll: 3 },
  ],
  laugh_desert: [
    { f: 1081, pos: [-2.4, 2.35, 3.25], look: [0.60, 1.38, -0.55], fov: 52, roll: 2 },
    { f: 1130, pos: [-1.0, 2.25, 3.20], look: [0.55, 1.38, -0.55], fov: 50, roll: -1 },
    { f: 1176, pos: [0.2, 2.15, 3.15], look: [0.50, 1.35, -0.55], fov: 48, roll: 2 },
  ],
  laugh_garden: [
    { f: 1177, pos: [1.8, 2.20, 3.10], look: [-0.55, 1.40, -0.55], fov: 52, roll: -3 },
    { f: 1215, pos: [0.6, 2.10, 3.05], look: [-0.55, 1.38, -0.55], fov: 50, roll: 2 },
    { f: 1250, pos: [-0.5, 2.05, 3.05], look: [-0.50, 1.35, -0.55], fov: 50, roll: 1 },
  ],
  week_later: [
    { f: 1251, pos: [-0.55, 1.95, 1.55], look: [0.00, 0.98, -0.95], fov: 46, roll: -2, cut: true },
    { f: 1290, pos: [0.00, 1.72, 1.20], look: [0.00, 0.98, -0.95], fov: 42, roll: 1 },
    { f: 1316, pos: [0.45, 1.55, 0.95], look: [0.00, 0.98, -0.95], fov: 40, roll: 2 },
  ],
  spill: [
    { f: 1318, pos: [-1.15, 2.05, 1.35], look: [0.05, 0.96, -0.90], fov: 46, roll: -3, cut: true },
    { f: 1365, pos: [-0.20, 1.72, 0.85], look: [0.05, 0.96, -0.90], fov: 42, roll: 2 },
    { f: 1400, pos: [0.75, 1.52, 0.55], look: [0.05, 0.95, -0.90], fov: 39, roll: -2 },
    { f: 1423, pos: [1.10, 1.42, 0.40], look: [0.05, 0.95, -0.90], fov: 37, roll: 1 },
  ],
  to_jeweler: [
    { f: 1425, pos: [2.45, 2.35, 2.85], look: [-0.20, 1.35, -0.85], fov: 52, roll: -2 },
    { f: 1500, pos: [1.35, 2.25, 2.85], look: [-0.15, 1.30, -0.85], fov: 50, roll: 1 },
    { f: 1579, pos: [0.15, 2.15, 2.85], look: [-0.10, 1.28, -0.85], fov: 48, roll: -1 },
  ],
  genuine: [
    { f: 1580, pos: [0.55, 2.20, 2.85], look: [-0.10, 1.45, -0.85], fov: 48, roll: 2 },
    { f: 1608, pos: [0.25, 2.10, 2.75], look: [-0.10, 1.45, -0.85], fov: 46, roll: -1 },
    { f: 1633, pos: [-0.10, 2.00, 2.70], look: [-0.10, 1.42, -0.85], fov: 44, roll: 1 },
  ],
  news: [
    { f: 1634, pos: [-2.6, 2.70, 8.40], look: [0.20, 1.55, 1.10], fov: 56, roll: -3 },
    { f: 1670, pos: [-0.8, 2.45, 7.60], look: [0.30, 1.50, 1.00], fov: 54, roll: 2 },
    { f: 1705, pos: [1.1, 2.25, 7.00], look: [0.35, 1.50, 0.90], fov: 52, roll: -1 },
  ],
  negotiate: [
    { f: 1707, pos: [-3.2, 2.35, 3.75], look: [0.20, 1.35, -0.80], fov: 54, roll: -2 },
    { f: 1775, pos: [-1.2, 2.20, 3.70], look: [0.20, 1.32, -0.80], fov: 52, roll: 1 },
    { f: 1856, pos: [1.2, 2.10, 3.70], look: [0.20, 1.30, -0.80], fov: 50, roll: -1 },
  ],
  ny_valuation: [
    { f: 1857, pos: [1.85, 2.10, 2.80], look: [-0.15, 1.15, -0.85], fov: 52, roll: 2 },
    { f: 1930, pos: [0.70, 1.80, 1.70], look: [-0.10, 1.02, -0.90], fov: 46, roll: -1 },
    { f: 2012, pos: [-0.20, 1.55, 1.10], look: [-0.10, 0.98, -0.90], fov: 42, roll: 1 },
  ],
  london_cost: [
    { f: 2013, pos: [-0.30, 1.55, 1.15], look: [0.00, 0.98, -0.90], fov: 42, roll: -2, cut: true },
    { f: 2060, pos: [0.15, 1.45, 0.80], look: [0.00, 0.97, -0.90], fov: 38, roll: 2 },
    { f: 2112, pos: [0.55, 1.65, 1.50], look: [0.00, 1.05, -0.90], fov: 45, roll: -1 },
  ],
  refuse: [
    { f: 2113, pos: [-2.8, 2.30, 3.75], look: [0.25, 1.42, -0.70], fov: 52, roll: -2 },
    { f: 2170, pos: [-1.0, 2.20, 3.70], look: [0.20, 1.40, -0.70], fov: 50, roll: 1 },
    { f: 2226, pos: [0.8, 2.10, 3.70], look: [0.15, 1.38, -0.70], fov: 50, roll: -1 },
  ],
  waiting: [
    { f: 2227, pos: [2.6, 2.55, 3.85], look: [-0.1, 1.65, -2.20], fov: 52, roll: 2 },
    { f: 2265, pos: [1.5, 2.45, 3.85], look: [-0.1, 1.70, -2.40], fov: 48, roll: -1 },
    { f: 2301, pos: [-0.2, 2.35, 3.80], look: [0.0, 1.45, -0.90], fov: 50, roll: 1 },
  ],
  wallet_find: [
    { f: 2308, pos: [-1.8, 2.40, 7.80], look: [0.10, 1.30, 1.30], fov: 54, roll: -2 },
    { f: 2355, pos: [-0.4, 2.15, 6.90], look: [0.10, 1.10, 1.30], fov: 52, roll: 1 },
    { f: 2400, pos: [0.7, 2.00, 6.30], look: [0.10, 1.15, 1.20], fov: 50, roll: -1 },
  ],
  wallet_bid: [
    { f: 2401, pos: [1.6, 2.35, 7.40], look: [-0.10, 1.35, 1.20], fov: 54, roll: 2 },
    { f: 2470, pos: [0.4, 2.20, 6.90], look: [-0.10, 1.35, 1.20], fov: 52, roll: -2 },
    { f: 2554, pos: [-1.0, 2.10, 6.50], look: [-0.10, 1.35, 1.20], fov: 50, roll: 2 },
  ],
  company: [
    { f: 2555, pos: [0.15, 2.20, 2.35], look: [0.00, 1.00, -0.85], fov: 48, roll: -2 },
    { f: 2620, pos: [-0.55, 2.00, 2.15], look: [0.00, 1.00, -0.85], fov: 45, roll: 1 },
    { f: 2679, pos: [0.60, 1.85, 1.95], look: [0.00, 1.00, -0.85], fov: 44, roll: -1 },
  ],
  payday: [
    { f: 2680, pos: [-2.2, 2.35, 3.20], look: [0.25, 1.35, -0.60], fov: 52, roll: 2 },
    { f: 2740, pos: [-0.8, 2.25, 3.20], look: [0.20, 1.30, -0.60], fov: 50, roll: -1 },
    { f: 2790, pos: [0.45, 2.15, 3.15], look: [0.15, 1.10, -0.80], fov: 48, roll: 1, cut: true },
    { f: 2838, pos: [0.75, 1.65, 1.55], look: [0.05, 0.98, -0.90], fov: 42, roll: -2 },
  ],
  kentucky: [
    { f: 2839, pos: [-2.4, 2.55, 8.00], look: [1.30, 1.30, 1.10], fov: 54, roll: -2 },
    { f: 2865, pos: [-0.8, 2.30, 7.20], look: [1.80, 1.25, 1.10], fov: 52, roll: 1 },
    { f: 2884, pos: [0.8, 2.10, 6.50], look: [2.30, 1.20, 1.10], fov: 50, roll: -1 },
  ],
  geologist: [
    { f: 2885, pos: [-2.8, 2.50, 7.80], look: [0.30, 1.25, 0.20], fov: 54, roll: -2 },
    { f: 2960, pos: [-1.0, 2.20, 6.80], look: [0.30, 1.10, -0.30], fov: 52, roll: 1 },
    { f: 3049, pos: [0.5, 1.95, 5.80], look: [0.20, 0.90, -0.60], fov: 50, roll: -1 },
  ],
  knife_cracks: [
    { f: 3050, pos: [0.45, 1.55, 1.25], look: [0.00, 0.45, -0.75], fov: 44, roll: -2, cut: true },
    { f: 3110, pos: [0.00, 1.30, 0.65], look: [0.00, 0.42, -0.75], fov: 40, roll: 1 },
    { f: 3170, pos: [-0.40, 1.15, 0.25], look: [0.00, 0.42, -0.75], fov: 37, roll: 2 },
  ],
  cut_gem: [
    { f: 3172, pos: [-0.30, 1.05, 0.15], look: [0.00, 0.42, -0.75], fov: 36, roll: -2, cut: true },
    { f: 3203, pos: [0.00, 0.90, -0.10], look: [0.00, 0.42, -0.75], fov: 34, roll: 1 },
    { f: 3234, pos: [0.25, 1.05, 0.20], look: [0.00, 0.42, -0.75], fov: 36, roll: -1 },
  ],
  not_nature: [
    { f: 3235, pos: [-1.6, 2.25, 6.20], look: [0.20, 1.35, 0.30], fov: 50, roll: 2, cut: true },
    { f: 3275, pos: [-0.4, 2.10, 5.80], look: [0.20, 1.40, 0.30], fov: 48, roll: -1 },
    { f: 3311, pos: [0.7, 2.00, 5.40], look: [0.20, 1.40, 0.30], fov: 46, roll: 1 },
  ],
  final_table: [
    { f: 3312, pos: [0.30, 1.65, 0.95], look: [0.00, 0.98, -0.90], fov: 42, roll: -2, cut: true },
    { f: 3370, pos: [-0.15, 1.48, 0.55], look: [0.00, 0.98, -0.90], fov: 39, roll: 1 },
    { f: 3429, pos: [-0.45, 1.38, 0.35], look: [0.00, 0.98, -0.90], fov: 37, roll: -1 },
  ],
  final_pull: [
    { f: 3430, pos: [0.25, 1.75, 1.50], look: [0.00, 1.05, -1.10], fov: 46, roll: 1 },
    { f: 3480, pos: [1.10, 2.15, 2.55], look: [0.00, 1.20, -1.40], fov: 50, roll: -1 },
    { f: 3523, pos: [2.15, 2.55, 3.10], look: [0.00, 1.30, -1.60], fov: 54, roll: 0 },
  ],
};

export const camBaseAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  let c;
  if (f <= K[0].f) c = { ...K[0], pos: [...K[0].pos], look: [...K[0].look] };
  else if (f >= K[K.length - 1].f) { const z = K[K.length - 1]; c = { ...z, pos: [...z.pos], look: [...z.look] }; }
  else {
    let i0 = 0;
    for (let i = 0; i < K.length; i++) if (K[i].cut && K[i].f <= f) i0 = i;
    for (let i = i0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
      const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];
      c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    }
  }
  c.pos[0] += Math.sin(f * 0.075) * 0.018;
  c.pos[1] += Math.cos(f * 0.062) * 0.012;
  c.roll = (c.roll || 0) + Math.sin(f * 0.05) * 0.35;
  const kicks = [{ f: 1251, a: 0.025 }, { f: 1318, a: 0.03 }, { f: 3172, a: 0.025 }];
  for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 6) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 6); c.roll = (c.roll || 0) + s * 10; } }
  c.flash = (f >= 1251 && f < 1255) ? (1 - (f - 1251) / 4) * 0.65 : 0;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'sack': case 'week_later': case 'spill':
    case 'ny_valuation': case 'london_cost': case 'company':
    case 'final_table': case 'final_pull': case 'payday':
      return { focus: dist(C.pos, [0, 0.98, -0.90]), cinf: 4 };
    case 'knife_cracks': case 'cut_gem':
      return { focus: dist(C.pos, [0, 0.42, -0.75]), cinf: 5 };
    case 'hook': return { focus: dist(C.pos, [0.1, 1.10, -0.30]), cinf: 3.5 };
    case 'duo': case 'news': case 'wallet_find': case 'wallet_bid': case 'kentucky':
      return { focus: dist(C.pos, [0, 1.35, 1.10]), cinf: 3 };
    default: return { focus: dist(C.pos, [0, 1.35, -0.55]), cinf: 2.5 };
  }
};

// ---------- world state ----------
export const worldAt = (f) => ({
  set: shotAt(f).set,
  vaultOpen: smooth(ramp(f, 610, 675)),
  sackOpen: smooth(ramp(f, 1251, 1305)),
  gemSpill: smooth(ramp(f, 1318, 1390)),
  checkShown: smooth(ramp(f, 100, 165)) * (1 - smooth(ramp(f, 188, 200))),
  stamp: smooth(ramp(f, 1600, 1620)),
  priceNY: f >= 1857 && f < 2013,
  priceLondon: f >= 2013 && f < 2113,
  clockSpin: f >= 2227 && f < 2301 ? (f - 2227) * 0.18 : 0,
  companyCharter: f >= 2555 && f < 2680,
  payCheck: f >= 2680 && f < 2839,
  wagonGo: smooth(ramp(f, 2839, 2884)),
  bidStack: smooth(ramp(f, 2405, 2545)),
  gemKnife: f >= 3050 && f < 3312,
  finalStill: f >= 3312,
  lampI: lightFor(shotAt(f)).lampI,
});

// ---------- captions ----------
export const captionAt = (f) => {
  const c = CAPS.find((g) => f >= g.start && f < g.end);
  return c ? c.text : '';
};

// ---------- actors ----------
// SET_BOUNDS enforce that no actor can ever intersect a wall of its current set.
// Actor footprints stay outside every solid prop and room wall (see check_collisions.mjs).
export const SET_BOUNDS = {
  desert: { x: [-3.8, 3.8], z: [0.85, 3.0] },
  street: { x: [-3.5, 3.5], z: [0.80, 2.65] },
  bank:   { x: [-3.0, 3.0], z: [0.05, 2.1] },
  jeweler:{ x: [-2.6, 2.6], z: [0.05, 1.7] },
  hall:   { x: [-3.6, 3.6], z: [-2.15, 2.2] },
  final:  { x: [-3.0, 3.0], z: [0.05, 2.1] },
};

// ---------- collision contract (single source of truth for authoring check & render log) ----------
// Doodle cards are 900x1000 design space on CM*0.9 x CM planes; inked arms reach ±0.89*s world units.
// Footprints use that real inked width, not the torso width, so arms never clip into other actors or props.
export const CARD_HW = 0.89, CARD_HZ = 0.14;
export const COL_CHAIRS = [-2.2, -0.8, 0.8, 2.2];
const BOX = (x0, x1, z0, z1, name) => ({ x0, x1, z0, z1, name });
export const PROP_BOXES = {
  bank: [
    BOX(-1.73, 1.73, -1.53, -0.27, 'стол'),
    BOX(-4.55, -2.95, -2.06, -1.44, 'шкаф'),
    BOX(4.05, 4.45, -2.47, -0.73, 'стеллаж'),
    BOX(-4.25, -3.55, 2.30, 3.00, 'растение'),
    BOX(3.60, 4.30, 2.40, 3.10, 'растение'),
  ],
  final: [],
  jeweler: [
    BOX(-1.53, 1.53, -1.46, -0.34, 'верстак'),
    BOX(-3.46, -1.94, -3.12, -2.68, 'витрина'),
    BOX(1.94, 3.46, -3.12, -2.68, 'витрина'),
    BOX(-3.75, -3.05, 1.90, 2.60, 'растение'),
  ],
  hall: [
    BOX(-2.34, 2.34, -1.64, 0.04, 'стол'),
    BOX(-0.52, 0.52, -4.16, -3.90, 'часы'),
  ],
  street: [
    BOX(-3.60, 3.60, -2.55, -1.30, 'фасад банка'),
    BOX(-1.60, 1.60, -1.52, -0.65, 'ступени'),
    ...[-2.85, -1.20, 1.20, 2.85].map((x) => BOX(x - 0.25, x + 0.25, -1.50, -1.00, 'колонна')),
    BOX(-8.75, -4.05, 0.45, 0.65, 'фасад магазина'),
    BOX(4.05, 8.75, 0.45, 0.65, 'фасад магазина'),
    BOX(0.01, 0.29, 1.85, 2.05, 'кошелёк'),
  ],
  desert: [
    BOX(-1.16, 1.16, -1.57, 0.07, 'камень'),
    BOX(0.24, 1.00, -1.73, -0.97, 'яма'),
    BOX(-1.94, -1.76, -1.84, -1.66, 'вывеска'),
  ],
};
export const collidersAt = (T) => {
  const cols = [...(PROP_BOXES[T.set] || [])];
  if (T.set === 'bank') cols.push(T.vaultOpen > 0.15
    ? BOX(0.35, 2.25, -3.30, -1.45, 'дверь сейфа')
    : BOX(1.45, 3.65, -3.55, -3.20, 'дверь сейфа'));
  if (T.set === 'hall') for (const x of COL_CHAIRS) cols.push(BOX(x - 0.26, x + 0.26, -2.22, -1.68, 'стул'));
  if (T.set === 'desert') {
    const wx = 1.2 + (T.wagonGo || 0) * 5.2;
    cols.push(BOX(wx - 1.25, wx + 1.25, 1.15, 2.55, 'карета'));
  }
  return cols;
};
export const actorBox = (a) => {
  const hw = CARD_HW * (a.s || 1);
  return { x0: a.x - hw, x1: a.x + hw, z0: a.z - CARD_HZ, z1: a.z + CARD_HZ };
};
export const boxesHit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
export function checkActorCollisions(f, list, T, log = true) {
  const cols = collidersAt(T), hits = [];
  for (let i = 0; i < list.length; i++) {
    const a = list[i], ab = actorBox(a);
    for (const c of cols) {
      if (a.sit && c.name === 'стул' && Math.abs((c.x0 + c.x1) / 2 - a.x) < 0.35) continue;
      if (boxesHit(ab, c)) {
        const msg = `object Person_${i + 1}(${a.who}) Touched ${c.name}`;
        hits.push(msg); if (log) console.log(`${msg} @frame ${f}`);
      }
    }
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (boxesHit(ab, actorBox(b))) {
        const msg = `object Person_${i + 1}(${a.who}) Touched Person_${j + 1}(${b.who})`;
        hits.push(msg); if (log) console.log(`${msg} @frame ${f}`);
      }
    }
  }
  return hits;
}
const act = (who, o, pos, f, extra = {}) => ({
  who, sit: !!o.sit, key: who + JSON.stringify(o) + ':' + Math.round(f / 2), draw: (g) => drawCast(g, who, o, f),
  x: pos[0], y: pos[1] || 0, z: pos[2], ...extra,
});
const blink = (f, s) => blinkAt(f, s);
const talkPulse = (f, a, b) => f >= a && f < b ? (0.30 + 0.70 * Math.abs(Math.sin(f * 0.55))) : 0;
// per-set actor scale (smaller indoors so full bodies & props stay readable)
const SET_SCALE = { desert: 0.90, street: 0.88, bank: 0.72, jeweler: 0.74, hall: 0.68, final: 0.72 };

export const actorsBaseAt = (f, T) => {
  const S = shotAt(f), out = [];
  const add = (who, o, pos, extra) => {
    const B = SET_BOUNDS[S.set];
    const s = SET_SCALE[S.set] || 0.72, hw = 0.55 * s;
    const x = clamp(pos[0], B.x[0] + hw, B.x[1] - hw);
    const z = clamp(pos[2], B.z[0] + 0.06, B.z[1] - 0.06);
    out.push(act(who, o, [x, extra && extra.y || 0, z], f, { s, ...extra }));
  };

  switch (S.id) {
    case 'hook': {
      const t = smooth(ramp(f, 20, 120));
      add('arnold', { expr: 'smug', L: 'hold', R: 'pointFwd', prop: 'check', talk: talkPulse(f, 0, 185),
                      blink: blink(f, 3), headTilt: Math.sin(f * 0.05) * 0.03 },
          [lerp(-0.95, -0.75, t), 0, 1.05]);
      add('slack', { expr: 'smile', L: 'hold', R: 'wave', prop: 'gem', wavePhase: 0.4,
                     blink: blink(f, 9), headTilt: -0.04 },
          [lerp(0.95, 0.80, t), 0, 0.95]);
      break;
    }
    case 'jewel_proof': {
      add('jeweler', { expr: 'stern', L: 'loupe', R: 'hold', prop: 'loupe',
                       talk: talkPulse(f, 188, 305), blink: blink(f, 7), lean: 0.05 },
          [-0.85, 0, 0.30]);
      break;
    }
    case 'sf_street': {
      const t = smooth(ramp(f, 315, 485));
      const walk = (f >= 315 && f < 485) ? f * 0.30 : 0;
      add('arnold', { expr: 'curious', L: 'carry', R: 'hang', prop: 'sack', propSide: 'L',
                      walk, blink: blink(f, 3), lean: 0.03, yaw: -0.15 },
          [lerp(-3.2, 0.05, t), 0, lerp(2.10, 1.45, t)]);
      add('slack', { expr: 'smug', L: 'hang', R: 'hang', walk: walk + 1.5,
                     blink: blink(f, 13), yaw: -0.15 },
          [lerp(-3.5, -0.95, t), 0, lerp(2.50, 1.85, t)]);
      break;
    }
    case 'duo': {
      add('arnold', { expr: 'smug', L: 'carry', R: 'pointUp', prop: 'sack', propSide: 'L',
                      talk: talkPulse(f, 503, 560), blink: blink(f, 3), headTilt: 0.03 },
          [-0.62, 0, 0.95]);
      add('slack', { expr: 'smile', L: 'hang', R: 'wave', wavePhase: 0.3,
                     blink: blink(f, 13), headTilt: -0.03 },
          [0.72, 0, 1.55]);
      break;
    }
    case 'vault': {
      const t = smooth(ramp(f, 640, 730));
      add('ralston', { expr: 'stern', L: 'reach', R: 'table', lean: 0.04,
                       blink: blink(f, 21), talk: talkPulse(f, 655, 745) },
          [lerp(1.75, 0.90, t), 0, 0.30]);
      add('arnold', { expr: 'smug', L: 'carry', R: 'table', prop: 'sack', propSide: 'L',
                      blink: blink(f, 3), lean: 0.03 },
          [lerp(-1.25, -0.40, t), 0, 0.55]);
      add('slack', { expr: 'blank', L: 'hang', R: 'hang', blink: blink(f, 13) },
          [lerp(-2.35, -1.50, t), 0, 0.20]);
      break;
    }
    case 'sack': {
      // hand-only / object insert — no character card blocking the sack
      break;
    }
    case 'shrug': {
      add('arnold', { expr: 'blank', L: 'shrug', R: 'shrug', talk: talkPulse(f, 902, 955),
                      blink: blink(f, 3), headTilt: 0.05 },
          [-0.55, 0, 0.40]);
      add('slack', { expr: 'blank', L: 'shrug', R: 'shrug',
                     blink: blink(f, 13), headTilt: -0.05 },
          [0.75, 0, 0.20]);
      add('ralston', { expr: 'curious', L: 'pointFwd', R: 'hang', blink: blink(f, 21), lean: 0.06 },
          [2.15, 0, 0.55]);
      break;
    }
    case 'whispers': {
      const l = talkPulse(f, 958, 1080);
      add('bankerA', { expr: 'nervous', L: 'cup', R: 'cup', talk: l, blink: blink(f, 5), lean: 0.09 },
          [-1.35, 0, 0.45]);
      add('bankerB', { expr: 'nervous', L: 'cup', R: 'cup', talk: l * 0.6, blink: blink(f, 17), lean: 0.10 },
          [-0.25, 0, 0.25]);
      add('bankerC', { expr: 'doubt', L: 'cup', R: 'hang', blink: blink(f, 27), lean: 0.06 },
          [0.85, 0, 0.50]);
      add('arnold', { expr: 'stern', L: 'cross', R: 'cross', blink: blink(f, 3) },
          [2.30, 0, 0.25]);
      break;
    }
    case 'laugh_desert': {
      const l = talkPulse(f, 1081, 1176);
      add('bankerA', { expr: 'laugh', L: 'pointFwd', R: 'handsUp', talk: l,
                       blink: blink(f, 5), lean: 0.08 }, [0.55, 0, 0.40]);
      add('bankerB', { expr: 'laugh', L: 'handsUp', R: 'handsUp', talk: l * 0.8,
                       blink: blink(f, 17), lean: -0.05 }, [1.75, 0, 0.25]);
      add('arnold', { expr: 'blank', L: 'cross', R: 'cross', blink: blink(f, 3) },
          [-1.35, 0, 0.30]);
      add('slack', { expr: 'stern', L: 'hang', R: 'hang', blink: blink(f, 13) },
          [-2.35, 0, 0.55]);
      break;
    }
    case 'laugh_garden': {
      const l = talkPulse(f, 1177, 1250);
      add('bankerA', { expr: 'laugh', L: 'hold', R: 'pointUp', prop: 'gold', talk: l,
                       blink: blink(f, 5), lean: 0.10 }, [-0.45, 0, 0.45]);
      add('bankerC', { expr: 'laugh', L: 'handsUp', R: 'handsUp', talk: l * 0.7,
                       blink: blink(f, 27), lean: -0.08 }, [-1.70, 0, 0.25]);
      add('slack', { expr: 'doubt', L: 'cross', R: 'cross', blink: blink(f, 13) },
          [1.35, 0, 0.30]);
      break;
    }
    case 'week_later': case 'spill': case 'sack':
      break; // pure prop inserts
    case 'to_jeweler': {
      add('ralston', { expr: 'neutral', L: 'carry', R: 'table',
                       blink: blink(f, 21), lean: 0.04 }, [0.80, 0, 0.30], { s: 0.74 });
      add('jeweler', { expr: 'curious', L: 'reach', R: 'hang', talk: talkPulse(f, 1470, 1579),
                       blink: blink(f, 7), lean: 0.05 }, [-1.15, 0, 0.50], { s: 0.74 });
      break;
    }
    case 'genuine': {
      add('jeweler', { expr: 'stern', L: 'loupe', R: 'stamp', prop: 'loupe',
                       talk: talkPulse(f, 1580, 1633), blink: blink(f, 7), lean: 0.06 },
          [-0.55, 0, 0.35], { s: 0.74 });
      break;
    }
    case 'news': {
      add('newsboy', { expr: 'grin', L: 'handsUp', R: 'handsUp', prop: 'news',
                       talk: talkPulse(f, 1634, 1705), blink: blink(f, 19), lean: 0.05 },
          [0.20, 0, 1.15]);
      add('everyman', { expr: 'raised', L: 'wave', R: 'hang', blink: blink(f, 31), yaw: 0.2 },
          [-1.75, 0, 1.85]);
      add('bankerB', { expr: 'raised', L: 'pointFwd', R: 'hang', blink: blink(f, 17), yaw: -0.2 },
          [1.90, 0, 1.70]);
      break;
    }
    case 'negotiate': {
      // investors sit ON the chairs behind the table, hands reaching onto it
      add('investorA', { expr: 'smug', L: 'table', R: 'pointFwd', sit: true, blink: blink(f, 5), lean: 0.05 },
          [-2.20, 0, -1.90]);
      add('investorB', { expr: 'curious', L: 'table', R: 'table', sit: true, blink: blink(f, 15) },
          [-0.80, 0, -1.90]);
      add('arnold', { expr: 'smug', L: 'pointFwd', R: 'table', talk: talkPulse(f, 1707, 1856),
                      blink: blink(f, 3), lean: 0.04 }, [0.85, 0, 0.45]);
      add('slack', { expr: 'smile', L: 'table', R: 'table', blink: blink(f, 13) },
          [2.20, 0, 0.40]);
      break;
    }
    case 'ny_valuation': case 'london_cost':
      break; // object inserts with price tags
    case 'refuse': {
      add('arnold', { expr: 'stern', L: 'cross', R: 'cross', talk: talkPulse(f, 2113, 2226),
                      blink: blink(f, 3), lean: -0.04 }, [-0.85, 0, 0.45]);
      add('slack', { expr: 'smug', L: 'cross', R: 'cross', blink: blink(f, 13), lean: -0.03 },
          [0.55, 0, 0.30]);
      add('investorA', { expr: 'nervous', L: 'reach', R: 'pointFwd', talk: talkPulse(f, 2130, 2200),
                         blink: blink(f, 5), lean: 0.08 }, [2.90, 0, 0.45]);
      break;
    }
    case 'waiting': {
      const t = smooth(ramp(f, 2227, 2295));
      const walk = (f >= 2227 && f < 2295) ? f * 0.28 : 0;
      add('investorA', { expr: 'nervous', L: 'hang', R: 'handsUp', walk,
                         blink: blink(f, 5), yaw: 0.2 }, [lerp(-2.8, -0.6, t), 0, 0.75]);
      add('investorB', { expr: 'frown', L: 'hang', R: 'hang', walk: walk + 1.7,
                         blink: blink(f, 15), yaw: -0.15 }, [lerp(2.8, 0.85, t), 0, 0.90]);
      // Arnold & Slack sit on the two right-hand chairs (no standing inside chairs)
      add('arnold', { expr: 'smug', L: 'cross', R: 'cross', sit: true, blink: blink(f, 3) },
          [0.80, 0, -1.90]);
      add('slack', { expr: 'blank', L: 'cross', R: 'cross', sit: true, blink: blink(f, 13) },
          [2.20, 0, -1.90]);
      break;
    }
    case 'wallet_find': {
      const t = smooth(ramp(f, 2308, 2390));
      const walk = (f >= 2308 && f < 2370) ? f * 0.28 : 0;
      add('everyman', { expr: f > 2360 ? 'raised' : 'curious', L: 'hide', R: 'hide',
                        prop: f > 2345 ? 'wallet' : null, walk,
                        blink: blink(f, 31), lean: f > 2360 ? -0.08 : 0.04 },
          [lerp(-2.10, 0.05, t), 0, 1.35]);
      break;
    }
    case 'wallet_bid': {
      const b = smooth(ramp(f, 2410, 2550));
      add('everyman', { expr: 'stern', L: 'hide', R: 'hide', prop: 'wallet',
                        talk: talkPulse(f, 2410, 2540), blink: blink(f, 31), lean: -0.08 },
          [0.00, 0, 0.80]);
      for (const [i, who, x, z] of [[0,'investorA',-2.10,1.45],[1,'bankerB',-1.05,2.10],
                                     [2,'investorB',1.35,1.85],[3,'bankerC',2.30,1.20]]) {
        add(who, { expr: 'bid', L: 'bid', R: 'bid', blink: blink(f, 5+i*9),
                   lean: 0.04 + b * 0.06, wavePhase: i * 1.2 },
            [x, 0, z]);
      }
      break;
    }
    case 'company':
      break; // charter insert
    case 'payday': {
      if (f >= 2790) break; // pure check insert
      const t = smooth(ramp(f, 2680, 2790));
      add('arnold', { expr: 'grin', L: 'hold', R: 'wave', prop: 'check', wavePhase: 0.4,
                      blink: blink(f, 3), lean: 0.04 }, [lerp(-1.35, -0.55, t), 0, 0.45]);
      add('slack', { expr: 'smile', L: 'handsUp', R: 'handsUp', blink: blink(f, 13), lean: 0.02 },
          [lerp(-2.35, -1.55, t), 0, 0.20]);
      add('ralston', { expr: 'stern', L: 'table', R: 'pointFwd', talk: talkPulse(f, 2680, 2800),
                       blink: blink(f, 21) }, [1.80, 0, 0.50]);
      break;
    }
    case 'kentucky':
      // No standing/waving actors: both ride inside the departing coach (see main.js passengers).
      break;
    case 'geologist': {
      const t = smooth(ramp(f, 2885, 3049));
      const walk = (f >= 2885 && f < 2970) ? f * 0.27 : 0;
      add('geologist', { expr: f > 2990 ? 'raised' : 'curious', L: 'carry', R: 'pointFwd',
                         prop: walk ? 'pick' : null, propSide: 'R', walk,
                         talk: talkPulse(f, 2980, 3049), blink: blink(f, 11),
                         lean: f > 2990 ? 0.12 : 0.03, yaw: -0.15 },
          [lerp(-2.80, -0.25, t), 0, lerp(2.05, 1.05, t)]);
      break;
    }
    case 'knife_cracks': case 'cut_gem':
      break; // rock macro inserts
    case 'not_nature': {
      add('geologist', { expr: 'shock', L: 'handsUp', R: 'hold', prop: 'gem',
                         talk: talkPulse(f, 3235, 3311), blink: blink(f, 11),
                         lean: -0.06, headTilt: 0.05 }, [0.20, 0, 1.05]);
      break;
    }
    case 'final_table': case 'final_pull':
      break; // final still life, no actors
  }
  return out;
};

// ---------- per-shot auto framing ----------
// Keeps every actor card inside the 9:16 frame (no cropped heads/bodies),
// without ever moving the camera outside its room or an actor outside SET_BOUNDS.
export const FIT = {
  hook:         { fovAdd: 0,  back: 0.0, kx: 1.0,  s: 0.92 },
  jewel_proof:  { fovAdd: 0,  back: 0.0, kx: 1.0,  s: 0.84 },
  sf_street:    { fovAdd: 0,  back: 0.0, kx: 0.96, s: 0.90 },
  duo:          { fovAdd: 0,  back: 0.0, kx: 1.0,  s: 0.90 },
  vault:        { fovAdd: 2,  back: 0.0, kx: 0.94, s: 0.80 },
  shrug:        { fovAdd: 2,  back: 0.0, kx: 0.92, s: 0.78 },
  whispers:     { fovAdd: 2,  back: 0.0, kx: 0.90, s: 0.78 },
  laugh_desert: { fovAdd: 2,  back: 0.0, kx: 0.90, s: 0.78 },
  laugh_garden: { fovAdd: 2,  back: 0.0, kx: 0.92, s: 0.80 },
  to_jeweler:   { fovAdd: 2,  back: 0.0, kx: 0.94, s: 0.82 },
  genuine:      { fovAdd: 0,  back: 0.0, kx: 1.0,  s: 0.84 },
  news:         { fovAdd: 2,  back: 0.0, kx: 0.96, s: 0.90 },
  negotiate:    { fovAdd: 4,  back: 0.0, kx: 0.88, s: 0.76 },
  refuse:       { fovAdd: 2,  back: 0.0, kx: 0.92, s: 0.78 },
  waiting:      { fovAdd: 4,  back: 0.0, kx: 0.86, s: 0.76 },
  wallet_find:  { fovAdd: 0,  back: 0.0, kx: 0.98, s: 0.88 },
  wallet_bid:   { fovAdd: 2,  back: 0.0, kx: 0.96, s: 0.86 },
  payday:       { fovAdd: 2,  back: 0.0, kx: 0.92, s: 0.80 },
  kentucky:     { fovAdd: 0,  back: 0.0, kx: 1.0,  s: 0.92 },
  geologist:    { fovAdd: 2,  back: 0.0, kx: 0.98, s: 0.90 },
  not_nature:   { fovAdd: 0,  back: 0.0, kx: 1.0,  s: 0.90 },
};

const ROOM = {
  bank:   { x: [-4.2, 4.2], z: [-3.0, 3.0] },
  final:  { x: [-4.2, 4.2], z: [-3.0, 3.0] },
  jeweler:{ x: [-3.7, 3.7], z: [-2.7, 2.7] },
  hall:   { x: [-5.0, 5.0], z: [-3.6, 3.6] },
};

export const camAt = (f) => {
  const c = camBaseAt(f), S = shotAt(f), F = FIT[S.id];
  if (F && F.fovAdd) c.fov += F.fovAdd;
  if (F && F.back) {
    const dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
    const len = Math.hypot(dx, dz) || 1;
    let bx = c.pos[0] + dx / len * F.back, bz = c.pos[2] + dz / len * F.back;
    const R = ROOM[S.set];
    if (R) { bx = clamp(bx, R.x[0] + 0.3, R.x[1] - 0.3); bz = clamp(bz, R.z[0] + 0.3, R.z[1] - 0.3); }
    c.pos[0] = bx; c.pos[2] = bz;
  }
  return c;
};

// Layout solver: keep every inked card inside SET_BOUNDS and clear of props and other cards,
// so no arm ever gets cut by another actor's plane or by a piece of furniture.
function solveLayout(list, S, T) {
  const Bnd = SET_BOUNDS[S.set], cols = collidersAt(T);
  const clampIn = (a) => {
    const hw = CARD_HW * (a.s || 1);
    a.x = clamp(a.x, Bnd.x[0] + hw, Bnd.x[1] - hw);
    a.z = clamp(a.z, Bnd.z[0] + CARD_HZ, Bnd.z[1] - CARD_HZ);
  };
  for (let it = 0; it < 8; it++) {
    for (const a of list) clampIn(a);
    // actor vs actor: separate along x (or z when the row is too crowded)
    const fits = (a) => {
      const hw = CARD_HW * (a.s || 1);
      return a.x >= Bnd.x[0] + hw - 1e-6 && a.x <= Bnd.x[1] - hw + 1e-6 &&
             a.z >= Bnd.z[0] + CARD_HZ - 1e-6 && a.z <= Bnd.z[1] - CARD_HZ + 1e-6;
    };
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (!boxesHit(actorBox(a), actorBox(b))) continue;
      const minX = CARD_HW * ((a.s || 1) + (b.s || 1)) + 0.04, minZ = CARD_HZ * 2 + 0.04;
      const dx = b.x - a.x, sx = dx >= 0 ? 1 : -1, shX = Math.max(0, (minX - Math.abs(dx)) / 2);
      const dz = b.z - a.z, sz = dz >= 0 ? 1 : -1, shZ = Math.max(0, (minZ - Math.abs(dz)) / 2);
      const okX = fits({ ...a, x: a.x - sx * shX }) && fits({ ...b, x: b.x + sx * shX });
      const okZ = fits({ ...a, z: a.z - sz * shZ }) && fits({ ...b, z: b.z + sz * shZ });
      if (okZ && (!okX || shZ <= shX * 1.3)) { a.z -= sz * shZ; b.z += sz * shZ; }
      else { a.x -= sx * shX; b.x += sx * shX; }
    }
    // actor vs prop: smallest valid push along x or z
    for (const a of list) {
      for (const c of cols) {
        if (a.sit && c.name === 'стул' && Math.abs((c.x0 + c.x1) / 2 - a.x) < 0.35) continue;
        const ab = actorBox(a);
        if (!boxesHit(ab, c)) continue;
        const cand = [['x', c.x0 - ab.x1], ['x', c.x1 - ab.x0], ['z', c.z0 - ab.z1], ['z', c.z1 - ab.z0]]
          .map(([axis, d]) => {
            const hw = CARD_HW * (a.s || 1);
            const nx = axis === 'x' ? a.x + d : a.x, nz = axis === 'z' ? a.z + d : a.z;
            const ok = nx >= Bnd.x[0] + hw - 1e-6 && nx <= Bnd.x[1] - hw + 1e-6 &&
                       nz >= Bnd.z[0] + CARD_HZ - 1e-6 && nz <= Bnd.z[1] - CARD_HZ + 1e-6;
            return { axis, d, cost: Math.abs(d) + (ok ? 0 : 100) };
          }).sort((u, v) => u.cost - v.cost)[0];
        a[cand.axis] += cand.d;
      }
    }
  }
  for (const a of list) clampIn(a);
}

export const actorsAt = (f, T) => {
  const S = shotAt(f), F = FIT[S.id], list = actorsBaseAt(f, T);
  if (F && (F.kx !== undefined && F.kx !== 1 || F.s !== undefined)) {
    const C = camAt(f), B = SET_BOUNDS[S.set];
    for (const a of list) {
      if (F.kx !== undefined && F.kx !== 1 && !a.sit) {
        const dz = (C.look[2] - C.pos[2]) || 1e-6;
        const t = (a.z - C.pos[2]) / dz;
        const cx = C.pos[0] + (C.look[0] - C.pos[0]) * t;
        const hw = CARD_HW * (a.s || 1);
        a.x = clamp(cx + (a.x - cx) * F.kx, B.x[0] + hw, B.x[1] - hw);
      }
      if (F.s !== undefined) a.s = F.s;
    }
  }
  solveLayout(list, S, T);
  return list;
};
