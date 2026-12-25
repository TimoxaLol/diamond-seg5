// High-detail procedural painted textures for «Мона Лиза: кража века» (1911).
import * as THREE from './lib/three.module.js';
import { rng, tex } from './paint.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const speckle = (g, w, h, r, n, cols, rad = [1, 3]) => {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.ellipse(r() * w, r() * h, rad[0] + r() * rad[1], rad[0] + r() * rad[1] * 0.7, r() * 3, 0, 7); g.fill(); }
};
export { tex };

/** Fine Versailles herringbone parquet with dark inlaid border and varnish grain */
export function versaillesParquet(seed = 201) {
  const [c, g] = cv(768, 768), r = rng(seed);
  g.fillStyle = '#d8bd92'; g.fillRect(0, 0, 768, 768);
  const s = 48;
  for (let row = -1; row < 18; row++) for (let col = -1; col < 18; col++) {
    const x = col * s + (row % 2) * s / 2, y = row * s / 2;
    const L = 62 + r() * 10;
    g.fillStyle = hsl(33 + r() * 9, 36 + r() * 8, L);
    g.save(); g.translate(x + s / 2, y + s / 4); g.rotate((row % 2 ? 1 : -1) * Math.PI / 4);
    g.fillRect(-s * 0.34, -s * 0.68, s * 0.68, s * 1.36);
    g.strokeStyle = 'rgba(84,56,30,.45)'; g.lineWidth = 1.4;
    g.strokeRect(-s * 0.34, -s * 0.68, s * 0.68, s * 1.36);
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = `rgba(110,72,36,${.18 + r() * .2})`; g.lineWidth = 1;
      g.beginPath(); const sx = -s * 0.30 + r() * s * 0.6; g.moveTo(sx, -s * 0.64); g.lineTo(sx + (r() - .5) * 4, s * 0.64); g.stroke();
    }
    g.restore();
  }
  // inlaid dark diamond border
  g.strokeStyle = '#5d3c22'; g.lineWidth = 10; g.strokeRect(8, 8, 752, 752);
  g.strokeStyle = '#b88e50'; g.lineWidth = 3; g.strokeRect(20, 20, 728, 728);
  return c;
}

/** Louvre limestone wall: ashlar courses + gilded boiserie panel mouldings + rosettes */
export function louvreWall(seed = 202) {
  const [c, g] = cv(768, 768), r = rng(seed);
  g.fillStyle = '#dccbb0'; g.fillRect(0, 0, 768, 768);
  for (let row = 0; row < 12; row++) for (let col = -1; col < 7; col++) {
    const x = col * 128 + (row % 2) * 64, y = row * 64;
    g.fillStyle = hsl(36 + r() * 6, 22, 76 + r() * 7); g.fillRect(x + 2, y + 2, 124, 60);
    g.strokeStyle = 'rgba(110,92,68,.32)'; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, 124, 60);
  }
  speckle(g, 768, 768, r, 500, ['rgba(150,128,96,.16)', 'rgba(255,248,230,.24)', 'rgba(120,98,70,.10)'], [1, 3]);
  // vertical gilded pilasters
  for (const x of [12, 376, 740]) {
    g.fillStyle = '#c8ad7a'; g.fillRect(x - 10, 0, 20, 768);
    g.fillStyle = '#e9d4a4'; g.fillRect(x - 5, 0, 6, 768);
    g.strokeStyle = '#8a6c3c'; g.lineWidth = 2; g.strokeRect(x - 10, 0, 20, 768);
    for (const y of [70, 260, 460, 650]) {
      g.fillStyle = '#d8bb7e'; g.beginPath(); g.ellipse(x, y, 15, 8, 0, 0, 7); g.fill();
      g.strokeStyle = '#8a6c3c'; g.lineWidth = 2; g.stroke();
    }
  }
  // boiserie panels with gold beading
  for (const x of [44, 408]) {
    g.fillStyle = 'rgba(145,108,70,.10)'; g.fillRect(x, 44, 296, 680);
    g.strokeStyle = '#b59356'; g.lineWidth = 7; g.strokeRect(x, 44, 296, 680);
    g.strokeStyle = '#f0dcb0'; g.lineWidth = 2; g.strokeRect(x + 12, 56, 272, 656);
    g.strokeStyle = '#967647'; g.lineWidth = 3; g.strokeRect(x + 22, 66, 252, 636);
    for (const [rx, ry] of [[x + 38, 82], [x + 258, 82], [x + 38, 686], [x + 258, 686]]) {
      g.fillStyle = '#d5b06a'; g.beginPath(); g.arc(rx, ry, 9, 0, 7); g.fill();
      g.strokeStyle = '#8a6c3c'; g.lineWidth = 2; g.stroke();
    }
  }
  return c;
}

