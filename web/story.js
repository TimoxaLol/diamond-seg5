// Shot plan for «Мона Лиза: кража века» (1911) — timed to voice.mp3 (120.35 s, 30 fps).
// Sets are switched per shot so no actor can ever cross a wall of another set.
import { CAPS } from './captions.js';
import { drawCast, blinkAt } from './toon.js';

export const FPS = 30, TOTAL = 3610;
export const SHOTS = [
  { id: 'fame',           a: 0,    b: 120,  set: 'salon',     light: 'warm' },
  { id: 'smock',          a: 120,  b: 247,  set: 'salon',     light: 'dusk' },
  { id: 'centuries',      a: 247,  b: 409,  set: 'salon',     light: 'warm' },
  { id: 'connoisseurs',   a: 409,  b: 515,  set: 'salon',     light: 'warm' },
  { id: 'quiet_hall',     a: 515,  b: 587,  set: 'salon',     light: 'cool' },
  { id: 'theft_flash',    a: 587,  b: 629,  set: 'salon',     light: 'dusk' },
  { id: 'closed',         a: 629,  b: 834,  set: 'courtyard', light: 'day' },
  { id: 'take_down',      a: 834,  b: 1040, set: 'salon',     light: 'dusk' },
  { id: 'guards_laugh',   a: 1040, b: 1155, set: 'guardroom', light: 'warm' },
  { id: 'nobody_notice',  a: 1155, b: 1224, set: 'salon',     light: 'cool' },
  { id: 'first_sight',    a: 1224, b: 1299, set: 'salon',     light: 'cool' },
  { id: 'painter',        a: 1299, b: 1444, set: 'salon',     light: 'warm' },
  { id: 'empty_frame',    a: 1444, b: 1572, set: 'stair',     light: 'dusk' },
  { id: 'headlines',      a: 1572, b: 1673, set: 'street',    light: 'day' },
  { id: 'press_days',     a: 1673, b: 1744, set: 'press',     light: 'cool' },
  { id: 'arrests',        a: 1744, b: 2038, set: 'police',    light: 'cool' },
  { id: 'reproductions',  a: 2038, b: 2161, set: 'village',   light: 'warm' },
  { id: 'queue',          a: 2161, b: 2274, set: 'courtyard', light: 'day' },
  { id: 'suitcase',       a: 2274, b: 2522, set: 'florence',  light: 'gold' },
  { id: 'patriot',        a: 2522, b: 2649, set: 'court',     light: 'warm' },
  { id: 'hero',           a: 2649, b: 2863, set: 'court',     light: 'gold' },
  { id: 'strange',        a: 2863, b: 2923, set: 'salon',     light: 'dusk' },
  { id: 'famous',         a: 2923, b: 3093, set: 'salon',     light: 'warm' },
  { id: 'hubbub',         a: 3093, b: 3257, set: 'street',    light: 'gold' },
  { id: 'return',         a: 3257, b: 3466, set: 'salon',     light: 'warm' },
  { id: 'double_bottom',  a: 3466, b: 3610, set: 'final',     light: 'warm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights ----------
export const LIGHTS = {
  day:  { az: 38,  el: 50, sky: '#dfedf6', ground: '#cbb084', hemi: 1.20, sun: '#fff4dc', sunI: 2.30,
          fog: '#e0edf3', fogNear: 30, fogFar: 155, skyTop: '#4e94d2', skyHor: '#d4e8f2', sat: 1.06,
          vig: 0.14, shadowExt: 12, lampI: 0.9 },
  warm: { az: 50,  el: 38, sky: '#f3e0c6', ground: '#b49268', hemi: 1.10, sun: '#ffdfad', sunI: 2.35,
          fog: '#eedcc0', fogNear: 26, fogFar: 130, skyTop: '#5b8cc0', skyHor: '#efd2a9', sat: 1.10,
          gain: '#fff4e8', vig: 0.17, shadowExt: 11, lampI: 1.7 },
  cool: { az: 120, el: 42, sky: '#d5e4ef', ground: '#9ba5ab', hemi: 1.05, sun: '#e6f1ff', sunI: 2.05,
          fog: '#d7e2eb', fogNear: 24, fogFar: 130, skyTop: '#41678f', skyHor: '#c7d9e8', sat: 1.03,
          vig: 0.19, shadowExt: 11, lampI: 1.3 },
  gold: { az: 68,  el: 22, sky: '#f7d8a8', ground: '#b07d55', hemi: 1.05, sun: '#ffc47e', sunI: 2.55,
          fog: '#f0c99b', fogNear: 25, fogFar: 130, skyTop: '#5f78a8', skyHor: '#f5b984', sat: 1.12,
          gain: '#fff0db', vig: 0.20, shadowExt: 11, lampI: 1.6 },
  dusk: { az: 72,  el: 16, sky: '#a5a8c8', ground: '#7a625c', hemi: 0.92, sun: '#ffb478', sunI: 2.05,
          fog: '#cfb09c', fogNear: 22, fogFar: 115, skyTop: '#394674', skyHor: '#e2a07a', sat: 1.08,
          gain: '#f7e3d0', lift: '#0b0710', vig: 0.24, shadowExt: 11, lampI: 2.3 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// Interior cameras stay inside their room; distances to character cards >= 3.2 m
// in ensemble shots so faces are never huge or tiny.
const CAMS = {
  fame: [
    { f: 0,   pos: [-1.5, 2.35, 3.75], look: [0.00, 2.20, -3.70], fov: 56, roll: -1 },
    { f: 60,  pos: [-0.6, 2.25, 3.80], look: [0.00, 2.20, -3.90], fov: 56, roll: 1 },
    { f: 120, pos: [0.6,  2.20, 3.80], look: [0.00, 2.15, -3.90], fov: 55, roll: -1 },
  ],
  smock: [
    { f: 120, pos: [-1.6, 2.25, 3.60], look: [0.00, 2.00, -2.60], fov: 54, roll: -2 },
    { f: 185, pos: [-0.5, 2.05, 3.50], look: [-0.10, 1.75, -1.60], fov: 52, roll: 1 },
    { f: 247, pos: [0.9,  1.95, 3.55], look: [-0.20, 1.60, -0.90], fov: 50, roll: 2 },
  ],
  centuries: [
    { f: 247, pos: [1.8, 2.50, 3.75], look: [0.00, 2.40, -3.90], fov: 58, roll: -2 },
    { f: 330, pos: [0.6, 2.40, 3.80], look: [0.00, 2.35, -3.90], fov: 57, roll: 1 },
    { f: 409, pos: [-1.0, 2.30, 3.80], look: [0.00, 2.30, -3.90], fov: 56, roll: -1 },
  ],
  connoisseurs: [
    { f: 409, pos: [-1.8, 2.20, 3.65], look: [-0.20, 1.75, -1.10], fov: 54, roll: -1 },
    { f: 465, pos: [-0.4, 2.10, 3.70], look: [-0.15, 1.70, -1.10], fov: 52, roll: 1 },
    { f: 515, pos: [1.1,  2.05, 3.70], look: [-0.10, 1.65, -1.10], fov: 52, roll: -1 },
  ],
  quiet_hall: [
    { f: 515, pos: [2.2, 2.45, 3.80], look: [-0.20, 2.20, -3.70], fov: 58, roll: 2 },
    { f: 551, pos: [0.8, 2.35, 3.80], look: [0.00, 2.20, -3.80], fov: 57, roll: -1 },
    { f: 587, pos: [-0.6, 2.25, 3.80], look: [0.00, 2.20, -3.80], fov: 56, roll: 1 },
  ],
  theft_flash: [
    { f: 587, pos: [0.0, 2.20, 2.90], look: [0.00, 2.20, -4.10], fov: 52, roll: -2, cut: true },
    { f: 610, pos: [-0.3, 2.25, 2.40], look: [0.00, 2.25, -4.10], fov: 48, roll: 2 },
    { f: 629, pos: [0.2, 2.30, 2.00], look: [0.00, 2.30, -4.10], fov: 46, roll: -1 },
  ],
  closed: [
    { f: 629, pos: [-2.6, 2.60, 7.60], look: [0.10, 2.10, -1.20], fov: 54, roll: -2 },
    { f: 720, pos: [-0.9, 2.40, 7.00], look: [0.10, 2.00, -1.20], fov: 52, roll: 1 },
    { f: 834, pos: [1.0,  2.25, 6.50], look: [0.20, 1.90, -1.20], fov: 50, roll: -1 },
  ],
  take_down: [
    { f: 834, pos: [-1.8, 2.35, 3.70], look: [0.00, 2.05, -3.60], fov: 55, roll: -2 },
    { f: 915, pos: [-0.6, 2.15, 3.65], look: [-0.10, 1.85, -2.10], fov: 52, roll: 1 },
    { f: 980, pos: [0.4,  2.00, 3.65], look: [-0.10, 1.65, -0.80], fov: 50, roll: -1 },
    { f: 1040, pos: [1.5, 1.90, 3.70], look: [-0.15, 1.55, -0.20], fov: 48, roll: 2 },
  ],
  guards_laugh: [
    { f: 1040, pos: [-2.2, 2.15, 2.55], look: [0.20, 1.45, -0.95], fov: 56, roll: -2 },
    { f: 1100, pos: [-0.8, 2.05, 2.50], look: [0.20, 1.42, -0.95], fov: 54, roll: 1 },
    { f: 1155, pos: [0.6,  1.95, 2.45], look: [0.15, 1.40, -0.95], fov: 54, roll: -1 },
  ],
  nobody_notice: [
    { f: 1155, pos: [1.9, 2.35, 3.75], look: [0.00, 2.10, -3.70], fov: 56, roll: 2 },
    { f: 1190, pos: [0.5, 2.25, 3.75], look: [0.00, 2.05, -3.80], fov: 55, roll: -1 },
    { f: 1224, pos: [-0.9, 2.20, 3.75], look: [0.00, 2.05, -3.80], fov: 54, roll: 1 },
  ],
  first_sight: [
    { f: 1224, pos: [-2.0, 2.20, 3.65], look: [0.00, 1.95, -3.10], fov: 54, roll: -2 },
    { f: 1260, pos: [-0.6, 2.10, 3.65], look: [0.00, 1.95, -3.10], fov: 52, roll: 1 },
    { f: 1299, pos: [1.0,  2.05, 3.65], look: [0.00, 1.95, -3.10], fov: 50, roll: -1 },
  ],
  painter: [
    { f: 1299, pos: [2.2, 2.25, 3.70], look: [-0.10, 1.95, -2.10], fov: 54, roll: 2 },
    { f: 1370, pos: [0.6, 2.15, 3.70], look: [-0.10, 1.90, -2.00], fov: 52, roll: -1 },
    { f: 1444, pos: [-1.1, 2.10, 3.70], look: [-0.10, 1.85, -1.60], fov: 50, roll: 1 },
  ],
  empty_frame: [
    { f: 1444, pos: [-2.2, 2.45, 3.10], look: [0.00, 1.35, -2.10], fov: 54, roll: -2, cut: true },
    { f: 1505, pos: [-0.7, 2.20, 2.90], look: [0.00, 1.25, -2.20], fov: 50, roll: 1 },
    { f: 1572, pos: [0.8,  2.05, 2.80], look: [0.00, 1.20, -2.25], fov: 48, roll: -1 },
  ],
  headlines: [
    { f: 1572, pos: [-2.3, 2.50, 7.50], look: [0.00, 1.55, 0.40], fov: 54, roll: -2 },
    { f: 1620, pos: [-0.5, 2.30, 7.00], look: [0.00, 1.50, 0.40], fov: 52, roll: 1 },
    { f: 1673, pos: [1.2,  2.15, 6.60], look: [0.10, 1.45, 0.40], fov: 50, roll: -1 },
  ],
  press_days: [
    { f: 1673, pos: [-1.8, 2.20, 2.65], look: [0.00, 1.35, -1.25], fov: 54, roll: -2, cut: true },
    { f: 1710, pos: [-0.4, 2.05, 2.60], look: [0.00, 1.30, -1.25], fov: 52, roll: 1 },
    { f: 1744, pos: [0.9,  1.95, 2.55], look: [0.00, 1.28, -1.25], fov: 50, roll: -1 },
  ],
  arrests: [
    { f: 1744, pos: [-2.5, 2.25, 2.65], look: [0.20, 1.40, -1.05], fov: 56, roll: -2 },
    { f: 1860, pos: [-0.8, 2.15, 2.65], look: [0.10, 1.38, -1.05], fov: 54, roll: 1 },
    { f: 1960, pos: [0.8,  2.05, 2.65], look: [0.00, 1.36, -1.05], fov: 52, roll: -1 },
    { f: 2038, pos: [2.2,  2.00, 2.65], look: [-0.10, 1.35, -1.05], fov: 52, roll: 2 },
  ],
  reproductions: [
    { f: 2038, pos: [-2.2, 2.20, 2.50], look: [0.00, 1.40, -1.25], fov: 54, roll: -2 },
    { f: 2100, pos: [-0.6, 2.10, 2.45], look: [0.00, 1.38, -1.25], fov: 52, roll: 1 },
    { f: 2161, pos: [0.9,  2.00, 2.40], look: [0.00, 1.35, -1.25], fov: 50, roll: -1 },
  ],
  queue: [
    { f: 2161, pos: [-2.4, 2.55, 7.60], look: [0.10, 1.70, -1.00], fov: 54, roll: -2 },
    { f: 2215, pos: [-0.7, 2.35, 7.10], look: [0.10, 1.65, -1.00], fov: 52, roll: 1 },
    { f: 2274, pos: [1.0,  2.20, 6.70], look: [0.10, 1.60, -1.00], fov: 50, roll: -1 },
  ],
  suitcase: [
    { f: 2274, pos: [-2.2, 2.35, 2.85], look: [0.00, 1.25, -1.05], fov: 54, roll: -2 },
    { f: 2360, pos: [-0.6, 2.10, 2.75], look: [0.00, 1.18, -1.05], fov: 51, roll: 1 },
    { f: 2440, pos: [0.5,  1.95, 2.65], look: [0.00, 1.15, -1.05], fov: 48, roll: -1 },
    { f: 2522, pos: [1.8,  2.05, 2.80], look: [-0.10, 1.25, -0.85], fov: 52, roll: 2 },
  ],
  patriot: [
    { f: 2522, pos: [-2.3, 2.30, 3.15], look: [0.00, 1.55, -2.00], fov: 56, roll: -2 },
    { f: 2590, pos: [-0.7, 2.20, 3.10], look: [0.00, 1.50, -2.00], fov: 54, roll: 1 },
    { f: 2649, pos: [1.0,  2.10, 3.05], look: [0.00, 1.48, -2.00], fov: 52, roll: -1 },
  ],
  hero: [
    { f: 2649, pos: [2.1, 2.30, 3.15], look: [0.00, 1.50, -1.80], fov: 56, roll: 2 },
    { f: 2750, pos: [0.4, 2.20, 3.10], look: [0.00, 1.48, -1.80], fov: 54, roll: -1 },
    { f: 2863, pos: [-1.4, 2.10, 3.05], look: [0.00, 1.45, -1.80], fov: 52, roll: 1 },
  ],
  strange: [
    { f: 2863, pos: [0.0, 2.25, 2.80], look: [0.00, 2.20, -4.10], fov: 50, roll: -1, cut: true },
    { f: 2895, pos: [-0.4, 2.30, 2.35], look: [0.00, 2.25, -4.10], fov: 47, roll: 1 },
    { f: 2923, pos: [0.3, 2.35, 1.95], look: [0.00, 2.30, -4.10], fov: 45, roll: -1 },
  ],
  famous: [
    { f: 2923, pos: [-1.7, 2.35, 3.80], look: [0.00, 2.15, -3.60], fov: 56, roll: -2 },
    { f: 3000, pos: [-0.3, 2.25, 3.80], look: [0.00, 2.15, -3.70], fov: 55, roll: 1 },
    { f: 3093, pos: [1.2,  2.20, 3.80], look: [0.00, 2.10, -3.70], fov: 54, roll: -1 },
  ],
  hubbub: [
    { f: 3093, pos: [-2.5, 2.55, 7.60], look: [0.00, 1.55, 0.30], fov: 55, roll: -2 },
    { f: 3170, pos: [-0.7, 2.35, 7.10], look: [0.00, 1.50, 0.30], fov: 53, roll: 1 },
    { f: 3257, pos: [1.1,  2.20, 6.70], look: [0.10, 1.45, 0.30], fov: 51, roll: -1 },
  ],
  return: [
    { f: 3257, pos: [0.0, 2.25, 2.95], look: [0.00, 2.20, -4.10], fov: 52, roll: -2, cut: true },
    { f: 3360, pos: [-0.5, 2.25, 3.35], look: [0.00, 2.15, -4.00], fov: 54, roll: 1 },
    { f: 3466, pos: [0.6,  2.30, 3.80], look: [0.00, 2.15, -3.90], fov: 56, roll: 0 },
  ],
  double_bottom: [
    { f: 3466, pos: [-0.6, 1.95, 1.55], look: [0.15, 1.05, -0.95], fov: 48, roll: -2, cut: true },
    { f: 3530, pos: [0.00, 1.85, 1.40], look: [0.15, 1.05, -0.95], fov: 46, roll: 1 },
    { f: 3610, pos: [0.7,  1.95, 1.85], look: [0.15, 1.05, -0.95], fov: 49, roll: -1 },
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
  c.pos[0] += Math.sin(f * 0.075) * 0.016;
  c.pos[1] += Math.cos(f * 0.062) * 0.011;
  c.roll = (c.roll || 0) + Math.sin(f * 0.05) * 0.32;
  const kicks = [{ f: 587, a: 0.03 }, { f: 1444, a: 0.03 }, { f: 2274, a: 0.025 }, { f: 3257, a: 0.025 }];
  for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 6) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 6); c.roll = (c.roll || 0) + s * 10; } }
  c.flash = (f >= 587 && f < 591) ? (1 - (f - 587) / 4) * 0.55
          : (f >= 1444 && f < 1447) ? (1 - (f - 1444) / 3) * 0.35 : 0;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'theft_flash': case 'strange': case 'return':
      return { focus: dist(C.pos, [0, 2.10, -4.10]), cinf: 3.5 };
    case 'take_down': case 'connoisseurs': case 'painter': case 'fame': case 'centuries':
    case 'quiet_hall': case 'nobody_notice': case 'first_sight': case 'famous':
      return { focus: dist(C.pos, [0, 1.90, -2.80]), cinf: 2.5 };
    case 'empty_frame': case 'press_days': case 'double_bottom':
      return { focus: dist(C.pos, [0, 1.00, -0.95]), cinf: 3.5 };
    case 'suitcase':
      return { focus: dist(C.pos, [0, 1.05, -0.95]), cinf: 3.2 };
    default: return { focus: dist(C.pos, [0, 1.45, -0.65]), cinf: 2.5 };
  }
};

