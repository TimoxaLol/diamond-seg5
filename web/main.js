import * as THREE from './lib/three.module.js';
import * as P from './paint.js';
import * as A from './art.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, captionAt, checkActorCollisions } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

// Real public-domain reproductions from Wikimedia Commons (1911 Salon Carré hang + Louvre Italian works)
const loader = new THREE.TextureLoader();
const IMG = {};
const IMAGE_KEYS = ['mona_lisa', 'veronese_simon', 'correggio', 'titian_allegory',
  'belle_ferronniere', 'castiglione', 'virgin_rocks', 'saint_anne', 'wedding_cana'];
await Promise.all(IMAGE_KEYS.map((k) => new Promise((resolve) => {
  loader.load(`./art_img/${k}.jpg`,
    (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; IMG[k] = t; resolve(); },
    undefined,
    () => { IMG[k] = P.tex(A.monaLisa(220)); resolve(); });
})));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.06, 400);
const rx = (a) => a * Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- toon materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff', clampTex = false) => toon({ map: P.tex(c, rx_, ry_, clampTex), color });
const paintTexM = (t, color = '#ffffff') => toon({ map: t, color });

const M = {
  parquet: texM(A.versaillesParquet(201), 4, 4),
  louvreWall: texM(A.louvreWall(202), 3, 1),
  damask: texM(A.damask(203, 350), 3, 1),
  damaskBlue: texM(A.damask(205, 215), 2, 1),
  cobble: texM(A.cobble(230), 6, 6),
  plasterItaly: texM(A.plasterItaly(255), 2, 1),
  courtWood: texM(A.courtWood(250), 3, 3),
  leather: texM(A.leatherCase(260), 1, 1),
  newsFront: texM(A.newsFront('MONA LISA VOLÉE!', 'КРАЖА ВЕКА В ЛУВРЕ', '22 АВГУСТА 1911'), 1, 1, '#ffffff', true),
  newsExtra: texM(A.newsFront('LE VOL DU SIÈCLE', 'LA JOCONDE DISPARUE', '22 AOÛT 1911'), 1, 1, '#ffffff', true),
  newsDaily: texM(A.newsFront('UN NOUVEAU TÉMOIN', 'POLICE À L’ŒUVRE', '25 AOÛT 1911'), 1, 1, '#ffffff', true),
  repro: texM(A.reproSheet('ДЖОКОНДА'), 1, 1, '#ffffff', true),
  louvreSign: texM(A.stoneSign('LOUVRE', 'MUSÉE NATIONAL'), 1, 1, '#ffffff', true),
  chalk12: texM(A.chalkBoard('12', 'ВМЕСТО 116'), 1, 1, '#ffffff', true),
  chalk6: texM(A.chalkBoard('6', 'МЕСЯЦЕВ ТЮРЬМЫ'), 1, 1, '#ffffff', true),
  oldMasterA: texM(A.oldMaster(210, 'portrait'), 1, 1, '#ffffff', true),
  oldMasterB: texM(A.oldMaster(212, 'landscape'), 1, 1, '#ffffff', true),
  stone: texM(P.stone(63), 2, 1),
  stone2: texM(P.stone(64, '#bca88a'), 1, 1),
  walnut: texM(P.walnut(23), 1, 1),
  wood: texM(P.planks(1), 1, 2),
  burlap: texM(P.burlap(61), 1, 1),
  velvet: texM(P.velvet(62, 225), 1, 1),
  velvetRed: texM(P.velvet(66, 355), 1, 1),
  sidewalk: texM(P.sidewalk(33), 3, 1),
  asphalt: texM(P.asphalt(34), 4, 4),
  brick: texM(P.brick(35, 16), 1, 1),
  brick2: texM(P.brick(45, 32), 1, 1),
  metal: texM(P.metal(36), 1, 1),
  shade: texM(P.lampshade(38), 1, 1),
  money: texM(P.banknotes(37), 1, 1),
  paperNote: texM(P.paperNote('ДЕЛО № 1911', 'ЛУВР • ПАРИЖ'), 1, 1, '#ffffff', true),
  woodSign: texM(P.woodSign('ПРЕССА', '#3a2a1e', '#efe0b8'), 1, 1, '#ffffff', true),
  capitalSign: texM(P.woodSign('ПАРИЖ • 1911', '#26374c', '#f0dfb8'), 1, 1, '#ffffff', true),
  cream: toon({ color: '#f0e4ce' }),
  white: toon({ color: '#f8f4eb' }),
  darkWood: toon({ color: '#5b3a24' }),
  trim: toon({ color: '#e6d9bd' }),
  gilt: toon({ color: '#b89044' }),
  giltBright: toon({ color: '#e3be62' }),
  giltDark: toon({ color: '#6d5226' }),
  brass: toon({ color: '#d0a54c' }),
  gold: toon({ color: '#e5b83c' }),
  silver: toon({ color: '#d3d8e0' }),
  iron: toon({ color: '#49545c' }),
  ironDark: toon({ color: '#23262c' }),
  red: toon({ color: '#c6292e' }),
  green: toon({ color: '#3f7a44' }),
  leaf: toon({ color: '#4d8b46' }),
  pot: toon({ color: '#b76a45' }),
  sandStone: toon({ color: '#b5966c' }),
  crack: toon({ color: '#2c211a' }),
  void: new THREE.MeshBasicMaterial({ color: '#0c0809', side: THREE.DoubleSide }),
  glass: new THREE.MeshBasicMaterial({ color: '#d9eef8', transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide }),
  bulb: new THREE.MeshBasicMaterial({ color: '#fff0c2' }),
  fire: new THREE.MeshBasicMaterial({ color: '#ffae55' }),
  windowDark: toon({ color: '#3a4d64' }),
  linen: toon({ color: '#ece7da' }),
};
const paintingMat = (key) => paintTexM(IMG[key]);
M.monaPainting = paintingMat('mona_lisa');

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 1.5) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};
const plane = (w, h, mat, x, y, z, parent, opts = {}) => {
  const m = add(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false, ...opts });
  m.userData.ndSkip = opts.ndSkip ?? false; return m;
};
// Document on a surface: one crisp 0..1 UV face, flush with the surface.
const paperOn = (parent, mat, w, d, x, y, z, rotY = 0) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; parent.add(g);
  add(box(w, 0.006, d), M.cream, 0, 0, 0, g, { cast: false });
  const p = add(new THREE.PlaneGeometry(w, d), mat, 0, 0.004, 0, g, { cast: false });
  p.rotation.x = -Math.PI / 2;
  return g;
};
// Ornate gilded museum frame with real reproduction at exact aspect ratio.
function framePainting(parent, key, x, y, z, w, h, rotY = 0, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; parent.add(g);
  const fw = opts.fw ?? 0.09, fd = 0.11;
  add(box(w + fw * 2, h + fw * 2, fd), M.gilt, 0, 0, 0, g);
  // carved outer bead & inner bevel (different z from canvas — no coplanar overlap)
  const rim = 0.032;
  add(box(w + fw * 2 + rim, rim, 0.04), M.giltBright, 0, h / 2 + fw + rim / 2, fd / 2 + 0.006, g, { cast: false });
  add(box(w + fw * 2 + rim, rim, 0.04), M.giltBright, 0, -h / 2 - fw - rim / 2, fd / 2 + 0.006, g, { cast: false });
  add(box(rim, h + fw * 2, 0.04), M.giltBright, -w / 2 - fw - rim / 2, 0, fd / 2 + 0.006, g, { cast: false });
  add(box(rim, h + fw * 2, 0.04), M.giltBright, w / 2 + fw + rim / 2, 0, fd / 2 + 0.006, g, { cast: false });
  add(box(w + fw * 0.45, h + fw * 0.45, 0.016), M.giltDark, 0, 0, fd / 2 + 0.010, g, { cast: false });
  add(new THREE.PlaneGeometry(w, h), opts.mat || paintingMat(key), 0, 0, fd / 2 + 0.020, g, { cast: false });
  if (opts.glass) plane(w, h, M.glass, 0, 0, fd / 2 + 0.026, g, { ndSkip: true });
  if (opts.label) add(box(0.32, 0.10, 0.018), M.cream, 0, -h / 2 - fw - 0.18, 0.03, g, { cast: false });
  if (opts.pegs) {
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.026, 0.026, 0.07, 10), M.ironDark,
        sx * (w / 2 + fw * 0.55), sy * (h / 2 + fw * 0.55), 0.02, g).rotation.x = Math.PI / 2;
    }
  }
  return g;
}
const deskLamp = (parent, x, y, z) => {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 16), M.brass, 0, 0.02, 0, g);
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 10), M.brass, 0, 0.30, 0, g).rotation.z = 0.10;
  const shade = add(new THREE.ConeGeometry(0.21, 0.23, 16, 1, true), M.shade, 0.05, 0.60, 0, g);
  shade.rotation.z = -0.25;
  add(new THREE.SphereGeometry(0.06, 10, 8), M.bulb, 0.05, 0.53, 0, g, { cast: false });
  return g;
};
const chandelier = (parent, x, y, z, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 8), M.brass, 0, 0.45, 0, g);
  add(new THREE.TorusGeometry(0.62, 0.035, 8, 24), M.gilt, 0, 0, 0, g).rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.38, 0.025, 8, 20), M.giltBright, 0, -0.18, 0, g).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x1 = Math.cos(a) * 0.62, z1 = Math.sin(a) * 0.62;
    add(new THREE.CylinderGeometry(0.035, 0.055, 0.18, 8), M.brass, x1, 0.10, z1, g);
    add(new THREE.ConeGeometry(0.11, 0.14, 10, 1, true), M.shade, x1, 0.24, z1, g);
    add(new THREE.SphereGeometry(0.048, 8, 6), M.bulb, x1, 0.16, z1, g, { cast: false });
    const arm = add(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 6), M.giltBright, x1 / 2, 0.18, z1 / 2, g);
    arm.rotation.z = Math.PI / 2; arm.rotation.y = -a;
  }
  return g;
};
const plant = (parent, x, z, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  add(new THREE.CylinderGeometry(0.19, 0.14, 0.36, 12), M.pot, 0, 0.18, 0, g);
  add(new THREE.CylinderGeometry(0.03, 0.04, 0.9, 8), M.darkWood, 0, 0.78, 0, g);
  const r = P.rng(x * 10 + z * 3 + 100);
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, rad = 0.16 + r() * 0.28;
    add(new THREE.SphereGeometry(0.16 + r() * 0.09, 10, 8), M.leaf, Math.cos(a) * rad, 0.95 + r() * 0.65, Math.sin(a) * rad, g).scale.y = 0.75; }
};
const streetLamp = (parent, x, z, h = 4.1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.08, 0.13, 0.26, 10), M.ironDark, 0, 0.13, 0, g);
  add(new THREE.CylinderGeometry(0.045, 0.065, h, 10), M.iron, 0, h / 2, 0, g);
  add(new THREE.TorusGeometry(0.11, 0.02, 6, 14), M.brass, 0, h - 0.3, 0, g).rotation.x = Math.PI / 2;
  add(new THREE.ConeGeometry(0.26, 0.30, 8), M.brass, 0, h + 0.06, 0, g);
  add(new THREE.SphereGeometry(0.10, 10, 8), M.bulb, 0, h - 0.10, 0, g, { cast: false });
};
const tree = (parent, x, z, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  add(new THREE.CylinderGeometry(0.12, 0.17, 2.4, 9), M.darkWood, 0, 1.2, 0, g);
  const r = P.rng(x * 17 + z * 31);
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28, rad = 0.3 + r() * 0.6;
    add(new THREE.SphereGeometry(0.55 + r() * 0.25, 10, 8), i % 3 ? M.leaf : M.sandStone,
      Math.cos(a) * rad, 2.7 + r() * 0.9, Math.sin(a) * rad, g).scale.y = 0.72;
  }
};
// Shared interior shell: parquet, wainscot, cornice, coffered ceiling, windows
function room(parent, FX, BZ, FZ, CH, wallMat, floorMat, opts = {}) {
  add(tbox(FX * 2, 0.12, FZ - BZ, 1.6), floorMat, 0, -0.06, 0, parent, { cast: false });
  add(tbox(FX * 2, CH, 0.18, 2.2), wallMat, 0, CH / 2, BZ, parent);
  add(tbox(0.18, CH, FZ - BZ, 2.2), wallMat, -FX, CH / 2, 0, parent);
  add(tbox(0.18, CH, FZ - BZ, 2.2), wallMat, FX, CH / 2, 0, parent);
  add(tbox(FX * 2, 0.16, FZ - BZ, 2), M.cream, 0, CH + 0.08, 0, parent, { cast: false });
  // wainscot + dado rail + crown molding
  const wain = opts.wainscot || 0.95;
  for (const z of [BZ + 0.12, FZ - 0.12]) {
    add(box(FX * 2, wain, 0.06), opts.wainMat || M.damask, 0, wain / 2, z, parent, { cast: false });
    add(box(FX * 2, 0.08, 0.10), M.gilt, 0, wain + 0.04, z, parent);
    add(box(FX * 2, 0.12, 0.14), M.giltBright, 0, CH - 0.10, z, parent);
  }
  for (const x of [-FX + 0.12, FX - 0.12]) {
    add(box(0.06, wain, FZ - BZ), opts.wainMat || M.damask, x, wain / 2, 0, parent, { cast: false });
    add(box(0.10, 0.08, FZ - BZ), M.gilt, x, wain + 0.04, 0, parent);
    add(box(0.14, 0.12, FZ - BZ), M.giltBright, x, CH - 0.10, 0, parent);
  }
  // gilded pilasters on back wall
  for (const x of [-FX + 0.35, -FX * 0.55, FX * 0.55, FX - 0.35]) {
    add(box(0.16, CH - wain - 0.1, 0.10), M.giltDark, x, (CH + wain) / 2, BZ + 0.14, parent);
    add(box(0.24, 0.16, 0.16), M.giltBright, x, CH - 0.18, BZ + 0.15, parent);
  }
  // ceiling beams
  for (let z = BZ + 1.4; z < FZ - 0.6; z += 2.2) add(box(FX * 2, 0.16, 0.18), M.darkWood, 0, CH - 0.04, z, parent);
  // tall arched side windows (glass + mullions)
  if (opts.windows !== false) for (const sx of [-1, 1]) for (const z of [-1.3, 1.8]) {
    const wg = new THREE.Group(); wg.position.set(sx * (FX - 0.12), CH * 0.52, z); wg.rotation.y = -sx * Math.PI / 2; parent.add(wg);
    add(box(1.36, 2.45, 0.10), M.gilt, 0, 0, 0, wg);
    add(box(1.16, 2.25, 0.06), M.windowDark, 0, 0, 0.04, wg);
    add(box(0.06, 2.25, 0.08), M.giltBright, 0, 0, 0.07, wg);
    add(box(1.16, 0.06, 0.08), M.giltBright, 0, 0.2, 0.07, wg);
    plane(1.16, 2.25, M.glass, 0, 0, 0.09, wg, { ndSkip: true });
  }
  // front wall with central tall doorway (dark interior) so no sky shows through
  add(tbox(FX * 2, CH, 0.18, 2), wallMat, 0, CH / 2, FZ, parent);
  add(box(2.0, 2.9, 0.06), M.darkWood, 0, 1.45, FZ - 0.12, parent);
  add(box(1.82, 2.72, 0.04), M.void, 0, 1.45, FZ - 0.09, parent, { cast: false });
  add(box(2.24, 0.16, 0.22), M.gilt, 0, 2.98, FZ - 0.13, parent);
}

