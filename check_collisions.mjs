// Authoring-time collision gate for «Алмазная афера 1871».
// Usage: node check_collisions.mjs  (prints "object Person_N(who) Touched <модель> @frame F")
// Uses the exact same card footprints, colliders and layout solver as web/main.js.
import { SHOTS, TOTAL, actorsAt, worldAt, SET_BOUNDS, CARD_HW, CARD_HZ, actorBox, collidersAt, boxesHit } from './web/story.js';

const seen = new Map();
let touches = 0;

for (let f = 0; f < TOTAL; f++) {
  const T = worldAt(f), S = SHOTS.find((s) => f >= s.a && f <= s.b);
  const actors = actorsAt(f, T), cols = collidersAt(T), BND = SET_BOUNDS[T.set];
  for (let i = 0; i < actors.length; i++) {
    const a = actors[i], box = actorBox(a);
    // wall check (interior rooms)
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
      if (a.sit && c.name === 'стул' && Math.abs((c.x0 + c.x1) / 2 - a.x) < 0.35) continue;
      if (boxesHit(box, c)) {
        const key = `Person_${i + 1}(${a.who})|${c.name}`;
        if (!seen.has(key)) { seen.set(key, f); console.log(`object ${key.split('|')[0]} Touched ${c.name} @frame ${f} (${S.id})`); }
        touches++;
      }
    }
    // actor-on-actor overlap across full inked card widths (no merged bodies / cut arms)
    for (let j = i + 1; j < actors.length; j++) {
      if (boxesHit(box, actorBox(actors[j]))) {
        const key = `Person_${i + 1}(${a.who})|Person_${j + 1}(${actors[j].who})`;
        if (!seen.has(key)) { seen.set(key, f); console.log(`object ${key.split('|')[0]} Touched ${key.split('|')[1]} @frame ${f} (${S.id})`); }
        touches++;
      }
    }
  }
}
console.log(`COLLISION CHECK (card half-width ${CARD_HW}, half-depth ${CARD_HZ}): ${touches} touches across ${TOTAL} frames, ${seen.size} unique pairs`);
process.exit(touches ? 1 : 0);