// ---------- world state ----------
export const worldAt = (f) => ({
  set: shotAt(f).set,
  // Mona Lisa's wall presence (1911 theft and 1914 return)
  monaOnWall: f < 120 || (f >= 247 && f < 587) || (f >= 3420),
  monaTake: smooth(ramp(f, 870, 955)),
  monaWrap: smooth(ramp(f, 940, 1010)),
  monaReturn: smooth(ramp(f, 3360, 3420)),
  // chalkboard & guard count
  guardBoard: f >= 629 && f < 834,
  // empty frame found on the staircase
  frameFound: smooth(ramp(f, 1460, 1510)),
  // newspapers and print run
  newsStack: smooth(ramp(f, 1572, 1744)),
  pressStack: smooth(ramp(f, 1673, 1744)),
  pressBurst: f >= 3093 && f < 3257,
  // queue outside the Louvre
  queueGrow: smooth(ramp(f, 2161, 2260)),
  // suitcase with false bottom in Florence & final still life
  suitOpen: f >= 2274 && f < 2522 ? smooth(ramp(f, 2350, 2430)) : 0,
  falseBottom: f >= 2274 && f < 2522 ? smooth(ramp(f, 2410, 2480)) : 0,
  finalOpen: f >= 3466 ? smooth(ramp(f, 3470, 3540)) : 0,
  // courtroom gavel
  gavel: f >= 2649 && f < 2863 ? Math.abs(Math.sin((f - 2649) * 0.16)) * (f > 2700 ? 1 : 0) : 0,
  lampI: lightFor(shotAt(f)).lampI,
});

