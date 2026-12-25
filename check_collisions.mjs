// Authoring-time collision gate for «Алмазная афера 1871».
// Usage: node check_collisions.mjs  (prints "object Person_N(who) Touched <модель> @frame F")
// Mirrors the 3D colliders registered in web/main.js. Must report 0 touches before rendering.
import { SHOTS, TOTAL, actorsAt, worldAt, SET_BOUNDS } from './web/story.js';

const B = (x0, x1, z0, z1, name) => ({ name, x0, x1, z0, z1 });
const CHAIRS = [-2.2, -0.8, 0.8, 2.2];

const STATIC = {
  bank: [
    B(-1.73, 1.73, -1.53, -0.27, 'стол'),
    B(-4.55, -2.95, -2.06, -1.44, 'шкаф'),
    B(4.05, 4.45, -2.47, -0.73, 'стеллаж'),
    B(-4.25, -3.55, 2.30, 3.00, 'растение'),
    B(3.60, 4.30, 2.40, 3.10, 'растение'),
  ],
  final: [],
  jeweler: [
    B(-1.53, 1.53, -1.46, -0.34, 'верстак'),
    B(-3.46, -1.94, -3.12, -2.68, 'витрина'),
    B(1.94, 3.46, -3.12, -2.68, 'витрина'),
    B(-3.75, -3.05, 1.90, 2.60, 'растение'),
  ],
  hall: [
    B(-2.34, 2.34, -1.64, 0.04, 'стол'),
    B(-0.52, 0.52, -4.16, -3.90, 'часы'),
  ],
  street: [
    B(-3.60, 3.60, -2.55, -1.30, 'фасад банка'),
    B(-1.60, 1.60, -1.52, -0.65, 'ступени'),
    ...[-2.85, -1.20, 1.20, 2.85].map((x) => B(x - 0.25, x + 0.25, -1.50, -1.00, 'колонна')),
    B(-8.75, -4.05, 0.45, 0.65, 'фасад магазина'),
    B(4.05, 8.75, 0.45, 0.65, 'фасад магазина'),
    B(0.01, 0.29, 1.85, 2.05, 'кошелёк'),
  ],
  desert: [
    B(-1.16, 1.16, -1.57, 0.07, 'камень'),
    B(0.24, 1.00, -1.73, -0.97, 'яма'),
    B(-1.94, -1.76, -1.84, -1.66, 'вывеска'),
  ],
};

function collidersFor(f, T) {
  const list = [...(STATIC[T.set] || [])];
  if (T.set === 'bank') {
    // The vault door swings into the room as vaultOpen grows.
    if (T.vaultOpen > 0.15) list.push(B(0.35, 2.25, -3.30, -1.45, 'дверь сейфа'));
    else list.push(B(1.45, 3.65, -3.55, -3.20, 'дверь сейфа'));
  }
  if (T.set === 'hall') {
    for (const x of CHAIRS) list.push(B(x - 0.26, x + 0.26, -2.22, -1.68, 'стул'));
  }
  if (T.set === 'desert' && T.wagonGo !== undefined) {
    const wx = 1.2 + T.wagonGo * 5.2;
    list.push(B(wx - 1.25, wx + 1.25, 1.15, 2.55, 'карета'));
  }
  return list;
}

const overlaps = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
const seen = new Map();
let touches = 0;

for (let f = 0; f < TOTAL; f++) {
  const T = worldAt(f), S = SHOTS.find((s) => f >= s.a && f <= s.b);
  const actors = actorsAt(f, T), cols = collidersFor(f, T), BND = SET_BOUNDS[T.set];
  for (let i = 0; i < actors.length; i++) {
    const a = actors[i];
    const half = 0.55 * (a.s || 1);
    const box = { x0: a.x - half, x1: a.x + half, z0: a.z - 0.06, z1: a.z + 0.06 };
    // wall check (only the interior room walls; open sets bounded by SET_BOUNDS)
    if (['bank', 'final', 'jeweler', 'hall'].includes(T.set)) {
      const W = { bank: 4.8, final: 4.8, jeweler: 4.2, hall: 5.6 }[T.set];
      const BZ = { bank: -3.6, final: -3.6, jeweler: -3.2, hall: -4.2 }[T.set];
      const FZ = -BZ;
      if (box.x0 < -W + 0.10 || box.x1 > W - 0.10 || box.z0 < BZ + 0.10 || box.z1 > FZ - 0.10) {
        const key = `Person_${i + 1}(${a.who})|стена`;
        if (!seen.has(key)) { seen.set(key, f); console.log(`object ${key.split('|')[0]} Touched стена @frame ${f} (${S.id})`); }
        touches++;
      }
    }
    if (box.x0 < BND.x[0] - 1e-6 || box.x1 > BND.x[1] + 1e-6 || box.z0 < BND.z[0] - 1e-6 || box.z1 > BND.z[1] + 1e-6) {
      const key = `Person_${i + 1}(${a.who})|граница`;
      if (!seen.has(key)) { seen.set(key, f); console.log(`object ${key.split('|')[0]} Touched граница сцены @frame ${f} (${S.id})`); }
      touches++;
    }
    for (const c of cols) {
      // A seated actor is supposed to occupy its chair's footprint.
      if (a.sit && c.name === 'стул' && Math.abs((c.x0 + c.x1) / 2 - a.x) < 0.35) continue;
      if (overlaps(box, c)) {
        const key = `Person_${i + 1}(${a.who})|${c.name}`;
        if (!seen.has(key)) { seen.set(key, f); console.log(`object ${key.split('|')[0]} Touched ${c.name} @frame ${f} (${S.id})`); }
        touches++;
      }
    }
    // actor-on-actor overlap (no cloned / merged bodies)
    for (let j = i + 1; j < actors.length; j++) {
      const b = actors[j], hb = 0.55 * (b.s || 1);
      const b2 = { x0: b.x - hb, x1: b.x + hb, z0: b.z - 0.06, z1: b.z + 0.06 };
      if (overlaps(box, b2)) {
        const key = `Person_${i + 1}(${a.who})|Person_${j + 1}(${b.who})`;
        if (!seen.has(key)) { seen.set(key, f); console.log(`object ${key.split('|')[0]} Touched ${key.split('|')[1]} @frame ${f} (${S.id})`); }
        touches++;
      }
    }
  }
}
console.log(`COLLISION CHECK: ${touches} touches across ${TOTAL} frames, ${seen.size} unique pairs`);
process.exit(touches ? 1 : 0);