// ---------- SET: SALON CARRÉ (exact 1911 hanging) ----------
const salon = new THREE.Group(); scene.add(salon);
const monaPanel = new THREE.Group(); salon.add(monaPanel);
const emptyFrame = new THREE.Group(); salon.add(emptyFrame);
const smockWrap = new THREE.Group(); salon.add(smockWrap);
{
  const FX = 5.6, BZ = -4.2, FZ = 4.2, CH = 5.4;
  room(salon, FX, BZ, FZ, CH, M.louvreWall, M.parquet, { wainscot: 0.95, wainMat: M.damask });
  // 1911 Salon Carré back wall (from the 1911 vacant-wall photograph):
  // Mona Lisa at centre, below Veronese's Feast at the House of Simon,
  // flanked by Correggio's Mystic Marriage of St Catherine (left) and Titian's Allegory (right).
  // the movable real Mona Lisa panel (1.30 x 1.94 m, hung on four iron pegs)
  const mw = 1.30, mh = 1.94, fw = 0.09, fd = 0.11;
  add(box(mw + fw * 2, mh + fw * 2, fd), M.gilt, 0, 0, 0, monaPanel);
  add(box(mw + fw * 0.45, mh + fw * 0.45, 0.016), M.giltDark, 0, 0, fd / 2 + 0.010, monaPanel, { cast: false });
  add(new THREE.PlaneGeometry(mw, mh), M.monaPainting, 0, 0, fd / 2 + 0.020, monaPanel, { cast: false });
  plane(mw, mh, M.glass, 0, 0, fd / 2 + 0.026, monaPanel, { ndSkip: true });
  monaPanel.position.set(0, 2.10, BZ + 0.16);
  // empty gilded frame (shown when "пустая рама висела в зале", 1914 return beat)
  add(box(mw + fw * 2, mh + fw * 2, fd), M.gilt, 0, 0, 0, emptyFrame);
  add(box(mw, mh, 0.02), M.void, 0, 0, fd / 2 + 0.006, emptyFrame, { cast: false });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(new THREE.CylinderGeometry(0.026, 0.026, 0.07, 10), M.ironDark,
    sx * (mw / 2 + fw * 0.55), sy * (mh / 2 + fw * 0.55), 0.02, emptyFrame).rotation.x = Math.PI / 2;
  emptyFrame.position.set(0, 2.10, BZ + 0.16);
  // four iron pegs on the wall where the Mona Lisa hung
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.10, 10), M.ironDark,
      sx * (mw / 2 + fw * 0.55), 2.10 + sy * (mh / 2 + fw * 0.55), BZ + 0.19, salon).rotation.x = Math.PI / 2;
  }
  framePainting(salon, 'veronese_simon', 0, 4.25, BZ + 0.16, 3.50, 1.63, 0, { label: true });
  framePainting(salon, 'correggio', -1.52, 2.10, BZ + 0.16, 1.12, 1.15, 0, { label: true });
  framePainting(salon, 'titian_allegory', 1.52, 2.10, BZ + 0.16, 1.12, 1.27, 0, { label: true });
  // surrounding Leonardo & Raphael works in their Salon Carré sequence
  framePainting(salon, 'belle_ferronniere', -3.35, 2.10, BZ + 0.16, 0.95, 1.38, 0, { label: true });
  framePainting(salon, 'castiglione', 3.35, 2.10, BZ + 0.16, 1.05, 1.31, 0, { label: true });
  // side walls: Virgin of the Rocks, Saint Anne, and Veronese's giant Wedding at Cana
  framePainting(salon, 'virgin_rocks', -FX + 0.16, 2.45, -1.55, 1.15, 1.82, Math.PI / 2, { label: true });
  framePainting(salon, 'saint_anne', FX - 0.16, 2.45, -1.70, 1.10, 1.46, -Math.PI / 2, { label: true });
  framePainting(salon, 'wedding_cana', FX - 0.16, 2.75, 1.50, 3.20, 2.18, -Math.PI / 2, { label: true });
  framePainting(salon, 'oldMasterA', -FX + 0.16, 2.35, 1.60, 1.12, 1.48, Math.PI / 2, { label: true, mat: M.oldMasterA });
  // chandeliers & velvet rope stanchions
  chandelier(salon, 0, 4.85, 0.2, 1.05);
  chandelier(salon, 0, 4.85, -2.4, 0.8);
  for (const x of [-2.6, -0.9, 0.9, 2.6]) {
    add(new THREE.CylinderGeometry(0.035, 0.05, 0.92, 10), M.brass, x, 0.46, -2.55, salon);
    add(new THREE.SphereGeometry(0.075, 10, 8), M.gold, x, 0.96, -2.55, salon);
  }
  for (const [x0, x1] of [[-2.6, -0.9], [-0.9, 0.9], [0.9, 2.6]]) {
    const c = add(new THREE.CylinderGeometry(0.012, 0.012, x1 - x0, 6), M.velvetRed, (x0 + x1) / 2, 0.72, -2.55, salon, { cast: false });
    c.rotation.z = Math.PI / 2;
  }
  // central museum bench (prop box: x ±1.45, z 1.55..2.05)
  add(box(2.8, 0.10, 0.44), M.velvetRed, 0, 0.50, 1.80, salon);
  add(box(2.9, 0.08, 0.50), M.walnut, 0, 0.42, 1.80, salon);
  for (const x of [-1.25, 1.25]) for (const z of [1.62, 1.98]) add(new THREE.CylinderGeometry(0.05, 0.045, 0.40, 10), M.giltDark, x, 0.20, z, salon);
  // glass vitrines with antique statuettes (prop boxes x ±4.35..4.95, z -1.9..-0.6)
  for (const sx of [-1, 1]) {
    const vx = sx * 4.65, vz = -1.25;
    add(box(0.56, 0.95, 1.25), M.darkWood, vx, 0.475, vz, salon);
    add(box(0.52, 0.10, 1.20), M.velvet, vx, 0.98, vz, salon);
    add(new THREE.CylinderGeometry(0.09, 0.12, 0.36, 10), M.stone2, vx, 1.21, vz, salon);
    add(new THREE.SphereGeometry(0.10, 10, 8), M.stone2, vx, 1.46, vz, salon);
    add(box(0.54, 0.54, 1.22), M.glass, vx, 1.30, vz, salon, { cast: false }).userData.ndSkip = true;
    add(box(0.58, 0.04, 1.26), M.gilt, vx, 1.59, vz, salon);
  }
  // smock bundle cloth used in take_down (black lining + white smock folds)
  add(box(0.98, 1.36, 0.14), M.void, 0, 0, -0.02, smockWrap, { cast: false });
  add(box(1.10, 1.48, 0.06), M.linen, 0, 0, 0.04, smockWrap);
  add(box(0.96, 0.06, 0.09), M.burlap, 0, 0, 0.09, smockWrap);
  smockWrap.visible = false;
}