// ---------- captions ----------
export const captionAt = (f) => {
  const c = CAPS.find((g) => f >= g.start && f < g.end);
  return c ? c.text : '';
};

// ---------- actors ----------
export const SET_BOUNDS = {
  salon:     { x: [-4.20, 4.20], z: [-2.10, 2.60] },
  courtyard: { x: [-4.60, 4.60], z: [0.10, 3.20] },
  guardroom: { x: [-3.00, 3.00], z: [-1.50, 2.00] },
  stair:     { x: [-3.60, 3.60], z: [-0.55, 2.40] },
  street:    { x: [-3.80, 3.80], z: [0.60, 2.80] },
  press:     { x: [-3.20, 3.20], z: [-1.20, 2.00] },
  police:    { x: [-3.20, 3.20], z: [-1.20, 2.00] },
  village:   { x: [-3.00, 3.00], z: [-1.30, 2.00] },
  florence:  { x: [-3.30, 3.30], z: [0.05, 2.20] },
  court:     { x: [-3.80, 3.80], z: [-1.45, 2.30] },
  final:     { x: [-2.60, 2.60], z: [-0.90, 1.80] },
};
// Room interior walls (for the authoring-time wall check; outdoor sets have none)
export const WALLS = {
  salon:     { W: 5.6, BZ: -4.2, FZ: 4.2 },
  guardroom: { W: 4.2, BZ: -3.0, FZ: 3.0 },
  stair:     { W: 5.2, BZ: -4.2, FZ: 4.2 },
  press:     { W: 4.6, BZ: -3.2, FZ: 3.2 },
  police:    { W: 4.6, BZ: -3.2, FZ: 3.2 },
  village:   { W: 4.4, BZ: -3.0, FZ: 3.0 },
  florence:  { W: 4.8, BZ: -3.4, FZ: 3.4 },
  court:     { W: 5.2, BZ: -3.8, FZ: 3.8 },
  final:     { W: 4.2, BZ: -3.0, FZ: 3.0 },
};