/** Deep crimson damask with repeating fleur-de-lis motif */
export function damask(seed = 203, hue = 350) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = hsl(hue, 44, 22); g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) {
    const cx = x + 32 + (y % 128 ? 32 : 0), cy = y + 32;
    g.fillStyle = hsl(hue + 6, 48, 29, .75);
    g.beginPath(); g.moveTo(cx, cy - 24); g.quadraticCurveTo(cx + 18, cy - 6, cx, cy + 20);
    g.quadraticCurveTo(cx - 18, cy - 6, cx, cy - 24); g.fill();
    g.beginPath(); g.ellipse(cx - 12, cy - 4, 7, 12, -0.5, 0, 7); g.ellipse(cx + 12, cy - 4, 7, 12, 0.5, 0, 7); g.fill();
    g.strokeStyle = hsl(hue + 12, 52, 42, .35); g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx, cy + 20); g.lineTo(cx, cy + 30); g.stroke();
  }
  speckle(g, 512, 512, r, 320, ['rgba(255,215,150,.05)', 'rgba(20,8,8,.12)'], [1, 2]);
  return c;
}

/** Old-master gallery painting (architectural / landscape / portrait), no external assets */
export function oldMaster(seed = 210, kind = 'landscape') {
  const [c, g] = cv(512, 680), r = rng(seed);
  const bg = g.createLinearGradient(0, 0, 0, 680);
  bg.addColorStop(0, kind === 'portrait' ? '#4a3828' : '#6c7f8c');
  bg.addColorStop(.55, kind === 'portrait' ? '#312419' : '#a3936e');
  bg.addColorStop(1, '#241b14');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 680);
  if (kind === 'landscape') {
    g.fillStyle = 'rgba(220,196,140,.35)'; g.beginPath(); g.arc(340 + r() * 80, 180, 60, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) {
      g.fillStyle = hsl(90 + r() * 30, 18, 28 + k * 5, .55);
      g.beginPath(); g.moveTo(0, 280 + k * 55);
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, 260 + k * 55 - r() * 60);
      g.lineTo(512, 680); g.lineTo(0, 680); g.fill();
    }
    g.strokeStyle = 'rgba(210,195,150,.45)'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(180, 680); g.bezierCurveTo(220, 540, 280, 470, 255, 340); g.stroke();
    g.fillStyle = '#4a3b2b';
    for (let i = 0; i < 5; i++) { const tx = 40 + r() * 430, ty = 320 + r() * 140; g.fillRect(tx - 5, ty, 10, 55); g.beginPath(); g.arc(tx, ty, 22 + r() * 14, 0, 7); g.fill(); }
  } else if (kind === 'portrait') {
    // sitter silhouette, ruff collar, dark robe
    g.fillStyle = '#1e1a17'; g.beginPath(); g.ellipse(256, 560, 165, 220, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#d8c4a0'; g.beginPath(); g.ellipse(256, 290, 82, 104, 0, 0, 7); g.fill();
    g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(256, 410, 120, 34, 0, 0, 7); g.fill();
    g.fillStyle = '#2c211b'; g.beginPath(); g.arc(256, 240, 84, Math.PI, 0); g.fill();
    g.fillStyle = '#4c382b'; g.beginPath(); g.ellipse(256, 262, 96, 26, 0, 0, 7); g.fill();
    g.fillStyle = '#362820';
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(256 + sx * 30, 290, 8, 5, 0, 0, 7); g.fill(); }
  } else {
    // still life / floral
    g.fillStyle = '#382a1e'; g.fillRect(0, 440, 512, 240);
    g.fillStyle = '#8e6d43'; g.beginPath(); g.ellipse(256, 480, 130, 34, 0, 0, 7); g.fill();
    const cols = ['#c8a24c', '#a63f3a', '#e4d5a8', '#6c8049', '#d98a4a'];
    for (let i = 0; i < 28; i++) {
      g.fillStyle = cols[(r() * cols.length) | 0];
      g.beginPath(); g.ellipse(180 + r() * 150, 230 + r() * 210, 12 + r() * 20, 10 + r() * 16, r() * 3, 0, 7); g.fill();
    }
  }
  // aged varnish, craquelure & vignette
  for (let i = 0; i < 120; i++) {
    g.strokeStyle = `rgba(50,34,20,${.05 + r() * .08})`; g.lineWidth = 1;
    const x = r() * 512, y = r() * 680;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 42, y + (r() - .5) * 42); g.stroke();
  }
  const vg = g.createRadialGradient(256, 340, 130, 256, 340, 420);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(28,18,10,.55)');
  g.fillStyle = vg; g.fillRect(0, 0, 512, 680);
  return c;
}

