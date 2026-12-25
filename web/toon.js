// Doodle cast for «Мона Лиза: кража века» (1911), in the doodle-shorts-remotion style.
// Flat hand-drawn bean-head cards in 900x1000 design space (wide margins for raised arms
// and full hats), soles near y=978. Metric doodle coords use PP = 620 design px/m.
export const INK = '#2a1d1a';
export const PP = 620;
const X = (x) => 450 + x * PP;
const Y = (z) => 992 - z * PP;
const R0 = 0.27, W = 0.27, H = 0.36, HIP = 0.4;

// 1911 Paris / Florence figures: white smock, kepi uniforms, berets, court robes.
export const CAST = {
  peruggia:    { shirt: '#eae5d8', collar: '#d8d1c0', tie: null,      hair: '#31261c', style: 'short',  hat: 'cap',    facial: 'mustache', detail: 'smock' },
  beroud:      { shirt: '#6b523c', collar: '#f2ead8', tie: '#8d3a2f', hair: '#5c4b3b', style: 'fringe', hat: 'beret',  facial: 'beard',    detail: 'pocket' },
  guardA:      { shirt: '#2c3f5c', collar: '#e9e4d6', tie: '#c8a24b', hair: '#2b241e', style: 'short',  hat: 'kepi',   facial: 'mustache', detail: 'uniform' },
  guardB:      { shirt: '#344a68', collar: '#e9e4d6', tie: '#c8a24b', hair: '#46382c', style: 'slick',  hat: 'kepi',   facial: 'none',     detail: 'uniform' },
  curator:     { shirt: '#31323a', collar: '#f7f4ec', tie: '#8d2d2c', hair: '#8a8580', style: 'slick',  hat: 'top',    facial: 'beard',    detail: 'watch' },
  apollinaire: { shirt: '#5d6a78', collar: '#f3ebda', tie: '#b64638', hair: '#2e2520', style: 'fringe', hat: null,     facial: 'glasses',  detail: 'scarf' },
  picasso:     { shirt: '#d9d2c0', collar: '#f7f2e6', tie: null,      hair: '#241d1a', style: 'slick',  hat: 'beret',  facial: 'none',     detail: 'striped' },
  poggi:       { shirt: '#3c3e52', collar: '#faf5e8', tie: '#b08a3c', hair: '#9b9a97', style: 'slick',  hat: 'fedora', facial: 'glasses',  detail: 'watch' },
  judge:       { shirt: '#24242c', collar: '#f5f1e6', tie: null,      hair: '#8c8984', style: 'bald',   hat: null,     facial: 'glasses',  detail: 'robe' },
  police:      { shirt: '#263854', collar: '#e9e4d6', tie: '#d0a84e', hair: '#332922', style: 'short',  hat: 'kepi',   facial: 'mustache', detail: 'uniform' },
  reporter:    { shirt: '#7e6144', collar: '#f3ebda', tie: '#425c73', hair: '#483728', style: 'short',  hat: 'fedora', facial: 'none',     detail: 'pocket' },
  visitorA:    { shirt: '#8c4652', collar: '#f5edda', tie: null,      hair: '#4a3325', style: 'fringe', hat: 'cloche', facial: 'none',     detail: 'buttons' },
  visitorB:    { shirt: '#4c6b59', collar: '#f5f1e6', tie: '#7e4a2d', hair: '#332721', style: 'short',  hat: 'bowler', facial: 'mustache', detail: 'vest' },
  crowdA:      { shirt: '#a37a4b', collar: '#f0e7d4', tie: null,      hair: '#3c2e24', style: 'fringe', hat: 'cloche', facial: 'none',     detail: 'buttons' },
  crowdB:      { shirt: '#46627c', collar: '#f5f1e6', tie: '#8e3a32', hair: '#5b4b3d', style: 'short',  hat: 'bowler', facial: 'beard',    detail: 'pocket' },
};