// ---------- collision contract ----------
export const CARD_HW = 0.80, CARD_HZ = 0.14;
export const COL_CHAIRS = [-2.2, -0.8, 0.8, 2.2];
const BOX = (x0, x1, z0, z1, name) => ({ x0, x1, z0, z1, name });
export const PROP_BOXES = {
  salon: [
    BOX(-1.45, 1.45, 1.55, 2.05, 'скамья'),
    BOX(-4.95, -4.35, -1.90, -0.60, 'витрина'),
    BOX(4.35, 4.95, -1.90, -0.60, 'витрина'),
  ],
  courtyard: [
    BOX(-4.50, 4.50, -2.20, -1.45, 'ворота'),
    BOX(-3.75, -2.85, -1.75, -1.25, 'доска'),
    BOX(-4.70, -4.30, 0.40, 0.80, 'фонарь'),
    BOX(4.30, 4.70, 0.40, 0.80, 'фонарь'),
  ],
  guardroom: [
    BOX(-1.45, 1.45, -1.50, -0.55, 'стол'),
    BOX(2.60, 3.20, -2.40, -1.80, 'печь'),
  ],
  stair: [
    BOX(-4.80, 4.80, -3.90, -1.40, 'лестница'),
    BOX(-0.95, 0.95, -2.55, -1.70, 'пустая рама'),
  ],
  street: [
    BOX(-6.80, -3.60, -2.60, -1.10, 'киоск'),
    BOX(-3.60, 3.60, -3.10, -2.30, 'фасад'),
    BOX(3.60, 6.80, -2.60, -1.10, 'лавка'),
    BOX(-4.30, -4.00, 2.30, 2.60, 'фонарь'),
    BOX(4.00, 4.30, 2.30, 2.60, 'фонарь'),
  ],
  press: [
    BOX(-3.60, -1.45, -2.60, -1.10, 'печатный станок'),
    BOX(0.90, 2.60, -1.80, -0.85, 'стол'),
  ],
  police: [
    BOX(-1.55, 1.55, -1.55, -0.65, 'стол'),
    BOX(-3.70, -3.05, -2.50, -1.70, 'шкаф'),
  ],
  village: [
    BOX(-1.60, 1.60, -1.75, -0.70, 'стол'),
    BOX(-3.90, -2.95, -2.65, -1.80, 'камин'),
  ],
  florence: [
    BOX(-1.75, 1.75, -1.65, -0.45, 'стол'),
    BOX(-4.20, -3.40, 1.40, 2.05, 'шкаф'),
  ],
  court: [
    BOX(-2.10, 2.10, -3.10, -2.10, 'судейский стол'),
    BOX(-3.40, -1.00, 0.95, 1.45, 'скамья'),
    BOX(1.00, 3.40, 0.95, 1.45, 'скамья'),
  ],
  final: [],
};
export const collidersAt = (T) => [...(PROP_BOXES[T.set] || [])];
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
      if (a.sit && c.name === 'судейский стол' && Math.abs((c.x0 + c.x1) / 2 - a.x) < 0.6) continue;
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
const SET_SCALE = {
  salon: 0.72, courtyard: 0.86, guardroom: 0.74, stair: 0.76, street: 0.88,
  press: 0.74, police: 0.74, village: 0.76, florence: 0.74, court: 0.72, final: 0.72,
};

