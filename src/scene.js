// The 3D yard. One class, used by the scroll story and by the planner.
import * as THREE from 'three';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const ease = t => t * t * (3 - 2 * t);
const backOut = t => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const C = h => new THREE.Color(h);

export const PAVERS = {
  blue: ['#6f8798', '#5d7688', '#8399a7', '#4f6879'],
  raven: ['#4a4d50', '#3c3f42', '#56595c', '#444749'],
  limestone: ['#cfc4ad', '#bfb298', '#dcd2bd', '#c6baa2'],
};
export const STONES = {
  limestone: ['#c9bfa9', '#b9ae96', '#d5ccb8'],
  granite: ['#8f9391', '#7f8482', '#a0a4a2'],
  brown: ['#a07c5c', '#8d6b4d', '#b08c6b'],
};
export const COVERS = { black: '#231b16', brown: '#5d3b25', stone: '#b98565' };

export const TIRED = { old: 1, lawn: 0, dig: 0, gravel: 0, sand: 0, pave: 0, explode: 0, wall: 0, fire: 0, steps: 0, plants: 0, arbs: 0, mulch: 0, fall: 0, snow: 0, dusk: 0 };

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export class Yard {
  constructor(canvas, { shadow = 2048 } = {}) {
    seed = 7;
    this.canvas = canvas;
    this.s = { ...TIRED };
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(28, 1, 1, 100);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.hemi = new THREE.HemisphereLight('#e8f6ff', '#3c5a2c', 1.5);
    this.sun = new THREE.DirectionalLight('#fff3dc', 3.1);
    this.sun.position.set(-8, 13, 9);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(shadow, shadow);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    Object.assign(this.sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 40 });
    this.scene.add(this.hemi, this.sun);
    this.fireLight = new THREE.PointLight('#ff9a3c', 0, 7, 1.6);
    this.fireLight.position.set(1.5, 1, 1.5);
    this.root.add(this.fireLight);
    this.d = new THREE.Object3D();
    this.build();
    this.view = { a: 0.5, e: 0.5, r: 27, x: 0, y: 0 };
  }
  mat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.88, ...o }); }
  mesh(g, m, x = 0, y = 0, z = 0, parent = this.root) {
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  }
  box(w, h, d, m, x, y, z, parent) { return this.mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent); }
  inst(g, m, n, cast = true) {
    const o = new THREE.InstancedMesh(g, m, n); o.castShadow = cast; o.receiveShadow = true; o.frustumCulled = false; this.root.add(o); return o;
  }
  extrude(shape, h, m, y) {
    const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 20 });
    g.rotateX(Math.PI / 2); g.translate(0, h, 0);
    return this.mesh(g, m, 0, y, 0);
  }
  build() {
    const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
    // ground: soil block, lawn with a patio-sized opening
    this.extrude(rr(14.4, 11, 0.9), 0.75, this.mat('#4a3423'), -0.75);
    const lawn = rr(14.4, 11, 0.9), hole = new THREE.Path();
    const P = this.P = { x0: -2.7, x1: 2.7, z0: -1.55, z1: 2.25 };
    hole.moveTo(P.x0, P.z0); hole.lineTo(P.x0, P.z1); hole.lineTo(P.x1, P.z1); hole.lineTo(P.x1, P.z0); hole.closePath();
    lawn.holes.push(hole);
    this.lawnM = this.mat('#fff', { map: this.grassTex() });
    this.extrude(lawn, 0.22, this.lawnM, 0);
    const pw = P.x1 - P.x0, pd = P.z1 - P.z0, cz = (P.z0 + P.z1) / 2;
    this.patchM = this.lawnM.clone();
    this.patch = this.box(pw, 0.22, pd, this.patchM, 0, 0.11, cz);
    // grass tufts
    const tg = new THREE.ConeGeometry(0.035, 0.17, 3); tg.translate(0, 0.08, 0);
    this.tuftM = this.mat('#fff');
    const pts = [];
    while (pts.length < 1500) {
      const x = (rnd() - 0.5) * 13.8, z = (rnd() - 0.5) * 10.4;
      if (z < -1.7 && Math.abs(x) < 4.8) continue;
      if (x > P.x0 - 0.1 && x < P.x1 + 0.1 && z > P.z0 && z < P.z1 + 0.1) continue;
      if (x < -3.5 && z < 3.1) continue;
      if (x > 5.3) continue;
      if (Math.abs(x) < 0.55 && z > 2) continue; if (Math.abs(x) < 2.7 && z > 2 && z < 3.2) continue;
      pts.push([x, z]);
    }
    this.tufts = this.inst(tg, this.tuftM, pts.length, false);
    pts.forEach(([x, z], i) => { this.d.position.set(x, 0.22, z); this.d.rotation.set((rnd() - .5) * .5, rnd() * 6, (rnd() - .5) * .5); this.d.scale.setScalar(0.6 + rnd() * 0.8); this.d.updateMatrix(); this.tufts.setMatrixAt(i, this.d.matrix); });
    this.house();
    // patio layers
    this.layers = new THREE.Group(); this.root.add(this.layers);
    this.gravel = this.box(pw - 0.02, 0.1, pd - 0.02, this.mat('#fff', { map: this.speckTex('#b7b1a6', ['#8d877d', '#d8d3c8', '#a39c90', '#6f6a62'], 2600, 5) }), 0, 0.05, cz, this.layers);
    this.sand = this.box(pw - 0.02, 0.05, pd - 0.02, this.mat('#fff', { map: this.speckTex('#dcbf8a', ['#cfae74', '#e8d0a2'], 1400, 1.5) }), 0, 0.12, cz, this.layers);
    this.pavers(P, cz);
    // garden wall on a curve + raised bed
    const curve = new THREE.CatmullRomCurve3([[-3.55, -1.5], [-3.5, 0], [-3.75, 1.6], [-4.7, 2.75], [-6.6, 3.15]].map(p => new THREE.Vector3(p[0], 0, p[1])));
    const n = 19, blocks = []; const L = curve.getLength();
    for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) {
      const u = clamp((i + (c % 2 ? 0.5 : 0) + 0.25) / n), q = curve.getPointAt(u), t = curve.getTangentAt(u);
      blocks.push({ x: q.x, z: q.z, y: 0.3 + c * 0.2, ry: Math.atan2(-t.z, t.x), t: (c + i / n) / 3, w: 1 });
    }
    this.blocks = blocks;
    this.wallMesh = this.inst(new THREE.BoxGeometry(L / n - 0.025, 0.185, 0.34), this.mat('#fff', { flatShading: true }), blocks.length);
    this.stone('limestone');
    const bed = new THREE.Shape(); bed.moveTo(-6.95, -1.55);
    curve.getPoints(30).forEach(p => bed.lineTo(p.x - 0.1, p.z)); bed.lineTo(-6.95, 3.1); bed.closePath();
    this.coverM = this.mat('#fff', { map: this.speckTex('#ffffff', ['#cfcfcf', '#e6e6e6', '#a8a8a8'], 3000, 4) });
    this.bed = this.extrude(bed, 0.5, this.coverM, 0.2);
    this.strip = this.box(1.2, 0.08, 6.6, this.coverM, 6.25, 0.24, 1.2);
    this.frontBeds = [-1, 1].map(s => this.box(1.75, 0.08, 0.7, this.coverM, s * 1.65, 0.24, 2.72));
    this.cover('black');
    // stepping stones
    this.steps = [0, 1, 2, 3].map(i => { const g = new THREE.CylinderGeometry(0.42, 0.44, 0.09, 7); const m = this.mesh(g, this.mat(['#8696a0', '#97a5ad', '#7b8b95', '#8d9ba4'][i], { flatShading: true }), [0, 0.12, -0.08, 0.06][i], 0.25, 2.8 + i * 0.78); m.rotation.y = i * 1.3; m.scale.set(1.15, 1, 0.75); return m; });
    this.plants();
    this.firepit();
    this.oldStuff();
    this.weather();
  }
  grassTex() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#e9e9e9'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.12)'; x.fillRect(i * 64, 0, 64, 512); }
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},${rnd() * .14})`; x.fillRect(rnd() * 512, rnd() * 512, 2, 4); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.13, 0.13); t.anisotropy = 4; return t;
  }
  speckTex(bg, cols, n, r) {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, r * (.6 + rnd()), r * (.4 + rnd() * .6), rnd() * 3, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  house() {
    const g = this.houseG = new THREE.Group(); g.position.set(0, 0.2, -3.6); this.root.add(g);
    const wall = this.mat('#f1f0ea'), trim = this.mat('#ffffff'), stone = this.mat('#a9a398');
    this.roofM = this.mat('#4c5356');
    this.glass = this.mat('#1d3547', { roughness: 0.2, metalness: 0.2, emissive: C('#ffc46b'), emissiveIntensity: 0 });
    this.box(9, 2.5, 3.2, wall, 0, 1.4, 0, g); this.box(9.1, 0.35, 3.3, stone, 0, 0.17, 0, g);
    for (let i = 0; i < 9; i++) this.box(9.02, 0.018, 3.22, this.mat('#d9d8d0'), 0, 0.55 + i * 0.24, 0, g);
    const gable = (w, h, depth, x, y, z, ry) => { // prism body + two roof slabs
      const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
      const e = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); e.translate(0, 0, -depth / 2);
      const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = ry; g.add(G); this.mesh(e, wall, 0, 0, 0, G);
      const len = Math.hypot(w / 2, h) + 0.35, a = Math.atan2(h, w / 2);
      [-1, 1].forEach(k => { const m = this.box(len, 0.13, depth + 0.5, this.roofM, k * (w / 4 + 0.1), h / 2 - 0.02, 0, G); m.rotation.z = -k * a; });
    };
    gable(3.2, 1.35, 9, 0, 2.65, 0, Math.PI / 2);
    gable(3, 1.25, 2.6, -2.7, 2.65, 0.55, 0);
    this.box(0.6, 1.3, 0.6, this.mat('#9a5a43'), 3, 3.9, -0.4, g);
    const win = (x, y, w, h) => { this.box(w + 0.2, h + 0.2, 0.08, trim, x, y, 1.62, g); this.box(w, h, 0.1, this.glass, x, y, 1.64, g); this.box(0.05, h, 0.13, trim, x, y, 1.64, g); this.box(w, 0.05, 0.13, trim, x, y, 1.64, g); };
    win(-2.7, 1.5, 1.5, 1.1); win(3.1, 1.5, 1.5, 1.1);
    const round = this.mesh(new THREE.CircleGeometry(0.3, 24), this.glass, -2.7, 3.15, 1.88, g); round.castShadow = false;
    this.box(2.1, 2, 0.08, trim, 0.2, 1.22, 1.62, g); this.box(0.88, 1.82, 0.1, this.glass, -0.27, 1.2, 1.64, g); this.box(0.88, 1.82, 0.1, this.glass, 0.67, 1.2, 1.64, g);
    this.box(2.3, 0.2, 0.5, this.mat('#7f8f99'), 0.2, 0.1, 1.85, g);
    this.lampM = this.mat('#3a3a3a', { emissive: C('#ffd28a'), emissiveIntensity: 0 });
    [-1.15, 1.55].forEach(x => this.box(0.13, 0.28, 0.13, this.lampM, x, 1.85, 1.72, g));
  }
  pavers(P, cz) {
    const bw = 0.26, list = [], W = P.x1 - P.x0 - bw * 2, D = P.z1 - P.z0 - bw * 2;
    const rows = 14, cols = 10, rh = D / rows, cw = W / cols, x0 = P.x0 + bw, z0 = P.z0 + bw;
    for (let r = 0; r < rows; r++) {
      const off = r % 2;
      for (let c = 0; c < cols + off; c++) {
        let a = c * cw - off * cw / 2, b = a + cw; a = Math.max(0, a); b = Math.min(W, b);
        list.push({ x: x0 + (a + b) / 2, z: z0 + (r + .5) * rh, w: b - a - .022, d: rh - .022, edge: 0, t: (r + (off ? cols - c : c) / cols) / rows * .82 });
      }
    }
    const k = 14, e = [];
    for (let i = 0; i < k; i++) { const w = (P.x1 - P.x0) / k, x = P.x0 + (i + .5) * w;[P.z0 + bw / 2, P.z1 - bw / 2].forEach(z => e.push({ x, z, w: w - .02, d: bw - .02 })); }
    const m = 9; for (let i = 0; i < m; i++) { const d = D / m, z = z0 + (i + .5) * d;[P.x0 + bw / 2, P.x1 - bw / 2].forEach(x => e.push({ x, z, w: bw - .02, d: d - .02 })); }
    e.forEach((o, i) => list.push({ ...o, edge: 1, t: .82 + .18 * i / e.length }));
    this.pv = list;
    this.paverMesh = this.inst(new THREE.BoxGeometry(1, 0.08, 1), this.mat('#fff', { roughness: .75 }), list.length);
    this.layers.add(this.paverMesh);
    this.paver('blue');
  }
  paver(k) {
    const cols = PAVERS[k].map(C), edge = k === 'raven' ? C('#aeb6ba') : C('#26292b');
    this.pv.forEach((p, i) => this.paverMesh.setColorAt(i, p.edge ? edge : cols[(i * 7 + (i >> 2)) % 4]));
    this.paverMesh.instanceColor.needsUpdate = true;
  }
  stone(k) { const c = STONES[k].map(C); this.blocks.forEach((b, i) => this.wallMesh.setColorAt(i, c[(i * 5 + (i >> 1)) % 3])); this.wallMesh.instanceColor.needsUpdate = true; }
  cover(k) { this.coverM.color.set(COVERS[k]); }
  plants() {
    this.grow = []; this.arbs = []; this.flowers = [];
    const blob = (x, y, z, r, col, fl, delay) => {
      const g = new THREE.Group(); g.position.set(x, y, z); this.root.add(g);
      this.mesh(new THREE.IcosahedronGeometry(r, 2), this.mat(col, { flatShading: true }), 0, r * .75, 0, g).scale.y = .85;
      if (fl) for (let i = 0; i < 15; i++) { const a = i * 2.4, h = .25 + .75 * ((i * .37) % 1), q = Math.sqrt(1 - h * h * .8); this.flowers.push(this.mesh(new THREE.IcosahedronGeometry(r * .2, 0), this.mat(fl, { flatShading: true }), Math.cos(a) * r * q, r * .75 + h * r * .85, Math.sin(a) * r * q, g)); }
      this.grow.push({ g, delay });
    };
    const by = .7, G = '#3f7d2c', H = '#5d9a37', B = '#2f6a2b';
    [[-4.3, -.9, .5, G, '#f3f0e2'], [-4.4, .35, .42, H, 0], [-4.6, 1.45, .48, B, '#e2637e'], [-5.5, 2.1, .42, H, '#f3c431'], [-5.7, -.7, .62, B, 0], [-5.9, .7, .55, G, '#d885c8'], [-6.4, 1.9, .5, B, 0]].forEach((p, i) => blob(p[0], by, p[1], p[2], p[3], p[4], i / 12));
    [-1, 1].forEach(s => [0, 1, 2].forEach(i => blob(s * (1.05 + i * .58), .27, 2.72, .27, i % 2 ? H : G, i === 1 ? '#fff6d8' : 0, .5 + i * .1)));
    [[-3.6, .42], [-4.35, .36], [3.1, .4], [3.9, .44], [4.55, .36]].forEach((p, i) => blob(p[0], .22, -1.55, p[1], i % 2 ? H : B, 0, .4 + i * .08));
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group(); g.position.set(6.25, .24, -1.6 + i * 1.12); this.root.add(g);
      const m = this.mat(i % 2 ? '#2b6330' : '#347038', { flatShading: true });
      [[.5, 1.5, .85], [.42, 1.3, 1.5], [.28, .95, 2.15]].forEach(([r, h, y]) => this.mesh(new THREE.ConeGeometry(r, h, 9), m, 0, y, 0, g));
      this.arbs.push({ g, delay: i / 9 });
    }
    // shade tree, always there, changes with the season
    const t = this.tree = new THREE.Group(); t.position.set(-5.95, .2, -3.1); this.root.add(t);
    const bark = this.mat('#6a4c35'); this.mesh(new THREE.CylinderGeometry(.13, .22, 2.2, 8), bark, 0, 1.1, 0, t);
    [[.5, 2, .5], [-.5, 2.1, -.4]].forEach(([x, y, r]) => { const b = this.mesh(new THREE.CylinderGeometry(.05, .1, 1.1, 6), bark, x * .6, y, 0, t); b.rotation.z = -r * 1.4; });
    this.leafM = this.mat('#5a9a35', { flatShading: true });
    this.crown = [[0, 3.1, 0, .95], [.75, 2.75, .2, .68], [-.75, 2.8, -.1, .7], [.1, 2.8, .7, .62], [-.1, 2.9, -.7, .66]].map(p => this.mesh(new THREE.IcosahedronGeometry(p[3], 1), this.leafM, p[0], p[1], p[2], t));
  }
  firepit() {
    const g = this.fire = new THREE.Group(); g.position.set(1.45, .24, 1.05); this.root.add(g);
    const sm = [this.mat('#9b968c', { flatShading: true }), this.mat('#7d786f', { flatShading: true })];
    for (let c = 0; c < 2; c++) for (let i = 0; i < 11; i++) { const a = (i + c * .5) / 11 * Math.PI * 2; const b = this.box(.27, .17, .17, sm[(i + c) % 2], Math.cos(a) * .48, .09 + c * .18, Math.sin(a) * .48, g); b.rotation.y = -a + Math.PI / 2; }
    this.flameM = new THREE.MeshBasicMaterial({ color: '#ffab3d', transparent: true });
    this.flames = [[0, .5, .17], [.13, .42, .11], [-.12, .4, .12]].map(([x, h, r]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), this.flameM); m.position.set(x, .42, x * .6); g.add(m); return m; });
    const wood = this.mat('#b98a58');
    const chair = (x, z, ry) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); this.box(.62, .06, .58, wood, 0, .3, 0, c).rotation.x = -.12; this.box(.62, .75, .06, wood, 0, .62, -.34, c).rotation.x = -.28;[-.31, .31].forEach(s => { this.box(.08, .05, .7, wood, s, .5, 0, c); this.box(.07, .5, .07, wood, s, .25, .28, c); this.box(.07, .32, .07, wood, s, .16, -.28, c); }); };
    chair(-1.15, -.35, 1.35); chair(-.75, .75, 2.4); chair(.1, -1.3, 0);
  }
  oldStuff() {
    this.old = [];
    [[-1.6, .4, .5], [1.9, 1.3, .42], [-3.4, 1.8, .55], [-4.9, -.4, .6], [-5.6, 1.4, .45], [.6, -.9, .38], [5.9, .6, .5], [6.1, 2.9, .42]].forEach(([x, z, r], i) => {
      const g = new THREE.Group(); g.position.set(x, .2, z); this.root.add(g);
      const m = this.mat(['#8a7446', '#786a3e', '#94773f'][i % 3], { flatShading: true });
      this.mesh(new THREE.IcosahedronGeometry(r, 1), m, 0, r * .5, 0, g).scale.y = .7;
      for (let k = 0; k < 7; k++) { const b = this.mesh(new THREE.CylinderGeometry(.012, .025, r * 2, 4), this.mat('#5f4a32'), Math.cos(k) * r * .4, r * .9, Math.sin(k) * r * .4, g); b.rotation.set(Math.sin(k * 2) * .6, 0, Math.cos(k * 3) * .6); }
      this.old.push(g);
    });
    const n = 420, lg = new THREE.PlaneGeometry(.17, .12); lg.rotateX(-Math.PI / 2);
    this.leaves = this.inst(lg, this.mat('#fff', { side: THREE.DoubleSide }), n);
    const cols = ['#c8782a', '#a8541f', '#d9a03a', '#8c5a2b'].map(C);
    this.lv = [];
    for (let i = 0; i < n; i++) { let x, z; do { x = (rnd() - .5) * 13.6; z = -1.7 + rnd() * 6.9; } while (false); this.lv.push({ x, z, r: rnd() * 6, t: rnd(), h: rnd() }); this.leaves.setColorAt(i, cols[i % 4]); }
  }
  weather() {
    const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (rnd() - .5) * 17; p[i * 3 + 1] = rnd() * 9; p[i * 3 + 2] = (rnd() - .5) * 13; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    this.flakes = new THREE.Points(g, new THREE.PointsMaterial({ size: .24, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); this.flakes.frustumCulled = false; this.root.add(this.flakes);
  }
  apply(time) {
    const s = this.s, d = this.d, mix = (a, b, t) => C(a).lerp(C(b), t), wh = C('#f4f8fb');
    const lawn = mix('#a99a55', '#5fa53a', s.lawn).lerp(C('#a8a14a'), s.fall * .45).lerp(wh, s.snow * .93);
    this.lawnM.color.copy(lawn); this.patchM.color.copy(lawn); this.tuftM.color.copy(lawn);
    this.roofM.color.copy(mix('#4c5356', '#f4f8fb', s.snow * .9));
    this.leafM.color.copy(mix(s.lawn > .5 ? '#5a9a35' : '#8d9440', '#d4761f', s.fall)).lerp(wh, s.snow * .75);
    this.flowers.forEach(f => f.scale.setScalar(Math.max(.001, 1 - s.snow)));
    this.crown.forEach((c, i) => c.scale.setScalar(1 - .5 * s.snow));
    this.old.forEach((g, i) => { const k = ease(clamp(s.old * 1.6 - i * .07)); g.visible = k > .01; g.scale.setScalar(k || .001); });
    // lawn patch lifts out of the patio area
    this.patch.visible = s.dig < .995; const dg = ease(s.dig); this.patch.scale.set(1 - dg * .02, Math.max(.001, 1 - dg), 1 - dg * .02); this.patch.position.y = .11 * (1 - dg);
    const ex = ease(s.explode);
    const lay = (m, k, y, lift) => { m.visible = k > .01; m.scale.set(clamp(k * 1.02), 1, 1); m.position.x = -(1 - clamp(k * 1.02)) * (this.P.x1 - this.P.x0) / 2; m.position.y = y + ex * lift; };
    lay(this.gravel, ease(s.gravel), .05, .85); lay(this.sand, ease(s.sand), .125, 1.75);
    this.paverMesh.visible = s.pave > 0;
    this.pv.forEach((p, i) => { const k = clamp((s.pave * 1.16 - p.t) / .16), e = 1 - (1 - k) ** 3; d.position.set(p.x, .19 + (1 - e) * 2.2 + ex * 2.65, p.z); d.rotation.set((1 - e) * .9, 0, (1 - e) * .5); d.scale.set(k > 0 ? p.w : 0, k > 0 ? 1 : 0, k > 0 ? p.d : 0); d.updateMatrix(); this.paverMesh.setMatrixAt(i, d.matrix); });
    this.paverMesh.instanceMatrix.needsUpdate = true;
    this.wallMesh.visible = s.wall > 0;
    this.blocks.forEach((b, i) => { const k = clamp((s.wall * 1.12 - b.t) / .12), e = 1 - (1 - k) ** 3; d.position.set(b.x, b.y + (1 - e) * 1.4, b.z); d.rotation.set(0, b.ry, 0); d.scale.setScalar(k > 0 ? 1 : 0); d.updateMatrix(); this.wallMesh.setMatrixAt(i, d.matrix); });
    this.wallMesh.instanceMatrix.needsUpdate = true;
    const bedUp = s.wall > 0 ? s.wall : .16; this.bed.visible = s.mulch > .01; this.bed.scale.y = Math.max(.001, ease(s.mulch) * bedUp); this.bed.position.y = .2;
    const sm = Math.max(.001, ease(s.mulch)); [this.strip, ...this.frontBeds].forEach(m => { m.visible = s.mulch > .01; m.scale.set(sm, 1, sm); });
    this.strip.visible = this.strip.visible && s.arbs > 0;
    this.frontBeds.forEach(m => m.visible = m.visible && s.pave > .5);
    this.steps.forEach((m, i) => { const k = backOut(seg(s.steps, i * .2, i * .2 + .4)); m.visible = s.steps > i * .2; m.scale.set(1.15 * k, Math.max(.01, k), .75 * k); });
    const bedY = .2 + .5 * sm * bedUp;
    this.grow.forEach((o, i) => { const k = backOut(seg(s.plants, o.delay * .7, o.delay * .7 + .4)); const need = i >= 7 && i < 13 ? s.pave > .5 : true; o.g.visible = need && s.plants > o.delay * .7; o.g.scale.setScalar(Math.max(.001, k) * (1 - s.snow * .12)); if (i < 7) o.g.position.y = bedY; });
    this.arbs.forEach(o => { const k = backOut(seg(s.arbs, o.delay, o.delay + .44)); o.g.visible = s.arbs > o.delay; o.g.scale.set(k, k, k); o.g.rotation.z = Math.sin(time * 1.2 + o.delay * 9) * .012; });
    const f = backOut(clamp(s.fire)); this.fire.visible = s.fire > .02; this.fire.scale.setScalar(Math.max(.001, f));
    this.flames.forEach((m, i) => { m.scale.set(1, .8 + Math.sin(time * 9 + i * 2) * .22, 1); m.visible = s.dusk > .15 || s.snow > .3; });
    this.fireLight.intensity = s.fire * Math.max(s.dusk, s.snow * .5) * (16 + Math.sin(time * 11) * 3);
    this.tree.rotation.z = Math.sin(time * .9) * .008;
    // leaves on the ground: old ones blow away, autumn drops new ones
    const blow = s.old;
    this.lv.forEach((l, i) => {
      let k = 0, y = .25, x = l.x, z = l.z, r = 0;
      if (blow > 0) { const g = clamp((1 - blow) * 2 - l.t); k = 1 - g; x += g * 6; y += Math.sin(g * 3) * 1.6; r = g * 8; }
      if (s.fall > 0) { const g = clamp(s.fall * 2 - l.t); k = Math.max(k, g > 0 ? 1 - s.snow : 0); y = .27 + (1 - g) * (3 + l.h * 3); x = l.x + Math.sin(g * 6 + l.r) * (1 - g) * .8; r = (1 - g) * 7; if (x > this.P.x0 && x < this.P.x1) y += .02; }
      d.position.set(x, y, z); d.rotation.set(r, l.r + r, r * .6); d.scale.setScalar(k); d.updateMatrix(); this.leaves.setMatrixAt(i, d.matrix);
    }); this.leaves.instanceMatrix.needsUpdate = true;
    this.flakes.visible = s.snow > .02; this.flakes.material.opacity = Math.min(1, s.snow * 1.4);
    if (this.flakes.visible) { const a = this.flakes.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - .022 - (i % 5) * .003; if (y < .2) y = 9; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(time + i) * .004); } a.needsUpdate = true; }
    // light
    const k = s.dusk, w = s.snow;
    this.sun.color.copy(mix('#fff3dc', '#ff9a52', k)); this.sun.intensity = 3.1 - k * 1.1 - w * 1.5; this.sun.position.set(-8 - k * 3, 13 - k * 7.5, 9 - k * 2);
    this.hemi.intensity = 1.5 - k * .75 - w * .2; this.hemi.color.copy(mix('#e8f6ff', '#ffb489', k));
    this.glass.emissiveIntensity = Math.max(k * 1.5, w * .9); this.lampM.emissiveIntensity = Math.max(k, w) * 3;
  }
  size(offX = 0, offY = 0) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return false;
    const pr = Math.min(devicePixelRatio || 1, 1.75);
    if (this.w !== w || this.h !== h || this.pr !== pr) { this.w = w; this.h = h; this.pr = pr; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); }
    this.cam.aspect = w / h; this.cam.setViewOffset(w, h, -offX * w, -offY * h, w, h); this.cam.updateProjectionMatrix(); return true;
  }
  render(time) {
    const v = this.view; this.apply(time);
    this.cam.position.set(Math.sin(v.a) * Math.cos(v.e) * v.r, Math.sin(v.e) * v.r + .8, Math.cos(v.a) * Math.cos(v.e) * v.r);
    this.cam.lookAt(0, v.ty ?? .8, .1); this.r.render(this.scene, this.cam);
  }
  project(x, y, z) { const p = new THREE.Vector3(x, y, z).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; }
}
