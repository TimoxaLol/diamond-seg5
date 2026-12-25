// Painted canvas textures for the 3D world (deterministic, flat-with-dark-seams style).
import * as THREE from './lib/three.module.js';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, rx = 1, ry = 1, clamp = false) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const speckle = (g, w, h, r, n, cols, rad = [1, 3]) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.ellipse(r() * w, r() * h, rad[0] + r() * rad[1], rad[0] + r() * rad[1] * 0.7, r() * 3, 0, 7); g.fill(); } };

export function planks(seed = 1, rot = 0) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 8, w = 512 / n;
  for (let i = 0; i < n; i++) {
    const L = 52 + r() * 10, H = 30 + r() * 6;
    g.fillStyle = hsl(H, 42, L); g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 14; k++) { g.strokeStyle = hsl(H - 4, 40, L - 10 - r() * 8, 0.5); g.lineWidth = 1 + r() * 2; g.beginPath(); const x = i * w + 4 + r() * (w - 8); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 6 - 3, 170, x + r() * 6 - 3, 340, x + r() * 4 - 2, 512); g.stroke(); }
    const cut = r() * 512; g.fillStyle = 'rgba(40,24,14,.9)'; g.fillRect(i * w, cut, w, 4);
    for (const y of [cut - 18, cut + 18]) { g.fillStyle = '#2b2620'; g.beginPath(); g.arc(i * w + w * 0.3, y, 2.6, 0, 7); g.arc(i * w + w * 0.7, y, 2.6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(30,18,10,.95)'; g.fillRect(i * w, 0, 3, 512);
    if (r() < 0.5) { g.fillStyle = hsl(H, 40, L - 16, .8); g.beginPath(); g.ellipse(i * w + w / 2, r() * 512, 5, 9, 0, 0, 7); g.fill(); }
  }
  return c;
}
export function beam(seed = 2, base = [30, 40, 40]) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = hsl(base[0], base[1], base[2]); g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 40; k++) { g.strokeStyle = hsl(base[0] - 3, base[1], base[2] - 8 - r() * 10, .45); g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x + r() * 10 - 5, 512); g.stroke(); }
  return c;
}
export function plaster(seed = 8, hue = 40) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = hsl(hue, 40, 86); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = hsl(hue, 30, 76 + r() * 8, .5); g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 16, 0, 0, 7); g.fill(); }
  g.fillStyle = hsl(hue, 20, 60, .5); g.fillRect(0, 236, 256, 20);
  return c;
}
export function roof(seed = 9) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#7b2e1c'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const x = col * 32 + (row % 2) * 16, y = row * 32; g.fillStyle = hsl(12 + r() * 8, 58, 42 + r() * 10);
    g.beginPath(); g.ellipse(x + 16, y + 16, 14, 17, 0, 0, Math.PI); g.lineTo(x + 2, y); g.fill();
    g.fillStyle = 'rgba(255,220,180,.25)'; g.fillRect(x + 6, y + 2, 5, 22);
  }
  return c;
}
export function radial(col = '0,0,0', a = 0.55) {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}