export const actorsBaseAt = (f, T) => {
  const S = shotAt(f), out = [];
  const add = (who, o, pos, extra) => {
    const B = SET_BOUNDS[S.set];
    const s = SET_SCALE[S.set] || 0.74, hw = CARD_HW * s;
    const x = clamp(pos[0], B.x[0] + hw, B.x[1] - hw);
    const z = clamp(pos[2], B.z[0] + CARD_HZ, B.z[1] - CARD_HZ);
    out.push(act(who, o, [x, extra && extra.y || 0, z], f, { s, ...extra }));
  };

  switch (S.id) {
    case 'fame': {
      const t = smooth(ramp(f, 10, 115)), walk = f < 115 ? f * 0.24 : 0;
      add('visitorA', { expr: 'neutral', L: 'hang', R: 'hang', walk, blink: blink(f, 5), yaw: 0.15 },
          [lerp(-2.6, -0.9, t), 0, 1.10]);
      add('visitorB', { expr: 'neutral', L: 'hang', R: 'pointFwd', walk: walk + 2, blink: blink(f, 17), yaw: 0.20 },
          [lerp(2.6, 1.1, t), 0, 1.05]);
      break;
    }
    case 'smock': {
      const t = smooth(ramp(f, 120, 245));
      add('peruggia', { expr: 'nervous', L: 'carry', R: 'reach', prop: f > 175 ? 'bundle' : null,
                        walk: f > 180 ? f * 0.22 : 0, talk: talkPulse(f, 120, 245),
                        blink: blink(f, 3), lean: 0.05 },
          [lerp(-0.70, 0.75, t), 0, lerp(-0.40, 1.10, t)]);
      break;
    }
    case 'centuries': {
      const t = smooth(ramp(f, 250, 405));
      add('curator', { expr: 'neutral', L: 'hang', R: 'pointUp', blink: blink(f, 11), lean: 0.03 },
          [lerp(-2.8, -1.8, t), 0, 0.90]);
      add('visitorA', { expr: 'curious', L: 'hang', R: 'hang', blink: blink(f, 5), yaw: -0.15 },
          [lerp(2.8, 1.8, t), 0, 1.00]);
      break;
    }
    case 'connoisseurs': {
      add('curator', { expr: 'curious', L: 'pointUp', R: 'hang', talk: talkPulse(f, 409, 505),
                       blink: blink(f, 11), lean: 0.06 }, [-1.20, 0, -0.20]);
      add('visitorA', { expr: 'curious', L: 'hang', R: 'pointUp', blink: blink(f, 5), lean: 0.04 },
          [0.15, 0, -0.35]);
      const t = smooth(ramp(f, 420, 510)), walk = f < 510 ? f * 0.26 : 0;
      add('visitorB', { expr: 'blank', L: 'hang', R: 'hang', walk, blink: blink(f, 17), yaw: -0.35 },
          [lerp(-3.0, 2.9, t), 0, 1.35]);
      break;
    }
    case 'quiet_hall': {
      add('guardA', { expr: 'blank', L: 'cross', R: 'cross', blink: blink(f, 7), lean: -0.03 },
          [2.30, 0, 0.60]);
      add('visitorA', { expr: 'neutral', L: 'hang', R: 'hang', blink: blink(f, 5), yaw: 0.3 },
          [-2.40, 0, 1.10]);
      break;
    }
    case 'theft_flash':
      break; // pure vacant-wall reveal (exact 1911 photo arrangement)
    case 'closed': {
      const t = smooth(ramp(f, 660, 830)), walk = f >= 660 && f < 830 ? f * 0.22 : 0;
      add('peruggia', { expr: 'nervous', L: 'carry', R: 'hide', prop: 'bundle', walk,
                        blink: blink(f, 3), lean: 0.04 }, [lerp(-1.60, 0.20, t), 0, 1.15]);
      add('guardA', { expr: 'stern', L: 'cross', R: 'cross', blink: blink(f, 7) }, [-3.10, 0, 0.45]);
      add('guardB', { expr: 'blank', L: 'hang', R: 'hang', blink: blink(f, 19) }, [3.10, 0, 0.45]);
      break;
    }
    case 'take_down': {
      const lift = T.monaTake, wrap = T.monaWrap;
      add('peruggia', { expr: wrap > 0.5 ? 'smug' : 'nervous',
                        L: lift > 0.35 ? 'frame' : 'reach', R: lift > 0.35 ? 'frame' : 'reach',
                        prop: wrap > 0.45 ? 'bundle' : (lift > 0.55 ? 'painting' : null),
                        talk: talkPulse(f, 834, 1020), blink: blink(f, 3),
                        lean: 0.06 * (1 - lift) - 0.04 * wrap },
          [lerp(-0.60, 0.35, smooth(ramp(f, 930, 1035))), 0, lerp(-0.55, 0.70, smooth(ramp(f, 930, 1035)))]);
      break;
    }
    case 'guards_laugh': {
      const l = talkPulse(f, 1040, 1155);
      add('guardA', { expr: 'laugh', L: 'pointFwd', R: 'handsUp', talk: l, blink: blink(f, 7), lean: 0.08 },
          [-1.45, 0, 0.45]);
      add('guardB', { expr: 'laugh', L: 'handsUp', R: 'handsUp', talk: l * 0.8,
                      blink: blink(f, 19), lean: -0.07 }, [-0.10, 0, 0.30]);
      add('peruggia', { expr: 'nervous', L: 'hide', R: 'hide', prop: 'bundle',
                        blink: blink(f, 3), lean: -0.06 }, [1.85, 0, 0.50]);
      break;
    }
    case 'nobody_notice': {
      const t = smooth(ramp(f, 1155, 1220)), walk = f < 1220 ? f * 0.26 : 0;
      add('visitorA', { expr: 'neutral', L: 'hang', R: 'hang', walk, blink: blink(f, 5), yaw: 0.25 },
          [lerp(-2.9, -0.4, t), 0, 1.05]);
      add('visitorB', { expr: 'neutral', L: 'hang', R: 'hang', walk: walk + 2.2,
                        blink: blink(f, 17), yaw: -0.25 }, [lerp(2.9, 0.7, t), 0, 1.35]);
      break;
    }
    case 'first_sight': {
      add('visitorB', { expr: 'curious', L: 'pointUp', R: 'hang', blink: blink(f, 17), lean: 0.05 },
          [-1.60, 0, 0.35]);
      add('visitorA', { expr: 'curious', L: 'hang', R: 'pointUp', blink: blink(f, 5), lean: 0.03 },
          [0.05, 0, 0.55]);
      add('guardA', { expr: 'blank', L: 'cross', R: 'cross', blink: blink(f, 7) }, [2.20, 0, 0.75]);
      break;
    }
    case 'painter': {
      const t = smooth(ramp(f, 1340, 1440)), walk = f >= 1340 ? f * 0.24 : 0;
      const turn = f < 1340 ? 1 : -1;
      add('beroud', { expr: f < 1340 ? 'curious' : 'shrug', L: 'sketch', R: f < 1340 ? 'pointUp' : 'shrug',
                      prop: f < 1390 ? 'sketch' : null, walk, blink: blink(f, 23),
                      lean: f < 1340 ? 0.06 : -0.04, yaw: turn * 0.12 },
          [f < 1340 ? -0.65 : lerp(-0.65, 2.50, smooth(ramp(f, 1340, 1440))), 0,
           f < 1340 ? 0.25 : lerp(0.25, 1.35, smooth(ramp(f, 1340, 1440)))]);
      break;
    }
    case 'empty_frame': {
      const fnd = smooth(ramp(f, 1460, 1510));
      add('guardA', { expr: fnd > 0.4 ? 'shock' : 'curious', L: 'pointFwd', R: 'handsUp',
                      talk: talkPulse(f, 1465, 1570), blink: blink(f, 7), lean: 0.07 },
          [-1.50, 0, 0.90]);
      add('guardB', { expr: fnd > 0.5 ? 'shock' : 'curious', L: 'handsUp', R: 'handsUp',
                      blink: blink(f, 19), lean: -0.05 }, [0.20, 0, 1.05]);
      add('curator', { expr: 'raised', L: 'cup', R: 'pointFwd', blink: blink(f, 11) },
          [2.25, 0, 0.85]);
      break;
    }
    case 'headlines': {
      add('reporter', { expr: 'grin', L: 'handsUp', R: 'handsUp', prop: 'newspaper',
                        talk: talkPulse(f, 1572, 1673), blink: blink(f, 29), lean: 0.05 },
          [0.10, 0, 1.30]);
      add('visitorA', { expr: 'raised', L: 'wave', R: 'hang', blink: blink(f, 5), yaw: 0.18 },
          [-2.10, 0, 1.85]);
      add('visitorB', { expr: 'raised', L: 'pointFwd', R: 'hang', blink: blink(f, 17), yaw: -0.18 },
          [2.10, 0, 1.75]);
      break;
    }
    case 'press_days': {
      add('reporter', { expr: 'grin', L: 'desk', R: 'pointUp', prop: 'newspaper',
                        talk: talkPulse(f, 1673, 1744), blink: blink(f, 29), lean: 0.05 },
          [-0.35, 0, 0.25]);
      break;
    }
    case 'arrests': {
      const t = smooth(ramp(f, 1800, 2035)), esc = smooth(ramp(f, 1930, 2035));
      add('police', { expr: 'stern', L: 'pointFwd', R: 'cross', talk: talkPulse(f, 1744, 1950),
                      blink: blink(f, 13), lean: 0.05 }, [1.95, 0, 0.35]);
      add('apollinaire', { expr: 'nervous', L: 'shrug', R: 'shrug',
                           talk: talkPulse(f, 1800, 1930), blink: blink(f, 31), lean: -0.05 },
          [lerp(-1.55, -1.95, esc), 0, lerp(0.10, 1.35, esc)]);
      add('picasso', { expr: f > 1880 ? 'shock' : 'doubt', L: 'hang', R: 'handsUp',
                       blink: blink(f, 41), lean: -0.03 },
          [lerp(-0.15, -0.45, esc), 0, lerp(0.35, 1.50, esc)]);
      break;
    }
    case 'reproductions': {
      add('visitorA', { expr: 'smile', L: 'hold', R: 'handsUp', prop: 'repro',
                        talk: talkPulse(f, 2038, 2161), blink: blink(f, 5), lean: 0.04 },
          [-1.25, 0, 0.35]);
      add('crowdB', { expr: 'smile', L: 'hold', R: 'hang', prop: 'repro', propSide: 'L',
                      blink: blink(f, 27), lean: 0.03 }, [0.95, 0, 0.45]);
      break;
    }
    case 'queue': {
      const q = T.queueGrow, walk = f >= 2161 && f < 2255 ? f * 0.22 : 0;
      add('guardA', { expr: 'stern', L: 'cross', R: 'pointFwd', blink: blink(f, 7) },
          [-3.20, 0, 0.55]);
      add('visitorA', { expr: 'curious', L: 'hang', R: 'hang', walk, blink: blink(f, 5) },
          [lerp(-2.20, -1.40, q), 0, 1.55]);
      add('visitorB', { expr: 'curious', L: 'hang', R: 'hang', walk: walk + 1.5, blink: blink(f, 17) },
          [lerp(-0.70, 0.15, q), 0, 1.85]);
      add('crowdA', { expr: 'curious', L: 'hang', R: 'hang', walk: walk + 3.0, blink: blink(f, 25) },
          [lerp(0.80, 1.65, q), 0, 1.55]);
      add('crowdB', { expr: 'curious', L: 'hang', R: 'hang', walk: walk + 4.5, blink: blink(f, 33) },
          [lerp(2.30, 3.10, q), 0, 1.85]);
      break;
    }
    case 'suitcase': {
      const s = T.suitOpen, fb = T.falseBottom;
      add('peruggia', { expr: fb > 0.4 ? 'proud' : 'smug',
                        L: s > 0.3 ? 'pointFwd' : 'carry', R: s > 0.3 ? 'handsUp' : 'hang',
                        prop: s < 0.2 ? 'suitcase' : null,
                        talk: talkPulse(f, 2280, 2480), blink: blink(f, 3), lean: 0.04 },
          [-1.85, 0, 0.65]);
      if (f >= 2400) add('poggi', { expr: fb > 0.5 ? 'shock' : 'stern', L: 'reach', R: 'pointFwd',
                                    talk: talkPulse(f, 2410, 2520), blink: blink(f, 47), lean: 0.06 },
          [1.85, 0, 0.65]);
      if (f >= 2480) add('police', { expr: 'stern', L: 'pointFwd', R: 'cross',
                                    blink: blink(f, 13) }, [3.10, 0, 1.35]);
      break;
    }
    case 'patriot': {
      add('judge', { expr: 'stern', L: 'desk', R: 'gavel', sit: true,
                     talk: talkPulse(f, 2522, 2649), blink: blink(f, 11) }, [0.00, 0, -2.75]);
      add('peruggia', { expr: 'proud', L: 'handsUp', R: 'pointUp', prop: 'flag',
                        talk: talkPulse(f, 2540, 2640), blink: blink(f, 3), lean: 0.05 },
          [-1.35, 0, 0.20]);
      add('poggi', { expr: 'curious', L: 'cross', R: 'hang', blink: blink(f, 47) }, [2.05, 0, 0.30]);
      break;
    }
    case 'hero': {
      const ch = smooth(ramp(f, 2700, 2830));
      add('peruggia', { expr: 'proud', L: 'wave', R: 'pointUp', prop: 'flag',
                        talk: talkPulse(f, 2649, 2863), blink: blink(f, 3), lean: 0.05,
                        wavePhase: 0.3 }, [0.00, 0, lerp(0.10, -0.40, ch)]);
      add('crowdA', { expr: 'laugh', L: 'handsUp', R: 'handsUp', talk: talkPulse(f, 2680, 2850),
                      blink: blink(f, 25), lean: 0.06 }, [-2.15, 0, 0.70]);
      add('crowdB', { expr: 'laugh', L: 'handsUp', R: 'wave', talk: talkPulse(f, 2680, 2850),
                      blink: blink(f, 33), lean: -0.05 }, [2.15, 0, 0.70]);
      break;
    }
    case 'strange':
      break; // vacant wall
    case 'famous': {
      const t = smooth(ramp(f, 2923, 3090)), w = f < 3020 ? f * 0.18 : 0;
      add('visitorA', { expr: 'smile', L: 'pointUp', R: 'hang', blink: blink(f, 5), yaw: 0.1 },
          [lerp(-2.6, -1.8, t), 0, 0.95]);
      add('visitorB', { expr: 'smile', L: 'hold', R: 'pointUp', prop: 'repro',
                        blink: blink(f, 17), yaw: -0.1 }, [lerp(2.6, 1.7, t), 0, 0.95]);
      add('curator', { expr: 'proud', L: 'cross', R: 'cross', blink: blink(f, 11) },
          [0.00, 0, 1.35]);
      break;
    }
    case 'hubbub': {
      const t = smooth(ramp(f, 3093, 3250)), w = f < 3220 ? f * 0.24 : 0;
      add('reporter', { expr: 'grin', L: 'handsUp', R: 'handsUp', prop: 'newspaper',
                        talk: talkPulse(f, 3093, 3257), blink: blink(f, 29), lean: 0.05 },
          [lerp(-2.5, -1.3, t), 0, 1.40]);
      add('crowdA', { expr: 'smile', L: 'hold', R: 'hang', prop: 'newspaper', walk: w,
                      blink: blink(f, 25) }, [lerp(-0.9, 0.2, t), 0, 1.90]);
      add('crowdB', { expr: 'smile', L: 'hang', R: 'pointFwd', walk: w + 2,
                      blink: blink(f, 33) }, [lerp(1.2, 2.4, t), 0, 1.70]);
      break;
    }
    case 'return': {
      const r = T.monaReturn;
      add('visitorA', { expr: r > 0.5 ? 'smile' : 'curious', L: 'hang', R: r > 0.5 ? 'pointUp' : 'hang',
                        blink: blink(f, 5), lean: 0.03 }, [-1.75, 0, 1.25]);
      add('visitorB', { expr: r > 0.5 ? 'smile' : 'curious', L: 'hang', R: r > 0.5 ? 'pointUp' : 'hang',
                        blink: blink(f, 17), lean: 0.03 }, [1.75, 0, 1.25]);
      break;
    }
    case 'double_bottom':
      break; // final still life with the open false-bottom suitcase
  }
  return out;
};

