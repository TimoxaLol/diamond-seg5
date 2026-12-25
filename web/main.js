import * as THREE from './lib/three.module.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, captionAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.06, 400);
const rx = (a) => a * Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- toon materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });

const M = {
  parquet: texM(P.parquet(21), 3, 3),
  hallFloor: texM(P.planks(11), 3, 3),
  wall: texM(P.officeWall(22), 2, 1),
  greenWall: texM(P.plaster(28, 130), 2, 1),
  stone: texM(P.stone(63), 2, 1),
  stone2: texM(P.stone(64, '#bca88a'), 1, 1),
  walnut: texM(P.walnut(23), 1, 1),
  wood: texM(P.planks(1), 1, 2),
  burlap: texM(P.burlap(61), 1, 1),
  velvet: texM(P.velvet(62, 225), 1, 1),
  velvetRed: texM(P.velvet(66, 355), 1, 1),
  desert: texM(P.desertGround(64), 5, 5),
  sidewalk: texM(P.sidewalk(33), 3, 1),
  asphalt: texM(P.asphalt(34), 4, 4),
  brick: texM(P.brick(35, 16), 1, 1),
  brick2: texM(P.brick(45, 32), 1, 1),
  roof: texM(P.roof(9), 2, 1),
  metal: texM(P.metal(36), 1, 1),
  money: texM(P.banknotes(37), 1, 1),
  shade: texM(P.lampshade(38), 1, 1),
  check: texM(P.bankCheck('600 000'), 1, 1),
  news: texM(P.newspaper(), 1, 1),
  map: texM(P.claimMap(), 1, 1),
  charter: texM(P.charter('КОМПАНИЯ', '10 000 000'), 1, 1),
  claimSign: texM(P.woodSign('АЛМАЗНОЕ МЕСТОРОЖДЕНИЕ'), 1, 1),
  bankSign: texM(P.woodSign('БАНК КАЛИФОРНИИ', '#26374c', '#f0dfb8'), 1, 1),
  jewelSign: texM(P.woodSign('ЮВЕЛИРНАЯ МАСТЕРСКАЯ', '#24423d', '#e9dfc2'), 1, 1),
  priceNY: texM(P.plaque('$150 000', '#e8d8b4', '#6b2420'), 1, 1),
  priceLDN: texM(P.plaque('$20 000', '#e2d6b6', '#3d4c5c'), 1, 1),
  genuine: texM(P.paperNote('ПОДЛИННЫЕ'), 1, 1),
  cream: toon({ color: '#f0e4ce' }),
  white: toon({ color: '#f8f4eb' }),
  darkWood: toon({ color: '#5b3a24' }),
  trim: toon({ color: '#e6d9bd' }),
  brass: toon({ color: '#d0a54c' }),
  gold: toon({ color: '#e5b83c' }),
  silver: toon({ color: '#d3d8e0' }),
  iron: toon({ color: '#49545c' }),
  red: toon({ color: '#c6292e' }),
  green: toon({ color: '#3f7a44' }),
  leaf: toon({ color: '#4d8b46' }),
  pot: toon({ color: '#b76a45' }),
  sandStone: toon({ color: '#b5966c' }),
  rock: toon({ color: '#9b8366' }),
  crack: toon({ color: '#2c211a' }),
  diamond: toon({ color: '#e6f7ff', emissive: '#4d7d9a', emissiveIntensity: 0.20 }),
  ruby: toon({ color: '#d52b3a', emissive: '#7d1520', emissiveIntensity: 0.18 }),
  sapphire: toon({ color: '#2b66d4', emissive: '#132f73', emissiveIntensity: 0.18 }),
  emerald: toon({ color: '#2a9e5c', emissive: '#0f4c28', emissiveIntensity: 0.15 }),
  rough: toon({ color: '#aeb7bd' }),
  blueBox: toon({ color: '#2f7bc0' }),
  glass: new THREE.MeshBasicMaterial({ color: '#d9eef8', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }),
  bulb: new THREE.MeshBasicMaterial({ color: '#fff0c2' }),
  sackInside: new THREE.MeshBasicMaterial({ color: '#140d0b', side: THREE.BackSide }),
  windowDark: toon({ color: '#3a4d64' }),
  leather: toon({ color: '#6d3f28' }),
};
const ink = (c, rx, ry) => new THREE.MeshBasicMaterial({ map: P.tex(c, rx, ry), side: THREE.DoubleSide, fog: false, depthWrite: false });
M.townDay = ink(P.townView(32, false));
M.townDusk = ink(P.townView(52, true));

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
// A faceted gem: crown cone + pavilion inverted cone + girdle
const gemMesh = (mat, r = 0.06, h = 0.09, parent = scene, rough = false) => {
  const g = new THREE.Group();
  const top = add(new THREE.ConeGeometry(r, h * 0.52, rough ? 7 : 8), mat, 0, h * 0.26, 0, g);
  const bot = add(new THREE.ConeGeometry(r, h * 0.55, rough ? 7 : 8), mat, 0, -h * 0.275, 0, g);
  bot.rotation.x = Math.PI; top.rotation.y = Math.PI / 8;
  parent.add(g);
  return g;
};
// No cross-shaped glints above stones — the faceted gems carry their own highlights.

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
const deskLight = new THREE.PointLight('#ffd28a', 1.6, 9, 1.6); deskLight.position.set(-1.3, 1.75, -1.05); scene.add(deskLight);
const ceilLight = new THREE.PointLight('#ffe3b5', 1.0, 11, 1.4); ceilLight.position.set(0.2, 3.05, -0.3); scene.add(ceilLight);