// ---------- new painted materials for the office & town ----------
/** Cream parquet floor with herringbone-ish planks and dark seams */
export function parquet(seed = 21) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, 512, 512);
  const bw = 64, bh = 128;
  for (let row = -1; row < 6; row++) for (let col = -1; col < 10; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh / 2;
    const L = 74 + r() * 8;
    g.fillStyle = hsl(38 + r() * 6, 38, L); g.fillRect(x + 2, y + 2, bw - 4, bh / 2 - 4);
    g.strokeStyle = 'rgba(92,66,40,.45)'; g.lineWidth = 1.5; g.strokeRect(x + 2, y + 2, bw - 4, bh / 2 - 4);
    for (let k = 0; k < 4; k++) { g.strokeStyle = `rgba(140,102,60,${.18 + r() * .2})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 6 + r() * (bw - 12), y + 3); g.lineTo(x + 6 + r() * (bw - 12), y + bh / 2 - 3); g.stroke(); }
  }
  return c;
}
/** Pale-blue office wallpaper with subtle vertical stripes, wainscot seam and fine speckle */
export function officeWall(seed = 22) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#cfe4ef'; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, 0, 14, 512); g.fillStyle = 'rgba(110,150,175,.08)'; g.fillRect(x + 22, 0, 10, 512); }
  for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(100,140,165,${.04 + r() * .06})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2, 0, 0, 7); g.fill(); }
  g.fillStyle = '#9db8c8'; g.fillRect(0, 486, 512, 26);
  return c;
}
/** Dark walnut desk wood with rich grain and dark join seams */
export function walnut(seed = 23) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#5b3a24'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 10; i++) {
    const y = i * 51.2;
    g.fillStyle = hsl(24 + r() * 5, 42, 31 + r() * 7); g.fillRect(0, y, 512, 51.2);
    for (let k = 0; k < 16; k++) {
      g.strokeStyle = `rgba(34,20,12,${.2 + r() * .35})`; g.lineWidth = 1 + r() * 2.2;
      g.beginPath(); const yy = y + r() * 51; g.moveTo(0, yy); g.bezierCurveTo(160, yy + r() * 10 - 5, 340, yy + r() * 10 - 5, 512, yy + r() * 5 - 2); g.stroke();
    }
    g.fillStyle = 'rgba(24,14,8,.65)'; g.fillRect(0, y, 512, 3);
  }
  for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(30,18,10,.8)'; g.fillRect(r() * 400, 0, 3, 512); }
  return c;
}
/** Cream certificate paper: ornate border, red ribbon, silver embossed seal, no readable words */
export function certificate(seed = 24) {
  const [c, g] = cv(512, 720), r = rng(seed);
  g.fillStyle = '#f6ecd4'; g.fillRect(0, 0, 512, 720);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(170,145,100,${.04 + r() * .06})`; g.beginPath(); g.ellipse(r() * 512, r() * 720, 2 + r() * 8, 1 + r() * 4, r() * 3, 0, 7); g.fill(); }
  // decorative double border
  g.strokeStyle = '#b4924a'; g.lineWidth = 10; g.strokeRect(22, 22, 468, 676);
  g.strokeStyle = '#75562c'; g.lineWidth = 3; g.strokeRect(38, 38, 436, 644);
  for (const [x, y] of [[44, 44], [468, 44], [44, 676], [468, 676]]) {
    g.fillStyle = '#b4924a'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
  }
  // fake calligraphic lines (no readable text)
  g.strokeStyle = 'rgba(80,60,40,.45)'; g.lineWidth = 5; g.lineCap = 'round';
  for (const [y, w] of [[150, 260], [200, 340], [250, 290], [300, 320]]) {
    g.beginPath(); g.moveTo(256 - w / 2, y); for (let x = 256 - w / 2; x <= 256 + w / 2; x += 16) g.lineTo(x, y + (r() - .5) * 8); g.stroke();
  }
  // tiny moon sketch
  g.fillStyle = '#d9c894'; g.beginPath(); g.arc(256, 410, 68, 0, 7); g.fill();
  g.fillStyle = '#b7a46d'; for (const [dx, dy, rr] of [[-20, -14, 11], [22, 8, 15], [-6, 28, 8], [30, -26, 7]]) { g.beginPath(); g.arc(256 + dx, 410 + dy, rr, 0, 7); g.fill(); }
  // red ribbon across bottom
  g.fillStyle = '#c6292e'; g.fillRect(0, 545, 512, 54);
  g.fillStyle = '#8e1a21'; g.fillRect(0, 545, 512, 8); g.fillRect(0, 591, 512, 8);
  g.fillStyle = '#e35458'; g.fillRect(0, 558, 512, 6);
  // silver wax seal
  const sx = 256, sy = 572;
  g.fillStyle = '#7c818a'; g.beginPath(); g.arc(sx + 3, sy + 4, 58, 0, 7); g.fill();
  const gr = g.createRadialGradient(sx - 16, sy - 18, 6, sx, sy, 56);
  gr.addColorStop(0, '#f4f6fa'); gr.addColorStop(.6, '#c8cdd6'); gr.addColorStop(1, '#8b919c');
  g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, 55, 0, 7); g.fill();
  g.strokeStyle = '#5b606b'; g.lineWidth = 4; g.beginPath(); g.arc(sx, sy, 55, 0, 7); g.stroke();
  g.strokeStyle = '#a4aab4'; g.lineWidth = 3; g.beginPath(); g.arc(sx, sy, 42, 0, 7); g.stroke();
  // moon & star emboss inside seal
  g.fillStyle = '#8e95a0'; g.beginPath(); g.arc(sx, sy, 22, 0, 7); g.fill();
  g.fillStyle = '#dfe3ea'; g.beginPath(); g.arc(sx - 7, sy - 7, 6, 0, 7); g.arc(sx + 8, sy + 5, 5, 0, 7); g.fill();
  return c;
}
/** Lunar map poster: simple moon circles & craters, no text */
export function moonPoster(seed = 25) {
  const [c, g] = cv(640, 900), r = rng(seed);
  const bg = g.createLinearGradient(0, 0, 0, 900);
  bg.addColorStop(0, '#162140'); bg.addColorStop(.6, '#26365e'); bg.addColorStop(1, '#101a34');
  g.fillStyle = bg; g.fillRect(0, 0, 640, 900);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,250,220,${.35 + r() * .6})`; g.beginPath(); g.arc(r() * 640, r() * 900, .7 + r() * 2.2, 0, 7); g.fill(); }
  // orbit rings
  g.strokeStyle = 'rgba(220,210,170,.28)'; g.lineWidth = 2;
  for (const rr of [170, 245, 300]) { g.beginPath(); g.ellipse(320, 450, rr, rr * 0.72, -.35, 0, 7); g.stroke(); }
  // main moon
  const mg = g.createRadialGradient(285, 400, 25, 320, 440, 195);
  mg.addColorStop(0, '#f6efd8'); mg.addColorStop(.7, '#d8cba8'); mg.addColorStop(1, '#9e9378');
  g.fillStyle = mg; g.beginPath(); g.arc(320, 440, 190, 0, 7); g.fill();
  g.strokeStyle = '#564d3a'; g.lineWidth = 6; g.beginPath(); g.arc(320, 440, 190, 0, 7); g.stroke();
  const craters = [[-72, -58, 34], [58, -80, 22], [92, 32, 40], [-40, 72, 26], [12, -12, 18], [-110, 22, 16], [36, 108, 14], [-10, -120, 12]];
  for (const [dx, dy, rr] of craters) {
    g.fillStyle = 'rgba(120,108,86,.48)'; g.beginPath(); g.arc(320 + dx, 440 + dy, rr, 0, 7); g.fill();
    g.strokeStyle = 'rgba(80,70,52,.65)'; g.lineWidth = 3; g.beginPath(); g.arc(320 + dx, 440 + dy, rr, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,250,232,.45)'; g.beginPath(); g.arc(320 + dx - rr * .25, 440 + dy - rr * .25, rr * .55, 0, 7); g.fill();
  }
  // small phase moons
  for (const [x, y, rr] of [[95, 145, 34], [540, 210, 26], [525, 740, 38], [110, 760, 22]]) {
    g.fillStyle = '#e5d9b6'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
    g.fillStyle = '#1b2747'; g.beginPath(); g.arc(x + rr * .55, y - rr * .12, rr * .82, 0, 7); g.fill();
    g.strokeStyle = '#c9b98e'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke();
  }
  g.strokeStyle = '#c8a962'; g.lineWidth = 12; g.strokeRect(16, 16, 608, 868);
  return c;
}
/** Storefront sign with Russian lettering */
export function signBoard(text = 'ЛУННЫЕ УЧАСТКИ', sub = 'ОФИС ПРОДАЖ', bg = '#1d2b4e') {
  const [c, g] = cv(1024, 320), r = rng(31);
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 320);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${.02 + r() * .04})`; g.beginPath(); g.ellipse(r() * 1024, r() * 320, 4 + r() * 20, 2 + r() * 8, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#e3c170'; g.lineWidth = 12; g.strokeRect(14, 14, 996, 292);
  g.strokeStyle = '#9a7a3c'; g.lineWidth = 3; g.strokeRect(28, 28, 968, 264);
  // little moon emblem
  g.fillStyle = '#f2e6c2'; g.beginPath(); g.arc(95, 160, 46, 0, 7); g.fill();
  g.fillStyle = bg; g.beginPath(); g.arc(116, 150, 38, 0, 7); g.fill();
  g.fillStyle = '#e3c170'; g.font = 'bold 74px DejaVu Sans, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(text, 172, 138);
  g.fillStyle = '#c8d8f0'; g.font = 'bold 38px DejaVu Sans, sans-serif'; g.fillText(sub, 176, 224);
  return c;
}
/** Painted town view seen through the window / storefront (billboard, no ink) */
export function townView(seed = 32, dusk = false) {
  const [c, g] = cv(1024, 640), r = rng(seed);
  const sky = g.createLinearGradient(0, 0, 0, 440);
  if (dusk) { sky.addColorStop(0, '#3f4c80'); sky.addColorStop(.6, '#b5837a'); sky.addColorStop(1, '#e8b38b'); }
  else { sky.addColorStop(0, '#6ba9dd'); sky.addColorStop(.7, '#b9dcf0'); sky.addColorStop(1, '#e5eef2'); }
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 640);
  // clouds
  for (let i = 0; i < 7; i++) { const x = r() * 1024, y = 50 + r() * 180; g.fillStyle = dusk ? 'rgba(255,215,190,.6)' : 'rgba(255,255,255,.85)'; for (let k = 0; k < 4; k++) g.ellipse(x + k * 30 - 45, y + (r() - .5) * 16, 42 + r() * 24, 18 + r() * 10, 0, 0, 7), g.fill(); }
  // distant hills
  g.fillStyle = dusk ? '#6c7492' : '#8fb092'; g.beginPath(); g.moveTo(0, 430); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, 390 + Math.sin(x * .008) * 40 + r() * 14); g.lineTo(1024, 640); g.lineTo(0, 640); g.fill();
  // row of little town houses
  for (let x = -30; x < 1060; ) {
    const w = 90 + r() * 90, h = 130 + r() * 120;
    const hue = [18, 34, 200, 45][(r() * 4) | 0];
    g.fillStyle = dusk ? `hsl(${hue},22%,${48 + r() * 10}%)` : `hsl(${hue},42%,${68 + r() * 12}%)`;
    g.fillRect(x, 470 - h, w, h + 80);
    g.strokeStyle = 'rgba(50,40,35,.6)'; g.lineWidth = 4; g.strokeRect(x, 470 - h, w, h + 80);
    g.fillStyle = dusk ? '#583e3e' : '#a04432';
    g.beginPath(); g.moveTo(x - 12, 470 - h); g.lineTo(x + w / 2, 410 - h); g.lineTo(x + w + 12, 470 - h); g.closePath(); g.fill();
    for (const wx of [x + 20, x + w - 45]) { g.fillStyle = dusk ? '#f5d188' : '#4a7290'; g.fillRect(wx, 490 - h, 26, 34); g.strokeStyle = '#3b3029'; g.lineWidth = 3; g.strokeRect(wx, 490 - h, 26, 34); }
    x += w + 8;
  }
  // trees
  for (const tx of [70, 340, 720, 960]) {
    g.fillStyle = '#5b402c'; g.fillRect(tx - 6, 405, 12, 100);
    g.fillStyle = dusk ? '#46603f' : '#4f8446'; g.beginPath(); g.arc(tx, 390, 42 + r() * 14, 0, 7); g.fill();
  }
  // street
  g.fillStyle = dusk ? '#5d5b68' : '#9a958a'; g.fillRect(0, 520, 1024, 120);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; for (let x = 20; x < 1024; x += 110) g.fillRect(x, 578, 55, 6);
  return c;
}
/** Sidewalk stone tiles */
export function sidewalk(seed = 33) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#c8c3b7'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
    g.fillStyle = hsl(40, 12, 74 + r() * 8); g.fillRect(x + 4, y + 4, 120, 120);
    g.strokeStyle = 'rgba(75,70,62,.55)'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, 120, 120);
    speckle(g, x + 4, y + 4, r, 14, ['rgba(90,85,75,.25)', 'rgba(255,255,255,.3)'], [1, 3]);
  }
  return c;
}
/** Asphalt with speckle & worn markings */
export function asphalt(seed = 34) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#5a5b60'; g.fillRect(0, 0, 512, 512);
  speckle(g, 0, 0, r, 1800, ['rgba(35,36,40,.35)', 'rgba(150,150,155,.2)', 'rgba(90,90,95,.4)'], [0.5, 2]);
  for (let k = 0; k < 8; k++) { g.strokeStyle = 'rgba(30,30,34,.3)'; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * 512; g.moveTo(r() * 200, y); g.lineTo(r() * 300 + 200, y + r() * 20 - 10); g.stroke(); }
  return c;
}
/** Painted brick for town houses */
export function brick(seed = 35, hue = 18) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#7a6b60'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) for (let col = -1; col < 9; col++) {
    const x = col * 64 + (row % 2) * 32, y = row * 32;
    g.fillStyle = hsl(hue + r() * 8 - 4, 38 + r() * 10, 44 + r() * 10); g.fillRect(x + 3, y + 3, 58, 26);
    g.fillStyle = 'rgba(255,230,200,.18)'; g.fillRect(x + 5, y + 5, 54, 5);
  }
  return c;
}
/** Brushed metal for cash box */
export function metal(seed = 36, base = '#4f5b63') {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 140; k++) { g.strokeStyle = `rgba(255,255,255,${.03 + r() * .06})`; g.lineWidth = 1; g.beginPath(); const y = r() * 256; g.moveTo(0, y); g.lineTo(256, y + r() * 2 - 1); g.stroke(); }
  return c;
}
/** Printed banknote bundle texture */
export function banknotes(seed = 37) {
  const [c, g] = cv(256, 128), r = rng(seed);
  g.fillStyle = '#a7c48f'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#4d6b46'; g.lineWidth = 5; g.strokeRect(10, 10, 236, 108);
  g.strokeStyle = 'rgba(45,70,40,.5)'; g.lineWidth = 2; g.strokeRect(20, 20, 216, 88);
  g.fillStyle = 'rgba(45,70,40,.45)'; g.beginPath(); g.arc(128, 64, 26, 0, 7); g.fill();
  for (let k = 0; k < 18; k++) { g.strokeStyle = 'rgba(30,50,28,.2)'; g.beginPath(); g.moveTo(r() * 256, 0); g.lineTo(r() * 256, 128); g.stroke(); }
  return c;
}
/** Warm striped lamp shade */
export function lampshade(seed = 38) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#f1d496'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 24) { g.fillStyle = 'rgba(180,130,60,.22)'; g.fillRect(x, 0, 6, 256); }
  g.fillStyle = 'rgba(120,80,35,.6)'; g.fillRect(0, 0, 256, 12); g.fillRect(0, 244, 256, 12);
  return c;
}