// ---------- SET: COURTYARD (Louvre closed entrance, 21 Aug 1911) ----------
const courtyard = new THREE.Group(); scene.add(courtyard);
{
  add(tbox(26, 0.12, 14, 2.2), M.cobble, 0, -0.06, 2.0, courtyard, { cast: false });
  // Louvre facade with classical orders & pediment
  add(tbox(14, 7.6, 1.1, 2.0), M.stone, 0, 3.80, -3.55, courtyard);
  add(box(14.6, 0.34, 1.3), M.trim, 0, 7.70, -3.55, courtyard);
  for (const x of [-6.0, -4.0, -2.1, 2.1, 4.0, 6.0]) {
    add(box(0.55, 6.2, 0.45), M.stone2, x, 3.40, -2.92, courtyard);
    add(box(0.75, 0.26, 0.60), M.trim, x, 6.55, -2.92, courtyard);
    add(box(0.75, 0.30, 0.60), M.trim, x, 0.28, -2.92, courtyard);
  }
  // central arched portal with black interior
  add(box(3.20, 3.70, 0.22), M.giltDark, 0, 1.85, -2.94, courtyard);
  add(box(2.85, 3.40, 0.20), M.void, 0, 1.70, -2.86, courtyard, { cast: false });
  add(new THREE.CylinderGeometry(1.42, 1.42, 0.22, 20, 1, false, 0, Math.PI), M.stone2, 0, 3.40, -2.90, courtyard).rotation.z = Math.PI / 2;
  add(box(4.20, 0.85, 0.16), M.stone2, 0, 5.55, -2.90, courtyard);
  plane(3.90, 0.70, M.louvreSign, 0, 5.55, -2.80, courtyard);
  for (const x of [-2.4, 2.4]) add(box(1.15, 1.90, 0.14), M.windowDark, x, 4.10, -2.92, courtyard);
  for (const x of [-5.0, 5.0]) add(box(1.15, 1.90, 0.14), M.windowDark, x, 4.10, -2.92, courtyard);
  // closed iron gates (prop box x ±4.5, z -2.20..-1.45)
  for (const sx of [-1, 1]) {
    const gx = sx * 2.25;
    add(box(4.30, 0.14, 0.14), M.ironDark, gx, 2.20, -1.85, courtyard);
    add(box(4.30, 0.14, 0.14), M.ironDark, gx, 0.22, -1.85, courtyard);
    for (let x = gx - 2.0; x <= gx + 2.0; x += 0.36) add(new THREE.CylinderGeometry(0.026, 0.026, 2.0, 6), M.ironDark, x, 1.20, -1.85, courtyard);
    add(box(0.22, 2.30, 0.22), M.stone2, sx * 4.50, 1.15, -1.85, courtyard);
  }
  add(new THREE.TorusGeometry(0.10, 0.025, 6, 14), M.brass, 0.12, 1.15, -1.76, courtyard);
  // chalkboard "12 ВМЕСТО 116" at x=-3.3, z=-1.5
  add(box(0.90, 1.15, 0.10), M.darkWood, -3.30, 0.92, -1.52, courtyard);
  plane(0.80, 1.02, M.chalk12, -3.30, 0.92, -1.45, courtyard);
  for (const sx of [-1, 1]) add(box(0.08, 0.90, 0.08), M.darkWood, -3.30 + sx * 0.38, 0.45, -1.52, courtyard);
  // lamps, trees, queue rails
  streetLamp(courtyard, -4.5, 0.60, 4.2);
  streetLamp(courtyard, 4.5, 0.60, 4.2);
  tree(courtyard, -6.4, 1.2, 1.05);
  tree(courtyard, 6.4, 1.2, 0.95);
  for (const x of [-2.2, 0, 2.2]) {
    add(new THREE.CylinderGeometry(0.035, 0.045, 0.86, 8), M.brass, x, 0.43, 2.75, courtyard);
    const bar = add(new THREE.CylinderGeometry(0.012, 0.012, 2.0, 6), M.velvetRed, x + 1.1, 0.68, 2.75, courtyard, { cast: false });
    bar.rotation.z = Math.PI / 2;
  }
}