// ---------- shared interior shell builder ----------
function room(parent, FX, BZ, FZ, CH, wallMat, floorMat, doorX = [2.6, 3.6]) {
  add(tbox(FX * 2, 0.12, FZ - BZ, 1.5), floorMat, 0, -0.06, 0, parent, { cast: false });
  for (const z of [BZ + 0.05, FZ - 0.05]) add(box(FX * 2, 0.16, 0.08), M.trim, 0, 0.08, z, parent);
  for (const x of [-FX + 0.05, FX - 0.05]) add(box(0.08, 0.16, FZ - BZ), M.trim, x, 0.08, 0, parent);
  add(tbox(FX * 2, CH, 0.16, 2), wallMat, 0, CH / 2, BZ, parent);
  add(tbox(0.16, CH, FZ - BZ, 2), wallMat, -FX, CH / 2, 0, parent);
  add(tbox(0.16, CH, FZ - BZ, 2), wallMat, FX, CH / 2, 0, parent);
  add(tbox(FX * 2, 0.14, FZ - BZ, 2), M.cream, 0, CH + 0.07, 0, parent, { cast: false });
  for (const x of [-FX * 0.6, 0, FX * 0.6]) add(tbox(0.18, 0.22, FZ - BZ, 2), M.darkWood, x, CH - 0.11, 0, parent);
  for (const y of [0.95, 1.02]) add(box(FX * 2, 0.06, 0.05), M.darkWood, 0, y, BZ + 0.10, parent);
  const fw = (x0, x1, y0, y1) => add(tbox(x1 - x0, y1 - y0, 0.18, 2), wallMat, (x0 + x1) / 2, (y0 + y1) / 2, FZ, parent);
  const [d0, d1] = doorX;
  fw(-FX, -2.2, 0, CH); fw(2.2, d0, 0, CH); fw(d1, FX, 0, CH);
  fw(-2.2, 2.2, 0, 1.0); fw(-2.2, 2.2, 2.75, CH);
  fw(d0, d1, 2.25, CH);
  // front window
  const cx = 0, cy = 1.875, w = 4.4, h = 1.75, z = FZ - 0.04;
  add(box(w + 0.14, 0.09, 0.14), M.darkWood, cx, cy - h / 2, z, parent);
  add(box(w + 0.14, 0.09, 0.14), M.darkWood, cx, cy + h / 2, z, parent);
  add(box(0.09, h, 0.14), M.darkWood, -2.2, cy, z, parent);
  add(box(0.09, h, 0.14), M.darkWood, 2.2, cy, z, parent);
  add(box(0.05, h, 0.08), M.darkWood, 0, cy, z, parent);
  const g = add(new THREE.PlaneGeometry(w, h), M.glass, cx, cy, z, parent, { cast: false });
  g.userData.ndSkip = true;
  // door frame (door leaf left ajar for looks, actors never cross the wall)
  add(box(d1 - d0 + 0.12, 0.09, 0.14), M.darkWood, (d0 + d1) / 2, 2.25, FZ - 0.04, parent);
  add(box(0.09, 2.25, 0.14), M.darkWood, d0, 1.125, FZ - 0.04, parent);
  add(box(0.09, 2.25, 0.14), M.darkWood, d1, 1.125, FZ - 0.04, parent);
  // pendant lamp
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), M.darkWood, 0.2, CH - 0.28, -0.3, parent);
  add(new THREE.ConeGeometry(0.32, 0.22, 18, 1, true), M.shade, 0.2, CH - 0.58, -0.3, parent);
  add(new THREE.SphereGeometry(0.075, 10, 8), M.bulb, 0.2, CH - 0.68, -0.3, parent, { cast: false });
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
const plant = (parent, x, z, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  add(new THREE.CylinderGeometry(0.19, 0.14, 0.36, 12), M.pot, 0, 0.18, 0, g);
  add(new THREE.CylinderGeometry(0.03, 0.04, 0.9, 8), M.darkWood, 0, 0.78, 0, g);
  const r = P.rng(x * 10 + z * 3 + 100);
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, rad = 0.16 + r() * 0.28;
    add(new THREE.SphereGeometry(0.16 + r() * 0.09, 10, 8), M.leaf, Math.cos(a) * rad, 0.95 + r() * 0.65, Math.sin(a) * rad, g).scale.y = 0.75; }
};