/** Detailed procedural Mona Lisa portrait: sfumato landscape, dark gown, folded hands, enigmatic smile */
export function monaLisa(seed = 220) {
  const [c, g] = cv(512, 740), r = rng(seed);
  // sky & misty mountains
  const sky = g.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#8ea49c'); sky.addColorStop(.5, '#b6b89d'); sky.addColorStop(1, '#7b8168');
  g.fillStyle = sky; g.fillRect(0, 0, 512, 740);
  for (let k = 0; k < 5; k++) {
    g.fillStyle = hsl(80 + k * 8, 14, 36 + k * 6, .48);
    g.beginPath(); g.moveTo(0, 220 + k * 42);
    for (let x = 0; x <= 512; x += 24) g.lineTo(x, 195 + k * 42 + Math.sin(x * .015 + k) * 28 - r() * 14);
    g.lineTo(512, 740); g.lineTo(0, 740); g.fill();
  }
  // winding river, bridge, distant road
  g.strokeStyle = 'rgba(196,196,164,.55)'; g.lineWidth = 11;
  g.beginPath(); g.moveTo(40, 460); g.bezierCurveTo(150, 390, 210, 420, 300, 345); g.bezierCurveTo(360, 300, 420, 320, 490, 270); g.stroke();
  g.strokeStyle = '#6d5d45'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(280, 340); g.quadraticCurveTo(340, 320, 390, 335); g.stroke();
  for (const [bx, by] of [[120, 330], [410, 290]]) {
    g.fillStyle = 'rgba(92,78,56,.6)'; g.fillRect(bx - 22, by - 12, 44, 16);
    g.beginPath(); g.moveTo(bx - 24, by - 12); g.lineTo(bx, by - 26); g.lineTo(bx + 24, by - 12); g.fill();
  }
  // dark veil behind head
  g.fillStyle = 'rgba(38,32,26,.72)';
  g.beginPath(); g.moveTo(120, 120); g.quadraticCurveTo(256, 40, 392, 120); g.quadraticCurveTo(410, 320, 360, 440); g.lineTo(150, 440); g.closePath(); g.fill();
  // gown & shoulders
  g.fillStyle = '#2a221b';
  g.beginPath(); g.moveTo(60, 740); g.quadraticCurveTo(90, 470, 185, 415);
  g.lineTo(327, 415); g.quadraticCurveTo(425, 470, 460, 740); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,96,64,.45)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(170, 430); g.quadraticCurveTo(256, 510, 342, 430); g.stroke();
  // golden sleeve & folded hands
  g.fillStyle = '#8b6b3f';
  g.beginPath(); g.moveTo(80, 740); g.quadraticCurveTo(110, 600, 205, 585); g.lineTo(310, 600); g.quadraticCurveTo(400, 625, 430, 740); g.closePath(); g.fill();
  const skin = g.createRadialGradient(238, 625, 8, 256, 635, 75);
  skin.addColorStop(0, '#d6b58c'); skin.addColorStop(1, '#9a7654');
  g.fillStyle = skin;
  g.beginPath(); g.ellipse(238, 630, 54, 22, -0.08, 0, 7); g.fill();
  g.beginPath(); g.ellipse(278, 648, 52, 21, 0.10, 0, 7); g.fill();
  g.strokeStyle = 'rgba(80,54,34,.5)'; g.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(205 + i * 14, 618); g.lineTo(270 + i * 13, 630); g.stroke(); }
  // neck & face (sfumato graduated shading)
  g.fillStyle = '#a68361'; g.fillRect(222, 330, 68, 95);
  const face = g.createRadialGradient(238, 265, 20, 256, 280, 118);
  face.addColorStop(0, '#e0c29c'); face.addColorStop(.62, '#c3a07c'); face.addColorStop(1, '#7a5a42');
  g.fillStyle = face;
  g.beginPath(); g.ellipse(256, 272, 88, 116, 0, 0, 7); g.fill();
  // parted dark hair with veil edge
  g.fillStyle = '#33261c';
  g.beginPath(); g.moveTo(166, 268); g.quadraticCurveTo(160, 145, 256, 140); g.quadraticCurveTo(352, 145, 346, 268);
  g.quadraticCurveTo(320, 202, 256, 198); g.quadraticCurveTo(192, 202, 166, 268); g.fill();
  g.strokeStyle = 'rgba(24,18,14,.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(172, 240); g.quadraticCurveTo(256, 175, 340, 240); g.stroke();
  // subtle eyes, nose, enigmatic smile
  g.strokeStyle = '#4d3728'; g.lineWidth = 3; g.lineCap = 'round';
  for (const sx of [-1, 1]) {
    g.beginPath(); g.moveTo(256 + sx * 22, 265); g.quadraticCurveTo(256 + sx * 38, 258, 256 + sx * 54, 266); g.stroke();
    g.fillStyle = '#3e2c20'; g.beginPath(); g.ellipse(256 + sx * 37, 271, 7, 4, 0, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(96,68,46,.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(256, 272); g.quadraticCurveTo(248, 312, 260, 318); g.stroke();
  g.strokeStyle = '#6c4335'; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(224, 344); g.quadraticCurveTo(256, 356, 288, 341); g.stroke();
  g.strokeStyle = 'rgba(90,56,44,.35)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(226, 348); g.quadraticCurveTo(256, 365, 286, 346); g.stroke();
  // warm varnish + fine craquelure
  for (let i = 0; i < 180; i++) {
    g.strokeStyle = `rgba(58,42,24,${.04 + r() * .07})`; g.lineWidth = 1;
    const x = r() * 512, y = r() * 740;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 34, y + (r() - .5) * 34); g.stroke();
  }
  g.fillStyle = 'rgba(120,86,40,.12)'; g.fillRect(0, 0, 512, 740);
  const vg = g.createRadialGradient(256, 340, 140, 256, 370, 470);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(26,16,8,.48)');
  g.fillStyle = vg; g.fillRect(0, 0, 512, 740);
  return c;
}

/** Parisian cobblestone pavement */
export function cobble(seed = 230) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#5b5752'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) for (let col = -1; col < 12; col++) {
    const x = col * 48 + (row % 2) * 24, y = row * 32;
    g.fillStyle = hsl(35 + r() * 16, 8, 46 + r() * 16);
    g.beginPath(); g.roundRect(x + 2, y + 2, 44, 28, 6); g.fill();
    g.strokeStyle = 'rgba(32,30,28,.65)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,250,235,.12)'; g.fillRect(x + 6, y + 5, 30, 4);
  }
  speckle(g, 512, 512, r, 400, ['rgba(30,28,26,.25)', 'rgba(220,215,200,.14)'], [1, 2]);
  return c;
}