// ---------- SET: GUARDROOM (guards laugh) ----------
const guardroom = new THREE.Group(); scene.add(guardroom);
{
  const FX = 4.2, BZ = -3.0, FZ = 3.0, CH = 3.4;
  room(guardroom, FX, BZ, FZ, CH, M.louvreWall, M.parquet, { wainscot: 0.90, wainMat: M.damaskBlue, windows: false });
  // staff table with ledger, kettle & lamp
  add(tbox(2.8, 0.09, 0.90, 1.2), M.walnut, 0, 0.86, -1.02, guardroom);
  for (const x of [-1.25, 1.25]) for (const z of [-1.36, -0.68]) add(new THREE.CylinderGeometry(0.05, 0.045, 0.82, 10), M.darkWood, x, 0.41, z, guardroom);
  deskLamp(guardroom, -1.10, 0.91, -1.25);
  paperOn(guardroom, M.paperNote, 0.40, 0.52, 0.25, 0.915, -1.02);
  add(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 12), M.iron, 1.05, 1.02, -0.95, guardroom);
  // stove & chimney
  add(box(0.60, 1.25, 0.60), M.ironDark, 2.90, 0.625, -2.10, guardroom);
  add(new THREE.CylinderGeometry(0.09, 0.09, 2.0, 10), M.iron, 2.90, 2.25, -2.10, guardroom);
  // coat rack with guard uniforms & kepis
  add(new THREE.CylinderGeometry(0.04, 0.05, 1.85, 10), M.darkWood, -3.15, 0.925, -2.0, guardroom);
  for (const a of [0, 2.1, 4.2]) {
    const hx = -3.15 + Math.cos(a) * 0.25, hz = -2.0 + Math.sin(a) * 0.25;
    add(box(0.10, 0.09, 0.10), M.brass, hx, 1.75, hz, guardroom);
    add(box(0.34, 0.72, 0.10), toon({ color: '#2c3f5c' }), hx, 1.32, hz, guardroom);
  }
  add(box(1.10, 0.72, 0.06), M.chalk12, -1.30, 2.15, BZ + 0.16, guardroom);
  chandelier(guardroom, 0, 2.95, 0, 0.6);
}

// ---------- SET: STAIR (empty frame found on the steps) ----------
const stair = new THREE.Group(); scene.add(stair);
const foundFrame = new THREE.Group(); stair.add(foundFrame);
{
  const FX = 5.2, BZ = -4.2, FZ = 4.2, CH = 4.8;
  room(stair, FX, BZ, FZ, CH, M.louvreWall, M.parquet, { wainscot: 1.10, wainMat: M.damask });
  // grand marble staircase rising toward the back
  for (let i = 0; i < 10; i++) {
    const y = 0.10 + i * 0.15, z = -1.35 - i * 0.26;
    add(box(7.4, 0.16, 0.34), M.stone2, 0, y, z, stair);
    add(box(2.2, 0.012, 0.30), M.velvetRed, 0, y + 0.088, z, stair, { cast: false });
  }
  add(box(7.4, 0.16, 1.25), M.stone2, 0, 1.62, -3.95, stair);
  // balustrades with carved balusters
  for (const sx of [-1, 1]) {
    const bx = sx * 3.80;
    for (let i = 0; i < 10; i++) {
      const z = -1.35 - i * 0.26, y = 0.10 + i * 0.15;
      add(new THREE.CylinderGeometry(0.055, 0.065, 0.85, 10), M.stone2, bx, y + 0.48, z, stair);
    }
    const rail = add(box(0.28, 0.14, 3.30), M.stone2, bx, 1.45, -2.55, stair);
    rail.rotation.x = 0.52;
  }
  // tall arched mirrors & wall sconces
  for (const x of [-3.6, 3.6]) add(box(1.15, 2.40, 0.10), M.windowDark, x, 2.80, BZ + 0.16, stair);
  chandelier(stair, 0, 4.05, -0.8, 1.15);
  // abandoned empty gilded frame lying on the steps (black interior)
  const fw = 0.11;
  add(box(1.30 + fw * 2, 1.94 + fw * 2, 0.11), M.gilt, 0, 0, 0, foundFrame);
  add(box(1.30, 1.94, 0.02), M.void, 0, 0, 0.06, foundFrame, { cast: false });
  foundFrame.position.set(0, 1.20, -2.20);
  foundFrame.rotation.set(-0.96, 0.12, 0.08);
}