// ---------- per-shot auto framing ----------
export const FIT = {
  fame:          { fovAdd: 0, back: 0.0, kx: 0.98, s: 0.72 },
  smock:         { fovAdd: 0, back: 0.0, kx: 1.0,  s: 0.74 },
  centuries:     { fovAdd: 0, back: 0.0, kx: 0.96, s: 0.72 },
  connoisseurs:  { fovAdd: 2, back: 0.0, kx: 0.92, s: 0.72 },
  quiet_hall:    { fovAdd: 0, back: 0.0, kx: 0.98, s: 0.72 },
  closed:        { fovAdd: 0, back: 0.0, kx: 0.96, s: 0.86 },
  take_down:     { fovAdd: 0, back: 0.0, kx: 1.0,  s: 0.74 },
  guards_laugh:  { fovAdd: 2, back: 0.0, kx: 0.92, s: 0.74 },
  nobody_notice: { fovAdd: 0, back: 0.0, kx: 0.98, s: 0.72 },
  first_sight:   { fovAdd: 0, back: 0.0, kx: 0.96, s: 0.72 },
  painter:       { fovAdd: 2, back: 0.0, kx: 0.94, s: 0.72 },
  empty_frame:   { fovAdd: 2, back: 0.0, kx: 0.92, s: 0.76 },
  headlines:     { fovAdd: 0, back: 0.0, kx: 0.96, s: 0.88 },
  press_days:    { fovAdd: 0, back: 0.0, kx: 1.0,  s: 0.74 },
  arrests:       { fovAdd: 2, back: 0.0, kx: 0.92, s: 0.74 },
  reproductions: { fovAdd: 2, back: 0.0, kx: 0.92, s: 0.76 },
  queue:         { fovAdd: 2, back: 0.0, kx: 0.92, s: 0.84 },
  suitcase:      { fovAdd: 2, back: 0.0, kx: 0.90, s: 0.72 },
  patriot:       { fovAdd: 2, back: 0.0, kx: 0.92, s: 0.72 },
  hero:          { fovAdd: 2, back: 0.0, kx: 0.92, s: 0.72 },
  famous:        { fovAdd: 0, back: 0.0, kx: 0.96, s: 0.72 },
  hubbub:        { fovAdd: 0, back: 0.0, kx: 0.96, s: 0.86 },
  return:        { fovAdd: 0, back: 0.0, kx: 0.98, s: 0.72 },
};