/** Front page of a 1911 Paris newspaper */
export function newsFront(head = 'MONA LISA VOLÉE!', sub = 'КРАЖА ВЕКА В ЛУВРЕ', date = '22 АВГУСТА 1911') {
  const [c, g] = cv(640, 840), r = rng(233);
  g.fillStyle = '#ece3cb'; g.fillRect(0, 0, 640, 840);
  speckle(g, 640, 840, r, 400, ['rgba(140,120,90,.08)', 'rgba(255,250,235,.15)'], [1, 3]);
  g.fillStyle = '#231c17'; g.fillRect(22, 20, 596, 8); g.fillRect(22, 102, 596, 5); g.fillRect(22, 300, 596, 6);
  g.font = 'bold 24px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = '#33281f';
  g.fillText('LE JOURNAL  •  ' + date, 320, 66);
  g.font = 'bold 58px Georgia, serif'; g.fillStyle = '#1c1613';
  g.fillText(head.slice(0, 18), 320, 178, 590);
  if (head.length > 18) g.fillText(head.slice(18), 320, 242, 590);
  g.font = 'bold 30px Georgia, serif'; g.fillStyle = '#8e2b24'; g.fillText(sub, 320, 286, 590);
  // engraved portrait box
  g.fillStyle = '#d6c7a8'; g.fillRect(28, 326, 250, 240);
  g.strokeStyle = '#3a3026'; g.lineWidth = 4; g.strokeRect(28, 326, 250, 240);
  g.fillStyle = '#3b3128'; g.beginPath(); g.ellipse(153, 420, 48, 60, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(153, 540, 92, 62, 0, Math.PI, 0); g.fill();
  for (let col = 0; col < 2; col++) for (let i = 0; i < 24; i++) {
    const y = 336 + i * 20;
    if (col === 0 && y < 570) continue;
    g.fillStyle = '#463b31'; g.fillRect(300 + col * 160, y, 145 - (i % 4) * 12, 6);
  }
  for (let col = 0; col < 3; col++) for (let i = 0; i < 19; i++) {
    g.fillStyle = '#4a3e33'; g.fillRect(30 + col * 196, 590 + i * 12, 182 - (i % 5) * 14, 5);
  }
  return c;
}

/** Reproduction print of the Mona Lisa sold to the public */
export function reproSheet(head = 'ДЖОКОНДА') {
  const [c, g] = cv(512, 680);
  g.fillStyle = '#f0e6cf'; g.fillRect(0, 0, 512, 680);
  g.strokeStyle = '#4a3828'; g.lineWidth = 8; g.strokeRect(14, 14, 484, 652);
  const art = monaLisa(225);
  g.drawImage(art, 44, 44, 424, 560);
  g.strokeStyle = '#8c6c3a'; g.lineWidth = 4; g.strokeRect(44, 44, 424, 560);
  g.fillStyle = '#2b221b'; g.font = 'bold 40px Georgia, serif'; g.textAlign = 'center';
  g.fillText(head, 256, 648);
  return c;
}

/** Italian tricolour banner with Savoy crest */
export function italianFlag() {
  const [c, g] = cv(384, 256);
  g.fillStyle = '#2c8a4b'; g.fillRect(0, 0, 128, 256);
  g.fillStyle = '#f5f2e8'; g.fillRect(128, 0, 128, 256);
  g.fillStyle = '#c63935'; g.fillRect(256, 0, 128, 256);
  g.fillStyle = '#2b5aa8'; g.beginPath(); g.arc(192, 128, 42, 0, 7); g.fill();
  g.strokeStyle = '#e5c25c'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#f6f2e6';
  for (const [dx, dy] of [[-20, 0], [20, 0], [0, -20], [0, 20]]) { g.beginPath(); g.arc(192 + dx, 128 + dy, 9, 0, 7); g.fill(); }
  g.strokeStyle = '#8e7040'; g.lineWidth = 6; g.strokeRect(3, 3, 378, 250);
  return c;
}

/** Carved stone museum sign */
export function stoneSign(text = 'LOUVRE', sub = 'MUSÉE NATIONAL') {
  const [c, g] = cv(1024, 280), r = rng(241);
  g.fillStyle = '#d8c8ab'; g.fillRect(0, 0, 1024, 280);
  speckle(g, 1024, 280, r, 300, ['rgba(130,110,85,.12)', 'rgba(255,250,235,.25)'], [1, 4]);
  g.strokeStyle = '#8e7756'; g.lineWidth = 12; g.strokeRect(10, 10, 1004, 260);
  g.strokeStyle = '#efe2c6'; g.lineWidth = 3; g.strokeRect(24, 24, 976, 232);
  g.fillStyle = '#4d3b2a'; g.font = 'bold 116px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 512, 118, 940);
  g.font = 'bold 42px Georgia, serif'; g.fillStyle = '#6c5540'; g.fillText(sub, 512, 215, 920);
  return c;
}

/** Guard roster chalkboard: 12 instead of 116 */
export function chalkBoard(big = '12', small = 'ВМЕСТО 116') {
  const [c, g] = cv(512, 640), r = rng(245);
  g.fillStyle = '#22292c'; g.fillRect(0, 0, 512, 640);
  speckle(g, 512, 640, r, 220, ['rgba(255,255,255,.04)', 'rgba(120,140,145,.06)'], [2, 8]);
  g.strokeStyle = '#8c6236'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 622);
  g.strokeStyle = '#d9c99d'; g.lineWidth = 2; g.strokeRect(28, 28, 456, 584);
  g.fillStyle = '#e9e5d6'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center';
  g.fillText('ОХРАНА ЛУВРА', 256, 96);
  g.font = 'bold 196px Georgia, serif'; g.fillStyle = '#f6f2e2'; g.fillText(big, 256, 320);
  g.font = 'bold 44px Georgia, serif'; g.fillStyle = '#f0c98a'; g.fillText(small, 256, 430);
  g.font = 'italic 26px Georgia, serif'; g.fillStyle = '#d9d5c6'; g.fillText('21 АВГУСТА 1911', 256, 530);
  return c;
}