// ---------- SET: STREET (Paris 1911, newspapers) ----------
const street = new THREE.Group(); scene.add(street);
const paperPiles = [];
{
  add(tbox(34, 0.10, 6.6, 1.6), M.cobble, 0, -0.05, 0.0, street, { cast: false });
  add(box(34, 0.14, 0.16), M.trim, 0, 0.01, 3.34, street);
  add(tbox(34, 0.06, 14, 2), M.asphalt, 0, -0.08, 10.34, street, { cast: false });
  for (let x = -14; x <= 14; x += 3.2) add(box(1.5, 0.015, 0.10), M.white, x, -0.04, 10.34, street, { cast: false });
  add(tbox(34, 9.5, 0.5, 2.0), M.brick2, 0, 4.75, -3.55, street, { cast: false });
  // Haussmann facade behind
  add(tbox(7.2, 5.4, 1.0, 1.8), M.stone, 0, 2.70, -2.70, street);
  add(box(7.6, 0.30, 1.2), M.trim, 0, 5.45, -2.70, street);
  for (const x of [-2.5, -1.2, 1.2, 2.5]) {
    add(box(0.95, 1.55, 0.12), M.windowDark, x, 3.65, -2.16, street);
    add(box(1.05, 0.10, 0.18), M.trim, x, 2.82, -2.14, street);
  }
  add(box(4.6, 0.70, 0.14), M.darkWood, 0, 4.80, -2.14, street);
  plane(4.4, 0.58, M.capitalSign, 0, 4.80, -2.05, street);
  // newsstand kiosk at x=-5.2, z=-1.85
  const kiosk = new THREE.Group(); kiosk.position.set(-5.2, 0, -1.85); street.add(kiosk);
  add(box(3.1, 0.20, 1.45), M.trim, 0, 0.10, 0, kiosk);
  add(box(3.0, 2.55, 1.35), M.green, 0, 1.45, 0, kiosk);
  add(box(3.2, 0.28, 1.55), M.darkWood, 0, 2.82, 0, kiosk);
  add(box(3.1, 0.55, 0.10), M.darkWood, 0, 2.45, 0.72, kiosk);
  plane(2.9, 0.45, M.woodSign, 0, 2.45, 0.79, kiosk);
  plane(0.86, 1.12, M.newsFront, -0.95, 1.35, 0.72, kiosk);
  plane(0.86, 1.12, M.newsExtra, 0.00, 1.35, 0.72, kiosk);
  plane(0.86, 1.12, M.newsDaily, 0.95, 1.35, 0.72, kiosk);
  add(box(3.05, 0.10, 0.85), M.walnut, 0, 1.02, 1.08, kiosk);
  // shop at right
  add(box(3.0, 0.20, 1.45), M.trim, 5.2, 0.10, -1.85, street);
  add(box(2.9, 3.3, 1.35), M.brick, 5.2, 1.80, -1.85, street);
  add(box(2.6, 0.55, 0.10), M.darkWood, 5.2, 2.55, -1.12, street);
  plane(2.45, 0.45, M.woodSign, 5.2, 2.55, -1.05, street);
  add(box(1.10, 1.40, 0.10), M.windowDark, 4.6, 1.35, -1.12, street);
  add(box(0.80, 1.95, 0.10), M.darkWood, 5.8, 1.10, -1.12, street);
  streetLamp(street, -4.15, 2.45, 4.2);
  streetLamp(street, 4.15, 2.45, 4.2);
  tree(street, -7.4, 2.8, 1.1);
  tree(street, 7.4, 2.8, 1.0);
  // growing stacks of newspapers flush on the kiosk ledge and on a street crate
  add(box(1.10, 0.55, 0.80), M.darkWood, 2.60, 0.275, -1.65, street);
  for (let i = 0; i < 18; i++) {
    const onKiosk = i < 10;
    const x = onKiosk ? -5.2 + ((i % 5) - 2) * 0.52 : 2.20 + (i % 3) * 0.42;
    const y = onKiosk ? 1.08 + Math.floor(i / 5) * 0.05 : 0.56 + Math.floor((i - 10) / 3) * 0.05;
    const z = onKiosk ? -0.78 : -1.60 + ((i - 10) % 3) * 0.10;
    const st = add(box(0.44, 0.045, 0.32), i % 3 ? M.newsFront : M.newsExtra, x, y, z, street);
    paperPiles.push(st);
  }
}

// ---------- SET: PRESS (daily headlines) ----------
const press = new THREE.Group(); scene.add(press);
const pressWheel = new THREE.Group(); press.add(pressWheel);
const pressStacks = [];
{
  const FX = 4.6, BZ = -3.2, FZ = 3.2, CH = 3.6;
  room(press, FX, BZ, FZ, CH, M.brick, M.wood, { wainscot: 0.80, wainMat: M.damaskBlue, windows: false });
  // rotary printing press (prop box x -3.6..-1.45, z -2.6..-1.1)
  add(box(2.10, 1.65, 1.45), M.iron, -2.52, 0.825, -1.85, press);
  add(box(2.20, 0.12, 1.55), M.brass, -2.52, 1.70, -1.85, press);
  for (const x of [-3.20, -1.84]) for (const z of [-2.40, -1.30]) add(new THREE.CylinderGeometry(0.20, 0.20, 0.08, 16), M.gilt, x, 1.82, z, press).rotation.x = Math.PI / 2;
  pressWheel.position.set(-1.42, 1.05, -1.85);
  add(new THREE.TorusGeometry(0.52, 0.06, 8, 22), M.iron, 0, 0, 0, pressWheel);
  for (let k = 0; k < 6; k++) { const sp = add(box(0.04, 1.0, 0.04), M.brass, 0, 0, 0, pressWheel); sp.rotation.z = k * Math.PI / 6; }
  // paper conveyor flush out of the press
  add(box(1.25, 0.06, 0.72), M.darkWood, -0.85, 0.82, -1.85, press);
  // reporter desk (prop box x 0.9..2.6, z -1.8..-0.85)
  add(tbox(1.65, 0.09, 0.90, 1.2), M.walnut, 1.75, 0.86, -1.32, press);
  for (const x of [1.05, 2.45]) for (const z of [-1.65, -1.00]) add(new THREE.CylinderGeometry(0.045, 0.04, 0.82, 10), M.darkWood, x, 0.41, z, press);
  deskLamp(press, 2.30, 0.91, -1.58);
  paperOn(press, M.newsExtra, 0.46, 0.60, 1.55, 0.915, -1.25);
  // growing paper stacks on the desk and floor crate
  for (let i = 0; i < 14; i++) {
    const x = i < 7 ? 1.25 + (i % 2) * 0.55 : -0.55 + (i % 4) * 0.30;
    const y = i < 7 ? 0.94 + Math.floor(i / 2) * 0.05 : 0.05 + Math.floor((i - 7) / 4) * 0.05;
    const z = i < 7 ? -1.55 : -0.25;
    const st = add(box(0.44, 0.045, 0.32), i % 2 ? M.newsFront : M.newsDaily, x, y, z, press);
    pressStacks.push(st);
  }
  // front-page proof sheets pinned on wall
  for (const [x, m] of [[-0.9, M.newsFront], [0.2, M.newsExtra], [1.3, M.newsDaily]]) {
    add(box(0.80, 1.04, 0.03), M.cream, x, 2.35, BZ + 0.16, press, { cast: false });
    plane(0.74, 0.98, m, x, 2.35, BZ + 0.19, press);
  }
}

// ---------- SET: POLICE (interrogation of Apollinaire & Picasso) ----------
const police = new THREE.Group(); scene.add(police);
{
  const FX = 4.6, BZ = -3.2, FZ = 3.2, CH = 3.5;
  room(police, FX, BZ, FZ, CH, texM(P.plaster(28, 45), 2, 1), M.wood,
    { wainscot: 1.05, wainMat: M.damaskBlue, windows: false });
  // barred window with black night outside
  add(box(1.50, 1.70, 0.12), M.ironDark, -2.85, 2.25, BZ + 0.16, police);
  add(box(1.35, 1.55, 0.05), M.void, -2.85, 2.25, BZ + 0.23, police, { cast: false });
  for (let x = -3.42; x <= -2.28; x += 0.28) add(new THREE.CylinderGeometry(0.022, 0.022, 1.55, 6), M.iron, x, 2.25, BZ + 0.27, police);
  // interrogation desk (prop box x -1.55..1.55, z -1.55..-0.65)
  add(tbox(3.0, 0.10, 0.85, 1.2), M.walnut, 0, 0.86, -1.10, police);
  for (const x of [-1.38, 1.38]) add(box(0.12, 0.80, 0.72), M.darkWood, x, 0.40, -1.10, police);
  deskLamp(police, -1.15, 0.91, -1.35);
  paperOn(police, M.paperNote, 0.42, 0.54, -0.30, 0.915, -1.08);
  paperOn(police, M.newsDaily, 0.40, 0.54, 0.55, 0.915, -1.10);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.11, 12), M.iron, 1.15, 0.96, -0.95, police);
  // filing cabinet (prop box x -3.70..-3.05, z -2.50..-1.70)
  add(box(0.62, 1.75, 0.78), M.iron, -3.38, 0.875, -2.10, police);
  for (let i = 0; i < 4; i++) {
    add(box(0.04, 0.08, 0.16), M.brass, -3.06, 0.35 + i * 0.40, -2.10, police);
    add(box(0.54, 0.03, 0.02), M.ironDark, -3.38, 0.30 + i * 0.40, -1.69, police);
  }
  // wall clock & case board
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 22), M.brass, 1.60, 2.55, BZ + 0.16, police).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.29, 0.29, 0.065, 22), M.white, 1.60, 2.55, BZ + 0.19, police).rotation.x = Math.PI / 2;
  add(box(0.03, 0.22, 0.02), M.ironDark, 1.60, 2.64, BZ + 0.23, police);
  add(box(0.20, 0.03, 0.02), M.ironDark, 1.70, 2.55, BZ + 0.23, police);
  add(box(1.05, 0.80, 0.06), M.wood, 0.0, 2.15, BZ + 0.16, police);
  plane(0.96, 0.70, M.paperNote, 0.0, 2.15, BZ + 0.20, police);
  // two tucked chairs at the sides (no actor sits in them)
  for (const x of [-2.65, 2.75]) {
    add(box(0.48, 0.06, 0.48), M.walnut, x, 0.46, 0.35, police);
    add(box(0.48, 0.52, 0.06), M.walnut, x, 0.76, 0.10, police);
    for (const dx of [-0.20, 0.20]) for (const dz of [-0.18, 0.18]) add(box(0.05, 0.44, 0.05), M.darkWood, x + dx, 0.22, 0.35 + dz, police);
  }
}