const EXPR = {
  neutral: { eyes: 'oval', brow: [0, 0], mouth: ['flat', 0] },
  smile:   { eyes: 'oval', brow: [-0.15, 0], mouth: ['grin', 0.8] },
  grin:    { eyes: 'oval', brow: [-0.15, 0], mouth: ['grin', 1] },
  laugh:   { eyes: 'happy', brow: [0.25, 0.03], mouth: ['open', 0.85], shake: true },
  curious: { eyes: 'oval', brow: [0.12, -0.22], mouth: ['flat', 0.05] },
  raised:  { eyes: 'wide', brow: [-0.35, 0.02], mouth: ['o', 0.5] },
  shock:   { eyes: 'wide', brow: [0.55, 0.06], mouth: ['open', 0.95], sweat: true, shake: true },
  nervous: { eyes: 'wide', brow: [0.4, 0.03], mouth: ['squiggle', 0], sweat: true, look: -0.35 },
  stern:   { eyes: 'lid', brow: [-0.45, -0.02], mouth: ['flat', -0.2] },
  blank:   { eyes: 'lid', brow: [0, -0.01], mouth: ['o', 0.3] },
  smug:    { eyes: 'lid', brow: [0.25, 0.015], mouth: ['smirk', 0.6] },
  frown:   { eyes: 'lid', brow: [-0.4, -0.02], mouth: ['flat', -0.3] },
  proud:   { eyes: 'happy', brow: [0.2, 0.02], mouth: ['grin', 0.8] },
  realize: { eyes: 'wide', brow: [0.45, 0.05], mouth: ['o', 0.7] },
  doubt:   { eyes: 'lid', brow: [0.35, -0.18], mouth: ['squiggle', 0] },
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)).join(',')})`;
};

// absolute [x, z] in raw doodle metres (side = -1 front/left arm, +1 back/right arm)
// Raised hands stay clearly outside the head circle (radius 0.27) so arm lines
// are never hidden behind the head — no "detached hand" artefacts.
const POSES = {
  hang:     (s) => [s * 0.25, 0.43],
  desk:     (s) => [s * 0.24, 0.58],
  table:    (s) => [s * 0.28, 0.80],
  hold:     (s) => [s * 0.26, 0.72],
  pointUp:  (s) => [s * 0.42, 1.04],
  pointFwd: (s) => [s * 0.46, 0.76],
  handsUp:  (s) => [s * 0.40, 0.98],
  wave:     (s) => [s * 0.42, 1.00],
  reach:    (s) => [s * 0.46, 0.86],
  shrug:    (s) => [s * 0.42, 0.82],
  cross:    (s) => [s * 0.16, 0.60],
  cup:      (s) => [s * 0.40, 0.96],
  carry:    (s) => [s * 0.28, 0.58],
  hide:     (s) => [s * 0.10, 0.42],
  bid:      (s) => [s * 0.42, 1.10],
  frame:    (s) => [s * 0.40, 0.96],
  sketch:   (s) => [s * 0.26, 0.82],
  lantern:  (s) => [s * 0.36, 0.84],
};

function handPos(pose, side, f, walk, stride, phase = 0) {
  let [x, z] = (POSES[pose] || POSES.hang)(side);
  if (['wave', 'bid', 'shrug'].includes(pose)) {
    const w = f * 0.42 + phase, amp = pose === 'bid' ? 0.08 : 0.06;
    x += Math.sin(w) * amp; z += Math.cos(w) * 0.06;
  }
  if (['handsUp', 'cup'].includes(pose)) {
    const w = f * 0.26 + phase;
    z += Math.sin(w) * 0.035; x += side * Math.sin(w) * 0.02;
  }
  if (['pointUp', 'pointFwd', 'reach'].includes(pose)) {
    z += Math.sin(f * 0.28 + phase) * 0.03;
    x += side * Math.cos(f * 0.28 + phase) * 0.02;
  }
  if (['hold', 'desk', 'reach', 'carry', 'sketch', 'lantern'].includes(pose)) {
    z += Math.sin(f * 0.16 + phase) * 0.012;
  }
  if (walk && ['hang', 'desk', 'carry', 'cross'].includes(pose)) {
    x += -side * stride * 0.09;
    z += Math.abs(stride) * 0.07;
  }
  // keep hands (with their 30 px ink circle) inside the 900x1000 card — no clipped arms
  return [clamp(x, -0.52, 0.52), clamp(z, 0.06, 1.16)];
}

// ---------- 2D held props (drawn anchored to a hand) ----------
function propDraw(g, kind, x, y, f) {
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  if (kind === 'painting') {
    // small Renaissance-framed Mona Lisa held by a hand
    g.rotate(-0.06);
    g.fillStyle = '#b58b43'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.roundRect(-58, -84, 116, 168, 4); g.fill(); g.stroke();
    g.strokeStyle = '#e6c879'; g.lineWidth = 4; g.strokeRect(-50, -76, 100, 152);
    g.fillStyle = '#4c3c2b'; g.fillRect(-42, -68, 84, 136);
    // miniature portrait: face, dark hair, folded hands
    g.fillStyle = '#c9a77e'; g.beginPath(); g.ellipse(0, -18, 26, 34, 0, 0, 7); g.fill();
    g.fillStyle = '#2e221a'; g.beginPath(); g.arc(0, -30, 27, Math.PI, 0); g.fill();
    g.fillStyle = '#2a211b'; g.beginPath(); g.moveTo(-34, 68); g.quadraticCurveTo(-30, 20, 0, 16);
    g.quadraticCurveTo(30, 20, 34, 68); g.closePath(); g.fill();
    g.fillStyle = '#8e6d42'; g.beginPath(); g.ellipse(-10, 52, 16, 7, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(12, 56, 15, 7, 0, 0, 7); g.fill();
  } else if (kind === 'bundle') {
    // white museum smock wrapped around the stolen panel, tied with cord
    g.rotate(0.08);
    g.fillStyle = '#eee9dc'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.roundRect(-76, -64, 152, 128, 18); g.fill(); g.stroke();
    g.strokeStyle = '#b9b09b'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-44, -52); g.quadraticCurveTo(0, -24, 48, -50);
    g.moveTo(-50, 44); g.quadraticCurveTo(0, 18, 50, 46); g.stroke();
    g.strokeStyle = '#7e5f3c'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(-74, -4); g.lineTo(74, 6); g.stroke();
    g.fillStyle = '#8a6a42'; g.beginPath(); g.arc(0, 1, 9, 0, 7); g.fill(); g.stroke();
  } else if (kind === 'emptyFrame') {
    g.rotate(0.06);
    g.fillStyle = '#b58b43'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.roundRect(-70, -90, 140, 180, 4); g.fill(); g.stroke();
    g.fillStyle = '#e0d7c2'; g.fillRect(-58, -78, 116, 156);
    g.strokeStyle = '#6e563a'; g.lineWidth = 3; g.strokeRect(-58, -78, 116, 156);
    // four iron pegs
    g.fillStyle = '#444';
    for (const [px, py] of [[-45, -64], [45, -64], [-45, 64], [45, 64]]) { g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill(); }
  } else if (kind === 'newspaper') {
    g.rotate(-0.08); g.fillStyle = '#efe5cd'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.roundRect(-64, -80, 128, 160, 2); g.fill(); g.stroke();
    g.fillStyle = '#241d19'; g.font = 'bold 19px Georgia, serif'; g.textAlign = 'center';
    g.fillText('VOLÉE!', 0, -44);
    g.font = 'bold 12px Georgia, serif'; g.fillText('MONA LISA', 0, -24);
    for (let i = 0; i < 7; i++) { g.fillRect(-52, -12 + i * 13, 104 - (i % 3) * 16, 5); }
  } else if (kind === 'repro') {
    g.rotate(0.09); g.fillStyle = '#f3ecd8'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.roundRect(-48, -68, 96, 136, 2); g.fill(); g.stroke();
    g.fillStyle = '#4b3a2a'; g.fillRect(-38, -56, 76, 100);
    g.fillStyle = '#c8a67d'; g.beginPath(); g.ellipse(0, -14, 20, 26, 0, 0, 7); g.fill();
    g.fillStyle = '#241c16'; g.beginPath(); g.arc(0, -24, 21, Math.PI, 0); g.fill();
    g.fillStyle = '#2a211b'; g.beginPath(); g.moveTo(-26, 44); g.quadraticCurveTo(0, 6, 26, 44); g.closePath(); g.fill();
    g.fillStyle = '#2b221b'; g.font = 'bold 13px Georgia, serif'; g.textAlign = 'center'; g.fillText('ДЖОКОНДА', 0, 58);
  } else if (kind === 'suitcase') {
    g.rotate(-0.04); g.fillStyle = '#7a4b2c'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.roundRect(-82, -46, 164, 100, 8); g.fill(); g.stroke();
    g.strokeStyle = '#c89d62'; g.lineWidth = 3; g.strokeRect(-72, -36, 144, 80);
    g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-24, -46); g.lineTo(-24, -66); g.lineTo(24, -66); g.lineTo(24, -46); g.stroke();
    g.fillStyle = '#d4b26c'; g.fillRect(-14, -4, 28, 16); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(-14, -4, 28, 16);
  } else if (kind === 'sketch') {
    g.rotate(0.12); g.fillStyle = '#8b5d3b'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.roundRect(-52, -64, 104, 128, 4); g.fill(); g.stroke();
    g.fillStyle = '#f3ead6'; g.fillRect(-42, -54, 84, 108);
    g.strokeStyle = '#6b5745'; g.lineWidth = 3; g.strokeRect(-42, -54, 84, 108);
    g.strokeStyle = '#4e3f34'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(0, -12, 22, 28, 0, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(-28, 38); g.quadraticCurveTo(0, 14, 28, 38); g.stroke();
  } else if (kind === 'lantern') {
    g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.arc(0, -52, 16, Math.PI, 0); g.stroke();
    g.fillStyle = '#3b3a36'; g.fillRect(-28, -34, 56, 12); g.fillRect(-32, 44, 64, 12);
    g.fillStyle = 'rgba(255,224,140,.85)'; g.fillRect(-24, -22, 48, 66);
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(-24, -22, 48, 66);
    g.beginPath(); g.moveTo(-24, -22); g.lineTo(24, 44); g.moveTo(24, -22); g.lineTo(-24, 44); g.stroke();
    g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(0, 20, 10, 0, 7); g.fill();
  } else if (kind === 'flag') {
    g.rotate(-0.12); g.strokeStyle = '#6b4626'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(-4, 66); g.lineTo(-4, -70); g.stroke();
    g.fillStyle = '#2c8a4b'; g.fillRect(-2, -68, 40, 56);
    g.fillStyle = '#f5f2e8'; g.fillRect(38, -68, 40, 56);
    g.fillStyle = '#c63935'; g.fillRect(78, -68, 40, 56);
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-2, -68, 120, 56);
    g.fillStyle = '#2b5aa8'; g.beginPath(); g.arc(58, -40, 13, 0, 7); g.fill();
  }
  g.restore();
}

/** Draw one doodle character card. ctx is transformed to 900x1000 design space. */
export function drawCast(g, who, o = {}, f = 0) {
  const C = CAST[who] || CAST.visitorA;
  const E = EXPR[o.expr || 'neutral'] || EXPR.neutral;
  const blink = !!o.blink;
  const walk = o.walk || 0;
  const stride = walk ? Math.sin(walk) : 0;
  const stepBob = walk ? Math.abs(Math.sin(walk)) * 0.018 : 0;
  const breathe = Math.sin(f / 15) * 0.012;
  const bonk = clamp(o.bonk || 0, 0, 1);
  const sq = (o.squash ?? 1) * (1 + breathe + stepBob) * (1 - 0.07 * bonk);
  const sit = !!o.sit;
  const hip = sit ? 0.44 : (o.hip ?? HIP) + stepBob;
  const lean = (o.lean ?? 0) + (walk ? Math.sin(walk) * 0.045 : 0) + Math.sin(f / 23) * 0.008;
  const tilt = (o.tilt ?? 0) + (E.shake ? Math.sin(f * 0.9) * 0.03 : 0) + (walk ? Math.sin(walk) * 0.035 : 0);
  const lookX = o.look ?? 0;

  const stroke = (w, col = INK) => { g.strokeStyle = col; g.lineWidth = w * PP; };
  const B = (x, z) => {
    const c = Math.cos(lean), s = Math.sin(lean);
    return [x * c + z * s, hip - x * s + z * c];
  };
  const limb = (a, b, bend) => {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const cx = (a[0] + b[0]) / 2 - dz * bend, cz = (a[1] + b[1]) / 2 + dx * bend;
    stroke(0.032); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(cx), Y(cz), X(b[0]), Y(b[1])); g.stroke();
  };
  const hand = (h) => {
    g.fillStyle = INK; g.beginPath(); g.arc(X(h[0]), Y(h[1]), 0.048 * PP, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(X(h[0] - 0.016), Y(h[1] + 0.016), 0.009 * PP, 0.006 * PP, 0.6, 0, 7); g.fill();
  };

  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';

  const bh = H * sq, bw = W / Math.sqrt(sq);

  // legs: seated (thighs on chair seat, shins down) or standing / walking
  const feet = [];
  for (const s of [1, -1]) {
    if (sit) {
      const knee = [s * W * 0.22 + 0.06, hip - 0.02];
      const foot = [s * W * 0.22 + 0.08, 0.022];
      feet.push(foot);
      limb(B(s * W * 0.2, hip), knee, -0.04);
      limb(knee, foot, 0.03);
    } else {
      const ph = walk ? walk + (s > 0 ? 0 : Math.PI) : 0;
      const swing = walk ? Math.sin(ph) * 0.085 : 0;
      const lift = walk ? Math.max(0, Math.cos(ph)) * 0.048 : 0;
      const foot = [s * W * 0.2 + swing, 0.022 + lift];
      feet.push(foot);
      limb(B(s * W * 0.2, 0.04), foot, s * 0.05);
    }
    g.fillStyle = '#3a2c22'; g.beginPath();
    g.ellipse(X(feet[feet.length - 1][0] + 0.018), Y(feet[feet.length - 1][1]), 0.058 * PP, 0.028 * PP, 0, 0, 7); g.fill();
    stroke(0.010); g.stroke();
  }

  const shB = B(W * 0.44, bh * 0.72), shF = B(-W * 0.44, bh * 0.72);
  const R = o.R || 'hang', L = o.L || 'hang';
  const hB = o.handB || handPos(R, 1, f, walk, stride, o.wavePhase || 0);
  const hF = o.handF || handPos(L, -1, f, walk, -stride, (o.wavePhase || 0) + Math.PI);
  limb(shB, hB, o.bendB ?? -0.12); hand(hB);

  // capsule torso with flat shaded edge, collar, tie / period detail
  g.save();
  const o0 = B(0, 0); g.translate(X(o0[0]), Y(o0[1])); g.rotate(lean);
  const body = () => { g.beginPath(); g.roundRect(-bw / 2 * PP, -bh * PP, bw * PP, bh * PP, bw * 0.45 * PP); };
  g.fillStyle = C.shirt; body(); g.fill();
  g.save(); body(); g.clip(); g.fillStyle = shade(C.shirt, 0.62); g.fillRect(bw * 0.2 * PP, -bh * PP, bw * PP, bh * PP); g.restore();
  stroke(0.028); body(); g.stroke();
  g.fillStyle = C.collar; stroke(0.01);
  g.beginPath(); g.moveTo(-W * 0.2 * PP, -bh * PP); g.lineTo(0, -bh * 0.62 * PP); g.lineTo(W * 0.2 * PP, -bh * PP); g.closePath(); g.fill(); g.stroke();
  if (C.tie) {
    g.fillStyle = C.tie;
    g.beginPath(); g.moveTo(-W * 0.035 * PP, -bh * 0.95 * PP); g.lineTo(W * 0.035 * PP, -bh * 0.95 * PP);
    g.lineTo(W * 0.05 * PP, -bh * 0.55 * PP); g.lineTo(0, -bh * 0.48 * PP); g.lineTo(-W * 0.05 * PP, -bh * 0.55 * PP); g.closePath(); g.fill(); g.stroke();
  }
  if (C.detail === 'pocket') {
    g.fillStyle = shade(C.shirt, 0.72); g.strokeStyle = INK; g.lineWidth = 4;
    g.fillRect(W * 0.12 * PP, -bh * 0.52 * PP, W * 0.24 * PP, bh * 0.22 * PP);
    g.strokeRect(W * 0.12 * PP, -bh * 0.52 * PP, W * 0.24 * PP, bh * 0.22 * PP);
  }
  if (C.detail === 'buttons') {
    g.fillStyle = INK; for (const k of [0.68, 0.48, 0.28]) { g.beginPath(); g.arc(0, -bh * k * PP, 7, 0, 7); g.fill(); }
  }
  if (C.detail === 'vest') {
    g.fillStyle = '#8f673e'; g.strokeStyle = INK; g.lineWidth = 5;
    g.fillRect(-bw * 0.42 * PP, -bh * 0.36 * PP, bw * 0.84 * PP, bh * 0.34 * PP);
    g.strokeRect(-bw * 0.42 * PP, -bh * 0.36 * PP, bw * 0.84 * PP, bh * 0.34 * PP);
  }
  if (C.detail === 'watch') {
    g.strokeStyle = '#c9a34e'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-bw * 0.34 * PP, -bh * 0.28 * PP); g.quadraticCurveTo(0, -bh * 0.12 * PP, bw * 0.34 * PP, -bh * 0.30 * PP); g.stroke();
    g.fillStyle = '#d7b357'; g.strokeStyle = INK; g.lineWidth = 3;
    g.beginPath(); g.arc(0, -bh * 0.17 * PP, 10, 0, 7); g.fill(); g.stroke();
  }
  if (C.detail === 'smock') {
    // Peruggia's white museum worker's smock: long coat, patch pocket, cord belt
    g.fillStyle = '#f4f0e4'; g.strokeStyle = INK; g.lineWidth = 5;
    g.fillRect(-bw * 0.46 * PP, -bh * 0.94 * PP, bw * 0.92 * PP, bh * 0.92 * PP);
    g.strokeRect(-bw * 0.46 * PP, -bh * 0.94 * PP, bw * 0.92 * PP, bh * 0.92 * PP);
    g.strokeStyle = '#9a917d'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-bw * 0.44 * PP, -bh * 0.34 * PP); g.lineTo(bw * 0.44 * PP, -bh * 0.34 * PP); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 4;
    g.strokeRect(bw * 0.10 * PP, -bh * 0.62 * PP, bw * 0.28 * PP, bh * 0.20 * PP);
    g.fillStyle = INK; for (const k of [0.76, 0.60, 0.44]) { g.beginPath(); g.arc(0, -bh * k * PP, 4.5, 0, 7); g.fill(); }
  }
  if (C.detail === 'uniform') {
    // Louvre guard / French police double-breasted jacket, epaulettes & brass buttons
    g.strokeStyle = '#d3ae52'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-bw * 0.38 * PP, -bh * 0.92 * PP); g.lineTo(-bw * 0.42 * PP, -bh * 0.80 * PP);
    g.moveTo(bw * 0.38 * PP, -bh * 0.92 * PP); g.lineTo(bw * 0.42 * PP, -bh * 0.80 * PP); g.stroke();
    g.fillStyle = '#d7b35a'; g.strokeStyle = INK; g.lineWidth = 3;
    for (const s of [-1, 1]) for (const k of [0.68, 0.44]) {
      g.beginPath(); g.arc(s * bw * 0.22 * PP, -bh * k * PP, 6, 0, 7); g.fill(); g.stroke();
    }
  }
  if (C.detail === 'striped') {
    g.save(); body(); g.clip();
    g.strokeStyle = '#303842'; g.lineWidth = 9;
    for (let y = -bh * PP; y < 0; y += 34) { g.beginPath(); g.moveTo(-bw * PP, y); g.lineTo(bw * PP, y); g.stroke(); }
    g.restore();
  }
  if (C.detail === 'scarf') {
    g.fillStyle = '#a83b32'; g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-bw * 0.28 * PP, -bh * 0.94 * PP); g.lineTo(bw * 0.24 * PP, -bh * 0.94 * PP);
    g.lineTo(bw * 0.30 * PP, -bh * 0.62 * PP); g.lineTo(-bw * 0.06 * PP, -bh * 0.56 * PP); g.closePath(); g.fill(); g.stroke();
  }
  if (C.detail === 'robe') {
    g.fillStyle = '#1e1f26'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-bw * 0.56 * PP, -bh * 0.10 * PP); g.lineTo(-bw * 0.46 * PP, -bh * 0.98 * PP);
    g.lineTo(bw * 0.46 * PP, -bh * 0.98 * PP); g.lineTo(bw * 0.56 * PP, -bh * 0.10 * PP); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f0ece0'; g.fillRect(-bw * 0.16 * PP, -bh * 0.96 * PP, bw * 0.32 * PP, bh * 0.14 * PP);
    g.strokeRect(-bw * 0.16 * PP, -bh * 0.96 * PP, bw * 0.32 * PP, bh * 0.14 * PP);
  }
  g.restore();

  limb(shF, hF, o.bendF ?? 0.12); hand(hF);

  // head: cream circle with subtle shaded crescent + highlight
  const top = B(0, bh + R0 * 0.78);
  // held prop anchored to a hand
  const pk = o.prop || null;
  const right = o.propSide === 'R';
  const propHand = right ? hB : hF;
  if (pk === 'lantern') propDraw(g, pk, X(top[0]) + 40, Y(top[1]) + 24, f);
  else if (pk) {
    // Anchor the prop directly to the gripping hand (no floating paper/frame).
    const wide = ['painting', 'bundle', 'emptyFrame', 'newspaper', 'suitcase', 'flag'].includes(pk);
    const dx = wide ? (right ? 74 : -74) : (right ? 28 : -28);
    const dy = pk === 'flag' ? -48 : (wide ? -6 : -24);
    const margin = wide ? (pk === 'flag' ? 132 : 96) : 72;
    const px = clamp(X(propHand[0]) + dx, margin, 900 - margin);
    const py = clamp(Y(propHand[1]) + dy, 90, 930);
    if (wide) {
      g.strokeStyle = INK; g.lineWidth = 5; g.beginPath();
      g.moveTo(X(propHand[0]), Y(propHand[1])); g.lineTo(px + (right ? -40 : 40), py); g.stroke();
    }
    propDraw(g, pk, px, py, f);
  }
  const hr = R0 * (1 + 0.14 * bonk);
  const shk = E.shake ? Math.sin(f * 0.85) * 0.008 : 0;
  g.save();
  g.translate(X(top[0] + shk), Y(top[1] + shk));
  g.rotate(lean * 0.7 + tilt + 0.06 * bonk + (o.headTilt || 0));
  const r = hr * PP;
  g.fillStyle = '#f5f1ea'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
  g.fillStyle = '#d8d2c8'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.arc(-r * 0.1, -r * 0.08, r * 0.82, 0, 7, true); g.fill('evenodd');
  g.restore();
  stroke(0.028); g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();

  // solid hair with fringe, bob, spikes or bald
  if (C.hair) {
    g.fillStyle = C.hair; g.beginPath(); g.arc(0, 0, r * 1.05, Math.PI, Math.PI * 2);
    const fr = C.style === 'slick' ? 0.55 : 0.46;
    if (C.style === 'fringe') {
      g.lineTo(r * 0.86, -r * 0.28); g.lineTo(r * 0.34, -r * 0.24);
      g.lineTo(-r * 0.18, -r * 0.34); g.lineTo(-r * 0.86, -r * 0.22);
    } else {
      g.lineTo(r * 0.85, -r * (fr - 0.04)); g.lineTo(r * 0.45, -r * (fr + 0.02));
      g.lineTo(-r * 0.2, -r * (fr + 0.06)); g.lineTo(-r * 0.8, -r * fr);
    }
    g.closePath(); g.fill(); stroke(0.022); g.stroke();
  }
  stroke(0.012, '#ffffff'); g.beginPath(); g.arc(-r * 0.15, -r * 0.2, r * 0.75, Math.PI * 1.25, Math.PI * 1.5); g.stroke();

  // period headgear: flat cap, beret, kepi, bowler, top hat, fedora, cloche
  if (C.hat) {
    g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round';
    if (C.hat === 'top') {
      g.fillStyle = '#25262a';
      g.beginPath(); g.ellipse(0, -r * 0.68, r * 1.36, r * 0.22, 0, 0, 7); g.fill(); g.stroke();
      g.fillRect(-r * 0.78, -r * 1.92, r * 1.56, r * 1.28); g.strokeRect(-r * 0.78, -r * 1.92, r * 1.56, r * 1.28);
      g.fillStyle = '#8e3633'; g.fillRect(-r * 0.78, -r * 0.92, r * 1.56, r * 0.18); g.strokeRect(-r * 0.78, -r * 0.92, r * 1.56, r * 0.18);
    } else if (C.hat === 'bowler') {
      g.fillStyle = '#3c3834';
      g.beginPath(); g.ellipse(0, -r * 0.66, r * 1.24, r * 0.22, 0, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.arc(0, -r * 0.82, r * 0.80, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    } else if (C.hat === 'cap' || C.hat === 'fedora') {
      g.fillStyle = C.hat === 'cap' ? '#5c5348' : '#4c3d31';
      g.beginPath(); g.ellipse(0, -r * 0.64, r * 1.20, r * 0.22, -0.06, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.76, -r * 0.66);
      g.quadraticCurveTo(-r * 0.62, -r * 1.44, 0, -r * 1.40);
      g.quadraticCurveTo(r * 0.64, -r * 1.42, r * 0.76, -r * 0.66); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#2a2420'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-r * 0.76, -r * 0.84); g.lineTo(r * 0.76, -r * 0.84); g.stroke();
    } else if (C.hat === 'beret') {
      g.fillStyle = '#34343b';
      g.beginPath(); g.ellipse(-r * 0.06, -r * 0.96, r * 1.02, r * 0.40, -0.12, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.06, -r * 1.34); g.lineTo(-r * 0.02, -r * 1.54); g.stroke();
    } else if (C.hat === 'kepi') {
      g.fillStyle = '#263854';
      g.beginPath(); g.ellipse(0, -r * 0.74, r * 1.18, r * 0.20, 0, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.80, -r * 0.74); g.lineTo(-r * 0.64, -r * 1.26);
      g.lineTo(r * 0.64, -r * 1.26); g.lineTo(r * 0.80, -r * 0.74); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#d5ae52'; g.beginPath(); g.arc(0, -r * 1.00, r * 0.12, 0, 7); g.fill();
    } else if (C.hat === 'cloche') {
      g.fillStyle = '#8c5260';
      g.beginPath(); g.arc(0, -r * 0.52, r * 0.96, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, -r * 0.50, r * 1.10, r * 0.20, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#e2c07c'; g.beginPath(); g.arc(r * 0.62, -r * 0.64, r * 0.14, 0, 7); g.fill(); g.stroke();
    }
  }

  // eyes + eyebrows
  let eyes = E.eyes;
  if (blink && ['oval', 'wide', 'lid'].includes(eyes)) eyes = 'closed';
  const lx = lookX * r;
  const [bt, bhh] = E.brow;
  for (const s of [-1, 1]) {
    const ex = s * r * 0.34, ey = -r * 0.02;
    g.fillStyle = INK;
    if (eyes === 'oval') {
      g.beginPath(); g.ellipse(ex + lx * 0.06, ey, r * 0.095, r * 0.13, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex + lx * 0.06 - r * 0.03, ey - r * 0.05, r * 0.03, r * 0.035, 0, 0, 7); g.fill();
    } else if (eyes === 'wide') {
      g.fillStyle = '#fff'; stroke(0.016); g.beginPath(); g.ellipse(ex, ey, r * 0.19, r * 0.15, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.ellipse(ex + lx * 0.09, ey + (E.look ?? 0) * -r * 0.1, r * 0.045, r * 0.05, 0, 0, 7); g.fill();
    } else if (eyes === 'lid') {
      g.beginPath(); g.ellipse(ex + lx * 0.05, ey + r * 0.02, r * 0.09, r * 0.08, 0, 0, 7); g.fill();
      stroke(0.018); g.beginPath(); g.moveTo(ex - r * 0.14, ey - r * 0.045); g.lineTo(ex + r * 0.14, ey - r * 0.045); g.stroke();
    } else if (eyes === 'happy') {
      stroke(0.022); g.beginPath(); g.arc(ex, ey + r * 0.07, r * 0.12, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    } else if (eyes === 'closed') {
      stroke(0.018); g.beginPath(); g.arc(ex, ey - r * 0.08, r * 0.11, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
    }
    const by = ey - r * 0.27 - bhh * r * 2 - (eyes === 'wide' ? 0.04 * r : 0);
    const inner = ex - s * r * 0.13, outer = ex + s * r * 0.15;
    stroke(0.028); g.beginPath(); g.moveTo(outer, by + bt * r * 0.07);
    g.lineTo((inner + outer) / 2, by - r * 0.02); g.lineTo(inner, by - bt * r * 0.14); g.stroke();
  }
  if (C.facial === 'glasses') {
    g.strokeStyle = '#3a322c'; g.lineWidth = 5;
    for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 0.34, -r * 0.02, r * 0.22, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(-r * 0.12, -r * 0.02); g.lineTo(r * 0.12, -r * 0.02); g.stroke();
  }

  // mouth with talk articulation
  let [mt, mp] = E.mouth;
  const tk = clamp(o.talk || 0, 0, 1);
  if (tk > 0.15 && ['flat', 'smirk', 'squiggle', 'pressed'].includes(mt)) { mt = 'open'; mp = 0.4 + 0.6 * tk; }
  const my = r * 0.45, mx = lx * 0.04;
  stroke(0.018);
  if (mt === 'flat') { g.beginPath(); g.moveTo(mx - r * 0.17, my); g.quadraticCurveTo(mx, my - mp * r * 0.12, mx + r * 0.17, my); g.stroke(); }
  else if (mt === 'smirk') { g.beginPath(); g.moveTo(mx - r * 0.14, my); g.quadraticCurveTo(mx + r * 0.05, my + r * 0.12, mx + r * 0.22, my - r * 0.08); g.stroke(); }
  else if (mt === 'squiggle') { g.beginPath(); for (let i = 0; i <= 16; i++) { const x = -r * 0.22 + (i / 16) * r * 0.44; const yy = my + Math.sin((x / r) * 20) * r * 0.045; i ? g.lineTo(mx + x, yy) : g.moveTo(mx + x, yy); } g.stroke(); }
  else if (mt === 'o') { g.fillStyle = '#5e1f22'; g.beginPath(); g.ellipse(mx, my, r * 0.07 * (0.7 + mp), r * 0.09 * (0.7 + mp), 0, 0, 7); g.fill(); g.stroke(); }
  else if (mt === 'grin') {
    const mw = r * 0.36;
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(mx - mw, my - r * 0.05); g.quadraticCurveTo(mx, my + r * 0.36 * mp, mx + mw, my - r * 0.05); g.closePath(); g.fill(); g.stroke();
    stroke(0.008); for (const k of [-0.5, -0.17, 0.17, 0.5]) { g.beginPath(); g.moveTo(mx + k * mw, my - r * 0.04); g.lineTo(mx + k * mw * 0.95, my + r * 0.13 * mp); g.stroke(); }
  } else if (mt === 'open') {
    g.fillStyle = '#5e1f22'; g.beginPath(); g.ellipse(mx, my + r * 0.03, r * 0.18, r * (0.08 + 0.19 * mp), 0, 0, 7); g.fill(); g.stroke();
  }
  // mustache / beard
  if (C.facial === 'mustache') {
    g.fillStyle = C.hair || '#3b2a1e'; g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, my - r * 0.12);
    g.quadraticCurveTo(-r * 0.22, my - r * 0.30, -r * 0.38, my - r * 0.06);
    g.quadraticCurveTo(-r * 0.16, my - r * 0.04, 0, my - r * 0.10);
    g.quadraticCurveTo(r * 0.16, my - r * 0.04, r * 0.38, my - r * 0.06);
    g.quadraticCurveTo(r * 0.22, my - r * 0.30, 0, my - r * 0.12); g.fill(); g.stroke();
  }
  if (C.facial === 'beard') {
    g.fillStyle = C.hair || '#4a3425'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(0, r * 0.42, r * 0.58, 0.1, Math.PI - 0.1);
    g.quadraticCurveTo(0, r * 1.22, -r * 0.55, r * 0.62); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#5e1f22'; g.beginPath(); g.ellipse(0, my + r * 0.05, r * 0.13, r * 0.08, 0, 0, 7); g.fill();
  }
  if (E.sweat) {
    g.fillStyle = '#8ad2ee'; stroke(0.012); g.beginPath();
    g.moveTo(r * 0.8, -r * 0.42); g.quadraticCurveTo(r * 0.96, -r * 0.16, r * 0.8, -r * 0.08);
    g.quadraticCurveTo(r * 0.64, -r * 0.16, r * 0.8, -r * 0.42); g.fill(); g.stroke();
  }
  g.restore();
  g.restore();
}
export const blinkAt = (f, seed) => {
  const per = 41 + (seed * 17) % 37, ph = (f + seed * 13) % per;
  return ph < 2 ? 1 : 0;
};
