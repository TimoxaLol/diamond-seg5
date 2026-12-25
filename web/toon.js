// Doodle cast for the 1871 diamond hoax, ported from doodle-shorts-remotion.
// Flat hand-drawn bean-head cards in 900x1000 design space (wide margins for raised arms
// and full top hats), soles near y=978. Metric doodle coords use PP = 620 design px/m.
export const INK = '#2a1d1a';
export const PP = 620;
const X = (x) => 450 + x * PP;
const Y = (z) => 992 - z * PP;
const R0 = 0.27, W = 0.27, H = 0.36, HIP = 0.4;

export const CAST = {
  arnold:    { shirt: '#c79a5e', collar: '#f5edda', tie: '#7c462d', hair: '#3b2a1e', style: 'short', hat: 'slouch', facial: 'mustache', detail: 'vest' },
  slack:     { shirt: '#5a86ad', collar: '#f2ead8', tie: '#a33d33', hair: '#4a3425', style: 'short', hat: 'bowler', facial: 'beard', detail: 'buttons' },
  ralston:   { shirt: '#343b4d', collar: '#f7f4ec', tie: '#b08a3c', hair: '#403730', style: 'slick', hat: 'top', facial: 'mustache', detail: 'watch' },
  bankerA:   { shirt: '#4d5b6e', collar: '#f5f1e6', tie: '#8e2f2b', hair: '#2b2421', style: 'slick', hat: 'top', facial: 'none', detail: 'buttons' },
  bankerB:   { shirt: '#6d4e6a', collar: '#f5f1e6', tie: '#2e4b6b', hair: '#5a4b3d', style: 'fringe', hat: 'top', facial: 'mustache', detail: 'pocket' },
  bankerC:   { shirt: '#3f6d5b', collar: '#f5f1e6', tie: '#a67732', hair: null, style: 'bald', hat: 'top', facial: 'none', detail: 'buttons' },
  jeweler:   { shirt: '#3b6b63', collar: '#f7f4ea', tie: '#8c4a2f', hair: '#9aa0a4', style: 'short', hat: null, facial: 'glasses', detail: 'apron' },
  investorA: { shirt: '#7c3340', collar: '#faf5e8', tie: '#c69a3a', hair: '#382c24', style: 'slick', hat: 'top', facial: 'mustache', detail: 'watch' },
  investorB: { shirt: '#2d4b6b', collar: '#faf5e8', tie: '#333333', hair: '#6c6259', style: 'short', hat: 'top', facial: 'beard', detail: 'buttons' },
  geologist: { shirt: '#9c8a5b', collar: '#e8dec6', tie: null, hair: '#594738', style: 'short', hat: 'field', facial: 'mustache', detail: 'pocket' },
  everyman:  { shirt: '#b95a45', collar: '#f3ebda', tie: null, hair: '#2d2420', style: 'fringe', hat: null, facial: 'none', detail: 'pocket' },
  newsboy:   { shirt: '#548a6a', collar: '#f1e9d8', tie: null, hair: '#4b3525', style: 'short', hat: 'cap', facial: 'none', detail: 'buttons' },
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
  reach:    (s) => [s * 0.46, 0.72],
  shrug:    (s) => [s * 0.42, 0.82],
  cross:    (s) => [s * 0.16, 0.60],
  cup:      (s) => [s * 0.40, 0.96],
  carry:    (s) => [s * 0.28, 0.58],
  hide:     (s) => [s * 0.10, 0.42],
  bid:      (s) => [s * 0.42, 1.10],
  loupe:    (s) => [s * 0.24, 0.98],
  stamp:    (s) => [s * 0.34, 0.78],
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
  if (['pointUp', 'pointFwd'].includes(pose)) {
    z += Math.sin(f * 0.28 + phase) * 0.03;
    x += side * Math.cos(f * 0.28 + phase) * 0.02;
  }
  if (['hold', 'desk', 'reach', 'carry'].includes(pose)) {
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
  if (kind === 'check') {
    g.rotate(-0.08); g.fillStyle = '#f3e6c4'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.roundRect(-92, -42, 184, 84, 3); g.fill(); g.stroke();
    g.strokeStyle = '#31435a'; g.lineWidth = 3; g.strokeRect(-82, -32, 164, 64);
    g.fillStyle = '#26384e'; g.font = 'bold 25px Georgia, serif'; g.textAlign = 'center';
    g.fillText('$600 000', 0, -2); g.font = 'italic 13px Georgia, serif'; g.fillText('БАНК КАЛИФОРНИИ', 0, 20);
  } else if (kind === 'sack') {
    g.rotate(0.06); g.fillStyle = '#c6a678'; g.strokeStyle = INK; g.lineWidth = 9;
    g.beginPath(); g.moveTo(-24, -35); g.quadraticCurveTo(-64, 14, -46, 72);
    g.quadraticCurveTo(0, 92, 46, 72); g.quadraticCurveTo(64, 14, 24, -35); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#8a6a3e'; g.lineWidth = 4;
    for (let i = -36; i <= 36; i += 12) { g.beginPath(); g.moveTo(i, -28); g.lineTo(i * 1.1, 72); g.stroke(); }
    g.strokeStyle = '#7d4e2c'; g.lineWidth = 7; g.beginPath(); g.moveTo(-26, -30); g.lineTo(26, -30); g.stroke();
  } else if (kind === 'wallet') {
    g.rotate(-0.14); g.fillStyle = '#6d3f28'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.roundRect(-46, -28, 92, 56, 6); g.fill(); g.stroke();
    g.fillStyle = '#c7a35e'; g.beginPath(); g.roundRect(-10, -8, 22, 16, 2); g.fill();
  } else if (kind === 'gem') {
    const s = 1 + Math.sin(f * 0.25) * 0.06; g.scale(s, s);
    g.fillStyle = '#dff4ff'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, -48); g.lineTo(38, -14); g.lineTo(0, 48); g.lineTo(-38, -14); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#7eabc8'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-38, -14); g.lineTo(38, -14); g.moveTo(0, -48); g.lineTo(-16, -14); g.lineTo(0, 48); g.lineTo(16, -14); g.closePath(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-12, -22, 6, 0, 7); g.fill();
  } else if (kind === 'news') {
    g.rotate(0.08); g.fillStyle = '#efe6cf'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.roundRect(-62, -76, 124, 152, 2); g.fill(); g.stroke();
    g.fillStyle = '#241d19'; g.font = 'bold 19px Georgia, serif'; g.textAlign = 'center';
    g.fillText('АЛМАЗЫ!', 0, -42);
    for (let i = 0; i < 7; i++) { g.fillRect(-50, -24 + i * 14, 100 - (i % 3) * 16, 5); }
  } else if (kind === 'gold') {
    g.fillStyle = '#e6b43c'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(-32, 18); g.lineTo(-18, -24); g.lineTo(16, -32); g.lineTo(38, 2); g.lineTo(18, 30); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(-4, -10, 8, 0, 7); g.fill();
  } else if (kind === 'pick') {
    g.rotate(-0.6); g.strokeStyle = '#6b4626'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -60); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#88939d'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-48, -62); g.quadraticCurveTo(0, -82, 50, -56); g.lineTo(42, -42); g.quadraticCurveTo(0, -62, -44, -48); g.closePath(); g.fill(); g.stroke();
  } else if (kind === 'loupe') {
    g.strokeStyle = '#b48a3e'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.stroke();
    g.fillStyle = 'rgba(210,235,245,.65)'; g.beginPath(); g.arc(0, 0, 21, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.stroke();
    g.strokeStyle = '#6b4626'; g.lineWidth = 8; g.beginPath(); g.moveTo(20, 18); g.lineTo(44, 44); g.stroke();
  }
  g.restore();
}