// ---------- SET: VILLAGE (reproductions in every cottage) ----------
const village = new THREE.Group(); scene.add(village);
{
  const FX = 4.4, BZ = -3.0, FZ = 3.0, CH = 3.3;
  room(village, FX, BZ, FZ, CH, texM(P.plaster(28, 38), 2, 1), M.wood,
    { wainscot: 0.70, wainMat: M.walnut, windows: false });
  // heavy ceiling beams
  for (let z = BZ + 1.0; z < FZ; z += 1.6) add(box(FX * 2, 0.22, 0.24), M.darkWood, 0, CH - 0.18, z, village);
  // stone fireplace (prop box x -3.90..-2.95, z -2.65..-1.80)
  add(box(1.10, 1.80, 0.85), M.stone, -3.42, 0.90, -2.22, village);
  add(box(0.72, 1.05, 0.18), M.void, -3.42, 0.55, -1.77, village, { cast: false });
  add(box(1.30, 0.20, 0.95), M.stone2, -3.42, 1.90, -2.22, village);
  for (const x of [-3.65, -3.42, -3.19]) add(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8), M.darkWood, x, 0.28, -2.00, village).rotation.z = Math.PI / 2;
  add(new THREE.ConeGeometry(0.22, 0.36, 8), M.fire, -3.42, 0.35, -1.95, village, { cast: false });
  // table with reproduction prints (prop box x -1.60..1.60, z -1.75..-0.70)
  add(tbox(3.1, 0.09, 1.0, 1.2), M.walnut, 0, 0.86, -1.22, village);
  for (const x of [-1.40, 1.40]) for (const z of [-1.60, -0.84]) add(new THREE.CylinderGeometry(0.05, 0.045, 0.82, 10), M.darkWood, x, 0.41, z, village);
  for (const [x, z] of [[-1.00, -1.10], [-0.20, -1.35], [0.60, -1.08], [1.20, -1.40]]) {
    paperOn(village, M.repro, 0.48, 0.64, x, 0.915, z);
  }
  // framed reproduction on the wall & copper pot
  add(box(0.92, 1.26, 0.08), M.gilt, 0, 2.10, BZ + 0.18, village);
  plane(0.78, 1.10, M.repro, 0, 2.10, BZ + 0.23, village);
  add(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 12), M.brass, 1.65, 1.03, -1.40, village);
  // cottage window with gingham curtains
  add(box(1.25, 1.40, 0.10), M.giltDark, 2.20, 2.05, BZ + 0.16, village);
  add(box(1.10, 1.25, 0.05), M.windowDark, 2.20, 2.05, BZ + 0.21, village);
  add(box(0.06, 1.30, 0.08), M.cream, 2.20, 2.05, BZ + 0.24, village);
}

// ---------- SET: FLORENCE (false-bottom suitcase) ----------
const florence = new THREE.Group(); scene.add(florence);
const caseLid = new THREE.Group(); florence.add(caseLid);
const falseBottom = new THREE.Group(); florence.add(falseBottom);
const caseMona = new THREE.Group(); florence.add(caseMona);
{
  const FX = 4.8, BZ = -3.4, FZ = 3.4, CH = 3.6;
  room(florence, FX, BZ, FZ, CH, M.plasterItaly, M.courtWood, { wainscot: 0.95, wainMat: M.damask, windows: false });
  // table (prop box x -1.75..1.75, z -1.65..-0.45)
  add(tbox(3.4, 0.10, 1.15, 1.3), M.walnut, 0, 0.86, -1.05, florence);
  add(box(3.48, 0.04, 1.22), M.darkWood, 0, 0.92, -1.05, florence);
  for (const x of [-1.55, 1.55]) for (const z of [-1.50, -0.60]) add(new THREE.CylinderGeometry(0.055, 0.045, 0.82, 10), M.darkWood, x, 0.41, z, florence);
  deskLamp(florence, -1.40, 0.94, -1.42);
  // Italian flag on the wall
  add(box(0.10, 1.80, 0.10), M.darkWood, 3.30, 2.30, BZ + 0.20, florence);
  plane(1.30, 0.86, texM(A.italianFlag(), 1, 1, '#ffffff', true), 3.68, 2.86, BZ + 0.21, florence);
  // leather suitcase case body with red-velvet lining (sitting flush on table top y=0.94)
  const cx = 0, cy = 0.94, cz = -1.05;
  add(box(1.50, 0.30, 1.00), M.leather, cx, cy + 0.15, cz, florence);
  add(box(1.38, 0.02, 0.88), M.velvetRed, cx, cy + 0.305, cz, florence, { cast: false });
  for (const x of [cx - 0.52, cx + 0.52]) add(box(0.05, 0.32, 1.00), M.brass, x, cy + 0.16, cz, florence);
  add(box(0.16, 0.06, 0.05), M.brass, cx, cy + 0.16, cz + 0.52, florence);
  add(new THREE.TorusGeometry(0.10, 0.022, 6, 14), M.brass, cx, cy + 0.36, cz, florence);
  // hinged lid (rotates open around the back edge z = cz - 0.50)
  caseLid.position.set(cx, cy + 0.30, cz - 0.50);
  add(box(1.50, 0.14, 1.00), M.leather, 0, 0.07, 0.50, caseLid);
  add(box(1.38, 0.02, 0.88), M.velvetRed, 0, -0.01, 0.50, caseLid, { cast: false });
  for (const x of [-0.52, 0.52]) add(box(0.05, 0.15, 1.00), M.brass, x, 0.08, 0.50, caseLid);
  // false bottom panel (swings out to the left around its left hinge, exposing the hidden compartment)
  falseBottom.position.set(cx - 0.67, cy + 0.35, cz);
  add(box(1.30, 0.035, 0.82), M.darkWood, 0.65, 0, 0, falseBottom);
  add(box(1.24, 0.008, 0.76), M.velvet, 0.65, 0.022, 0, falseBottom, { cast: false });
  // real Mona Lisa in the hidden compartment, propped up toward the camera
  const fw = 0.06, fd = 0.08;
  add(box(0.72 + fw * 2, 1.04 + fw * 2, fd), M.gilt, 0, 0, 0, caseMona);
  add(new THREE.PlaneGeometry(0.72, 1.04), M.monaPainting, 0, 0, fd / 2 + 0.012, caseMona, { cast: false });
  caseMona.position.set(cx, cy + 0.61, cz - 0.06);
  caseMona.rotation.set(-Math.PI / 2 + 0.55, 0, 0);
  // arched window with Florence dome silhouette
  add(box(1.50, 2.10, 0.12), M.giltDark, -3.20, 2.25, BZ + 0.16, florence);
  add(box(1.34, 1.94, 0.05), M.windowDark, -3.20, 2.25, BZ + 0.22, florence);
  add(new THREE.ConeGeometry(0.44, 0.42, 12), M.pot, -3.20, 2.10, BZ + 0.25, florence);
  add(new THREE.SphereGeometry(0.07, 8, 6), M.brass, -3.20, 2.36, BZ + 0.25, florence);
  add(box(0.06, 1.94, 0.08), M.giltBright, -3.20, 2.25, BZ + 0.26, florence);
  // antique chair at side
  add(box(0.50, 0.06, 0.48), M.walnut, -3.80, 0.46, 1.70, florence);
  add(box(0.50, 0.75, 0.06), M.walnut, -3.80, 0.86, 1.46, florence);
  chandelier(florence, 0, 3.05, 0, 0.65);
}