// ---------- SET: BANK (also final still-life) ----------
const bank = new THREE.Group(); scene.add(bank);
{
  const FX = 4.8, BZ = -3.6, FZ = 3.6, CH = 3.5;
  room(bank, FX, BZ, FZ, CH, M.wall, M.parquet, [2.6, 3.6]);
  // bank sign on back wall
  add(box(3.4, 0.68, 0.08), M.darkWood, -0.75, 2.55, BZ + 0.12, bank);
  plane(3.24, 0.56, M.bankSign, -0.75, 2.55, BZ + 0.17, bank);
  // wall map (for desert-laugh beat)
  add(box(1.32, 1.32, 0.05), M.darkWood, -3.55, 1.85, BZ + 0.12, bank);
  plane(1.20, 1.20, M.map, -3.55, 1.85, BZ + 0.16, bank);

  // massive round vault door at right back
  const vaultG = new THREE.Group(); vaultG.position.set(2.55, 1.32, BZ + 0.18); bank.add(vaultG);
  add(new THREE.TorusGeometry(1.02, 0.16, 10, 28), M.stone2, 0, 0, 0.02, vaultG);
  add(new THREE.CylinderGeometry(0.96, 0.96, 0.06, 28), M.crack, 0, 0, -0.04, vaultG).rotation.x = Math.PI / 2;
  const doorPivot = new THREE.Group(); doorPivot.position.set(-0.98, 0, 0.10); vaultG.add(doorPivot);
  const door = new THREE.Group(); door.position.set(0.98, 0, 0); doorPivot.add(door);
  add(new THREE.CylinderGeometry(0.92, 0.92, 0.14, 28), M.iron, 0, 0, 0, door).rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.88, 0.055, 8, 28), M.brass, 0, 0, 0.08, door);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    add(new THREE.SphereGeometry(0.045, 8, 6), M.brass, Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.09, door); }
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3;
    const bar = add(new THREE.CylinderGeometry(0.028, 0.028, 0.78, 8), M.brass, Math.cos(a) * 0.41, Math.sin(a) * 0.41, 0.10, door);
    bar.rotation.z = a - Math.PI / 2; }
  add(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 18), M.brass, 0, 0, 0.13, door).rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.15, 0.02, 6, 18), M.silver, 0, 0, 0.18, door);
  door.userData.isVaultDoor = true;

  // central table
  add(tbox(3.4, 0.09, 1.24, 1.2), M.walnut, 0, 0.86, -0.90, bank);
  add(box(3.46, 0.04, 1.30), M.darkWood, 0, 0.91, -0.90, bank);
  add(box(3.2, 0.14, 1.10), M.darkWood, 0, 0.74, -0.90, bank);
  for (const x of [-1.55, 1.55]) for (const z of [-1.38, -0.42]) {
    add(new THREE.CylinderGeometry(0.055, 0.045, 0.74, 10), M.darkWood, x, 0.37, z, bank);
    add(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 10), M.brass, x, 0.03, z, bank);
  }
  for (const x of [-1.0, 0, 1.0]) {
    add(box(0.86, 0.17, 0.04), M.walnut, x, 0.75, -0.25, bank);
    add(box(0.22, 0.03, 0.05), M.brass, x, 0.75, -0.22, bank);
  }
  // velvet cloth runner
  add(tbox(1.55, 0.012, 0.78, 0.8), M.velvet, 0, 0.935, -0.94, bank, { cast: false });
  deskLamp(bank, -1.38, 0.93, -1.16);
  // ledger, inkwell, pen, mug
  add(tbox(0.36, 0.05, 0.46, 0.4), M.red, 1.20, 0.95, -1.06, bank);
  add(tbox(0.38, 0.02, 0.48, 0.4), M.cream, 1.20, 0.985, -1.06, bank);
  add(new THREE.CylinderGeometry(0.05, 0.045, 0.10, 12), M.iron, 0.95, 0.98, -0.45, bank);
  add(new THREE.CylinderGeometry(0.006, 0.006, 0.23, 6), M.darkWood, 1.00, 1.08, -0.44, bank).rotation.z = 0.35;
  add(new THREE.CylinderGeometry(0.055, 0.05, 0.11, 12), M.white, -1.05, 0.98, -0.42, bank);

  // burlap sack on table: tied → rope unties & mouth flares open (black interior) → tips & pours rubies
  const sack = new THREE.Group(); sack.position.set(-0.37, 0.941, -0.96); bank.add(sack);
  const sackBody = add(new THREE.SphereGeometry(0.29, 18, 14), M.burlap, 0, 0.30, 0, sack);
  sackBody.scale.set(1.0, 1.06, 0.88);
  const neck = add(new THREE.CylinderGeometry(0.125, 0.165, 0.19, 16, 1, true), M.burlap, 0, 0.64, 0, sack);
  // dark lining + black bottom of the open mouth
  const lining = add(new THREE.CylinderGeometry(0.122, 0.095, 0.19, 16, 1, true), M.sackInside, 0, 0.64, 0, sack, { cast: false });
  lining.userData.ndSkip = true;
  const mouthDark = add(new THREE.CircleGeometry(0.122, 16), M.crack, 0, 0.585, 0, sack, { cast: false });
  mouthDark.rotation.x = -Math.PI / 2; mouthDark.userData.ndSkip = true;
  add(new THREE.TorusGeometry(0.13, 0.022, 8, 18), M.leather, 0, 0.555, 0, sack).rotation.x = Math.PI / 2;
  const rope = add(new THREE.TorusGeometry(0.14, 0.018, 8, 18), M.sandStone, 0, 0.585, 0, sack);
  rope.rotation.x = Math.PI / 2;
  const knot = add(new THREE.SphereGeometry(0.038, 8, 8), M.sandStone, 0.14, 0.59, 0, sack);
  // rough grey diamonds inside the mouth
  const roughG = new THREE.Group(); sack.add(roughG);
  const rr = P.rng(91);
  for (let i = 0; i < 14; i++) {
    const g = gemMesh(M.rough, 0.032 + rr() * 0.024, 0.045 + rr() * 0.04, roughG, true);
    const a = rr() * 6.28, rad = rr() * 0.095;
    g.position.set(Math.cos(a) * rad, 0.62 + rr() * 0.055, Math.sin(a) * rad);
    g.rotation.set(rr() * 3, rr() * 3, rr() * 3);
  }
  sack.userData = { neck, lining, mouthDark, knot, roughG };
  // spilled gem pile clear of the sack base (revealed gem by gem)
  const pile = new THREE.Group(); pile.position.set(0.42, 0.941, -0.96); bank.add(pile);
  const gr = P.rng(101), gemMats = [M.ruby, M.ruby, M.ruby, M.diamond, M.ruby, M.sapphire, M.emerald, M.ruby];
  const pileGems = [];
  for (let i = 0; i < 44; i++) {
    const r = 0.03 + Math.sqrt(gr()) * 0.32, a = gr() * 6.28;
    const mat = gemMats[(gr() * gemMats.length) | 0], sz = 0.032 + gr() * 0.038;
    const g = gemMesh(mat, sz, sz * 1.45, pile, false);
    g.position.set(Math.cos(a) * r, 0.025 + gr() * 0.045, Math.sin(a) * r * 0.55);
    g.rotation.set((gr() - .5) * 0.3, gr() * 6.28, (gr() - .5) * 0.3);
    pileGems.push(g);
  }
  // animated rubies falling out of the tipped sack mouth onto the pile
  const pour = new THREE.Group(); bank.add(pour);
  const pourGems = [], pr = P.rng(207);
  const mouthAt = (fl) => {
    const t = smooth(clamp((fl - 1318) / 60)), a = t * 1.25;
    return [-0.37 + t * 0.35 + Math.sin(a) * 0.68,
            0.941 + t * 0.08 + Math.cos(a) * 0.68,
            -0.96 + t * 0.05];
  };
  for (let i = 0; i < 30; i++) {
    const t0 = 1320 + i * 2.2, dur = 24 + (i % 5) * 2;
    const sz = 0.036 + pr() * 0.032;
    const g = gemMesh(i % 5 === 0 ? M.diamond : M.ruby, sz, sz * 1.5, pour, false);
    const a = pr() * 6.28, rad = Math.sqrt(pr()) * 0.30;
    const dst = [0.42 + Math.cos(a) * rad, 0.970 + pr() * 0.045, -0.96 + Math.sin(a) * rad * 0.55];
    const src = mouthAt(t0);
    g.rotation.set(pr() * 6, pr() * 6, pr() * 6);
    g.userData.anim = { t0, dur, src, dst, spin: (pr() - .5) * 0.4 };
    pourGems.push(g);
  }
  // bank check + release document (each flush on its own surface, no overlapping props)
  add(tbox(0.48, 0.006, 0.22, 0.4), [M.cream, M.cream, M.check, M.cream, M.cream, M.cream], -0.35, 0.934, -0.40, bank, { cast: false });
  add(tbox(0.34, 0.006, 0.44, 0.4), [M.cream, M.cream, M.genuine, M.cream, M.cream, M.cream], -1.00, 0.933, -0.80, bank, { cast: false });
  // single cut diamond for final still-life
  const finalGem = gemMesh(M.diamond, 0.105, 0.16, bank, false);
  finalGem.position.set(0.15, 1.01, -1.18);

  // bank furniture: shelves, chairs, teller counter, coat rack
  const shelf = new THREE.Group(); shelf.position.set(4.25, 0, -1.6); shelf.rotation.y = -Math.PI / 2; bank.add(shelf);
  add(box(1.7, 2.15, 0.36), M.darkWood, 0, 1.075, 0, shelf);
  for (const y of [0.15, 0.65, 1.15, 1.65, 2.12]) add(box(1.65, 0.05, 0.40), M.walnut, 0, y, 0.02, shelf);
  { const r = P.rng(81), cols = [M.red, M.green, M.wood, M.cream];
    for (let i = 0; i < 20; i++) add(box(0.05 + r() * .04, 0.26 + r() * .10, 0.24), cols[i % 4], -0.72 + i * 0.072, 0.81 + (i % 4 === 0 ? 0.5 : 0), 0.02, shelf); }
  add(box(1.5, 0.95, 0.55), M.walnut, -3.75, 0.475, -1.75, bank);
  add(box(1.6, 0.08, 0.62), M.darkWood, -3.75, 0.97, -1.75, bank);
  plant(bank, -3.9, 2.65, 0.95); plant(bank, 3.95, 2.75, 0.8);
  // gold nugget / garden cabbage gag
  const gag = add(new THREE.DodecahedronGeometry(0.13, 0), M.gold, 1.35, 1.06, -0.75, bank);
  gag.userData.isGag = true;
  bank.userData = { sack, rope, roughG, pile, pileGems, pour, pourGems, doorPivot,
    check: bank.children.find(o => o.geometry && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.x + 0.35) < 0.01 && Math.abs(o.position.y - 0.934) < 0.01),
    finalGem, gag };
}