export const ROOM = {
  salon:     { x: [-5.6, 5.6], z: [-4.2, 4.2] },
  guardroom: { x: [-4.2, 4.2], z: [-3.0, 3.0] },
  stair:     { x: [-5.2, 5.2], z: [-4.2, 4.2] },
  press:     { x: [-4.6, 4.6], z: [-3.2, 3.2] },
  police:    { x: [-4.6, 4.6], z: [-3.2, 3.2] },
  village:   { x: [-4.4, 4.4], z: [-3.0, 3.0] },
  florence:  { x: [-4.8, 4.8], z: [-3.4, 3.4] },
  court:     { x: [-5.2, 5.2], z: [-3.8, 3.8] },
  final:     { x: [-4.2, 4.2], z: [-3.0, 3.0] },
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

// Layout solver: keep every inked card inside SET_BOUNDS and clear of props and other cards.
function solveLayout(list, S, T) {
  const Bnd = SET_BOUNDS[S.set], cols = collidersAt(T);
  const clampIn = (a) => {
    const hw = CARD_HW * (a.s || 1);
    a.x = clamp(a.x, Bnd.x[0] + hw, Bnd.x[1] - hw);
    a.z = clamp(a.z, Bnd.z[0] + CARD_HZ, Bnd.z[1] - CARD_HZ);
  };
  for (let it = 0; it < 8; it++) {
    for (const a of list) clampIn(a);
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
    for (const a of list) {
      for (const c of cols) {
        const ab = actorBox(a);
        if (a.sit && c.name === 'судейский стол' && Math.abs((c.x0 + c.x1) / 2 - a.x) < 0.6) continue;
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