// ---------- SET: COURT (Florence, 1913-14) ----------
const court = new THREE.Group(); scene.add(court);
const gavel = new THREE.Group(); court.add(gavel);
{
  const FX = 5.2, BZ = -3.8, FZ = 3.8, CH = 4.2;
  room(court, FX, BZ, FZ, CH, M.plasterItaly, M.courtWood, { wainscot: 1.30, wainMat: M.walnut, windows: false });
  // raised dais & judge's bench (prop box x -2.1..2.1, z -3.10..-2.10)
  add(box(4.80, 0.22, 1.30), M.darkWood, 0, 0.11, -3.05, court);
  add(box(4.10, 1.05, 0.55), M.walnut, 0, 0.74, -2.38, court);
  add(box(4.30, 0.09, 0.68), M.giltDark, 0, 1.30, -2.38, court);
  // judge's chair behind the bench (judge sits here)
  add(box(0.62, 0.08, 0.56), M.walnut, 0, 0.48, -2.80, court);
  add(box(0.62, 0.86, 0.08), M.walnut, 0, 0.94, -3.06, court);
  // gavel on bench
  gavel.position.set(0.95, 1.38, -2.35);
  add(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 10), M.darkWood, 0, 0.04, 0, gavel).rotation.z = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), M.darkWood, 0, 0, 0.16, gavel).rotation.x = Math.PI / 2;
  // Italian flag behind judge + "6 МЕСЯЦЕВ" board
  add(box(0.10, 2.50, 0.10), M.darkWood, -2.95, 2.25, BZ + 0.20, court);
  plane(1.38, 0.92, texM(A.italianFlag(), 1, 1, '#ffffff', true), -2.40, 2.85, BZ + 0.21, court);
  add(box(1.10, 1.10, 0.08), M.darkWood, 2.75, 2.40, BZ + 0.20, court);
  plane(0.98, 0.96, M.chalk6, 2.75, 2.40, BZ + 0.25, court);
  // audience benches (prop boxes x -3.4..-1.0 & 1.0..3.4, z 0.95..1.45)
  for (const x of [-2.20, 2.20]) {
    add(box(2.35, 0.09, 0.44), M.walnut, x, 0.46, 1.20, court);
    add(box(2.35, 0.50, 0.07), M.walnut, x, 0.76, 1.40, court);
    for (const dx of [-1.05, 1.05]) for (const dz of [-0.15, 0.15]) add(box(0.07, 0.42, 0.07), M.darkWood, x + dx, 0.21, 1.20 + dz, court);
  }
  // prisoner rail & legal papers
  for (const x of [-1.55, 1.55]) add(new THREE.CylinderGeometry(0.035, 0.04, 0.92, 8), M.brass, x, 0.46, -0.60, court);
  const bar = add(new THREE.CylinderGeometry(0.018, 0.018, 3.10, 6), M.velvetRed, 0, 0.72, -0.60, court, { cast: false });
  bar.rotation.z = Math.PI / 2;
  paperOn(court, M.paperNote, 0.40, 0.52, -0.40, 1.355, -2.38);
  chandelier(court, 0, 3.60, 0.3, 0.95);
}

// ---------- SET: FINAL (the double-bottom suitcase) ----------
const finalSet = new THREE.Group(); scene.add(finalSet);
const finalLid = new THREE.Group(); finalSet.add(finalLid);
const finalBottom = new THREE.Group(); finalSet.add(finalBottom);
const finalMona = new THREE.Group(); finalSet.add(finalMona);
{
  const FX = 4.2, BZ = -3.0, FZ = 3.0, CH = 3.4;
  room(finalSet, FX, BZ, FZ, CH, M.louvreWall, M.parquet, { wainscot: 0.95, wainMat: M.damask });
  // side table flush with central display surface
  add(tbox(3.4, 0.10, 1.30, 1.3), M.walnut, 0, 0.86, -0.95, finalSet);
  add(box(3.48, 0.04, 1.38), M.darkWood, 0, 0.92, -0.95, finalSet);
  for (const x of [-1.55, 1.55]) for (const z of [-1.48, -0.42]) add(new THREE.CylinderGeometry(0.055, 0.045, 0.82, 10), M.darkWood, x, 0.41, z, finalSet);
  // empty gilded frame leaning behind the table (blank linen canvas, never a black void)
  const ef = new THREE.Group(); ef.position.set(-1.25, 1.45, -2.35); ef.rotation.z = -0.10; finalSet.add(ef);
  add(box(1.30 + 0.22, 1.94 + 0.22, 0.11), M.gilt, 0, 0, 0, ef);
  add(box(1.30, 1.94, 0.02), M.linen, 0, 0, 0.06, ef, { cast: false });
  // suitcase body with red-velvet lining
  const cx = 0.20, cy = 0.94, cz = -0.95;
  add(box(1.70, 0.34, 1.12), M.leather, cx, cy + 0.17, cz, finalSet);
  add(box(1.56, 0.02, 0.98), M.velvetRed, cx, cy + 0.345, cz, finalSet, { cast: false });
  for (const x of [cx - 0.60, cx + 0.60]) add(box(0.06, 0.35, 1.12), M.brass, x, cy + 0.17, cz, finalSet);
  add(box(0.18, 0.06, 0.06), M.brass, cx, cy + 0.17, cz + 0.58, finalSet);
  // lid hinged at back
  finalLid.position.set(cx, cy + 0.34, cz - 0.56);
  add(box(1.70, 0.14, 1.12), M.leather, 0, 0.07, 0.56, finalLid);
  add(box(1.56, 0.02, 0.98), M.velvetRed, 0, -0.01, 0.56, finalLid, { cast: false });
  for (const x of [-0.60, 0.60]) add(box(0.06, 0.15, 1.12), M.brass, x, 0.08, 0.56, finalLid);
  // false bottom swings out to the left around its left hinge
  finalBottom.position.set(cx - 0.76, cy + 0.39, cz);
  add(box(1.48, 0.04, 0.92), M.darkWood, 0.74, 0, 0, finalBottom);
  add(box(1.40, 0.008, 0.86), M.velvet, 0.74, 0.024, 0, finalBottom, { cast: false });
  // Mona Lisa in the hidden compartment, propped up toward the camera
  const fw = 0.06, fd = 0.08;
  add(box(0.78 + fw * 2, 1.14 + fw * 2, fd), M.gilt, 0, 0, 0, finalMona);
  add(new THREE.PlaneGeometry(0.78, 1.14), M.monaPainting, 0, 0, fd / 2 + 0.012, finalMona, { cast: false });
  finalMona.position.set(cx, cy + 0.68, cz - 0.06);
  finalMona.rotation.set(-Math.PI / 2 + 0.55, 0, 0);
  // newspaper + small Italian flag + lamp on the table surface
  paperOn(finalSet, M.newsFront, 0.56, 0.74, -1.30, 0.945, -0.95, 0.12);
  add(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 8), M.darkWood, 1.48, 1.21, -1.25, finalSet);
  plane(0.34, 0.22, texM(A.italianFlag(), 1, 1, '#ffffff', true), 1.66, 1.38, -1.25, finalSet);
  deskLamp(finalSet, 1.45, 0.94, -0.55);
  chandelier(finalSet, 0, 2.75, 0, 0.5);
}