// ---------- SET: JEWELLER (also NY valuation / London cost) ----------
const jeweler = new THREE.Group(); scene.add(jeweler);
{
  const FX = 4.2, BZ = -3.2, FZ = 3.2, CH = 3.2;
  room(jeweler, FX, BZ, FZ, CH, M.greenWall, M.parquet, [2.5, 3.4]);
  add(box(3.2, 0.60, 0.10), M.darkWood, -0.2, 2.55, BZ + 0.12, jeweler);
  plane(3.04, 0.48, M.jewelSign, -0.2, 2.55, BZ + 0.18, jeweler);
  // glass display cases on back wall
  for (const x of [-2.7, 2.7]) {
    add(box(1.5, 1.9, 0.42), M.darkWood, x, 1.05, BZ + 0.30, jeweler);
    for (const y of [0.55, 1.05, 1.55]) {
      add(box(1.42, 0.04, 0.46), M.cream, x, y, BZ + 0.34, jeweler);
      const r = P.rng(x * 10 + y * 100);
      for (let i = 0; i < 4; i++) {
        const gm = gemMesh([M.diamond, M.ruby, M.sapphire, M.emerald][(i + (y | 0)) % 4], 0.045, 0.07, jeweler);
        gm.position.set(x - 0.48 + i * 0.32, y + 0.06, BZ + 0.34);
      }
    }
  }
  // workbench
  add(tbox(3.0, 0.09, 1.10, 1.2), M.walnut, 0, 0.86, -0.90, jeweler);
  add(box(3.06, 0.04, 1.16), M.darkWood, 0, 0.91, -0.90, jeweler);
  for (const x of [-1.38, 1.38]) for (const z of [-1.36, -0.44]) add(new THREE.CylinderGeometry(0.05, 0.04, 0.74, 10), M.darkWood, x, 0.37, z, jeweler);
  deskLamp(jeweler, -1.22, 0.93, -1.16);
  // blue velvet boxes with ribbon
  for (const [x, z, s] of [[-0.55, -0.85, 1], [-0.15, -1.08, 0.82], [0.68, -0.72, 0.9]]) {
    const b = new THREE.Group(); b.position.set(x, 0.94, z); b.scale.setScalar(s); jeweler.add(b);
    add(box(0.34, 0.08, 0.30), M.blueBox, 0, 0.04, 0, b);
    add(box(0.35, 0.03, 0.31), M.white, 0, 0.085, 0, b);
    add(box(0.05, 0.012, 0.31), M.white, 0, 0.102, 0, b);
    add(box(0.35, 0.012, 0.05), M.white, 0, 0.102, 0, b);
  }
  // velvet tray + hero diamond
  add(tbox(0.60, 0.03, 0.44, 0.5), M.velvetRed, 0.18, 0.95, -0.82, jeweler);
  const heroGem = gemMesh(M.diamond, 0.12, 0.18, jeweler);
  heroGem.position.set(0.18, 1.06, -0.82);
  // brass balance scale with animated beam
  const sc = new THREE.Group(); sc.position.set(1.25, 0.94, -1.05); jeweler.add(sc);
  add(new THREE.CylinderGeometry(0.10, 0.13, 0.04, 14), M.brass, 0, 0.02, 0, sc);
  add(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 8), M.brass, 0, 0.25, 0, sc);
  const beam = new THREE.Group(); beam.position.set(0, 0.48, 0); sc.add(beam);
  add(box(0.52, 0.02, 0.02), M.brass, 0, 0, 0, beam);
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.004, 0.004, 0.24, 6), M.brass, s * 0.24, -0.12, 0, beam);
    add(new THREE.CylinderGeometry(0.10, 0.07, 0.025, 14), M.brass, s * 0.24, -0.24, 0, beam);
  }
  sc.userData.beam = beam;
  // loupe, authenticity certificate, price plaques (all flush with the workbench top 0.93)
  const loupe = new THREE.Group(); loupe.position.set(-0.88, 0.95, -0.62); jeweler.add(loupe);
  add(new THREE.TorusGeometry(0.055, 0.012, 6, 14), M.brass, 0, 0, 0, loupe).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.01,0.008,0.16,8), M.walnut, 0.09, -0.08, 0, loupe).rotation.z = -0.6;
  add(new THREE.CylinderGeometry(0.052,0.052,0.01,14), M.glass, 0,0,0,loupe).rotation.x = Math.PI/2;
  const note = add(tbox(0.42, 0.006, 0.55, 0.5), [M.cream, M.cream, M.genuine, M.cream, M.cream, M.cream], -0.95, 0.945, -0.98, jeweler, { cast: false });
  const pNY = add(tbox(0.66, 0.02, 0.28, 0.4), [M.brass, M.brass, M.priceNY, M.brass, M.brass, M.brass], 0.18, 0.945, -1.32, jeweler);
  const pLDN = add(tbox(0.58, 0.02, 0.24, 0.4), [M.darkWood, M.darkWood, M.priceLDN, M.darkWood, M.darkWood, M.darkWood], -0.58, 0.945, -0.55, jeweler);
  // cheap paper bag for London purchase
  const bag = add(tbox(0.22, 0.30, 0.16, 0.3), M.burlap, -1.02, 1.08, -0.58, jeweler);
  plant(jeweler, -3.4, 2.25, 0.8);
  jeweler.userData = { heroGem, note, pNY, pLDN, bag, loupe, scale: sc };
}

// ---------- SET: HALL (investors) ----------
const hall = new THREE.Group(); scene.add(hall);
{
  const FX = 5.6, BZ = -4.2, FZ = 4.2, CH = 3.8;
  room(hall, FX, BZ, FZ, CH, M.wall, M.hallFloor, [3.4, 4.4]);
  // grand clock on back wall
  const clk = new THREE.Group(); clk.position.set(0, 2.45, BZ + 0.16); hall.add(clk);
  add(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 28), M.brass, 0, 0, 0, clk).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.42, 0.42, 0.065, 28), M.white, 0, 0, 0.01, clk).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    add(box(0.025, 0.065, 0.01), M.darkWood, Math.sin(a) * 0.34, Math.cos(a) * 0.34, 0.05, clk).rotation.z = -a; }
  const handH = add(box(0.025, 0.20, 0.01), M.darkWood, 0, 0.08, 0.06, clk);
  const handM = add(box(0.018, 0.30, 0.01), M.darkWood, 0, 0.13, 0.065, clk);
  clk.userData = { handH, handM };
  // big conference table
  add(tbox(4.6, 0.10, 1.60, 1.3), M.walnut, 0, 0.86, -0.80, hall);
  add(box(4.68, 0.04, 1.68), M.darkWood, 0, 0.92, -0.80, hall);
  for (const x of [-2.05, 2.05]) for (const z of [-1.42, -0.18]) add(new THREE.CylinderGeometry(0.07, 0.055, 0.74, 10), M.darkWood, x, 0.37, z, hall);
  // gold coin stacks & banknotes on table
  const stacks = [];
  const sr = P.rng(131);
  for (let i = 0; i < 10; i++) {
    const x = -1.9 + sr() * 3.8, z = -1.35 + sr() * 1.1;
    const st = new THREE.Group(); st.position.set(x, 0.94, z); hall.add(st);
    for (let k = 0; k < 4 + (i % 4); k++) add(new THREE.CylinderGeometry(0.055, 0.055, 0.022, 12), k % 3 ? M.gold : M.silver, 0, k * 0.023, 0, st);
    stacks.push(st);
  }
  for (const [x, z] of [[-1.2, -0.55], [0.65, -0.60], [1.65, -0.95]]) {
    add(tbox(0.42, 0.06, 0.24, 0.25), M.money, x, 0.97, z, hall);
  }
  // charter / company document + check
  const charter = add(tbox(0.84, 0.007, 0.60, 0.5), [M.cream, M.cream, M.charter, M.cream, M.cream, M.cream], 0.0, 0.945, -0.78, hall, { cast: false });
  const check = add(tbox(0.66, 0.007, 0.32, 0.4), [M.cream, M.cream, M.check, M.cream, M.cream, M.cream], 0.0, 0.944, -0.35, hall, { cast: false });
  // chairs around table
  for (const x of [-2.2, -0.8, 0.8, 2.2]) {
    const ch = new THREE.Group(); ch.position.set(x, 0, -1.95); hall.add(ch);
    add(box(0.52, 0.06, 0.50), M.walnut, 0, 0.46, 0, ch);
    add(box(0.52, 0.55, 0.06), M.walnut, 0, 0.78, -0.23, ch);
    for (const dx of [-0.22, 0.22]) for (const dz of [-0.20, 0.20]) add(box(0.05, 0.46, 0.05), M.darkWood, dx, 0.23, dz, ch);
  }
  hall.userData = { clk, charter, check, stacks };
}