// ---------- 1871 diamond hoax materials ----------
/** Coarse burlap sack cloth */
export function burlap(seed = 61) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#c2a477'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 6) {
    g.strokeStyle = `rgba(110,80,45,${0.26 + r() * 0.2})`; g.lineWidth = 2;
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  speckle(g, 256, 256, r, 90, ['#a4855b', '#d9be92', '#8d6f48'], [1, 2]);
  return c;
}
/** Deep velvet cloth for gem trays */
export function velvet(seed = 62, hue = 220) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = hsl(hue, 42, 18); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 220; i++) {
    g.fillStyle = hsl(hue + r() * 10 - 5, 40, 14 + r() * 14, .35);
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 18, 3 + r() * 9, r() * 3, 0, 7); g.fill();
  }
  return c;
}
/** Cut sandstone / bank stone blocks */
export function stone(seed = 63, base = '#c8b89c') {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const rows = 8, rh = 512 / rows;
  for (let row = 0; row < rows; row++) for (let col = -1; col < 5; col++) {
    const x = col * 128 + (row % 2) * 64, y = row * rh;
    g.fillStyle = hsl(36 + r() * 8, 18, 66 + r() * 12); g.fillRect(x + 3, y + 3, 122, rh - 6);
    g.strokeStyle = 'rgba(72,58,42,.65)'; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, 122, rh - 6);
    speckle(g, 128, rh, r, 10, ['#a89980', '#e6dac5', '#b3a58c'], [1, 2]);
  }
  return c;
}
/** Sandy desert ground with pebbles and dry cracks */
export function desertGround(seed = 64) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#d8b582'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = hsl(30 + r() * 12, 34, 68 + r() * 12, .5);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 8 + r() * 24, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 18; i++) {
    let x = r() * 512, y = r() * 512;
    g.strokeStyle = 'rgba(112,82,52,.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - .5) * 45; y += (r() - .5) * 45; g.lineTo(x, y); }
    g.stroke();
  }
  speckle(g, 512, 512, r, 220, ['#b69362', '#efd7ae', '#9e7b4f'], [1, 3]);
  return c;
}
/** Parchment bank check with ornate border and huge amount */
export function bankCheck(amount = '600 000', label = 'БАНК КАЛИФОРНИИ', no = '1871') {
  const [c, g] = cv(768, 360), r = rng(77);
  g.fillStyle = '#f3e6c4'; g.fillRect(0, 0, 768, 360);
  g.strokeStyle = '#31435a'; g.lineWidth = 8; g.strokeRect(14, 14, 740, 332);
  g.strokeStyle = '#8c7044'; g.lineWidth = 3; g.strokeRect(26, 26, 716, 308);
  g.fillStyle = '#2d3f56'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center';
  g.fillText(label, 384, 78);
  g.font = 'italic 20px Georgia, serif'; g.fillStyle = '#7a5d3b';
  g.fillText('ЧЕК  •  САН-ФРАНЦИСКО  •  1871', 384, 110);
  g.strokeStyle = '#31435a'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(46, 268); g.lineTo(722, 268); g.stroke();
  g.fillStyle = '#243446'; g.font = 'bold 58px Georgia, serif'; g.textAlign = 'left';
  g.fillText(`$${amount}`, 52, 220);
  g.fillStyle = '#1d2b3d'; g.font = 'italic 30px Georgia, serif'; g.textAlign = 'right';
  g.fillText('ОПЛАЧЕНО', 710, 220);
  g.textAlign = 'left'; g.font = 'italic 22px Georgia, serif';
  g.fillText('Ф. Арнольд  и  Дж. Слэк', 54, 308);
  g.textAlign = 'right'; g.fillText(`№ ${no}`, 710, 308);
  for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(120,88,48,.06)'; g.beginPath(); g.arc(r() * 768, r() * 360, 6 + r() * 20, 0, 7); g.fill(); }
  return c;
}
/** Old newspaper front page with bold headline */
export function newspaper(head = 'АЛМАЗЫ НАЙДЕНЫ!', sub = 'САН-ФРАНЦИСКО В ШОКЕ') {
  const [c, g] = cv(512, 640);
  g.fillStyle = '#efe6cf'; g.fillRect(0, 0, 512, 640);
  g.fillStyle = '#241d19'; g.fillRect(20, 24, 472, 8);
  g.font = 'bold 24px Georgia, serif'; g.textAlign = 'center';
  g.fillText('САН-ФРАНЦИСКО  •  1871', 256, 66);
  g.fillRect(20, 78, 472, 4);
  g.font = 'bold 50px Georgia, serif'; g.fillText(head.slice(0, 18), 256, 146);
  if (head.length > 18) g.fillText(head.slice(18), 256, 196);
  g.font = 'italic 22px Georgia, serif'; g.fillText(sub, 256, 232);
  g.fillRect(20, 250, 472, 4);
  for (let col = 0; col < 2; col++) for (let i = 0; i < 22; i++) {
    g.fillStyle = '#463a30'; g.fillRect(30 + col * 240, 272 + i * 15, 215 - (i % 5) * 14, 5);
  }
  return c;
}
/** Hand-drawn western claim map with blank territory */
export function claimMap() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#ebd9b0'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#7b5c37'; g.lineWidth = 8; g.strokeRect(16, 16, 480, 480);
  g.strokeStyle = 'rgba(122,90,55,.45)'; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(16, i * 64); g.lineTo(496, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64, 16); g.lineTo(i * 64, 496); g.stroke(); }
  g.fillStyle = '#b7cb9f'; g.beginPath(); g.moveTo(20, 120); g.lineTo(160, 90); g.lineTo(240, 180); g.lineTo(180, 320); g.lineTo(70, 300); g.closePath(); g.fill();
  g.fillStyle = '#d8c08c'; g.beginPath(); g.moveTo(240, 260); g.lineTo(490, 220); g.lineTo(490, 480); g.lineTo(270, 480); g.closePath(); g.fill();
  g.strokeStyle = '#4a3522'; g.lineWidth = 5; g.setLineDash([12, 10]);
  g.beginPath(); g.moveTo(80, 410); g.bezierCurveTo(190, 330, 270, 290, 420, 190); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#8f2a24'; g.font = 'bold 56px Georgia, serif'; g.textAlign = 'center';
  g.fillText('?', 330, 340);
  g.fillStyle = '#3c2b1d'; g.font = 'bold 26px Georgia, serif';
  g.fillText('ЗЕМЛИ ЗАПАДА', 256, 62);
  g.font = 'italic 20px Georgia, serif'; g.fillText('месторождение НЕ ОТМЕЧЕНО', 256, 468);
  return c;
}
/** Company charter / document */
export function charter(head = 'КОМПАНИЯ', amount = '10 000 000') {
  const [c, g] = cv(640, 460);
  g.fillStyle = '#f4e9cd'; g.fillRect(0, 0, 640, 460);
  g.strokeStyle = '#3a3126'; g.lineWidth = 7; g.strokeRect(16, 16, 608, 428);
  g.strokeStyle = '#a0804a'; g.lineWidth = 2; g.strokeRect(30, 30, 580, 400);
  g.fillStyle = '#2b251e'; g.font = 'bold 42px Georgia, serif'; g.textAlign = 'center';
  g.fillText(head, 320, 96);
  g.font = 'italic 24px Georgia, serif'; g.fillText('УСТАВ  •  САН-ФРАНЦИСКО  •  1871', 320, 136);
  g.font = 'bold 62px Georgia, serif'; g.fillStyle = '#7d2420';
  g.fillText(`$${amount}`, 320, 240);
  g.font = '20px Georgia, serif'; g.fillStyle = '#3a3126';
  g.fillText('капитал подписан инвесторами', 320, 282);
  for (const x of [120, 280, 440]) {
    g.strokeStyle = '#2a3548'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x - 46, 370); g.bezierCurveTo(x - 20, 330, x + 10, 400, x + 48, 350); g.stroke();
  }
  return c;
}
/** Wooden sign with painted lettering */
export function woodSign(text = 'АЛМАЗНОЕ МЕСТОРОЖДЕНИЕ', bg = '#6d4528', fg = '#f4e4c4') {
  const [c, g] = cv(768, 220), r = rng(88);
  g.fillStyle = bg; g.fillRect(0, 0, 768, 220);
  for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(35,20,10,.35)'; g.lineWidth = 2 + r() * 3; g.beginPath(); const y = i * 20 + r() * 8; g.moveTo(0, y); g.lineTo(768, y + (r() - .5) * 10); g.stroke(); }
  g.strokeStyle = '#2f1c10'; g.lineWidth = 10; g.strokeRect(8, 8, 752, 204);
  g.fillStyle = fg; g.font = 'bold 54px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 384, 112, 710);
  return c;
}
/** Framed price / authenticity plaque */
export function plaque(text = '$150 000', bg = '#e9d9b4', fg = '#5b2420') {
  const [c, g] = cv(512, 220);
  g.fillStyle = bg; g.fillRect(0, 0, 512, 220);
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 204);
  g.strokeStyle = '#a6884c'; g.lineWidth = 3; g.strokeRect(22, 22, 468, 176);
  g.fillStyle = fg; g.font = 'bold 66px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 112, 450);
  return c;
}
/** Hand-stamped banker's certificate / authenticity note */
export function paperNote(head = 'ПОДЛИННЫЕ', line = 'ЭКСПЕРТИЗА ЮВЕЛИРА') {
  const [c, g] = cv(420, 560);
  g.fillStyle = '#f5ebd2'; g.fillRect(0, 0, 420, 560);
  g.strokeStyle = '#6e573a'; g.lineWidth = 5; g.strokeRect(18, 18, 384, 524);
  g.fillStyle = '#33271e'; g.font = 'italic 24px Georgia, serif'; g.textAlign = 'center';
  g.fillText(line, 210, 82);
  for (let i = 0; i < 8; i++) { g.fillRect(46, 130 + i * 24, 328 - (i % 3) * 30, 5); }
  g.save(); g.translate(210, 400); g.rotate(-0.18);
  g.strokeStyle = '#9e2b26'; g.lineWidth = 9; g.strokeRect(-140, -52, 280, 104);
  g.fillStyle = '#9e2b26'; g.font = 'bold 50px Georgia, serif';
  g.fillText(head, 0, 18, 265); g.restore();
  return c;
}