/** Draw one doodle character card. ctx is transformed to 900x1000 design space. */
export function drawCast(g, who, o = {}, f = 0) {
  const C = CAST[who] || CAST.arnold;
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
  if (C.detail === 'apron') {
    g.fillStyle = '#e7dfcd'; g.strokeStyle = INK; g.lineWidth = 5;
    g.fillRect(-bw * 0.39 * PP, -bh * 0.56 * PP, bw * 0.78 * PP, bh * 0.54 * PP);
    g.strokeRect(-bw * 0.39 * PP, -bh * 0.56 * PP, bw * 0.78 * PP, bh * 0.54 * PP);
  }
  g.restore();

  limb(shF, hF, o.bendF ?? 0.12); hand(hF);

  // head: cream circle with subtle shaded crescent + highlight
  const top = B(0, bh + R0 * 0.78);
  // held prop anchored to a hand
  const pk = o.prop || null;
  const right = o.propSide === 'R';
  const propHand = right ? hB : hF;
  if (pk === 'loupe') propDraw(g, pk, X(top[0]) + 40, Y(top[1]) + 24, f);
  else if (pk) {
    // Anchor the prop directly to the gripping hand (no floating paper/cheque).
    const dx = pk === 'check' ? (right ? 62 : -62) : (right ? 28 : -28);
    const dy = pk === 'check' ? 22 : -24;
    const margin = pk === 'check' ? 104 : 72;
    const px = clamp(X(propHand[0]) + dx, margin, 900 - margin);
    const py = clamp(Y(propHand[1]) + dy, 56, 940);
    if (pk === 'check') {
      // visible grip line from hand to the corner of the cheque
      g.strokeStyle = INK; g.lineWidth = 5; g.beginPath();
      g.moveTo(X(propHand[0]), Y(propHand[1])); g.lineTo(px, py - 20); g.stroke();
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
    if (C.style === 'spiky') for (let i = 0; i < 6; i++) {
      const a = Math.PI * (1.08 + i * 0.17);
      g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.9);
      g.lineTo(Math.cos(a + 0.08) * r * 1.24, Math.sin(a + 0.08) * r * 1.18);
      g.lineTo(Math.cos(a + 0.17) * r, Math.sin(a + 0.17) * r * 0.9); g.fill();
    }
  }
  stroke(0.012, '#ffffff'); g.beginPath(); g.arc(-r * 0.15, -r * 0.2, r * 0.75, Math.PI * 1.25, Math.PI * 1.5); g.stroke();

  // period headgear: slouch hat, bowler, top hat, field hat, newsboy cap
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
    } else if (C.hat === 'slouch' || C.hat === 'field') {
      g.fillStyle = C.hat === 'slouch' ? '#8b6743' : '#b09a68';
      g.beginPath(); g.ellipse(0, -r * 0.62, r * 1.44, r * 0.26, -0.08, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.76, -r * 0.66);
      g.quadraticCurveTo(-r * 0.62, -r * 1.62, 0, -r * 1.55);
      g.quadraticCurveTo(r * 0.64, -r * 1.56, r * 0.76, -r * 0.66); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#4b3420'; g.lineWidth = 6; g.beginPath(); g.moveTo(-r * 0.78, -r * 0.82); g.lineTo(r * 0.78, -r * 0.82); g.stroke();
    } else if (C.hat === 'cap') {
      g.fillStyle = '#5e6f7a';
      g.beginPath(); g.arc(0, -r * 0.62, r * 0.86, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(r * 0.60, -r * 0.64, r * 0.62, r * 0.13, 0.1, 0, 7); g.fill(); g.stroke();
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