// ---------- SET: STREET (San Francisco 1871) ----------
const street = new THREE.Group(); scene.add(street);
{
  // One continuous boardwalk slab (no coplanar overlapping sidewalk planes)
  add(tbox(34, 0.10, 6.6, 1.6), M.sidewalk, 0, -0.05, 0.0, street, { cast: false });
  add(box(34, 0.14, 0.16), M.cream, 0, 0.01, 3.34, street);
  add(tbox(34, 0.06, 14, 2), M.asphalt, 0, -0.08, 10.34, street, { cast: false });
  for (let x = -14; x <= 14; x += 3.2) add(box(1.5, 0.015, 0.10), M.white, x, -0.04, 10.34, street, { cast: false });
  // solid street backing well behind the facades (no sky holes, no intersecting walls)
  add(tbox(34, 9.5, 0.5, 2.0), M.brick2, 0, 4.75, -3.55, street, { cast: false });

  // bank facade at z = -1.8 (actors stay z >= 0.0)
  add(tbox(7.2, 4.6, 1.1, 1.8), M.stone, 0, 2.30, -1.95, street);
  add(box(7.6, 0.30, 1.2), M.trim, 0, 4.60, -1.95, street);
  // proper triangular pediment (no floating cone artifact)
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-3.8, 0); pedShape.lineTo(3.8, 0); pedShape.lineTo(0, 1.35); pedShape.closePath();
  const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 0.55, bevelEnabled: false });
  const ped = add(pedGeo, M.stone2, 0, 4.75, -2.22, street);
  add(box(4.8, 0.85, 0.18), M.darkWood, 0, 4.10, -1.30, street);
  plane(4.6, 0.72, M.bankSign, 0, 4.10, -1.20, street);
  // steps
  add(box(3.2, 0.18, 0.9), M.stone2, 0, 0.09, -1.05, street);
  add(box(2.8, 0.18, 0.55), M.stone2, 0, 0.27, -0.95, street);
  for (const x of [-2.85, -1.20, 1.20, 2.85]) {
    add(new THREE.CylinderGeometry(0.20, 0.22, 3.3, 14), M.cream, x, 1.92, -1.25, street);
    add(box(0.54, 0.16, 0.54), M.trim, x, 3.62, -1.25, street);
    add(box(0.54, 0.16, 0.54), M.trim, x, 0.45, -1.25, street);
  }
  for (const x of [-2.02, 2.02]) {
    add(box(0.92, 1.75, 0.10), M.windowDark, x, 1.85, -1.32, street);
    add(box(0.08, 1.85, 0.16), M.darkWood, x, 1.85, -1.27, street);
    add(box(0.98, 0.08, 0.16), M.darkWood, x, 1.85, -1.27, street);
  }
  add(box(1.35, 2.35, 0.12), M.darkWood, 0, 1.18, -1.30, street);
  add(new THREE.SphereGeometry(0.055, 8, 6), M.brass, 0.45, 1.20, -1.20, street);

  // neighbouring wooden shops: plinth below body, roof above body, window and door side by side
  const shop = (x, w, h, signMat) => {
    add(box(w + 0.16, 0.20, 2.92), M.trim, x, 0.10, -0.9, street);
    add(tbox(w, h - 0.20, 2.8, 1.8), x < 0 ? M.brick : M.cream, x, 0.20 + (h - 0.20) / 2, -0.9, street);
    const rf = add(new THREE.ConeGeometry(w * 0.82, 1.1, 4), M.roof, x, h + 0.57, -0.9, street);
    rf.rotation.y = Math.PI / 4; rf.scale.set(1.2, 1, 0.9);
    add(box(w * 0.86, 0.68, 0.10), M.darkWood, x, 2.55, 0.55, street);
    plane(w * 0.80, 0.56, signMat, x, 2.55, 0.61, street);
    add(box(w * 0.44, 1.10, 0.10), M.windowDark, x - w * 0.22, 1.45, 0.55, street);
    add(box(0.80, 1.95, 0.10), M.darkWood, x + w * 0.26, 1.18, 0.55, street);
  };
  shop(-6.4, 4.6, 3.8, M.jewelSign);
  shop(6.4, 4.6, 4.0, texM(P.woodSign('ТОРГОВЫЙ ДОМ', '#3a2a1e', '#efe0b8'), 1, 1));
  // street lamps, telegraph poles, wires, hitching rail
  for (const x of [-4.2, 4.2]) {
    add(new THREE.CylinderGeometry(0.055, 0.075, 4.1, 10), M.iron, x, 2.05, 3.35, street);
    add(new THREE.ConeGeometry(0.28, 0.28, 10), M.brass, x, 4.15, 3.35, street);
    add(new THREE.SphereGeometry(0.11, 10, 8), M.bulb, x, 3.98, 3.35, street, { cast: false });
  }
  for (const x of [-9, 9]) {
    add(new THREE.CylinderGeometry(0.08, 0.11, 6.2, 8), M.darkWood, x, 3.1, 4.2, street);
    add(box(1.2, 0.12, 0.12), M.darkWood, x, 5.8, 4.2, street);
  }
  for (const y of [5.6, 5.85]) {
    const c = add(new THREE.CylinderGeometry(0.012, 0.012, 18, 6), M.crack, 0, y, 4.2, street, { cast: false });
    c.rotation.z = Math.PI / 2;
  }
  add(box(2.0, 0.10, 0.10), M.darkWood, -3.6, 0.85, 3.2, street);
  for (const x of [-4.5, -2.7]) add(box(0.10, 0.85, 0.10), M.darkWood, x, 0.42, 3.2, street);
  // wallet on boardwalk (analogy beat) + growing money stacks
  const wallet = add(tbox(0.28, 0.045, 0.19, 0.2), M.leather, 0.15, 0.03, 1.95, street);
  add(box(0.06, 0.012, 0.06), M.brass, 0.15, 0.055, 1.95, street);
  const bidStacks = [];
  const br = P.rng(151);
  for (let i = 0; i < 12; i++) {
    const x = -2.8 + br() * 5.6, z = 1.05 + br() * 1.5;
    const st = new THREE.Group(); st.position.set(x, 0.02, z); street.add(st);
    for (let k = 0; k < 4; k++) add(tbox(0.26, 0.045, 0.16, 0.2), M.money, (br() - .5) * 0.06, k * 0.046, 0, st);
    bidStacks.push(st);
  }
  // distant hills & clouds
  for (let i = 0; i < 8; i++) {
    const a = i * 0.78, d = 95 + (i % 3) * 25;
    const hl = add(new THREE.SphereGeometry(22, 16, 8), toon({ color: i % 2 ? '#86a878' : '#9bb58e' }), Math.cos(a) * d, -10, Math.sin(a) * d, street, { cast: false });
    hl.scale.y = 0.45; hl.userData.ndSkip = true;
  }
  const cloudM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.82, fog: false, depthWrite: false });
  for (const [x, y, z, s] of [[-25, 18, 60, 9], [10, 22, 75, 12], [35, 16, 55, 8], [-5, 25, 85, 14]]) {
    const cl = add(new THREE.SphereGeometry(1, 10, 8), cloudM, x, y, z, street, { cast: false });
    cl.scale.set(s, s * 0.32, s * 0.5); cl.userData.ndSkip = true;
  }
  street.userData = { wallet, bidStacks };
}