// ---------- cards ----------
const CW = 1200, CARD_H = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.9, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.45));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CARD_H; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.5, depthWrite: false, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CARD_H);
    g.setTransform(CW / 900, 0, 0, CARD_H / 1000, 0, 0);
    fn(g); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i); c.draw(a.key, a.draw); c.mesh.visible = true;
    c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mesh.castShadow = a.shadow !== false; c.mesh.renderOrder = 2;
    if (a.blob !== false && a.y < 0.5) { c.blob.visible = true; c.blob.position.set(a.x, 0.018, a.z); c.blob.scale.set(0.9 * s, 0.55 * s, 1); }
  });
}

// ---------- render targets, ink & DOF passes ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.1 },
  fogCol: { value: new THREE.Color() }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) },
  gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.18 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(60., 200., d)*.5);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.014,.01,.016), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<32;i++){ float fi = float(i); float r = sqrt((fi+.5)/32.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
dofScene.children[0].material.toneMapped = false;

// caption HUD (Montserrat Black, white with dark outline)
const subC = document.createElement('canvas'); subC.width = W; subC.height = H;
const subG = subC.getContext('2d');
const subTex = new THREE.CanvasTexture(subC); subTex.colorSpace = THREE.SRGBColorSpace;
const hudScene = fs(new THREE.MeshBasicMaterial({ map: subTex, transparent: true, depthTest: false, toneMapped: false }));
let lastCap = null;
function drawCaption(text) {
  if (text === lastCap) return; lastCap = text;
  subG.clearRect(0, 0, W, H);
  if (!text) { subTex.needsUpdate = true; return; }
  subG.font = '900 54px "Montserrat", "DejaVu Sans", Arial, sans-serif';
  subG.textAlign = 'center'; subG.textBaseline = 'middle';
  subG.lineJoin = 'round'; subG.lineWidth = 11; subG.strokeStyle = '#140f16'; subG.fillStyle = '#ffffff';
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (subG.measureText(t).width > 920 && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  lines.forEach((ln, i) => {
    const y = 1585 + (i - (lines.length - 1) / 2) * 66;
    subG.strokeText(ln, W / 2, y); subG.fillText(ln, W / 2, y);
  });
  subTex.needsUpdate = true;
}

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.18;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 45); sun.target.position.copy(focus);
  const ext = L.shadowExt || 11, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
}

// ---------- sky & lights ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 25, 160);
const deskLight = new THREE.PointLight('#ffd28a', 1.6, 11, 1.5); deskLight.position.set(-1.3, 2.6, -1.0); scene.add(deskLight);
const ceilLight = new THREE.PointLight('#ffe3b5', 1.0, 14, 1.3); ceilLight.position.set(0.2, 3.8, -0.3); scene.add(ceilLight);

// ---------- runtime collision contract ----------
const collisionStats = new Map();
window.collisionStats = collisionStats;
window.getCollisionReport = () => [...collisionStats.entries()].map(([msg, v]) => `${msg} @frame ${v.first} (${v.frames} frames)`);
function logActorCollisions(f, list, W_) {
  for (const msg of checkActorCollisions(f, list, W_, false)) {
    const v = collisionStats.get(msg);
    if (v) v.frames++;
    else { collisionStats.set(msg, { first: f, frames: 1 }); console.log('COLLISION ' + msg + ` @frame ${f}`); }
  }
}

function worldState(W_, f) {
  salon.visible = W_.set === 'salon';
  courtyard.visible = W_.set === 'courtyard';
  guardroom.visible = W_.set === 'guardroom';
  stair.visible = W_.set === 'stair';
  street.visible = W_.set === 'street';
  press.visible = W_.set === 'press';
  police.visible = W_.set === 'police';
  village.visible = W_.set === 'village';
  florence.visible = W_.set === 'florence';
  court.visible = W_.set === 'court';
  finalSet.visible = W_.set === 'final';
  deskLight.intensity = W_.lampI;
  ceilLight.intensity = ['salon', 'stair', 'guardroom', 'court', 'florence', 'final'].includes(W_.set) ? 1.05 : 0.45;
  deskLight.position.set(0, W_.set === 'salon' ? 3.6 : 2.3, -0.8);

  // ---- Salon Carré: Mona Lisa on/off wall, 1911 take-down, 1914 return ----
  const S = shotAt(f).id;
  monaPanel.visible = W_.set === 'salon';
  emptyFrame.visible = false;
  smockWrap.visible = false;
  monaPanel.position.set(0, 2.10, -4.04);
  monaPanel.rotation.set(0, 0, 0);
  monaPanel.scale.setScalar(1);
  if (S === 'take_down') {
    const t = W_.monaTake, w = W_.monaWrap;
    // panel slides off the four iron pegs into Peruggia's arms, then gets wrapped in his smock
    monaPanel.position.set(lerp(0, -0.35, t), lerp(2.10, 1.22, t), lerp(-4.04, -1.35, t));
    monaPanel.rotation.set(lerp(0, -0.22, t), lerp(0, 0.28, t), lerp(0, -0.10, t));
    monaPanel.scale.setScalar(1 - w * 0.55);
    monaPanel.visible = w < 0.95;
    smockWrap.visible = w > 0.05;
    smockWrap.position.set(lerp(-0.30, -0.20, w), lerp(1.55, 1.25, w), -1.25);
    smockWrap.rotation.set(0, 0.22, -0.10);
    smockWrap.scale.set(0.35 + w * 0.85, 0.35 + w * 0.85, 1);
  } else if (S === 'return') {
    const r = W_.monaReturn;
    emptyFrame.visible = r < 0.35;
    monaPanel.visible = r > 0.02;
    monaPanel.position.set(0, 2.10, lerp(-3.40, -4.04, r));
    monaPanel.scale.setScalar(0.92 + r * 0.08);
  } else {
    monaPanel.visible = W_.monaOnWall;
    emptyFrame.visible = !W_.monaOnWall && (S === 'strange' || S === 'famous' || S === 'return');
  }

  // ---- Staircase empty frame ----
  foundFrame.position.y = 1.20 + W_.frameFound * 0.08;
  foundFrame.rotation.z = 0.08 + W_.frameFound * 0.10;

  // ---- Street newspapers ----
  paperPiles.forEach((p, i) => { p.visible = W_.newsStack > (i / paperPiles.length) * 0.95 || W_.pressBurst; });

  // ---- Press room ----
  pressWheel.rotation.z = f * 0.10;
  pressStacks.forEach((p, i) => { p.visible = W_.pressStack > (i / pressStacks.length) * 0.96; });

  // ---- Courtroom gavel ----
  gavel.rotation.z = -W_.gavel * 0.65;
  gavel.position.y = 1.38 + W_.gavel * 0.12;

  // ---- Suitcase with false bottom (Florence & final still life) ----
  const setSuitcase = (lid, bottom, panel, open, lift, rest) => {
    lid.rotation.x = -open * 2.05;
    bottom.rotation.z = lift * 2.05;
    // Mona Lisa rises out of the red-velvet hidden compartment as the false bottom swings open
    panel.visible = lift > 0.06;
    panel.position.set(rest[0], rest[1] + lift * 0.05, rest[2]);
    panel.rotation.x = -Math.PI / 2 + 0.55 * Math.min(1, lift * 1.2);
  };
  setSuitcase(caseLid, falseBottom, caseMona, W_.suitOpen, W_.falseBottom, [0, 1.55, -1.11]);
  setSuitcase(finalLid, finalBottom, finalMona, W_.finalOpen, W_.finalOpen * 0.9, [0.20, 1.62, -1.01]);
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky || !o.visible) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  const shadowAt = (W_.set === 'courtyard' || W_.set === 'street') ? [0, 1.0, 0.2] : [0, 1.8, -0.6];
  placeSun(L, new THREE.Vector3(...shadowAt));
  const A_ = actorsAt(f, W_);
  logActorCollisions(f, A_, W_);
  drawActors(A_, camera);
  sky.position.copy(camera.position);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.1; inkU.flash.value = C.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  drawCaption(captionAt(f));
  renderer.autoClear = false; renderer.render(hudScene, fsCam); renderer.autoClear = true;
  return true;
};
window.TOTAL = TOTAL;
document.fonts.load('900 54px Montserrat').then(() => { window.ready = true; }).catch(() => { window.ready = true; });