/** Carved dark courtroom wood paneling with coffers */
export function courtWood(seed = 250) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#543522'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = `rgba(32,18,10,${.2 + r() * .3})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + r() * 10 - 5, 340, y + r() * 10 - 5, 512, y); g.stroke();
  }
  for (const y of [0, 170, 340]) {
    g.fillStyle = '#3f2718'; g.fillRect(0, y, 512, 12);
    g.strokeStyle = '#8a633b'; g.lineWidth = 3; g.strokeRect(16, y + 24, 226, 122);
    g.strokeRect(270, y + 24, 226, 122);
    g.strokeStyle = '#b58a52'; g.lineWidth = 1.5; g.strokeRect(28, y + 36, 202, 98);
    g.strokeRect(282, y + 36, 202, 98);
    g.fillStyle = '#c49b5c'; g.beginPath(); g.arc(129, y + 85, 12, 0, 7); g.arc(383, y + 85, 12, 0, 7); g.fill();
  }
  return c;
}

/** Warm plastered Italian workshop wall with faint brick & moisture stains */
export function plasterItaly(seed = 255) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#ddc4a0'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = hsl(30 + r() * 14, 28, 66 + r() * 14, .35);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 45, 10 + r() * 30, 0, 0, 7); g.fill();
  }
  speckle(g, 512, 512, r, 500, ['rgba(120,92,62,.12)', 'rgba(255,245,220,.18)'], [1, 3]);
  g.fillStyle = '#b99a72'; g.fillRect(0, 470, 512, 42);
  g.strokeStyle = '#7d6042'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 470); g.lineTo(512, 470); g.stroke();
  return c;
}

/** Leather suitcase lid texture with stitched seams */
export function leatherCase(seed = 260) {
  const [c, g] = cv(512, 320), r = rng(seed);
  g.fillStyle = '#6e4329'; g.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 600; i++) {
    const x = r() * 512, y = r() * 320;
    g.fillStyle = r() > .5 ? 'rgba(40,22,12,.12)' : 'rgba(220,170,115,.08)';
    g.beginPath(); g.ellipse(x, y, 2 + r() * 6, 1 + r() * 3, r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = '#3c2415'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 304);
  g.strokeStyle = '#c89d62'; g.lineWidth = 3; g.setLineDash([8, 8]); g.strokeRect(22, 22, 468, 276); g.setLineDash([]);
  return c;
}