// ---------- SET: DESERT (claim site, geologist, Kentucky) ----------
const desert = new THREE.Group(); scene.add(desert);
{
  add(tbox(40, 0.10, 40, 2.0), M.desert, 0, -0.05, 0, desert, { cast: false });
  // rocky claim slab with knife-cut cracks and surface diamonds
  const slab = add(new THREE.DodecahedronGeometry(0.85, 0), M.rock, 0, 0.22, -0.75, desert);
  slab.scale.set(1.35, 0.52, 0.95);
  // three straight knife-cut cracks on the slab top
  const cracks = new THREE.Group(); desert.add(cracks);
  for (const [x, z, rot, len] of [[-0.28, -0.65, 0.15, 0.52], [0.10, -0.85, -0.25, 0.58], [0.36, -0.55, 0.35, 0.40]]) {
    add(box(0.028, 0.02, len), M.crack, x, 0.50, z, cracks).rotation.y = rot;
    const g = gemMesh(M.diamond, 0.055, 0.08, cracks);
    g.position.set(x + 0.03, 0.53, z);
  }
  // knife beside the cracks
  const knife = new THREE.Group(); knife.position.set(0.62, 0.51, -0.45); knife.rotation.y = -0.45; desert.add(knife);
  add(box(0.045, 0.014, 0.30), M.silver, 0, 0, 0, knife);
  add(box(0.05, 0.028, 0.14), M.darkWood, 0, 0, 0.20, knife);
  // single brilliant cut diamond for cut_gem beat
  const cutGem = gemMesh(M.diamond, 0.13, 0.20, desert);
  cutGem.position.set(0.08, 0.57, -0.68);
  // empty "mine" hole + wooden sign (hook)
  add(new THREE.TorusGeometry(0.38, 0.07, 6, 18), M.sandStone, 0.62, 0.015, -1.35, desert).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.36, 0.30, 0.02, 18), M.crack, 0.62, 0.01, -1.35, desert, { cast: false });
  add(new THREE.CylinderGeometry(0.07, 0.08, 1.45, 8), M.darkWood, -1.85, 0.72, -1.75, desert);
  add(box(2.05, 0.52, 0.08), M.wood, -1.85, 1.55, -1.75, desert);
  plane(1.94, 0.44, M.claimSign, -1.85, 1.55, -1.70, desert);
  // scattered rocks & dry bushes
  const dr = P.rng(171);
  for (let i = 0; i < 24; i++) {
    const x = (dr() - .5) * 16, z = (dr() - .5) * 14 - 2;
    if (Math.abs(x) < 1.4 && z > -2 && z < 0.5) continue;
    const s = 0.12 + dr() * 0.35;
    const rk = add(new THREE.DodecahedronGeometry(s, 0), dr() > .5 ? M.rock : M.sandStone, x, s * 0.35, z, desert);
    rk.scale.y = 0.55;
  }
  for (let i = 0; i < 14; i++) {
    const x = (dr() - .5) * 14, z = (dr() - .5) * 12 - 1;
    if (Math.abs(x) < 2.0 && z > -2 && z < 2.5) continue;
    add(new THREE.ConeGeometry(0.16 + dr() * 0.1, 0.35 + dr() * 0.2, 6), M.leaf, x, 0.18, z, desert);
  }
  // distant mesas
  for (const [x, z, w, h] of [[-14, -18, 7, 5], [12, -22, 9, 6], [-4, -26, 11, 4.5], [22, -16, 6, 4]]) {
    add(new THREE.CylinderGeometry(w * 0.55, w * 0.75, h, 7), M.sandStone, x, h / 2 - 0.5, z, desert, { cast: false });
  }
  // stagecoach for Kentucky departure (detailed + animated wheels/body)
  const wagon = new THREE.Group(); wagon.position.set(1.2, 0, 1.85); desert.add(wagon);
  const coach = new THREE.Group(); wagon.add(coach);
  // body
  add(box(1.75, 0.72, 1.05), M.wood, 0, 0.98, 0, coach);
  add(box(1.82, 0.08, 1.12), M.darkWood, 0, 1.36, 0, coach);
  add(tbox(1.55, 0.60, 0.95, 1.0), M.wood, 0, 0.98, 0, coach);
  // rounded roof
  add(box(1.95, 0.06, 1.20), M.roof, 0, 1.58, 0, coach);
  add(new THREE.CylinderGeometry(0.60, 0.60, 1.18, 12, 1, false, 0, Math.PI), M.roof, 0, 1.58, 0, coach).rotation.z = Math.PI/2;
  // side panels / doors
  for (const s of [-1,1]) {
    add(box(1.25, 0.55, 0.04), M.walnut, 0, 1.02, s*0.53, coach);
    add(box(0.55, 0.38, 0.05), M.windowDark, -0.05, 1.05, s*0.54, coach);
    add(box(0.58, 0.04, 0.06), M.darkWood, -0.05, 1.24, s*0.54, coach);
    add(box(0.58, 0.04, 0.06), M.darkWood, -0.05, 0.86, s*0.54, coach);
    add(box(0.04, 0.40, 0.06), M.darkWood, -0.34, 1.05, s*0.54, coach);
    add(box(0.04, 0.40, 0.06), M.darkWood, 0.24, 1.05, s*0.54, coach);
    add(new THREE.SphereGeometry(0.03, 8, 6), M.brass, 0.52, 0.95, s*0.56, coach);
  }
  // front / rear
  add(box(0.04, 0.55, 0.92), M.darkWood, 0.86, 1.00, 0, coach);
  add(box(0.04, 0.55, 0.92), M.darkWood, -0.86, 1.00, 0, coach);
  add(box(0.60, 0.45, 0.04), M.windowDark, 0.0, 1.05, -0.53, coach);
  // driver bench
  add(box(0.55, 0.10, 0.95), M.walnut, 1.02, 0.86, 0, coach);
  add(box(0.08, 0.45, 0.95), M.walnut, 1.25, 1.05, 0, coach);
  // undercarriage
  add(box(2.25, 0.10, 0.45), M.darkWood, 0.15, 0.56, 0, coach);
  add(box(0.14, 0.18, 1.25), M.darkWood, -0.62, 0.46, 0, coach);
  add(box(0.14, 0.18, 1.25), M.darkWood, 0.68, 0.46, 0, coach);
  // tongue / hitch
  for (const s of [-1,1]) add(box(1.2, 0.06, 0.06), M.darkWood, 1.65, 0.48, s*0.18, coach);
  add(box(0.45, 0.05, 0.45), M.darkWood, 2.20, 0.48, 0, coach);
  // luggage trunk
  add(box(0.45, 0.38, 0.80), M.walnut, -1.12, 0.96, 0, coach);
  add(box(0.48, 0.05, 0.84), M.darkWood, -1.12, 1.16, 0, coach);
  // lanterns
  for (const s of [-1,1]) {
    add(new THREE.CylinderGeometry(0.05,0.06,0.16,8), M.brass, 0.98, 1.10, s*0.62, coach);
    const lamp = add(new THREE.SphereGeometry(0.05,8,8), M.bulb, 0.98, 1.20, s*0.62, coach);
    lamp.userData.ndSkip = true;
  }
  const wheels = [];
  for (const [x,z,r] of [[-0.72,-0.64,0.36],[-0.72,0.64,0.36],[0.78,-0.64,0.30],[0.78,0.64,0.30]]) {
    const wg = new THREE.Group(); wg.position.set(x,r,z); wagon.add(wg);
    const tire = add(new THREE.TorusGeometry(r, 0.055, 8, 20), M.iron, 0,0,0, wg); tire.rotation.y = Math.PI/2;
    const rim = add(new THREE.CylinderGeometry(r-0.05, r-0.05, 0.07, 16), M.darkWood, 0,0,0, wg); rim.rotation.x = Math.PI/2;
    const hub = add(new THREE.CylinderGeometry(0.07,0.07,0.12,10), M.brass, 0,0,0, wg); hub.rotation.x = Math.PI/2;
    for (let k=0;k<6;k++){ const sp=add(box(0.04,(r-0.08)*2,0.04), M.darkWood, 0,0,0,wg); sp.rotation.z = k*Math.PI/6; }
    wheels.push(wg);
  }
  // Two doodle passengers ride INSIDE the departing coach (no waving outside).
  const passengers = [];
  const passDraw = (who) => (g) => {
    const C = { arnold: { hat: '#8b6743', hair: '#3b2a1e', skin: '#f5f1ea' },
                slack:  { hat: '#3c3834', hair: '#4a3425', skin: '#f5f1ea' } }[who];
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 256, 256);
    g.fillStyle = C.skin; g.strokeStyle = '#2a1d1a'; g.lineWidth = 9;
    g.beginPath(); g.arc(128, 148, 66, 0, 7); g.fill(); g.stroke();
    g.fillStyle = C.hat;
    g.beginPath(); g.ellipse(128, 92, 92, 16, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(76, 90); g.quadraticCurveTo(80, 20, 128, 24); g.quadraticCurveTo(176, 20, 180, 90);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2a1d1a';
    for (const x of [106, 150]) { g.beginPath(); g.ellipse(x, 148, 7, 10, 0, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(112, 182); g.quadraticCurveTo(128, 192, 144, 182); g.stroke();
  };
  for (const [who, x] of [['arnold', -0.18], ['slack', 0.28]]) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d'); passDraw(who)(g);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, fog: true });
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), pm);
    ph.position.set(x, 1.05, 0.575); ph.userData.nd = cardNd(tx); ph.userData.ndSkip = false;
    ph.castShadow = false; coach.add(ph); passengers.push(ph);
  }
  desert.userData = { cracks, cutGem, knife, wagon, coach, wheels, passengers };
}

// ---------- cards ----------
const CW = 1200, CARD_H = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.45));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CARD_H; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CARD_H);
    g.setTransform(CW / 600, 0, 0, CARD_H / 1000, 0, 0);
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
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.3 },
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
  const ext = L.shadowExt || 10, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
}
// ---------- runtime collision contract ----------
// Mirrors check_collisions.mjs. Every touch is recorded as
// "object Person_N(who) Touched <модель>" and emitted to the render log.
const COL_CHAIRS = [-2.2, -0.8, 0.8, 2.2];
const BOX = (x0, x1, z0, z1, name) => ({ x0, x1, z0, z1, name });
const STATIC_COLLIDERS = {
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
const collisionStats = new Map();
window.collisionStats = collisionStats;
window.getCollisionReport = () => [...collisionStats.entries()].map(([msg, v]) => `${msg} @frame ${v.first} (${v.frames} frames)`);
function checkActorCollisions(f, list, W_) {
  const cols = [...(STATIC_COLLIDERS[W_.set] || [])];
  if (W_.set === 'bank') cols.push(W_.vaultOpen > 0.15
    ? BOX(0.35, 2.25, -3.30, -1.45, 'дверь сейфа')
    : BOX(1.45, 3.65, -3.55, -3.20, 'дверь сейфа'));
  if (W_.set === 'hall') for (const x of COL_CHAIRS) cols.push(BOX(x - 0.26, x + 0.26, -2.22, -1.68, 'стул'));
  const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
  const record = (msg) => {
    const v = collisionStats.get(msg);
    if (v) v.frames++;
    else { collisionStats.set(msg, { first: f, frames: 1 }); console.log('COLLISION ' + msg + ` @frame ${f}`); }
  };
  for (let i = 0; i < list.length; i++) {
    const a = list[i], hw = 0.55 * (a.s || 1);
    const ab = BOX(a.x - hw, a.x + hw, a.z - 0.06, a.z + 0.06, '');
    for (const c of cols) {
      if (a.sit && c.name === 'стул' && Math.abs((c.x0 + c.x1) / 2 - a.x) < 0.35) continue;
      if (hit(ab, c)) record(`object Person_${i + 1}(${a.who || '?'}) Touched ${c.name}`);
    }
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j], hb = 0.55 * (b.s || 1);
      if (hit(ab, BOX(b.x - hb, b.x + hb, b.z - 0.06, b.z + 0.06, ''))) {
        record(`object Person_${i + 1}(${a.who || '?'}) Touched Person_${j + 1}(${b.who || '?'})`);
      }
    }
  }
}

function worldState(W_, f) {
  bank.visible = W_.set === 'bank' || W_.set === 'final';
  jeweler.visible = W_.set === 'jeweler';
  hall.visible = W_.set === 'hall';
  street.visible = W_.set === 'street';
  desert.visible = W_.set === 'desert';
  deskLight.intensity = W_.lampI;
  ceilLight.intensity = W_.set === 'bank' || W_.set === 'jeweler' || W_.set === 'hall' || W_.set === 'final' ? 1.05 : 0.4;
  scene.traverse((o) => { if (o.userData && o.userData.vista) o.material = W_.dusk ? M.townDusk : M.townDay; });

  const U = bank.userData;
  U.doorPivot.rotation.y = -W_.vaultOpen * 1.85;
  U.sack.visible = (f >= 748 && f < 1423) || (f >= 2680 && f < 2839);
  const openAmt = (f >= 1251 && f < 1423) ? smooth(clamp((f - 1251) / 40)) : (f >= 748 && f < 901 ? 0.12 : 0);
  const tie = (f >= 1251 && f < 1290) ? smooth(clamp((f - 1251) / 38)) : 0;
  const spillT = (f >= 1318 && f < 1423) ? smooth(clamp((f - 1318) / 60)) : 0;
  const bob = (f >= 610 && f < 901) ? Math.sin(f * 0.18) * 0.01 : 0;
  U.sack.position.set(-0.37 + spillT * 0.35, 0.941 + bob + spillT * 0.08, -0.96 + spillT * 0.05);
  U.sack.rotation.set(0, 0, -spillT * 1.25 + (f >= 1251 && f < 1423 ? Math.sin(f * 0.14) * 0.03 : 0));
  // rope unties and slips down the sack
  U.rope.visible = U.sack.visible && (f < 1251 || f >= 2680 || tie > 0);
  U.rope.position.set(tie * 0.32, 0.585 - tie * 0.40, tie * 0.10);
  U.rope.rotation.z = tie * 1.2;
  U.sack.userData.knot.visible = U.rope.visible;
  U.sack.userData.knot.position.set(0.14 + tie * 0.16, 0.59 - tie * 0.40, tie * 0.08);
  // neck flares open, revealing the black interior and rough stones
  const flare = 1 + openAmt * 0.95;
  U.sack.userData.neck.scale.set(flare, 1 - openAmt * 0.12, flare);
  U.sack.userData.neck.position.y = 0.64 + openAmt * 0.02;
  U.sack.userData.lining.scale.set(flare, 1, flare);
  U.sack.userData.mouthDark.scale.setScalar(flare);
  U.sack.userData.mouthDark.visible = openAmt > 0.02;
  U.roughG.visible = f >= 748 && f < 1318;
  U.roughG.scale.setScalar(1 + openAmt * 0.25);
  // spilled pile reveals gem by gem; individual rubies arc out of the mouth and bounce onto it
  U.pile.visible = f >= 1322 && f < 3312;
  U.pileGems.forEach((g, i) => { g.visible = W_.gemSpill > (i / U.pileGems.length) * 0.95; });
  U.pour.visible = f >= 1318 && f < 3312;
  U.pourGems.forEach((g) => {
    const A = g.userData.anim, t = (f - A.t0) / A.dur;
    g.visible = t >= 0;
    if (t < 0) return;
    const k = clamp(t), arc = Math.sin(k * Math.PI) * 0.18;
    const bounce = k >= 1 ? Math.abs(Math.sin((k - 1) * Math.PI * 2)) * 0.024 * Math.max(0, 1 - (k - 1)) : 0;
    g.position.set(lerp(A.src[0], A.dst[0], k), lerp(A.src[1], A.dst[1], k) + arc + bounce, lerp(A.src[2], A.dst[2], k));
    g.rotation.set(A.spin * f, f * 0.06, A.spin * f * 0.7);
  });
  // bank check on desk visible during check insert and final still-life only (no duplicate while held)
  U.check.visible = (f >= 2790 && f < 2839) || W_.finalStill;
  U.finalGem.visible = W_.finalStill;
  U.gag.visible = f >= 1177 && f < 1250;

  const J = jeweler.userData;
  J.note.visible = f >= 1580 && f < 1635 || f >= 1880 && f < 2013;
  J.pNY.visible = W_.priceNY;
  J.pLDN.visible = W_.priceLondon;
  J.bag.visible = W_.priceLondon;
  // loupe moves onto the hero diamond during "genuine"; balance scale beam tilts for valuations
  const loupeT = (f >= 1580 && f < 1633) ? smooth(clamp((f - 1580) / 45)) : 0;
  J.loupe.position.set(lerp(-0.88, -0.06, loupeT), 0.95 + Math.sin(f * 0.18) * 0.012, lerp(-0.62, -0.78, loupeT));
  J.loupe.rotation.y = Math.sin(f * 0.12) * 0.12 + loupeT * 0.4;
  J.heroGem.rotation.y = f * 0.03;
  if (J.scale && J.scale.userData.beam) {
    J.scale.userData.beam.rotation.z = W_.priceNY ? Math.sin(f * 0.09) * 0.10
      : (W_.priceLondon ? -0.16 + Math.sin(f * 0.07) * 0.04 : 0);
  }
  J.pNY.position.y = 0.94; J.pNY.rotation.z = 0;
  J.pLDN.position.y = 0.94; J.pLDN.rotation.z = 0;

  const H_ = hall.userData;
  H_.clk.userData.handH.rotation.z = -0.4 - W_.clockSpin;
  H_.clk.userData.handM.rotation.z = 0.8 - W_.clockSpin * 3;
  H_.charter.visible = W_.companyCharter;
  H_.check.visible = f >= 2113 && f < 2227;

  const S_ = street.userData;
  S_.wallet.visible = f >= 2308 && f < 2555;
  S_.bidStacks.forEach((st, i) => { st.visible = f >= 2401 && f < 2555 && W_.bidStack > i / S_.bidStacks.length; });

  const D_ = desert.userData;
  D_.cracks.visible = f >= 2885 && f < 3312;
  D_.knife.visible = f >= 3000 && f < 3312;
  D_.cutGem.visible = f >= 3172 && f < 3312;
  D_.wagon.visible = f >= 2839 && f < 2885;
  D_.wagon.position.x = 1.2 + W_.wagonGo * 5.2;
  const roll = D_.wagon.position.x * 1.4;
  (D_.wheels || []).forEach(w => { w.rotation.z = -roll; });
  if (D_.coach) {
    D_.coach.position.y = Math.sin(f * 0.35) * 0.015;
    D_.coach.rotation.z = Math.sin(f * 0.22) * 0.008;
    D_.coach.rotation.x = Math.sin(f * 0.18) * 0.004;
  }
  (D_.passengers || []).forEach(p => { p.visible = D_.wagon.visible; });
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
  const shadowAt = (S.set === 'desert' || S.set === 'street') ? [0, 1.0, 0.2] : [0, 1.3, -0.6];
  placeSun(L, new THREE.Vector3(...shadowAt));
  const A_ = actorsAt(f, W_);
  checkActorCollisions(f, A_, W_);
  drawActors(A_, camera);
  sky.position.copy(camera.position);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.3; inkU.flash.value = C.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  // captions on top
  drawCaption(captionAt(f));
  renderer.autoClear = false; renderer.render(hudScene, fsCam); renderer.autoClear = true;
  return true;
};
window.TOTAL = TOTAL;
document.fonts.load('900 54px Montserrat').then(() => { window.ready = true; }).catch(() => { window.ready = true; });
