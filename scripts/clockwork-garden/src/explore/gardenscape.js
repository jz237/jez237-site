import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RNG } from '../core/rng.js';
import { groundY as groundYExact, AXIS_X, POND, GARDEN, OUT } from './scenery.js';
import { SUN_DIR } from '../world/atmosphere.js';

// The garden's furnishings (interactive modes). The lawns between the glasshouse and the walls were open grass with a few hedges; this is what a
// walled Victorian garden has on them, laid out round the glasshouse's north front:
//  · gravel walks with a stone edging: out from the avenue's cross gap to a round parterre with a sundial, from it round to a plaza at the pool's
//    north end (benches, an urn), and on the east side a pergola walk, roses over its beams, to a plaza with a bronze bee on a plinth;
//  · flower beds in drifts of colour (daisies, cups, spikes: instanced, swaying in the breeze, a few thousand), along the hedge row, on the lawn as
//    islands, round the parterres and in a band round the pool's shore;
//  · clipped shrubs and rose bushes; benches; lamps along the walks that kindle at dusk with the others.
// Everything is instanced or merged (a handful of draw calls); nothing here is a bake input.

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// The ground's height. Inside the garden's walls the land is flat but for a slow fall toward the far corners (the swells fade in only beyond the wall), and the garden
// asks for it tens of thousands of times (every flower, tuft and tree), each ask being several noise functions: so inside the walls a lookup grid, 60 units a cell,
// answers (the surface it samples is smooth: its error is a few hundredths of a unit); outside them the exact function does.
const GRID = 60;
let GYT = null;
function groundY(x, z) {
  if (x > GARDEN.x0 + GRID && x < GARDEN.x1 - GRID && z < GARDEN.z0 - GRID && z > GARDEN.z1 + GRID) {
    if (!GYT) {
      const nx = Math.ceil((GARDEN.x1 - GARDEN.x0) / GRID) + 2, nz = Math.ceil((GARDEN.z0 - GARDEN.z1) / GRID) + 2, a = new Float32Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = groundYExact(GARDEN.x0 + i * GRID, GARDEN.z1 + j * GRID);
      GYT = { a, nx, nz };
    }
    const fx = (x - GARDEN.x0) / GRID, fz = (z - GARDEN.z1) / GRID, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, { a, nx } = GYT;
    const k = j * nx + i;
    return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + nx] * (1 - u) + a[k + nx + 1] * u) * v;
  }
  return groundYExact(x, z);
}
const TAU = Math.PI * 2;
const ni = (g) => (g.index ? g.toNonIndexed() : g);
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return (hash(ix, iz) * (1 - ux) + hash(ix + 1, iz) * ux) * (1 - uz) + (hash(ix, iz + 1) * (1 - ux) + hash(ix + 1, iz + 1) * ux) * uz;
};
// geometry with vertex colours (r, g, b) and nothing else a merge would trip on
const paint = (geo, rgb) => {
  const g = ni(geo);
  g.deleteAttribute('uv');
  const n = g.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.set(rgb, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
};
const tri = (pts, rgb) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
  g.computeVertexNormals();
  return paint(g, rgb);
};

// The instanced sets are split into 600-unit cells, each its own mesh with a bounding sphere: three culls the cells out of view, and update() drops
// the ones past `far` (so nothing here is drawn from inside the glasshouse, where the whole garden is behind glass or behind the camera).
const CELL = 600;
const cellKey = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
const byCell = (items, xz) => { const m = new Map(); for (const it of items) { const [x, z] = xz(it), k = cellKey(x, z); (m.get(k) || m.set(k, []).get(k)).push(it); } return [...m.values()]; };

// ---- flowers ------------------------------------------------------------------------------------------------------------------------
// All built with unit height (the stem is 0..0.86); an instance is scaled to the flower's height, so a head is a fraction of it.
const GREEN = [0.2, 0.4, 0.12];
function stemGeo() {
  const parts = [];
  const st = new THREE.CylinderGeometry(0.014, 0.024, 0.86, 3, 1, true);
  st.translate(0, 0.43, 0);
  parts.push(paint(st, GREEN));
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.5, lf = tri([[0, 0.03, 0], [-0.055, 0.1, 0.12], [0, 0.18, 0.32], [0, 0.03, 0], [0, 0.18, 0.32], [0.055, 0.1, 0.12]], [0.18, 0.4, 0.12]);
    lf.rotateY(a);
    parts.push(lf);
  }
  return mergeGeometries(parts);
}
function flatHead() { // a daisy: eight petals round a gold eye
  const parts = [], WHITE = [1, 1, 1];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, ca = Math.cos(a), sa = Math.sin(a), l = Math.cos(a + 0.28), m = Math.sin(a + 0.28), l2 = Math.cos(a - 0.28), m2 = Math.sin(a - 0.28);
    parts.push(tri([[ca * 0.03, 0.86, sa * 0.03], [l * 0.11, 0.875, m * 0.11], [ca * 0.25, 0.9, sa * 0.25], [ca * 0.03, 0.86, sa * 0.03], [ca * 0.25, 0.9, sa * 0.25], [l2 * 0.11, 0.875, m2 * 0.11]], WHITE));
  }
  const eye = new THREE.CircleGeometry(0.06, 7); eye.rotateX(-Math.PI / 2); eye.translate(0, 0.895, 0);
  parts.push(paint(eye, [0.35, 0.2, 0.02]));
  return mergeGeometries(parts);
}
function sunHead() { // a sunflower: a big dark disc ringed with long petals, turned to face sideways on a bent neck
  const parts = [], WHITE = [1, 1, 1];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU, ca = Math.cos(a), sa = Math.sin(a), l = Math.cos(a + 0.3), m = Math.sin(a + 0.3), l2 = Math.cos(a - 0.3), m2 = Math.sin(a - 0.3);
    parts.push(tri([[ca * 0.07, 0.86, sa * 0.07], [l * 0.14, 0.862, m * 0.14], [ca * 0.27, 0.866, sa * 0.27], [ca * 0.07, 0.86, sa * 0.07], [ca * 0.27, 0.866, sa * 0.27], [l2 * 0.12, 0.862, m2 * 0.12]], WHITE));
  }
  const eye = new THREE.CircleGeometry(0.1, 12); eye.rotateX(-Math.PI / 2); eye.translate(0, 0.872, 0);
  parts.push(paint(eye, [0.2, 0.11, 0.03]));
  const g = mergeGeometries(parts);
  g.translate(0, -0.86, 0); g.rotateZ(-1.05); g.translate(0.045, 0.86, 0); // (about the top of the stem)
  return g;
}
function cupHead() { // a tulip or a poppy: a cup of six petals
  const pts = [[0.02, -0.02], [0.08, 0.04], [0.125, 0.13], [0.11, 0.22], [0.085, 0.26]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 6); g.translate(0, 0.86, 0);
  const n = ni(g), p = n.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = 0.62 + 0.38 * Math.min(1, (p.getY(i) - 0.84) / 0.3); c.set([k, k, k], i * 3); }
  n.deleteAttribute('uv'); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); n.computeVertexNormals();
  return n;
}
function spikeHead() { // a lupin or a foxglove: a tapering spire of small florets
  const parts = [];
  for (let i = 0; i < 9; i++) {
    const k = i / 8, r = 0.058 - k * 0.04, y = 0.5 + k * 0.5, a = i * 2.4;
    const f = new THREE.OctahedronGeometry(r * 1.15, 0); f.translate(Math.cos(a) * 0.02 * (1 - k), y, Math.sin(a) * 0.02 * (1 - k));
    const t = 0.7 + 0.3 * k;
    parts.push(paint(f, [t, t, t]));
  }
  return mergeGeometries(parts);
}
const shrubGeo = (() => {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (vnoise(x * 2.6 + 3, z * 2.6 + y * 2.1) - 0.5) * 0.45;
    p.setXYZ(i, x * k, Math.max(y * k, -0.25) * 0.8 + 0.2, z * k);
  }
  const n = ni(g), q = n.attributes.position, c = new Float32Array(q.count * 3);
  for (let i = 0; i < q.count; i++) { const k = 0.42 + 0.58 * Math.min(1, Math.max(0, (q.getY(i) + 0.1) / 1.0)); c.set([k, k, k], i * 3); }
  n.deleteAttribute('uv'); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); n.computeVertexNormals();
  return n;
})();

// colour drifts
const PALETTES = {
  blush: [[0.93, 0.5, 0.66], [0.97, 0.55, 0.7], [0.0, 0.0, 0.94], [0.88, 0.45, 0.6]],
  sun: [[0.12, 0.92, 0.55], [0.08, 0.95, 0.52], [0.03, 0.85, 0.5], [0.15, 0.85, 0.6]],
  blue: [[0.62, 0.6, 0.58], [0.68, 0.55, 0.6], [0.0, 0.0, 0.93], [0.58, 0.55, 0.65]],
  violet: [[0.76, 0.5, 0.5], [0.82, 0.5, 0.55], [0.7, 0.5, 0.58], [0.88, 0.5, 0.6]],
  ember: [[0.0, 0.8, 0.46], [0.04, 0.9, 0.52], [0.1, 0.9, 0.55], [0.95, 0.7, 0.45]],
};

export class Gardenscape {
  constructor({ scenery, outside, bounds, quality }) {
    this.scenery = scenery;
    this.outside = outside;
    this.bounds = bounds;
    this.low = quality.tier === 'low';
    this.group = new THREE.Group();
    this.group.name = 'gardenscape';
    this.poolside = new THREE.Group(); // (what the pool reflects)
    this.group.add(this.poolside);
    this.rng = new RNG('gardenscape');
    this.flowers = [];
    this.shrubs = [];
    this.lamps = [];
    this.landableSpots = [];
    this.chunks = [];
    this.spinners = []; // (the armillaries' turning rings)
    this.streamPts = []; // (the stream's centre line, for its sound)
    this.streamU = { uT: { value: 0 }, uSunL: { value: new THREE.Vector3(0.3, 0.8, 0.5) } };
    this.fireflySpots = []; // (where the fireflies gather at night: [x, z, radius, count])
    this.lawnSpots = []; // (open grass where a rabbit might graze: [x, z])
    this.birdSpots = []; // (where a robin might sit: [x, y, z] with y the height of its feet)
    this.occ = new Set(); // (24-unit cells that something stands on: the meadow keeps off them)
    this.dusk = 0;
    const ext = (p, k, o) => scenery.ext(p, k, o);
    this.mats = {
      gravel: ext({ color: '#cdbd98', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, 'gravel'),
      edge: ext({ color: '#a89a82', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, 'stone'),
      stone: ext({ color: '#d2cab6' }, 'stone'),
      wood: ext({ color: '#ffffff', vertexColors: true }, ''),
      flower: ext({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide }, '', { sway: true }),
      shrub: ext({ color: '#ffffff', vertexColors: true }, 'foliage'),
      iron: ext({ color: '#1a1d20' }, ''),
      brick: ext({ map: scenery._brickTexture(), color: '#ffffff' }),
      coping: ext({ color: '#b9ae98' }, 'stone'),
      glass: ext({ color: '#cfe6e6', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }),
    };
    if (!/[?&]nostream=1/.test(location.search)) this._stream(); // (first: what is planted after it keeps off its ground; ?nostream=1 leaves it out: for A/B timing)
    if (!/[?&]nomaze=1/.test(location.search)) this._maze(); // (?nomaze=1 leaves it out: for A/B timing)
    this._layout();
    this._south();
    this._orchard();
    this._north();
    this._kitchen();
    this._edges();
    this._groves();
    this._drifts();
    this._meadow();
    this._lawnSpots();
    this._buildFlowers();
    this._buildShrubs();
    this._lampPosts();
    this._finish();
    this._sunShadows();
    this._detail = 1;
  }

  // a chunk mesh: culled by its own bounds, dropped beyond `far` units of the camera, thinned by the governor
  _reg(mesh, group, far, thin = true) {
    mesh.frustumCulled = true;
    if (mesh.isInstancedMesh) mesh.computeBoundingSphere();
    group.add(mesh);
    this.chunks.push({ mesh, far, n: mesh.isInstancedMesh ? mesh.count : 0, thin });
    return mesh;
  }
  _mark(x, z, r) {
    for (let a = Math.floor((x - r) / 24); a <= Math.floor((x + r) / 24); a++) for (let b = Math.floor((z - r) / 24); b <= Math.floor((z + r) / 24); b++) this.occ.add(a * 8192 + b);
  }
  _taken(x, z) { return this.occ.has(Math.floor(x / 24) * 8192 + Math.floor(z / 24)); }

  // ---- ground work --------------------------------------------------------------------------------------------------------------------
  // a walk along a smooth curve through `pts` [[x, z]...], `hw` half its width, with a stone edging
  _walk(pts, hw, parent = this.group) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal');
    const n = Math.max(8, Math.round(curve.getLength() / 14));
    const P = curve.getPoints(n);
    const strip = (w, y) => {
      const pos = [], idx = [];
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)];
        let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        for (const s of [-1, 1]) { const x = p.x - tz * w * s, z = p.z + tx * w * s; pos.push(x, groundY(x, z) + y, z); }
        if (i > 0) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    };
    for (const p of P) this._mark(p.x, p.z, hw + 16);
    const e = new THREE.Mesh(strip(hw + 4.5, 0.7), this.mats.edge), m = new THREE.Mesh(strip(hw, 1.3), this.mats.gravel);
    parent.add(e, m);
  }
  _disc(x, z, r, parent = this.group) { // a gravel plaza
    const y = groundY(x, z);
    this._mark(x, z, r + 20);
    for (const [rad, mat, h] of [[r + 5, this.mats.edge, 0.7], [r, this.mats.gravel, 1.3]]) {
      const g = new THREE.CircleGeometry(rad, 40); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, mat); m.position.set(x, y + h, z); parent.add(m);
    }
  }
  _ring(x, z, r0, r1, parent = this.group) { // a round walk
    const y = groundY(x, z);
    this._mark(x, z, r1 + 30);
    for (const [a, b, mat, h] of [[r0 - 4.5, r1 + 4.5, this.mats.edge, 0.7], [r0, r1, this.mats.gravel, 1.3]]) {
      const g = new THREE.RingGeometry(a, b, 56, 1); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, mat); m.position.set(x, y + h, z); parent.add(m);
    }
  }

  // ---- the flower beds ----------------------------------------------------------------------------------------------------------------
  // `inside(x, z)` says where the bed is; the flowers are laid on a jittered grid, in the colours of a palette that drifts with the noise
  _bed({ x0, x1, z0, z1, inside, pal, types = ['flat', 'cup', 'spike'], weights = [1, 1, 1], gap = 8.6, hMin = 14, hMax = 30, seed = 0, parent = 'main', keep = 1 }) {
    const r = this.rng, P = PALETTES[pal], w = weights.reduce((a, b) => a + b, 0);
    const c = new THREE.Color();
    for (let x = x0; x < x1; x += gap) {
      for (let z = z0; z < z1; z += gap) {
        const px = x + r.range(-0.5, 0.5) * gap, pz = z + r.range(-0.5, 0.5) * gap;
        if (!inside(px, pz)) continue;
        this._mark(px, pz, 14);
        if (this.low && r.float() > 0.45) continue;
        if (r.float() > keep) continue;
        let u = r.float() * w, ti = 0; while (ti < types.length - 1 && (u -= weights[ti]) > 0) ti++;
        const type = types[ti], dr = Math.min(0.999, Math.max(0, (vnoise(px * 0.016 + seed, pz * 0.016 - seed) - 0.28) * 2.2)), pc = P[Math.floor(dr * P.length)];
        c.setHSL(pc[0] + r.range(-0.02, 0.02), pc[1], Math.min(0.96, pc[2] * r.range(0.9, 1.1)));
        // taller toward the middle of a drift, spikes tallest
        const h = (type === 'spike' ? r.range(hMax * 0.9, hMax * 1.45) : r.range(hMin, hMax)) * (0.85 + 0.3 * vnoise(px * 0.03, pz * 0.03));
        this.flowers.push({ x: px, z: pz, h, type, r: c.r, g: c.g, b: c.b, yaw: r.range(0, TAU), lean: r.range(-0.12, 0.12), lean2: r.range(-0.12, 0.12), parent });
      }
    }
  }

  _buildFlowers() {
    const types = { flat: flatHead(), cup: cupHead(), spike: spikeHead(), sun: sunHead() };
    const stem = stemGeo();
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), white = new THREE.Color(1, 1, 1);
    for (const [parent, group] of [['main', this.group], ['pool', this.poolside]]) {
      for (const list of byCell(this.flowers.filter((f) => f.parent === parent), (f) => [f.x, f.z])) {
        const stems = new THREE.InstancedMesh(stem, this.mats.flower, list.length);
        const by = { flat: [], cup: [], spike: [], sun: [] }, mats = [];
        list.forEach((f, i) => {
          e.set(f.lean, f.yaw, f.lean2, 'YXZ'); q.setFromEuler(e);
          const y = f.up !== undefined ? f.up : groundY(f.x, f.z) - 1;
          m4.compose(V(f.x, y, f.z), q, V(f.h, f.h, f.h));
          stems.setMatrixAt(i, m4); stems.setColorAt(i, white);
          mats.push(m4.clone()); by[f.type].push(i);
          if (i % 11 === 0 && f.type !== 'spike' && f.up === undefined && !f.wild) this.landableSpots.push({ x: f.x, y: y + f.h * 0.93 + 1.2, z: f.z, r: Math.max(3.2, f.h * 0.22) });
        });
        this._reg(stems, group, 950);
        for (const k of ['flat', 'cup', 'spike', 'sun']) {
          const idx = by[k]; if (!idx.length) continue;
          const mesh = new THREE.InstancedMesh(types[k], this.mats.flower, idx.length);
          idx.forEach((fi, j) => { mesh.setMatrixAt(j, mats[fi]); const f = list[fi]; mesh.setColorAt(j, col.setRGB(f.r, f.g, f.b)); });
          this._reg(mesh, group, 950);
        }
      }
    }
    this.flowerCount = this.flowers.length;
  }

  // ---- shrubs and rose bushes ---------------------------------------------------------------------------------------------------------
  _shrub(x, z, s, hue = 0.27, light = 0.22) { this._mark(x, z, s * 1.3); this.shrubs.push({ x, z, s, hue, light }); }
  _buildShrubs() {
    const r = this.rng, c = new THREE.Color();
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (const list of byCell(this.shrubs, (s) => [s.x, s.z])) {
      const mesh = new THREE.InstancedMesh(shrubGeo, this.mats.shrub, list.length);
      list.forEach((s, i) => {
        q.setFromAxisAngle(V(0, 1, 0), r.range(0, TAU));
        m4.compose(V(s.x, s.y !== undefined ? s.y : groundY(s.x, s.z) - 2, s.z), q, V(s.s * r.range(0.9, 1.25), s.s * (s.y !== undefined ? 0.5 : r.range(0.75, 1.05)), s.s * r.range(0.9, 1.25)));
        mesh.setMatrixAt(i, m4);
        mesh.setColorAt(i, c.setHSL(s.hue + r.range(-0.02, 0.02), 0.45, s.light * r.range(0.85, 1.15)));
        if (s.y === undefined) this.bounds?.sph(V(s.x, groundY(s.x, s.z) + s.s * 0.5, s.z), s.s * 0.8, 'garden');
      });
      this._reg(mesh, this.group, 1700, false);
    }
  }

  // ---- furniture -----------------------------------------------------------------------------------------------------------------------
  _benchGeo() {
    const wood = [0.42, 0.28, 0.16], iron = [0.1, 0.1, 0.11], parts = [];
    const box = (w, h, d, x, y, z, rgb, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); parts.push(paint(g, rgb)); };
    box(46, 2.6, 6, 0, 15.5, 4, wood); box(46, 2.6, 6, 0, 15.8, -2.5, wood);        // the seat's two slats
    box(46, 3.4, 2, 0, 26, -8, wood, -0.22); box(46, 3.4, 2, 0, 31, -8.6, wood, -0.22); // the back's
    for (const sx of [-1, 1]) { box(2.4, 16, 2.4, sx * 21, 8, 6, iron); box(2.4, 16, 2.4, sx * 21, 8, -7, iron); box(2.4, 2.4, 18, sx * 22, 17, 0, iron); box(2.4, 18, 2.4, sx * 21, 24, -8.5, iron, -0.22); }
    return mergeGeometries(parts);
  }
  _benches(list) {
    const geo = (this._bgeo ||= this._benchGeo()), mesh = new THREE.InstancedMesh(geo, this.mats.wood, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(1, 1, 1);
    list.forEach(([x, z, yaw], i) => {
      q.setFromAxisAngle(V(0, 1, 0), yaw);
      m4.compose(V(x, groundY(x, z) - 1, z), q, V(1, 1, 1)); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, c);
      this.birdSpots.push([x - Math.sin(yaw) * 8, groundY(x, z) + 33, z - Math.cos(yaw) * 8]); // (the top of the backrest)
      this.bounds?.cyl(x, z, 13, groundY(x, z) - 2, groundY(x, z) + 24, 'garden');
    });
    this._reg(mesh, this.group, 1300, false);
  }
  _sundial(x, z) {
    const parts = [], y = groundY(x, z);
    const add = (g, rgb) => parts.push(paint(g, rgb));
    const ped = new THREE.CylinderGeometry(6, 9, 26, 8); ped.translate(0, 13, 0); add(ped, [0.85, 0.82, 0.74]);
    const base = new THREE.CylinderGeometry(13, 14, 4, 10); base.translate(0, 2, 0); add(base, [0.8, 0.77, 0.7]);
    const top = new THREE.CylinderGeometry(12, 8, 3.6, 12); top.translate(0, 27.8, 0); add(top, [0.9, 0.87, 0.78]);
    const gn = new THREE.BufferGeometry(); gn.setAttribute('position', new THREE.Float32BufferAttribute([0, 29.6, -8, 0, 29.6, 8, 0, 41, -8], 3)); gn.computeVertexNormals(); add(gn, [0.7, 0.55, 0.25]);
    const m = new THREE.Mesh(mergeGeometries(parts), this.scenery.ext({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide }, 'stone'));
    m.position.set(x, y - 1, z);
    this.group.add(m);
    this.bounds?.cyl(x, z, 13, y - 2, y + 42, 'garden');
  }
  _statue(x, z) { // a bronze bee on a plinth, wings spread
    const y = groundY(x, z), parts = [];
    const add = (g, rgb) => parts.push(paint(g, rgb));
    const plinth = new THREE.BoxGeometry(24, 30, 24); plinth.translate(0, 15, 0); add(plinth, [0.86, 0.83, 0.74]);
    const cap = new THREE.BoxGeometry(30, 4, 30); cap.translate(0, 32, 0); add(cap, [0.9, 0.87, 0.78]);
    const stone = new THREE.Mesh(mergeGeometries(parts), this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'stone'));
    stone.position.set(x, y - 1, z); this.group.add(stone);
    const bronze = [];
    const body = new THREE.SphereGeometry(9, 14, 10); body.scale(1.4, 0.9, 0.9); body.translate(-2, 45, 0); bronze.push(paint(body, [0.8, 0.8, 0.8]));
    const head = new THREE.SphereGeometry(5, 12, 8); head.translate(10, 46, 0); bronze.push(paint(head, [0.8, 0.8, 0.8]));
    for (const s of [-1, 1]) { const w = new THREE.SphereGeometry(10, 12, 6); w.scale(0.5, 0.12, 1.1); w.rotateX(s * 0.7); w.translate(-2, 55, s * 8); bronze.push(paint(w, [0.9, 0.9, 0.9])); }
    const b = new THREE.Mesh(mergeGeometries(bronze), this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'copper'));
    b.position.set(x, y - 1, z); this.group.add(b);
    this.bounds?.cyl(x, z, 16, y - 2, y + 66, 'garden');
  }
  _pergola(x0, x1, z, hw = 15) { // posts and beams, with roses over the top
    const parts = [], wood = [0.86, 0.84, 0.78];
    const box = (w, h, d, x, y, zz) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, zz); parts.push(paint(g, wood)); };
    const step = 46, n = Math.floor((x1 - x0) / step);
    const y0 = groundY(x0, z);
    this.birdSpots.push([(x0 + x1) / 2, y0 + 62, z + hw]); // (on the beam, among the roses)
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * step;
      for (const s of [-1, 1]) { box(3.6, 54, 3.6, x, y0 + 25, z + s * hw); this.bounds?.cyl(x, z + s * hw, 3, y0 - 2, y0 + 54, 'garden'); }
      box(3.2, 3.2, hw * 2 + 8, x, y0 + 53, z);
    }
    for (const s of [-1, 1]) box(x1 - x0 + 6, 3, 3, (x0 + x1) / 2, y0 + 56, z + s * hw);
    const m = new THREE.Mesh(mergeGeometries(parts), this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'stone'));
    m.position.y = 0; this.group.add(m);
    // the roses: a mat of leaves along the beams, and heads among them
    const r = this.rng;
    for (let x = x0; x <= x1; x += 9) for (const s of [-1, 1]) { this._shrubTop(x + r.range(-3, 3), z + s * (hw - 1) + r.range(-3, 3), y0 + 56, r.range(7, 10)); }
    for (let x = x0 + 4; x <= x1; x += 8) this._shrubTop(x, z + r.range(-4, 4), y0 + 58, r.range(6, 9));
    for (let x = x0; x <= x1; x += 6) {
      const roseRed = r.chance(0.5);
      for (const s of [-1, 1]) this.flowers.push({ x: x + r.range(-3, 3), z: z + s * (hw - 1.5) + r.range(-2, 2), h: 15, type: 'cup', r: roseRed ? 0.85 : 0.95, g: roseRed ? 0.12 : 0.55, b: roseRed ? 0.18 : 0.62, yaw: r.range(0, TAU), lean: r.range(-0.1, 0.1), lean2: r.range(-0.1, 0.1), parent: 'main', up: y0 + 56 });
    }
  }
  _shrubTop(x, z, y, s) { this.shrubs.push({ x, z, s, hue: 0.28, light: 0.2, y }); }

  // ---- lamps along the walks -----------------------------------------------------------------------------------------------------------
  _lamp(x, z) { this.lamps.push(V(x, groundY(x, z), z)); if (this.lamps.length % 3 === 0) this.birdSpots.push([x, groundY(x, z) + 70, z]); }
  _lampPosts() {
    const pos = this.lamps; if (!pos.length) return;
    const pole = mergeGeometries([
      // (painted iron, a dark green-black: any darker and a post is a hole cut in the picture, with no round to it)
      paint(new THREE.CylinderGeometry(1.2, 1.9, 48, 10).translate(0, 24, 0), [0.19, 0.225, 0.21]),
      paint(new THREE.CylinderGeometry(4, 4, 2.6, 12).translate(0, 49, 0), [0.19, 0.225, 0.21]),
      paint(new THREE.ConeGeometry(6, 6, 12).translate(0, 67, 0), [0.19, 0.225, 0.21]),
    ]);
    const poles = new THREE.InstancedMesh(pole, this.mats.wood, pos.length), m4 = new THREE.Matrix4(), w = new THREE.Color(1, 1, 1);
    pos.forEach((p, i) => { m4.makeTranslation(p.x, p.y - 1, p.z); poles.setMatrixAt(i, m4); poles.setColorAt(i, w); this.bounds?.cyl(p.x, p.z, 3, p.y - 2, p.y + 60, 'garden'); });
    this._reg(poles, this.group, 2000, false);
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(4.4, 14, 10), this.outside.lampMat, pos.length);
    pos.forEach((p, i) => { m4.makeTranslation(p.x, p.y + 58, p.z); bulbs.setMatrixAt(i, m4); });
    this._reg(bulbs, this.group, 2000, false);
    this.glow = this.outside._glow(pos.map((p) => V(p.x, p.y + 58, p.z))); // (the material: the halos themselves are added to the outside's group)
    for (const p of pos) (this.outside.lampPos ||= []).push(p.clone().setY(p.y)); // (the point-light loop finds the nearest lamps from this list)
  }

  // ---- a gazebo on the pool's east shore ---------------------------------------------------------------------------------------------
  _gazebo(x, z, yaw = 0, parent = this.poolside) { // (opens east; `yaw` turns the opening: -PI/2 faces +z)
    const y = groundY(x, z), parts = [], roof = [];
    const cs = Math.cos(yaw), sn = Math.sin(yaw), at = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
    const add = (g, rgb, to = parts) => to.push(paint(g, rgb));
    const floor = new THREE.CylinderGeometry(54, 56, 6, 8); floor.translate(0, 3, 0); add(floor, [0.82, 0.79, 0.7]);
    const step = new THREE.CylinderGeometry(60, 62, 3, 8); step.translate(0, 1.5, 0); add(step, [0.7, 0.67, 0.6]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + TAU / 16, cx = Math.cos(a) * 46, cz = Math.sin(a) * 46;
      const post = new THREE.CylinderGeometry(2.4, 2.8, 52, 6); post.translate(cx, 32, cz); add(post, [0.9, 0.88, 0.82]);
      const [px, pz] = at(cx, cz);
      this.bounds?.cyl(px, pz, 3.4, y - 2, y + 58, 'garden');
      // the rail between this post and the next, but not on the walk's side (the opening faces east)
      const a2 = ((i + 1) / 8) * TAU + TAU / 16;
      if (Math.abs(((a + a2) / 2) % TAU) > 0.5 && Math.abs(((a + a2) / 2) % TAU - TAU) > 0.5) {
        const mx = (Math.cos(a) + Math.cos(a2)) * 23, mz = (Math.sin(a) + Math.sin(a2)) * 23, len = Math.hypot((Math.cos(a2) - Math.cos(a)) * 46, (Math.sin(a2) - Math.sin(a)) * 46);
        const rail = new THREE.BoxGeometry(len, 2.4, 2.4); rail.rotateY(-(Math.atan2(Math.sin(a2) - Math.sin(a), Math.cos(a2) - Math.cos(a)))); rail.translate(mx, 20, mz); add(rail, [0.9, 0.88, 0.82]);
        for (const t of [0.25, 0.5, 0.75]) { const b = new THREE.BoxGeometry(1.6, 14, 1.6); b.translate(mx + (Math.cos(a2) - Math.cos(a)) * 46 * (t - 0.5), 12, mz + (Math.sin(a2) - Math.sin(a)) * 46 * (t - 0.5)); add(b, [0.9, 0.88, 0.82]); }
      }
    }
    const beam = new THREE.CylinderGeometry(50, 50, 3, 8); beam.translate(0, 59, 0); add(beam, [0.9, 0.88, 0.82]);
    const m = new THREE.Mesh(mergeGeometries(parts), this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'stone'));
    m.position.set(x, y - 1, z); m.rotation.y = yaw; parent.add(m);
    const cone = new THREE.ConeGeometry(62, 34, 8, 1); cone.translate(0, 77, 0); add(cone, [0.8, 0.8, 0.8], roof);
    const fin = new THREE.SphereGeometry(4, 10, 8); fin.translate(0, 96, 0); add(fin, [0.9, 0.9, 0.9], roof);
    const rm = new THREE.Mesh(mergeGeometries(roof), this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'copper'));
    rm.position.set(x, y - 1, z); rm.rotation.y = yaw; parent.add(rm);
    this.bounds?.cyl(x, z, 60, y + 58, y + 98, 'garden');
    this._mark(x, z, 90);
    const [bx, bz] = at(-18, 0);
    this._benches([[bx, bz, Math.PI / 2 + yaw]]);
  }

  // ---- trees at the garden's own scale: ornamentals and an orchard, between a hedge and a specimen tree ------------------------------------
  _treeGeo() {
    const crown = [], trunk = [];
    const rr = new RNG('gs-tree');
    for (let i = 0; i < 7; i++) {
      const a = rr.range(0, TAU), d = i ? rr.range(0.25, 0.6) : 0, sp = new THREE.IcosahedronGeometry(i ? rr.range(0.42, 0.62) : 0.78, 2);
      const p = sp.attributes.position;
      for (let k = 0; k < p.count; k++) { const q = 1 + (vnoise(p.getX(k) * 3 + i * 7, p.getZ(k) * 3 + p.getY(k) * 2) - 0.5) * 0.4; p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * 0.85, p.getZ(k) * q); }
      sp.translate(Math.cos(a) * d, 1.3 + (i ? rr.range(-0.1, 0.45) : 0.3), Math.sin(a) * d);
      const n = ni(sp), q = n.attributes.position, c = new Float32Array(q.count * 3);
      for (let k = 0; k < q.count; k++) { const t = 0.5 + 0.5 * Math.min(1, Math.max(0, (q.getY(k) - 0.8) / 1.2)); c.set([t, t, t], k * 3); }
      n.deleteAttribute('uv'); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); n.computeVertexNormals();
      crown.push(n);
    }
    const t = new THREE.CylinderGeometry(0.07, 0.13, 1.5, 6); t.translate(0, 0.75, 0); trunk.push(paint(t, [1, 1, 1]));
    for (let i = 0; i < 3; i++) { const b = new THREE.CylinderGeometry(0.02, 0.05, 0.7, 5); b.translate(0, 0.35, 0); b.rotateZ(0.8); b.rotateY(i * 2.1); b.translate(0, 1.0, 0); trunk.push(paint(b, [1, 1, 1])); }
    const cm = mergeGeometries(crown); cm.deleteAttribute('normal');
    const smoothCrown = mergeVertices(cm, 1e-3); smoothCrown.computeVertexNormals(); // (welded: the lumps shade smoothly instead of in flat facets)
    return { crown: smoothCrown, trunk: mergeGeometries(trunk) };
  }
  _trees(list) { // [[x, z, size (the crown's diameter in units), hueKey]]
    const { crown, trunk } = (this._tgeo ||= this._treeGeo()), r = this.rng, c = new THREE.Color();
    const trunkMat = this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'bark'), crownMat = this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'foliage', { canopy: true });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (const cell of byCell(list, (t) => [t[0], t[1]])) {
      const tm = new THREE.InstancedMesh(trunk, trunkMat, cell.length), cm = new THREE.InstancedMesh(crown, crownMat, cell.length);
      cell.forEach(([x, z, s, kind], i) => {
        const k = s / 2.4, y = groundY(x, z) - 1; // (a unit tree is 2.4 across)
        q.setFromAxisAngle(V(0, 1, 0), r.range(0, TAU));
        m4.compose(V(x, y, z), q, V(k, k * r.range(0.9, 1.15), k)); tm.setMatrixAt(i, m4); cm.setMatrixAt(i, m4);
        tm.setColorAt(i, c.setRGB(0.5, 0.36, 0.26));
        const col = kind === 'gold' ? [0.13, 0.62, 0.42] : kind === 'red' ? [0.02, 0.6, 0.38] : kind === 'blossom' ? [0.94, 0.62, 0.66] : [0.24 + r.range(-0.02, 0.03), 0.5, 0.26];
        cm.setColorAt(i, c.setHSL(col[0] + r.range(-0.015, 0.015), col[1], col[2] * r.range(0.9, 1.1)));
        this.bounds?.cyl(x, z, Math.max(3, k * 0.14), y - 2, y + k * 1.5, 'garden');
        this.bounds?.sph(V(x, y + k * 1.6, z), k * 0.95, 'garden');
        this._mark(x, z, s * 0.55);
      });
      this._reg(tm, this.group, 2000, false); this._reg(cm, this.group, 2000, false);
    }
    this.treeCount = (this.treeCount || 0) + list.length;
  }

  // ---- wild grass and flowers where nobody has planted -----------------------------------------------------------------------------------
  _tuftGeo() {
    const parts = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + (i % 2) * 0.4, w = 0.06, lean = 0.2 + (i % 3) * 0.12, h = 0.7 + (i % 3) * 0.15;
      const ca = Math.cos(a), sa = Math.sin(a), px = -sa * w, pz = ca * w;
      const base = [ca * 0.08, 0, sa * 0.08];
      const mid = [ca * (0.08 + lean * 0.4), h * 0.55, sa * (0.08 + lean * 0.4)];
      const tip = [ca * (0.08 + lean), h, sa * (0.08 + lean)];
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([base[0] - px, base[1], base[2] - pz, base[0] + px, base[1], base[2] + pz, mid[0] - px * 0.7, mid[1], mid[2] - pz * 0.7, base[0] + px, base[1], base[2] + pz, mid[0] + px * 0.7, mid[1], mid[2] + pz * 0.7, mid[0] - px * 0.7, mid[1], mid[2] - pz * 0.7, mid[0] - px * 0.7, mid[1], mid[2] - pz * 0.7, mid[0] + px * 0.7, mid[1], mid[2] + pz * 0.7, tip[0], tip[1], tip[2]], 3));
      g.computeVertexNormals();
      const n = g.attributes.position.count, c = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) { const y = g.attributes.position.getY(k) / h, t = 0.5 + 0.5 * y; c.set([t, t, t * 0.9], k * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      parts.push(g);
    }
    return mergeGeometries(parts);
  }
  _meadow() {
    const r = this.rng, c = new THREE.Color();
    const keep = [];
    const tooNear = (x, z) => {
      if (this._taken(x, z)) return true;
      if (Math.abs(x - AXIS_X) < 100) return true; // the avenue's verges
      if (x > -330 && x < 370 && z > -900 && z < 310) return true; // the house and its apron
      if (z > 640 && z < 810) return true; // the hedge rows and the cross walk
      const q = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz); if (q < 1.6) return true; // the pool and its shore
      if (Math.hypot(x - AXIS_X, z + 2440) < 260) return true; // the temple
      if (z > 1700 || z < -2640 || x < -1580 || x > 1680) return true;
      return false;
    };
    const gap = this.low ? 24 : 15;
    const cap = this.low ? 3200 : 9000;
    for (let x = -1560; x < 1660 && keep.length < cap; x += gap) {
      for (let z = -2620; z < 1700 && keep.length < cap; z += gap) {
        if (x > -330 && x < 370 && z > -900 && z < 310) continue; // (the house and its apron: no need to look at the noise)
        if (Math.abs(x - AXIS_X) < 100 || (z > 640 && z < 810)) continue; // (the avenue's verges and the hedge rows)
        const n = vnoise(x * 0.0032 + 3, z * 0.0032 - 5) * 0.65 + vnoise(x * 0.011, z * 0.011) * 0.35;
        const nearWall = Math.min(x + 1650, 1750 - x, z + 2700, 1800 - z) < 160;
        const pool = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
        if (!(n > 0.56 || nearWall || (pool > 1.6 && pool < 2.5))) continue;
        const px = x + r.range(-0.5, 0.5) * gap, pz = z + r.range(-0.5, 0.5) * gap;
        if (tooNear(px, pz)) continue;
        if (r.float() > 0.5) continue;
        keep.push([px, pz, n]);
      }
    }
    this.tuftCount = keep.length;
    const tg = this._tuftGeo();
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (const cell of byCell(keep, (k) => [k[0], k[1]])) {
    const mesh = new THREE.InstancedMesh(tg, this.mats.flower, cell.length);
    cell.forEach(([px, pz, n], i) => {
      q.setFromAxisAngle(V(0, 1, 0), r.range(0, TAU));
      const h = r.range(14, 30) * (0.8 + 0.5 * n);
      m4.compose(V(px, groundY(px, pz) - 1, pz), q, V(h, h, h));
      mesh.setMatrixAt(i, m4);
      const dry = vnoise(px * 0.006 + 9, pz * 0.006);
      mesh.setColorAt(i, dry > 0.55 ? c.setHSL(0.12 + r.range(-0.01, 0.02), 0.5, 0.5 * r.range(0.85, 1.1)) : c.setHSL(0.22 + r.range(-0.02, 0.03), 0.5, 0.36 * r.range(0.85, 1.15)));
      // wild flowers among the grass: one tuft in five
      if (r.float() < 0.2) {
        const t = r.float(), pal = t < 0.4 ? [0, 0, 0.94] : t < 0.7 ? [0.13, 0.9, 0.55] : t < 0.85 ? [0.0, 0.8, 0.5] : [0.75, 0.5, 0.6];
        const cc = new THREE.Color().setHSL(pal[0], pal[1], pal[2]);
        this.flowers.push({ x: px + r.range(-4, 4), z: pz + r.range(-4, 4), h: r.range(14, 22), type: t < 0.7 ? 'flat' : t < 0.85 ? 'cup' : 'spike', r: cc.r, g: cc.g, b: cc.b, yaw: r.range(0, TAU), lean: r.range(-0.2, 0.2), lean2: r.range(-0.2, 0.2), parent: 'main', wild: true });
      }
    });
    this._reg(mesh, this.group, 600);
    }
  }

  // ---- where everything goes -----------------------------------------------------------------------------------------------------------
  _layout() {
    const r = this.rng;
    const WZ = 550; // the gap in the avenue's hedges both sides of which the walks start from
    const west = (d) => AXIS_X - d, east = (d) => AXIS_X + d;
    const ell = (cx, cz, rx, rz, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return (x, z) => { const dx = x - cx, dz = z - cz, u = dx * c + dz * s, v = -dx * s + dz * c; return (u / rx) ** 2 + (v / rz) ** 2 < 1; }; };
    const rect = (xa, xb, za, zb) => (x, z) => x > xa && x < xb && z > za && z < zb;

    // the west: the avenue's gap -> a round parterre with a sundial -> a walk round to the pool's north end
    const PW = { x: west(510), z: WZ }; // (-440, 550)
    this._walk([[AXIS_X - 62, WZ], [west(150), WZ], [west(300), WZ + 2], [PW.x + 112, WZ]], 12);
    this._ring(PW.x, PW.z, 96, 118);
    this._bed({ x0: PW.x - 90, x1: PW.x + 90, z0: PW.z - 90, z1: PW.z + 90, inside: (x, z) => Math.hypot(x - PW.x, z - PW.z) < 88 && Math.hypot(x - PW.x, z - PW.z) > 20, pal: 'blush', types: ['flat', 'cup', 'spike'], weights: [2, 2, 1], hMin: 15, hMax: 28, seed: 1 });
    this._sundial(PW.x, PW.z);
    this._benches([[PW.x, PW.z + 140, 0], [PW.x, PW.z - 140, Math.PI], [PW.x - 140, PW.z, Math.PI / 2], [PW.x + 140, PW.z, -Math.PI / 2]]);
    const POOLWALK = [[PW.x - 112, PW.z], [PW.x - 160, PW.z - 100], [PW.x - 170, PW.z - 230], [PW.x - 150, PW.z - 330], [-600, 232]];
    this._walk(POOLWALK, 12);
    const PL = { x: -600, z: 190 };
    this._disc(PL.x, PL.z, 46);
    for (const [bx, bz, yaw] of [[PL.x + 36, PL.z - 6, -Math.PI / 2], [PL.x - 36, PL.z - 6, Math.PI / 2]]) this._benches([[bx, bz, yaw]]);
    this._lamp(PL.x - 40, PL.z + 40); this._lamp(PL.x + 40, PL.z + 40);
    for (const p of [[west(300), WZ + 24], [west(300), WZ - 24], [PW.x - 160, PW.z - 100 + 26], [PW.x - 150, PW.z - 330 + 20]]) this._lamp(p[0] + 10, p[1]);
    // beds
    this._bed({ x0: -1100, x1: west(70), z0: 636, z1: 676, inside: rect(-1100, west(70), 640, 674), pal: 'violet', types: ['spike', 'flat', 'cup'], weights: [3, 1, 1], hMin: 18, hMax: 30, seed: 2 });
    for (const [cx, cz, rx, rz, rot, pal, sd] of [[west(330), 380, 75, 42, 0.3, 'sun', 3], [west(660), 470, 85, 46, -0.2, 'blue', 4], [west(760), 330, 70, 38, 0.8, 'ember', 5], [west(250), 450, 55, 34, 0, 'blush', 6]]) {
      const inside = ell(cx, cz, rx, rz, rot);
      this._bed({ x0: cx - rx - 4, x1: cx + rx + 4, z0: cz - rx - 4, z1: cz + rx + 4, inside, pal, hMin: 14, hMax: 26, seed: sd });
      this._shrub(cx + rx * 0.4, cz, 17, 0.28, 0.2);
    }
    // the pool's shore: a band of irises, lupins and yellow cups
    const PQ = (x, z) => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
    this._bed({ x0: POND.x - POND.rx * 1.6, x1: POND.x + POND.rx * 1.6, z0: POND.z - POND.rz * 1.6, z1: POND.z + POND.rz * 1.6, inside: (x, z) => { const q = PQ(x, z); return q > 1.36 && q < 1.52 && Math.hypot(x - PL.x, z - PL.z) > 64 && !this._taken(x, z); }, pal: 'blue', types: ['spike', 'cup', 'flat'], weights: [3, 2, 2], hMin: 16, hMax: 30, seed: 7, parent: 'pool', gap: 9 });

    // the east: the avenue's gap -> a pergola walk with roses -> a plaza with a bronze bee; a round parterre off the walk
    const E0 = AXIS_X + 62, E1 = east(690);
    this._walk([[E0, WZ], [E1 - 20, WZ]], 11);
    this._pergola(east(90), E1 - 30, WZ, 15);
    const PE = { x: east(520), z: 330 }; // (590, 330)
    this._walk([[PE.x, WZ - 20], [PE.x + 6, WZ - 130], [PE.x, PE.z + 120]], 12);
    this._ring(PE.x, PE.z, 96, 118);
    this._bed({ x0: PE.x - 90, x1: PE.x + 90, z0: PE.z - 90, z1: PE.z + 90, inside: (x, z) => Math.hypot(x - PE.x, z - PE.z) < 88 && Math.hypot(x - PE.x, z - PE.z) > 22, pal: 'sun', types: ['cup', 'flat', 'spike'], weights: [2, 2, 1], hMin: 15, hMax: 28, seed: 8 });
    this._sundial(PE.x, PE.z);
    this._benches([[PE.x, PE.z - 140, Math.PI], [PE.x, PE.z + 140, 0], [PE.x + 140, PE.z, -Math.PI / 2], [PE.x - 140, PE.z, Math.PI / 2]]);
    this._disc(E1 + 20, WZ, 50);
    this._statue(E1 + 20, WZ);
    this._benches([[E1 + 20, WZ + 78, 0], [E1 + 20, WZ - 78, Math.PI]]);
    for (let x = east(170); x < E1; x += 150) { this._lamp(x, WZ + 22); this._lamp(x, WZ - 22); }
    this._lamp(PE.x + 22, WZ - 90); this._lamp(PE.x - 22, WZ - 90);
    // the pergola's beds, the hedge-row border, islands
    this._bed({ x0: east(90), x1: E1 - 10, z0: WZ - 42, z1: WZ - 22, inside: rect(east(90), E1 - 10, WZ - 40, WZ - 24), pal: 'ember', types: ['spike', 'cup', 'flat'], weights: [2, 2, 1], hMin: 16, hMax: 28, seed: 9 });
    this._bed({ x0: east(90), x1: E1 - 10, z0: WZ + 22, z1: WZ + 42, inside: rect(east(90), E1 - 10, WZ + 24, WZ + 40), pal: 'blush', types: ['spike', 'cup', 'flat'], weights: [2, 2, 1], hMin: 16, hMax: 28, seed: 10 });
    this._bed({ x0: east(120), x1: 1150, z0: 636, z1: 676, inside: rect(east(120), 1150, 640, 674), pal: 'sun', types: ['spike', 'flat', 'cup'], weights: [3, 1, 1], hMin: 18, hMax: 30, seed: 11 });
    for (const [cx, cz, rx, rz, rot, pal, sd] of [[east(300), 420, 80, 44, -0.3, 'violet', 12], [east(760), 330, 70, 40, 0.4, 'blue', 13], [east(300), 300, 55, 32, 0.2, 'ember', 14]]) {
      const inside = ell(cx, cz, rx, rz, rot);
      this._bed({ x0: cx - rx - 4, x1: cx + rx + 4, z0: cz - rx - 4, z1: cz + rx + 4, inside, pal, hMin: 14, hMax: 26, seed: sd });
      this._shrub(cx - rx * 0.4, cz, 17, 0.27, 0.2);
    }
    // shrubs and rose bushes in groups along the hedge row, and by the plazas
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const x = AXIS_X + side * r.range(150, 1050); this._shrub(x, 628 + r.range(-4, 4), r.range(24, 38), 0.26 + r.range(-0.02, 0.03), 0.2); }
    for (const [x, z] of [[PL.x - 70, PL.z + 20], [PL.x + 70, PL.z + 20], [E1 + 20 - 76, WZ + 40], [E1 + 20 + 76, WZ - 40], [E1 + 20 + 76, WZ + 40], [E1 + 20 - 76, WZ - 40]]) this._shrub(x, z, r.range(18, 26), 0.27, 0.21);
  }

  // the south: the same again either side of the south avenue, off the gap in its hedges at z -1020
  _south() {
    const r = this.rng, Z = -1020;
    const west = (d) => AXIS_X - d, east = (d) => AXIS_X + d;
    const ell = (cx, cz, rx, rz, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return (x, z) => { const dx = x - cx, dz = z - cz, u = dx * c + dz * s, v = -dx * s + dz * c; return (u / rx) ** 2 + (v / rz) ** 2 < 1; }; };
    for (const [side, pal, pal2] of [[-1, 'sun', 'violet'], [1, 'blue', 'ember']]) {
      const X = (d) => AXIS_X + side * d;
      const C = { x: X(500), z: Z };
      this._walk([[AXIS_X + side * 62, Z], [X(150), Z + 2], [X(300), Z - 2], [C.x - side * 112, Z]], 12);
      this._ring(C.x, C.z, 96, 118);
      this._bed({ x0: C.x - 90, x1: C.x + 90, z0: C.z - 90, z1: C.z + 90, inside: (x, z) => Math.hypot(x - C.x, z - C.z) < 88 && Math.hypot(x - C.x, z - C.z) > 22, pal, types: ['cup', 'flat', 'spike'], weights: [2, 2, 1], hMin: 15, hMax: 28, seed: 20 + side });
      this._sundial(C.x, C.z);
      this._benches([[C.x, C.z + 140, 0], [C.x, C.z - 140, Math.PI], [C.x - 140, C.z, Math.PI / 2], [C.x + 140, C.z, -Math.PI / 2]]);
      this._lamp(X(300) + 8, Z + 24); this._lamp(X(300) + 8, Z - 24);
      this._lamp(C.x + 125, C.z + 125); this._lamp(C.x - 125, C.z - 125);
      for (const [cx, cz, rx, rz, rot, p, sd] of [[X(300), Z + 180, 78, 40, 0.25 * side, pal2, 22], [X(700), Z + 90, 80, 44, -0.3 * side, pal, 23], [X(300), Z - 180, 70, 38, -0.2 * side, pal2, 24], [X(700), Z - 150, 72, 40, 0.5, pal, 25]]) {
        this._bed({ x0: cx - rx - 4, x1: cx + rx + 4, z0: cz - rx - 4, z1: cz + rx + 4, inside: ell(cx, cz, rx, rz, rot), pal: p, hMin: 14, hMax: 26, seed: sd });
        this._shrub(cx + rx * 0.35 * side, cz, 17, 0.27, 0.2);
      }
      for (let i = 0; i < 5; i++) this._shrub(X(r.range(160, 760)), Z + (r.chance(0.5) ? 1 : -1) * r.range(60, 120), r.range(22, 34), 0.26 + r.range(-0.02, 0.03), 0.2);
    }
  }
  // the gazebo's walk, the orchard and the ornamental trees
  _orchard() {
    const r = this.rng, trees = [];
    const west = (d) => AXIS_X - d, east = (d) => AXIS_X + d;
    // the pool's east shore: a walk from the north plaza to a gazebo
    const G = { x: -318, z: -300 };
    this._walk([[-600, 190], [-520, 214], [-440, 190], [-380, 110], [-345, 0], [-335, -120], [-330, -230], [G.x - 4, G.z + 56]], 11);
    this._gazebo(G.x, G.z);
    this._lamp(-420, 200); this._lamp(-350, 40); this._lamp(G.x + 60, G.z + 50);
    // an orchard on the east lawn south of the house, rows of small trees
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) {
      const x = east(450 + i * 110) + r.range(-12, 12), z = -250 - j * 120 + r.range(-12, 12);
      if (x > 800) continue;
      trees.push([x, z, r.range(95, 125), r.chance(0.2) ? 'blossom' : 'green']);
    }
    // ornamental trees: pairs flanking the plazas, singles on the lawns
    for (const [x, z, s, k] of [[-640, 270, 120, 'gold'], [-560, 250, 100, 'green'], [-210, 690 - 40, 110, 'red'], [-760, 590, 130, 'gold'], [-690, 390, 105, 'blossom'], [330, 640, 120, 'green'], [900, 560, 125, 'gold'], [860, 440, 110, 'red'], [-880, 160, 130, 'green'], [-300, -660, 125, 'blossom'], [-250, -1260, 120, 'gold'], [560, -1250, 125, 'red'], [-760, -1210, 120, 'green'], [700, -1130, 110, 'gold'], [350, -1330, 110, 'blossom']]) trees.push([x, z, s, k]);
    this._trees(trees.filter(([x, z]) => !(Math.hypot((x - POND.x) / (POND.rx * 1.5), (z - POND.z) / (POND.rz * 1.4)) < 1)));
  }


  // open grass for the rabbits: away from every walk, bed, tree and building, from the house, the pool and the avenue, and near enough to a drift, a grove or a wall to feel at home
  _lawnSpots() {
    const r = this.rng;
    for (let a = 0; a < 4000 && this.lawnSpots.length < 90; a++) {
      const x = r.range(GARDEN.x0 + 150, GARDEN.x1 - 150), z = r.range(GARDEN.z1 + 150, GARDEN.z0 - 150);
      if (this._taken(x, z)) continue;
      if (Math.abs(x - AXIS_X) < 330) continue;                       // the avenue and its verges
      if (x > -480 && x < 540 && z > -1100 && z < 420) continue;       // the house and its apron
      if (Math.hypot((x - POND.x) / (POND.rx * 2), (z - POND.z) / (POND.rz * 1.4)) < 1) continue; // the pool
      if (Math.hypot(x - AXIS_X, z + 2440) < 400) continue;           // the temple
      if (z > 600 && z < 880) continue;                                // the hedge rows' beds
      if (this.lawnSpots.some((q) => Math.hypot(q[0] - x, q[1] - z) < 120)) continue;
      this.lawnSpots.push([x, z]);
    }
  }

  // ---- a hedge maze on the south-east lawn ---------------------------------------------------------------------------------------------------
  // Eleven by eleven cells of thirty units, yew-green hedges forty high and seven thick, a perfect maze (one way between any two places: a randomised
  // depth-first carve from the entrance) with a three-by-three clearing at its heart where a sundial stands and four benches wait; one entrance, in the north
  // wall, facing the south-east parterre and joined to it by a gravel walk. Seen from the air it is the garden's puzzle; flown into, the hedges are solid.
  _maze() {
    const r = this.rng, C = { x: 640, z: -1600 }, n = 11, cs = 30, W = n * cs, T = 7, H = 40;
    const x0 = C.x - W / 2, zN = C.z + W / 2; // (the north edge, toward the parterre)
    this._mark(C.x, C.z, W * 0.75);
    // walls: vw[i][j]: between cell (i-1, j) and (i, j), i = 0..n; hw[i][j]: between (i, j-1) and (i, j), j = 0..n (j runs south)
    const vw = Array.from({ length: n + 1 }, () => Array(n).fill(true)), hw = Array.from({ length: n }, () => Array(n + 1).fill(true));
    const seen = Array.from({ length: n }, () => Array(n).fill(false)), st = [[5, 0]];
    seen[5][0] = true;
    while (st.length) {
      const [i, j] = st[st.length - 1], nb = [];
      if (i > 0 && !seen[i - 1][j]) nb.push([i - 1, j, 'w']);
      if (i < n - 1 && !seen[i + 1][j]) nb.push([i + 1, j, 'e']);
      if (j > 0 && !seen[i][j - 1]) nb.push([i, j - 1, 'n']);
      if (j < n - 1 && !seen[i][j + 1]) nb.push([i, j + 1, 's']);
      if (!nb.length) { st.pop(); continue; }
      const [a, b, d] = nb[Math.floor(r.float() * nb.length)];
      if (d === 'w') vw[i][j] = false; else if (d === 'e') vw[i + 1][j] = false; else if (d === 'n') hw[i][j] = false; else hw[i][j + 1] = false;
      seen[a][b] = true; st.push([a, b]);
    }
    hw[5][0] = false; // the entrance
    for (let i = 4; i <= 6; i++) for (let j = 4; j <= 6; j++) { if (i > 4) vw[i][j] = false; if (j > 4) hw[i][j] = false; } // the clearing
    const cx = (i) => x0 + i * cs, cz = (j) => zN - j * cs, items = [], segs = [];
    const col = new THREE.Color();
    const wall = (ax, az, bx, bz) => {
      const len = Math.hypot(bx - ax, bz - az) + T, mx = (ax + bx) / 2, mz = (az + bz) / 2, y = groundY(mx, mz);
      col.setHSL(0.26 + r.range(-0.015, 0.015), 0.45, r.range(0.19, 0.25));
      const horiz = Math.abs(bz - az) < 1e-3;
      items.push({ x: mx, y: y + H / 2 - 3, z: mz, sx: horiz ? len : T, sy: H, sz: horiz ? T : len, yaw: 0, r: col.r, g: col.g, b: col.b });
      segs.push([ax, az, bx, bz, y]);
    };
    for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) if (vw[i][j]) wall(cx(i), cz(j), cx(i), cz(j + 1));
    for (let j = 0; j <= n; j++) for (let i = 0; i < n; i++) if (hw[i][j]) wall(cx(i), cz(j), cx(i + 1), cz(j));
    // clipped yew posts at the corners of the outer wall
    const rb = this.scenery._roundedBox(1, 1, 1, 0.25);
    this._instanced(rb, this.scenery.ext({ color: '#ffffff' }, 'foliage'), items, 1500);
    for (const [ax, az, bx, bz, y] of segs) for (const hh of [8, 21, 34]) this.bounds?.cap(V(ax, y + hh, az), V(bx, y + hh, bz), 6, 'garden');
    // the heart: a sundial, four benches round it, and a lamp
    const mx = cx(5.5), mz = cz(5.5);
    this._sundial(mx, mz);
    this.landableSpots.push({ x: mx, y: groundY(mx, mz) + 44, z: mz, r: 6, kind: 'perch', name: "the maze's sundial" });
    this._benches([[mx, mz + 36, 0], [mx, mz - 36, Math.PI], [mx - 36, mz, Math.PI / 2], [mx + 36, mz, -Math.PI / 2]]);
    for (const [px, pz] of [[x0, zN], [x0 + W, zN], [x0, zN - W], [x0 + W, zN - W]]) this.landableSpots.push({ x: px, y: groundY(px, pz) + H + 1, z: pz, r: 5, kind: 'perch', name: 'the hedge maze' });
    // the entrance: a lamp and clipped shrubs either side, and a gravel walk to the south-east parterre
    const ex = cx(5.5), ez = zN + 14;
    this._lamp(ex - 26, ez + 10); this._lamp(ex + 26, ez + 10);
    this._shrub(ex - 22, ez + 22, 17, 0.27, 0.2); this._shrub(ex + 22, ez + 22, 17, 0.27, 0.2);
    this._walk([[570, -1140], [584, -1240], [610, -1340], [ex, ez + 6]], 11);
    this.fireflySpots.push([mx, mz, 70, 14]);
    this.mazeInfo = { x: C.x, z: C.z, n, cs, vw, hw, entrance: [ex, zN] };
  }

  // ---- a stream from the pool's south tip to a marsh, under a stone footbridge --------------------------------------------------------------
  // The pool overflows at its south tip into a stone-edged stream that meanders south-west across the lawn: a ribbon of moving water (one small shader: streaks
  // running downstream, shallow and sandy at the edges, the sky and the sun on it), a stone kerb either side, pebbles, reeds and irises along the banks, a walk from
  // the south parterre across it by an arched stone bridge to a bench and a lamp, and at the end the water spreads into a reedy marsh. Heard: a brook.
  _stream() {
    const r = this.rng, a0 = -Math.PI / 2, k0 = 1 + 0.06 * Math.sin(3 * a0 + 0.6) + 0.045 * Math.sin(5 * a0 + 2.1) + 0.03 * Math.sin(8 * a0 + 4.0);
    const sz = POND.z - POND.rz * k0 - 47; // (against the coping's outer edge at the pool's south tip)
    const pts = [[POND.x, sz], [POND.x - 5, sz - 42], [-770, -840], [-870, -890], [-930, -985], [-950, -1100], [-940, -1230], [-910, -1340], [-860, -1440], [-850, -1550], [-900, -1650], [-1000, -1720]];
    pts[0][1] = Math.max(pts[0][1], sz);
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal');
    const len = curve.getLength(), N = Math.round(len / 7);
    const P = curve.getPoints(N), U = [];
    for (let i = 0; i <= N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)]; let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; U.push([tx / l, tz / l]); }
    const hwAt = (t) => { // half-width: narrow, wandering; spreading into the marsh at the end, closed at the very end
      const base = 10.5 + 2.2 * Math.sin(t * 31) + 1.4 * Math.sin(t * 77 + 1);
      const m = Math.max(0, (t - 0.82) / 0.18), spread = 54 * Math.pow(Math.sin(Math.PI * Math.min(1, m)), 1.35);
      return (base + spread * (m > 0 ? 1 : 0)) * (1 - Math.pow(Math.max(0, (t - 0.965) / 0.035), 2)) + (t < 0.03 ? 0 : 0);
    };
    // the mesh: [x, y, z, along, side] for each side of every cross-section
    const ribbon = (extra, y, withUv) => {
      const pos = [], uv = [], idx = [];
      let run = 0;
      P.forEach((p, i) => {
        if (i) run += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z);
        const [tx, tz] = U[i], hw = hwAt(i / N) + extra;
        for (const sd of [-1, 1]) { const x = p.x - tz * hw * sd, z = p.z + tx * hw * sd; pos.push(x, groundY(x, z) + y, z); uv.push(sd < 0 ? 0 : 1, run / 40); }
        if (i > 0) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      if (withUv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    };
    const kerb = new THREE.Mesh(ribbon(4.2, 0.55, false), this.mats.edge);
    kerb.frustumCulled = true; this.group.add(kerb);
    const SV = `varying vec2 vUv; varying vec3 vW; void main() { vUv = uv; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
    const SF = `
      uniform float uT, uNight, uSunK, uHazeDensity; uniform vec3 uSunL, uHaze; varying vec2 vUv; varying vec3 vW;
      float h( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
      float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + vec2( 1, 1 ) ), f.x ), f.y ); }
      void main() {
        float side = vUv.x * 2.0 - 1.0, e = abs( side ), fl = vUv.y * 40.0; // (along the stream in units)
        // ripples: streaks running downstream, a little faster in the middle
        vec2 q = vec2( side * 5.0, fl * 0.16 - uT * 0.55 );
        float r1 = n( q * vec2( 1.0, 1.0 ) ), r2 = n( q * vec2( 2.3, 2.6 ) + 7.0 - vec2( 0.0, uT * 0.4 ) );
        vec2 sl = vec2( r1 - 0.5, r2 - 0.5 ) * 0.5;
        vec3 N = normalize( vec3( sl.x, 1.0, sl.y ) );
        vec3 V = normalize( cameraPosition - vW );
        float day = 1.0 - uNight, dayK = 0.2 + 0.8 * day;
        // the bed: sandy and pale at the edges, dark green in the middle; the water's own tint
        vec3 bed = mix( vec3( 0.035, 0.085, 0.07 ), vec3( 0.17, 0.17, 0.12 ), smoothstep( 0.45, 0.98, e ) );
        float caus = pow( 1.0 - abs( n( vec2( side * 7.0, fl * 0.35 - uT * 0.3 ) ) + n( vec2( side * 11.0 + 3.0, fl * 0.5 + uT * 0.25 ) ) - 1.0 ), 5.0 );
        bed += vec3( 0.07, 0.09, 0.06 ) * caus * dayK * uSunK;
        // the sky on it, strong at a grazing angle
        float f = 0.03 + 0.97 * pow( 1.0 - max( dot( N, V ), 0.0 ), 5.0 );
        vec3 sky = mix( uHaze * 1.05, mix( vec3( 0.2, 0.26, 0.34 ), vec3( 0.4, 0.52, 0.7 ), day ), smoothstep( 0.0, 0.5, V.y ) ) * dayK;
        vec3 col = mix( bed * dayK, sky, min( f, 0.85 ) );
        // the sun's glitter, and a little white where the water runs fast over the shallows
        float nh = max( dot( N, normalize( uSunL + V ) ), 0.0 );
        col += vec3( 1.0, 0.92, 0.75 ) * pow( nh, 900.0 ) * 8.0 * uSunK * smoothstep( 0.0, 0.12, uSunL.y );
        col = mix( col, vec3( 0.8, 0.86, 0.84 ) * dayK, 0.5 * smoothstep( 0.66, 0.92, r2 ) * smoothstep( 0.55, 0.95, e ) * smoothstep( 0.45, 0.6, r1 ) );
        float d = length( cameraPosition - vW ), hz = 1.0 - exp( - uHazeDensity * uHazeDensity * d * d );
        gl_FragColor = vec4( mix( col, uHaze, hz ), 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
    const wmat = new THREE.ShaderMaterial({ uniforms: { uT: this.streamU.uT, uSunL: this.streamU.uSunL, uNight: OUT.uNight, uSunK: OUT.uSunK, uHaze: this.scenery.haze.uHaze, uHazeDensity: this.scenery.haze.uHazeDensity }, vertexShader: SV, fragmentShader: SF, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false });
    const water = new THREE.Mesh(ribbon(0, 0.95, true), wmat);
    water.name = 'stream'; this.group.add(water);
    // the centre line, for the brook's sound; the ground it takes
    for (let i = 0; i <= N; i += 3) { this.streamPts.push([P[i].x, P[i].z]); this._mark(P[i].x, P[i].z, hwAt(i / N) + 30); }
    // a weir where the pool spills: a low stone sill across the first reach
    { const g = new THREE.BoxGeometry(34, 3, 5); const y = groundY(P[1].x, P[1].z); const m = new THREE.Mesh(g, this.mats.stone); m.position.set(P[3].x, y + 0.3, P[3].z); this.group.add(m); }
    // pebbles along both banks, in chunks
    const peb = [];
    for (let i = 2; i < N - 2; i++) {
      const hw = hwAt(i / N), [tx, tz] = U[i];
      for (const sd of [-1, 1]) {
        if (r.float() < 0.55) continue;
        const o = hw + 4.2 + r.range(-1.5, 4.5), x = P[i].x - tz * o * sd, z = P[i].z + tx * o * sd, sc = r.range(0.9, 2.6), g = r.range(0.4, 0.62);
        peb.push({ x, y: groundY(x, z) + 0.5, z, sx: sc * 1.3, sy: sc * 0.7, sz: sc, yaw: r.range(0, TAU), r: g, g: g * 0.97, b: g * 0.9 });
      }
    }
    this._instanced(new THREE.IcosahedronGeometry(1, 0), this.mats.stone, peb, 450);
    // reeds in clumps at the bends and thick at the marsh; irises along the banks
    const reeds = [];
    const blade = (() => { const parts = []; for (let k = 0; k < 9; k++) { const g = new THREE.PlaneGeometry(0.16, 1, 1, 4); g.translate(0, 0.5, 0); const p = g.attributes.position, lean = r.range(-0.35, 0.35), dir = r.range(0, TAU); for (let i = 0; i < p.count; i++) { const y = p.getY(i), w = p.getX(i) * (1 - y * 0.92); p.setXYZ(i, w + Math.cos(dir) * lean * y * y, y, Math.sin(dir) * lean * y * y); } g.rotateY(r.range(0, TAU)); g.translate(r.range(-0.18, 0.18), 0, r.range(-0.18, 0.18)); parts.push(g.toNonIndexed()); } return mergeGeometries(parts); })();
    for (let i = 4; i < N - 1; i++) {
      const t = i / N, hw = hwAt(t), [tx, tz] = U[i], marsh = t > 0.84;
      for (const sd of [-1, 1]) {
        if (r.float() > (marsh ? 0.5 : 0.07)) continue;
        const o = hw + r.range(-2, 3), x = P[i].x - tz * o * sd, z = P[i].z + tx * o * sd, hh = r.range(26, 56);
        reeds.push({ x, y: groundY(x, z) - 0.5, z, sx: hh * 0.55, sy: hh, sz: hh * 0.55, yaw: r.range(0, TAU), r: r.range(0.18, 0.26), g: r.range(0.4, 0.5), b: r.range(0.14, 0.2) });
      }
      if (!marsh && r.float() < 0.16) { const sd = r.chance(0.5) ? 1 : -1, o = hw + 7 + r.range(0, 5), x = P[i].x - tz * o * sd, z = P[i].z + tx * o * sd; this.flowers.push({ x, z, h: r.range(20, 30), type: 'spike', r: 0.35, g: 0.38, b: 0.78, yaw: r.range(0, TAU), lean: r.range(-0.1, 0.1), lean2: r.range(-0.1, 0.1), parent: 'main' }); }
    }
    const reedMat = this.scenery.ext({ color: '#ffffff', side: THREE.DoubleSide }, 'reed', { sway: true });
    this._instanced(blade, reedMat, reeds, 850);
    // the bridge: where the south parterre's walk meets the stream
    {
      let bi = 0, bd = 1e9; P.forEach((p, i) => { const d = Math.hypot(p.x + 930, p.z + 990); if (d < bd) { bd = d; bi = i; } });
      const p = P[bi], [tx, tz] = U[bi];
      let nx = -tz, nz = tx; if (nx < 0) { nx = -nx; nz = -nz; } // the bridge's axis: across the stream, pointing east
      const hw = hwAt(bi / N), L = hw + 15, ang = Math.atan2(-nz, nx), y0 = groundY(p.x, p.z);
      const parts = [], add = (g, rgb) => parts.push(paint(g, rgb));
      const stone = [0.82, 0.79, 0.72], cap = [0.9, 0.87, 0.8];
      const K = 10, arc = (u) => 8.5 * (1 - (u / L) ** 2);
      for (let k = 0; k < K; k++) {
        const u0 = -L + (2 * L * k) / K, u1 = -L + (2 * L * (k + 1)) / K, um = (u0 + u1) / 2, sl = Math.atan2(arc(u1) - arc(u0), u1 - u0), sl_len = Math.hypot(u1 - u0, arc(u1) - arc(u0)) + 0.4;
        const deck = new THREE.BoxGeometry(sl_len, 3, 20); deck.rotateZ(sl); deck.translate(um, arc(um) + 1.5, 0); add(deck, stone);
        for (const sd of [-1, 1]) {
          const par = new THREE.BoxGeometry(sl_len, 6, 3); par.rotateZ(sl); par.translate(um, arc(um) + 6, sd * 9); add(par, stone);
          const pc = new THREE.BoxGeometry(sl_len + 0.4, 1.4, 4.4); pc.rotateZ(sl); pc.translate(um, arc(um) + 9.4, sd * 9); add(pc, cap);
        }
      }
      for (const sd of [-1, 1]) { const ab = new THREE.BoxGeometry(5, 9, 20); ab.translate(sd * (L - 1), 3, 0); add(ab, stone); for (const z of [-1, 1]) { const pier = new THREE.BoxGeometry(5, 13, 5); pier.translate(sd * (L + 1), 6.5, z * 9); add(pier, cap); } }
      const bm = new THREE.Mesh(mergeGeometries(parts), this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'stone'));
      bm.position.set(p.x, y0 - 0.5, p.z); bm.rotation.y = ang; this.group.add(bm);
      const wx = (u, h) => V(p.x + nx * u, y0 + h, p.z + nz * u);
      for (let k = 0; k < K; k++) {
        const u0 = -L + (2 * L * k) / K, u1 = -L + (2 * L * (k + 1)) / K;
        this.bounds?.cap(wx(u0, arc(u0) + 1), wx(u1, arc(u1) + 1), 10, 'garden');
        for (const sd of [-1, 1]) this.bounds?.cap(wx(u0, arc(u0) + 7).add(V(-nz * sd * 9, 0, nx * sd * 9)), wx(u1, arc(u1) + 7).add(V(-nz * sd * 9, 0, nx * sd * 9)), 3.2, 'garden');
      }
      this.birdSpots.push([p.x + nx * L * 0.4 - nz * 9, y0 + 18, p.z + nz * L * 0.4 + nx * 9]);
      this.landableSpots.push({ x: p.x - nz * 9, y: y0 + 19.6, z: p.z + nx * 9, r: 5, kind: 'perch', name: 'the stone footbridge' }); // (the parapet's cap, at the crown of the arch)
      // the walk from the south parterre to the bridge, on to a bench and a lamp
      const ax = p.x + nx * (L + 34), az = p.z + nz * (L + 34), bx = p.x - nx * (L + 34), bz = p.z - nz * (L + 34);
      this._walk([[-548, -1020], [-640, -1022], [-760, -1018], [ax, az], [bx, bz], [bx - nx * 60, bz - nz * 60 - 18]], 11);
      this._disc(bx - nx * 76, bz - nz * 76 - 22, 44);
      this._benches([[bx - nx * 76 + 22, bz - nz * 76 - 22, -Math.PI / 2]]);
      this._lamp(ax - 14, az + 16); this._lamp(bx + 12, bz - 16); this._lamp(bx - nx * 76 - 40, bz - nz * 76 - 5);
      this.fireflySpots.push([p.x, p.z, 120, 12]);
    }
    this.fireflySpots.push([P[N - 8].x, P[N - 8].z, 90, 22]);
    this.stream = { P, N, len };
  }

  // ---- an armillary sphere: a stone plinth and brass rings, turning slowly (the glasshouse has one inside; this is its big sister) ------------
  _armillary(x, z) {
    const y = groundY(x, z), CY = 80;
    const stone = [], horizon = [], rings = [];
    const add = (g, rgb, to) => to.push(paint(g, rgb));
    const base = new THREE.BoxGeometry(36, 8, 36); base.translate(0, 4, 0); add(base, [0.8, 0.77, 0.7], stone);
    const ped = new THREE.CylinderGeometry(8, 11, 30, 8); ped.translate(0, 23, 0); add(ped, [0.86, 0.83, 0.74], stone);
    const cap = new THREE.CylinderGeometry(15, 10, 5, 8); cap.translate(0, 40.5, 0); add(cap, [0.9, 0.87, 0.78], stone);
    const pl = new THREE.Mesh(mergeGeometries(stone), this.scenery.ext({ color: '#ffffff', vertexColors: true }, 'stone'));
    pl.position.set(x, y - 1, z); this.group.add(pl);
    const BR = [0.95, 0.74, 0.3], R = 36; // (brass, painted in the vertices: the plain shared material, so no shader program of its own)
    const ring = (rad, tube, rx, ry, rz, ty = 0, to = rings) => { const g = new THREE.TorusGeometry(rad, tube, 6, 48); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(0, ty, 0); add(g, BR, to); };
    ring(R, 1.5, Math.PI / 2, 0, 0);                  // the equator
    ring(R, 1.3, 0, 0, 0); ring(R, 1.3, 0, Math.PI / 2, 0); // the two colures
    ring(R, 1.1, Math.PI / 2, 0, 0.41);               // the ecliptic, tilted
    for (const sgn of [-1, 1]) ring(R * Math.cos(0.41), 1.0, Math.PI / 2, 0, 0, sgn * R * Math.sin(0.41)); // the tropics
    const axis = new THREE.CylinderGeometry(1.1, 1.1, R * 2.5, 6); add(axis, BR, rings);
    const globe = new THREE.SphereGeometry(7, 12, 9); add(globe, [0.55, 0.75, 0.82], rings);
    const sun = new THREE.SphereGeometry(3.6, 8, 6); sun.translate(R, 0, 0); sun.rotateZ(0.41); add(sun, [1, 0.95, 0.6], rings);
    const cm = this.mats.wood;
    const tilt = new THREE.Group(); tilt.position.set(x, y - 1 + CY, z); tilt.rotation.z = 0.41;
    const spin = new THREE.Mesh(mergeGeometries(rings), cm); tilt.add(spin);
    this.group.add(tilt);
    this.spinners.push({ mesh: spin, speed: 0.14 * (this.spinners.length % 2 ? -1 : 1) });
    // the fixed horizon ring, on four legs
    const hz = new THREE.TorusGeometry(R * 1.18, 2, 6, 48); hz.rotateX(Math.PI / 2); hz.translate(0, CY, 0); add(hz, BR, horizon);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, l = new THREE.CylinderGeometry(1.5, 2, 50, 5); l.rotateZ(-0.71); l.translate(26.25, 61, 0); l.rotateY(a); add(l, BR, horizon); }
    const hm = new THREE.Mesh(mergeGeometries(horizon), cm); hm.position.set(x, y - 1, z); this.group.add(hm);
    this.bounds?.cyl(x, z, 16, y - 2, y + 44, 'garden');
    this.bounds?.sph(V(x, y + CY, z), R * 1.05, 'garden');
    this._mark(x, z, 44);
  }

  // ---- the north: the approach from the gate -----------------------------------------------------------------------------------------------
  // Either side of the avenue, off the open stretch between the hedges' end and the gate (no hedges there): a walk under a rose pergola to a round
  // parterre with an armillary; from it a long walk south to a plaza with a gazebo; from that a walk out to a far plaza with a sundial.
  _north() {
    const r = this.rng, Z = 1520, PZ = 960;
    const ell = (cx, cz, rx, rz, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return (x, z) => { const dx = x - cx, dz = z - cz, u = dx * c + dz * s, v = -dx * s + dz * c; return (u / rx) ** 2 + (v / rz) ** 2 < 1; }; };
    const rect = (xa, xb, za, zb) => (x, z) => x > xa && x < xb && z > za && z < zb;
    for (const [side, pal, pal2, pal3] of [[-1, 'blue', 'sun', 'blush'], [1, 'ember', 'violet', 'sun']]) {
      const X = (d) => AXIS_X + side * d;
      const C = { x: X(510), z: Z }, P = { x: X(510), z: PZ }, F = { x: X(1090), z: PZ };
      this.fireflySpots.push([C.x, C.z, 150, 14], [P.x, P.z, 120, 10], [F.x, F.z, 100, 8]);
      // the entry walk, under roses
      this._walk([[AXIS_X + side * 62, Z], [X(150), Z + 2], [X(300), Z - 2], [C.x - side * 112, Z]], 12);
      this._pergola(Math.min(X(150), X(350)), Math.max(X(150), X(350)), Z, 15);
      // the round parterre
      this._ring(C.x, C.z, 96, 118);
      this._bed({ x0: C.x - 90, x1: C.x + 90, z0: C.z - 90, z1: C.z + 90, inside: (x, z) => Math.hypot(x - C.x, z - C.z) < 88 && Math.hypot(x - C.x, z - C.z) > 44, pal, types: ['flat', 'cup', 'spike'], weights: [2, 2, 1], hMin: 15, hMax: 28, seed: 30 + side });
      this._armillary(C.x, C.z);
      this._benches([[C.x, C.z + 140, 0], [C.x, C.z - 140, Math.PI], [C.x - 140, C.z, Math.PI / 2], [C.x + 140, C.z, -Math.PI / 2]]);
      this._lamp(C.x + 125, C.z + 125); this._lamp(C.x - 125, C.z - 125); this._lamp(C.x + 125, C.z - 125); this._lamp(C.x - 125, C.z + 125);
      // the long walk south to the gazebo's plaza
      this._walk([[C.x, Z - 112], [C.x + side * 14, 1380], [C.x - side * 12, 1230], [C.x + side * 8, 1090], [P.x, P.z + 84]], 12);
      this._disc(P.x, P.z, 84);
      this._gazebo(P.x, P.z, -Math.PI / 2, this.group);
      for (let z = 1360; z > 1040; z -= 105) { this._lamp(C.x + 26, z); this._lamp(C.x - 26, z - 50); }
      this._trees([-1, 1].flatMap((sd) => [1330, 1200, 1070].map((z) => [C.x + sd * 78 + r.range(-6, 6), z + r.range(-14, 14), r.range(100, 122), r.chance(0.3) ? (side < 0 ? 'gold' : 'red') : 'green'])));
      // out to the far plaza
      this._walk([[P.x + side * 84, P.z], [X(760), PZ + 12], [X(900), PZ - 14], [F.x - side * 62, F.z]], 11);
      this._disc(F.x, F.z, 62);
      this._sundial(F.x, F.z);
      this._benches([[F.x, F.z + 90, 0], [F.x, F.z - 90, Math.PI], [F.x + 90, F.z, -Math.PI / 2], [F.x - 90, F.z, Math.PI / 2]]);
      for (const d of [700, 850, 1000]) { this._lamp(X(d), PZ + 24); }
      this._lamp(F.x + 70, F.z + 60); this._lamp(F.x - 70, F.z - 60);
      // beds between: islands on the lawns
      for (const [cx, cz, rx, rz, rot, p, sd] of [[X(290), 1300, 78, 42, 0.25 * side, pal2, 40], [X(300), 1130, 70, 40, -0.2 * side, pal3, 41], [X(760), 1330, 86, 46, -0.3 * side, pal, 42], [X(820), 1150, 76, 42, 0.5 * side, pal2, 43], [X(1000), 1500, 80, 44, 0.2, pal3, 44], [X(700), 1620, 90, 46, 0, pal2, 45]]) {
        this._bed({ x0: cx - rx - 4, x1: cx + rx + 4, z0: cz - rx - 4, z1: cz + rx + 4, inside: ell(cx, cz, rx, rz, rot), pal: p, hMin: 14, hMax: 26, seed: sd });
        this._shrub(cx + rx * 0.4 * side, cz, 17, 0.27, 0.2);
      }
      for (let i = 0; i < 8; i++) this._shrub(X(r.range(130, 1100)), 836 + r.range(-6, 10), r.range(22, 34), 0.26 + r.range(-0.02, 0.03), 0.2);
    }
    // the border along the hedge rows' north face
    this._bed({ x0: -1100, x1: AXIS_X - 110, z0: 796, z1: 826, inside: rect(-1100, AXIS_X - 110, 800, 824), pal: 'blue', types: ['spike', 'flat', 'cup'], weights: [3, 1, 1], hMin: 18, hMax: 30, seed: 46 });
    this._bed({ x0: AXIS_X + 110, x1: 1250, z0: 796, z1: 826, inside: rect(AXIS_X + 110, 1250, 800, 824), pal: 'ember', types: ['spike', 'flat', 'cup'], weights: [3, 1, 1], hMin: 18, hMax: 30, seed: 47 });
  }

  // ---- the kitchen garden: a walled plot east of the glasshouse -----------------------------------------------------------------------------
  // A Victorian walled garden has one: a low brick wall with gates, a cross of gravel paths and a well at the middle, four plots (cabbages, red cabbages
  // and lettuces, leeks, bean wigwams with a scarecrow, pumpkins, sunflowers behind marigolds), cold frames and a potting shed along the north wall.
  _instanced(geo, mat, list, far, setup) { // list of items; setup(item, i) -> [matrix, colour?]; one mesh per 600-unit cell
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (const cell of byCell(list, (t) => [t.x, t.z])) {
      const mesh = new THREE.InstancedMesh(geo, mat, cell.length);
      cell.forEach((t, i) => {
        q.setFromAxisAngle(V(0, 1, 0), t.yaw || 0);
        m4.compose(V(t.x, t.y, t.z), q, V(t.sx, t.sy, t.sz)); mesh.setMatrixAt(i, m4);
        mesh.setColorAt(i, c.setRGB(t.r, t.g, t.b));
      });
      this._reg(mesh, this.group, far, false);
    }
  }
  _wall(x0, z0, x1, z1, h = 38, t = 10) {
    const len = Math.hypot(x1 - x0, z1 - z0), ang = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = groundY(cx, cz);
    const geo = new THREE.BoxGeometry(len, h, t), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 200, uv.getY(i) * h / 200);
    const m = new THREE.Mesh(geo, this.mats.brick); m.position.set(cx, y + h / 2 - 1, cz); m.rotation.y = ang; this.group.add(m);
    if (len > 120) this.birdSpots.push([cx, y + h + 5, cz]); // (on the coping)
    const cp = new THREE.Mesh(new THREE.BoxGeometry(len + 2, 4, t + 6), this.mats.coping); cp.position.set(cx, y + h + 1, cz); cp.rotation.y = ang; this.group.add(cp);
    const n = Math.max(1, Math.round(len / 30));
    for (const yy of [10, 28]) for (let i = 0; i < n; i++) this.bounds?.cap(V(x0 + (x1 - x0) * i / n, y + yy, z0 + (z1 - z0) * i / n), V(x0 + (x1 - x0) * (i + 1) / n, y + yy, z0 + (z1 - z0) * (i + 1) / n), 7, 'garden');
  }
  _kitchen() {
    const r = this.rng, C = { x: 730, z: 5 }, HX = 240, HZ = 165, GAP = 24; // the plot's centre and half-sizes, the gates' half-width
    this._mark(C.x, C.z, 270);
    this.fireflySpots.push([C.x, C.z, 230, 36]);
    const x0 = C.x - HX, x1 = C.x + HX, z0 = C.z - HZ, z1 = C.z + HZ;
    // the wall, with a gate in the west and east sides
    this._wall(x0, z0, x1, z0); this._wall(x0, z1, x1, z1);
    for (const x of [x0, x1]) { this._wall(x, z0, x, C.z - GAP); this._wall(x, C.z + GAP, x, z1); }
    // the paths: a cross, a plaza at the middle with a well
    this._walk([[x0 - 30, C.z], [x1 + 30, C.z]], 11);
    this._walk([[C.x, z0 + 14], [C.x, z1 - 14]], 9);
    this._disc(C.x, C.z, 42);
    { // the well: a stone ring, a dark mouth, two posts and a little roof
      const y = groundY(C.x, C.z), st = [], wd = [];
      const ring = new THREE.CylinderGeometry(15, 16, 16, 12, 1, true); ring.translate(0, 8, 0); st.push(paint(ring, [0.82, 0.79, 0.72]));
      const lip = new THREE.CylinderGeometry(17, 17, 3, 12); lip.translate(0, 16.5, 0); st.push(paint(lip, [0.88, 0.85, 0.78]));
      const mouth = new THREE.CircleGeometry(14, 12); mouth.rotateX(-Math.PI / 2); mouth.translate(0, 12, 0); st.push(paint(mouth, [0.04, 0.05, 0.06]));
      for (const sx of [-1, 1]) { const p = new THREE.BoxGeometry(2.6, 34, 2.6); p.translate(sx * 15, 33, 0); wd.push(paint(p, [0.4, 0.28, 0.17])); }
      const roof = new THREE.ConeGeometry(24, 12, 4); roof.rotateY(Math.PI / 4); roof.scale(1, 1, 0.6); roof.translate(0, 56, 0); wd.push(paint(roof, [0.34, 0.24, 0.16]));
      const a = new THREE.Mesh(mergeGeometries(st), this.scenery.ext({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide }, 'stone')), b = new THREE.Mesh(mergeGeometries(wd), this.mats.wood);
      a.position.set(C.x, y - 1, C.z); b.position.set(C.x, y - 1, C.z); this.group.add(a, b);
      this.bounds?.cyl(C.x, C.z, 17, y - 2, y + 62, 'garden');
    }
    this._lamp(C.x - 56, C.z + 22); this._lamp(C.x + 56, C.z - 22); this._lamp(x0 - 22, C.z + 30); this._lamp(x1 + 22, C.z - 30);
    // the beds: soil in raised rows, four plots either side of the cross
    const soil = [], crops = { cab: [], red: [], let: [], leek: [], pump: [] }, sunflowers = [];
    const bedsAt = (qx, qz, kind, rows = 5, trim = 0) => { // qx, qz: -1 or 1 (which quarter); a plot is ~195 wide, rows 24 deep
      const bx0 = C.x + (qx < 0 ? -HX + 22 : 22), bx1 = bx0 + HX - 44 - trim, rowD = 24, bz0 = qz < 0 ? C.z - 17 - rows * (rowD + 2) : C.z + 18;
      for (let k = 0; k < rows; k++) {
        const z = bz0 + k * (rowD + 2) + rowD / 2, y = groundY((bx0 + bx1) / 2, z);
        const g = new THREE.BoxGeometry(bx1 - bx0, 3, rowD); g.translate((bx0 + bx1) / 2, y + 0.5, z); soil.push(paint(g, [0.32 + 0.05 * (k % 2), 0.22, 0.14]));
        const step = kind === 'leek' ? 8 : kind === 'let' ? 10 : 15;
        for (let x = bx0 + 8; x < bx1 - 6; x += step) {
          const px = x + r.range(-1.5, 1.5), pz = z + r.range(-3, 3), yy = groundY(px, pz);
          if (kind === 'cab') { const v = 0.8 + 0.4 * r.float(); crops.cab.push({ x: px, y: yy + 3, z: pz, sx: 6.2 * v, sy: 5 * v, sz: 6.2 * v, yaw: r.range(0, TAU), r: 0.3 + 0.1 * r.float(), g: 0.55, b: 0.3 }); }
          else if (kind === 'red') { const v = 0.8 + 0.4 * r.float(); (k % 2 ? crops.red : crops.cab).push(k % 2 ? { x: px, y: yy + 3, z: pz, sx: 5.6 * v, sy: 4.6 * v, sz: 5.6 * v, yaw: r.range(0, TAU), r: 0.62, g: 0.22, b: 0.42 } : { x: px, y: yy + 2.5, z: pz, sx: 4.4 * v, sy: 2.4 * v, sz: 4.4 * v, yaw: r.range(0, TAU), r: 0.42, g: 0.7, b: 0.28 }); }
          else if (kind === 'leek') crops.leek.push({ x: px, y: yy + 3, z: pz, sx: 1.4, sy: 1.0 + 0.25 * r.float(), sz: 1.4, yaw: r.range(0, TAU), r: 0.9, g: 0.9, b: 0.85 });
          else if (kind === 'let') crops.let.push({ x: px, y: yy + 2.5, z: pz, sx: 4.6, sy: 2.2, sz: 4.6, yaw: r.range(0, TAU), r: 0.42 + 0.3 * (k % 2), g: 0.72 - 0.25 * (k % 2), b: 0.25 + 0.1 * (k % 2) });
          else if (kind === 'pump') { if (r.float() < 0.45) crops.pump.push({ x: px, y: yy + 3, z: pz, sx: 5.5, sy: 4.4, sz: 5.5, yaw: r.range(0, TAU), r: 0.95, g: 0.45, b: 0.1 }); this._shrubTop(px + 3, pz, yy + 2, 4.5); }
        }
        this._mark(bx0, z, 4);
      }
      return [bx0, bx1, bz0, bz0 + rows * (rowD + 2)];
    };
    bedsAt(-1, -1, 'cab', 4); bedsAt(1, -1, 'red', 4, 70); bedsAt(-1, 1, 'leek', 3); bedsAt(1, 1, 'pump', 5);
    { // runner beans up wigwams in the south-west plot's far end, a scarecrow among them; sunflowers along the back of the north-east plot, marigolds in front
      const cane = [], wx = C.x - 200;
      { const g = new THREE.BoxGeometry(170, 3, 26); const sy = groundY(C.x - 143, C.z + 118); g.translate(C.x - 143, sy + 0.5, C.z + 118); soil.push(paint(g, [0.3, 0.21, 0.13])); }
      for (let k = 0; k < 3; k++) {
        const px = wx + k * 54, pz = C.z + 118, y = groundY(px, pz);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const c = new THREE.CylinderGeometry(0.5, 0.7, 62, 4); c.translate(0, 31, 0); c.rotateZ(0.2); c.rotateY(a); c.translate(Math.cos(a) * 1, 0, Math.sin(a) * 1); const g = paint(c, [0.62, 0.5, 0.3]); g.translate(px, y - 1, pz); cane.push(g); }
        for (let i = 0; i < 9; i++) { const a = r.range(0, TAU), hh = r.range(6, 52), rad = 14 * (1 - hh / 70); this._shrubTop(px + Math.cos(a) * rad, pz + Math.sin(a) * rad, y + hh, r.range(4.5, 6.5)); }
        for (let i = 0; i < 7; i++) { const a = r.range(0, TAU), hh = r.range(14, 50), rad = 14 * (1 - hh / 70) + 2; this.flowers.push({ x: px + Math.cos(a) * rad, z: pz + Math.sin(a) * rad, h: 7, type: 'cup', r: 0.92, g: 0.18, b: 0.1, yaw: a, lean: 0.1, lean2: 0.1, parent: 'main', up: y + hh }); }
      }
      this.group.add(new THREE.Mesh(mergeGeometries(cane), this.mats.wood));
      // the scarecrow
      const sx = C.x - 119, sz = C.z + 118, y = groundY(sx, sz), sc = [];
      const add = (g, rgb, tx = 0, ty = 0, tz = 0) => { g.translate(tx, ty, tz); sc.push(paint(g, rgb)); };
      add(new THREE.CylinderGeometry(1.4, 1.6, 66, 5), [0.4, 0.28, 0.17], 0, 33, 0);
      add(new THREE.BoxGeometry(46, 2.4, 2.4), [0.4, 0.28, 0.17], 0, 52, 0);
      add(new THREE.BoxGeometry(18, 24, 6), [0.35, 0.4, 0.55], 0, 44, 0);                // a blue shirt
      add(new THREE.BoxGeometry(34, 8, 4.4), [0.35, 0.4, 0.55], 0, 52, 0);               // its sleeves
      add(new THREE.SphereGeometry(6.4, 9, 7), [0.86, 0.74, 0.4], 0, 65, 0);              // a straw head
      add(new THREE.CylinderGeometry(11, 11, 1.6, 10), [0.3, 0.2, 0.1], 0, 69.5, 0);     // the hat's brim
      add(new THREE.CylinderGeometry(5.6, 6.4, 8, 10), [0.3, 0.2, 0.1], 0, 73.5, 0);     // and crown
      for (const sd of [-1, 1]) add(new THREE.CylinderGeometry(0.9, 0.3, 9, 4), [0.86, 0.74, 0.4], sd * 25, 49, 0); // straw hands
      const scM = new THREE.Mesh(mergeGeometries(sc), this.mats.wood); scM.position.set(sx, y - 1, sz); scM.rotation.y = 0.5; this.group.add(scM);
      this.bounds?.cyl(sx, sz, 14, y - 2, y + 76, 'garden');
      this.landableSpots.push({ x: sx, y: y + 80, z: sz, r: 5 });
      this.birdSpots.push([sx + 20 * Math.cos(0.5), y + 55, sz - 20 * Math.sin(0.5)]); // (on the crossbar)
      // sunflowers, tall, along the north-east plot's back; marigolds in front of them
      for (let i = 0; i < 14; i++) { const px = C.x + 30 + i * 8.2 + r.range(-2, 2), pz = z0 + 12 + r.range(-4, 4); this.flowers.push({ x: px, z: pz, h: r.range(58, 84), type: 'sun', r: 1.0, g: 0.86, b: 0.14, yaw: r.range(-0.5, 0.5) + Math.PI / 2, lean: r.range(-0.05, 0.05), lean2: r.range(0.0, 0.1), parent: 'main' }); }
      this._bed({ x0: C.x + 20, x1: C.x + 150, z0: z0 + 20, z1: z0 + 34, inside: (px, pz) => px > C.x + 24 && px < C.x + 146 && pz > z0 + 21 && pz < z0 + 33, pal: 'ember', types: ['flat', 'cup'], weights: [3, 1], hMin: 9, hMax: 16, seed: 70, gap: 7 });
    }
    // the soil, in one mesh
    this.group.add(new THREE.Mesh(mergeGeometries(soil), this.mats.wood));
    // the crops
    const cabGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (vnoise(x * 3 + 2, z * 3 + y * 2) - 0.5) * 0.35; p.setXYZ(i, x * k, Math.max(y * k, -0.2), z * k); } const n = ni(g), q = n.attributes.position, c = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) { const k = 0.5 + 0.5 * Math.min(1, Math.max(0, (q.getY(i) + 0.2) / 1.2)); c.set([k, k, k], i * 3); } n.deleteAttribute('uv'); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); n.computeVertexNormals(); return n; })();
    const leekGeo = (() => { const parts = []; const stem = new THREE.CylinderGeometry(0.35, 0.5, 9, 5); stem.translate(0, 4.5, 0); parts.push(paint(stem, [0.95, 0.95, 0.88])); for (let i = 0; i < 4; i++) { const a = i * 1.6, bl = new THREE.ConeGeometry(0.8, 8, 3); bl.translate(0, 4, 0); bl.rotateZ(0.35); bl.rotateY(a); bl.translate(0, 7, 0); parts.push(paint(bl, [0.28, 0.5, 0.3])); } return mergeGeometries(parts); })();
    const pumpGeo = (() => { const g = new THREE.SphereGeometry(1, 10, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.07 * Math.cos(a * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } const n = ni(g); n.deleteAttribute('uv'); n.computeVertexNormals(); const c = new Float32Array(n.attributes.position.count * 3).fill(1); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); return n; })();
    this._instanced(cabGeo, this.mats.shrub, [...crops.cab, ...crops.red, ...crops.let], 700);
    this._instanced(leekGeo, this.mats.shrub, crops.leek, 600);
    this._instanced(pumpGeo, this.mats.wood, crops.pump, 700);
    this._cabin(C, z0, x1);
  }
  // cold frames (a low box with a sloping glass lid) and the potting shed, along the north wall
  _cabin(C, z0, x1) {
    const wood = [], lids = [], lett = [];
    const box = (w, h, d, x, y, z, rgb, to = wood, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); to.push(paint(g, rgb)); };
    // three cold frames, west half of the north wall
    for (let i = 0; i < 3; i++) {
      const fx = C.x - 200 + i * 66, fz = z0 + 26, y = groundY(fx, fz);
      for (const [w, h, d, x, yy, z] of [[56, 14, 2, 0, 7, 12], [56, 24, 2, 0, 12, -12], [2, 19, 24, -28, 9.5, 0], [2, 19, 24, 28, 9.5, 0]]) { const g = new THREE.BoxGeometry(w, h, d); g.translate(fx + x, y + yy, fz + z); wood.push(paint(g, [0.55, 0.44, 0.3])); }
      const lid = new THREE.BoxGeometry(56, 1, 26); lid.rotateX(0.4); lid.translate(fx, y + 19, fz); lids.push(lid);
      for (let k = 0; k < 8; k++) lett.push({ x: fx - 21 + (k % 4) * 14, y: y + 2, z: fz - 3 + Math.floor(k / 4) * 9, sx: 3, sy: 1.6, sz: 3, yaw: k, r: 0.4, g: 0.7, b: 0.28 });
    }
    this.group.add(new THREE.Mesh(mergeGeometries(wood), this.mats.wood), new THREE.Mesh(mergeGeometries(lids), this.mats.glass));
    // the potting shed in the north-east corner
    const sx = x1 - 44, sz = z0 + 34, y = groundY(sx, sz), shed = [], roof = [];
    box(56, 40, 44, 0, 20, 0, [0.5, 0.4, 0.27], shed);
    box(14, 26, 1.4, -10, 14, 22.4, [0.3, 0.2, 0.12], shed);       // the door (facing the paths)
    box(14, 12, 1.4, 14, 24, 22.4, [0.6, 0.78, 0.82], shed);       // a window
    const tri = new THREE.Shape(); tri.moveTo(-34, 0); tri.lineTo(34, 0); tri.lineTo(0, 18); tri.closePath();
    const gable = new THREE.ExtrudeGeometry(tri, { depth: 52, bevelEnabled: false }); gable.translate(0, 39, -26); roof.push(paint(gable, [0.26, 0.2, 0.2]));
    const barrel = new THREE.CylinderGeometry(6, 7, 18, 10); barrel.translate(40, 9, 8); shed.push(paint(barrel, [0.28, 0.26, 0.3]));
    const sm = new THREE.Mesh(mergeGeometries(shed), this.mats.wood), rm = new THREE.Mesh(mergeGeometries(roof), this.mats.wood);
    sm.position.set(sx, y - 1, sz); rm.position.set(sx, y - 1, sz); this.group.add(sm, rm);
    this.bounds?.cyl(sx, sz, 36, y - 2, y + 62, 'garden');
    this.landableSpots.push({ x: sx, y: y + 60, z: sz, r: 5 });
    this._instanced(shrubGeo, this.mats.shrub, lett, 600);
  }

  // ---- drifts of wildflowers across the far lawns -----------------------------------------------------------------------------------------
  // Great ragged patches of colour (poppies, cornflowers, daisies, lupins...) laid over the open ground between the groves and the walls: from the air they are the
  // far lawns' colour, up close a meadow in bloom. Each is an ellipse with a noisy edge; not on the avenue, the house's apron, the pool, the temple, or what is already
  // planted; kept apart from one another.
  _drifts() {
    const r = this.rng, pals = ['sun', 'blue', 'blush', 'violet', 'ember'], cells = [];
    const want = this.low ? 22 : 56;
    const bad = (x, z) => {
      if (this._taken(x, z)) return true;
      if (Math.abs(x - AXIS_X) < 300) return true;                       // the avenue and its verges
      if (x > -460 && x < 520 && z > -1050 && z < 400) return true;       // the house and its apron
      if (Math.hypot((x - POND.x) / (POND.rx * 2.2), (z - POND.z) / (POND.rz * 1.5)) < 1) return true; // the pool and its shore
      if (Math.hypot(x - AXIS_X, z + 2440) < 360) return true;            // the temple
      if (x < GARDEN.x0 + 230 || x > GARDEN.x1 - 230 || z < GARDEN.z1 + 230 || z > GARDEN.z0 - 230) return true; // (the walls' own borders)
      if (z > 600 && z < 880) return true;                                // the hedge rows' beds
      return false;
    };
    for (let a = 0; cells.length < want && a < want * 40; a++) {
      const cx = r.range(GARDEN.x0 + 200, GARDEN.x1 - 200), cz = r.range(GARDEN.z1 + 200, GARDEN.z0 - 200);
      const rx = r.range(55, 125), rz = r.range(30, 72), rot = r.range(0, Math.PI);
      if (bad(cx, cz) || bad(cx + rx * 0.7, cz) || bad(cx - rx * 0.7, cz) || bad(cx, cz + rz * 0.7) || bad(cx, cz - rz * 0.7)) continue;
      if (cells.some((c) => Math.hypot(c.cx - cx, c.cz - cz) < 150 + (c.rx + rx) * 0.5)) continue;
      cells.push({ cx, cz, rx, rz, rot });
    }
    cells.forEach((c, i) => {
      const co = Math.cos(c.rot), si = Math.sin(c.rot), pal = pals[i % pals.length], seed = 120 + i;
      const R = Math.max(c.rx, c.rz) * 1.3;
      const inside = (x, z) => {
        const dx = x - c.cx, dz = z - c.cz, u = (dx * co + dz * si) / c.rx, v = (-dx * si + dz * co) / c.rz;
        return u * u + v * v < 0.8 + 0.5 * vnoise(x * 0.05 + seed, z * 0.05); // (a ragged edge)
      };
      this._bed({ x0: c.cx - R, x1: c.cx + R, z0: c.cz - R, z1: c.cz + R, inside, pal, types: ['flat', 'cup', 'spike'], weights: [3, 3, 1], hMin: 12, hMax: 24, seed, gap: 8.4, keep: 0.9 });
      this._mark(c.cx, c.cz, Math.max(c.rx, c.rz));
      this.fireflySpots.push([c.cx, c.cz, Math.max(c.rx, c.rz), 5]);
    });
    this.driftCount = cells.length; this.driftCells = cells;
  }

  // ---- the walls' borders: a row of shrubs along the inside of the wall, drifts of flowers in front of it, and a tree here and there ----------------
  _edges() {
    const r = this.rng, G = GARDEN, trees = [];
    const sides = [ // [from, to, the way in]
      [[G.x0, G.z0], [G.x1, G.z0], [0, -1], 'n'], [[G.x0, G.z1], [G.x1, G.z1], [0, 1], 's'],
      [[G.x0, G.z1], [G.x0, G.z0], [1, 0], 'w'], [[G.x1, G.z1], [G.x1, G.z0], [-1, 0], 'e'],
    ];
    const pals = ['sun', 'blush', 'blue', 'violet', 'ember'];
    let k = 0;
    for (const [a, b, [nx, nz], tag] of sides) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / len, tz = (b[1] - a[1]) / len;
      const open = (x) => (tag === 'n' || tag === 's') && Math.abs(x - AXIS_X) < 180; // (the gate and the far gate)
      for (let d = 120; d < len - 120; d += 50 + r.range(-6, 10)) {
        const x = a[0] + tx * d, z = a[1] + tz * d; if (open(x)) continue;
        const inset = 62 + r.range(-6, 10), sz = r.range(24, 38);
        this._shrub(x + nx * inset, z + nz * inset, sz, 0.25 + r.range(-0.02, 0.05), 0.19 + r.range(0, 0.06));
      }
      for (let d = 220; d < len - 220; d += 360 + r.range(-40, 60)) { // a drift of flowers in front of the shrubs
        const x = a[0] + tx * d, z = a[1] + tz * d; if (open(x) || open(x + tx * 90)) continue;
        const w = 62, l = 100, c = [x + nx * 112, z + nz * 112];
        const xa = Math.min(c[0] - Math.abs(tx) * l / 2 - Math.abs(nx) * w / 2, c[0] + Math.abs(tx) * l / 2 + Math.abs(nx) * w / 2), xb = Math.max(c[0] - Math.abs(tx) * l / 2 - Math.abs(nx) * w / 2, c[0] + Math.abs(tx) * l / 2 + Math.abs(nx) * w / 2);
        const za = Math.min(c[1] - Math.abs(tz) * l / 2 - Math.abs(nz) * w / 2, c[1] + Math.abs(tz) * l / 2 + Math.abs(nz) * w / 2), zb = Math.max(c[1] - Math.abs(tz) * l / 2 - Math.abs(nz) * w / 2, c[1] + Math.abs(tz) * l / 2 + Math.abs(nz) * w / 2);
        const sx = (xb - xa) / 2, sz = (zb - za) / 2, mx = (xa + xb) / 2, mz = (za + zb) / 2;
        this._bed({ x0: xa, x1: xb, z0: za, z1: zb, inside: (px, pz) => ((px - mx) / sx) ** 2 + ((pz - mz) / sz) ** 2 < 1, pal: pals[k++ % pals.length], types: ['spike', 'cup', 'flat'], weights: [2, 2, 2], hMin: 15, hMax: 28, seed: 60 + k });
      }
      for (let d = 300; d < len - 300; d += 520 + r.range(-60, 100)) {
        const x = a[0] + tx * d, z = a[1] + tz * d; if (open(x) || Math.abs(x - AXIS_X) < 400 && (tag === 'n' || tag === 's')) continue;
        const u = r.float();
        trees.push([x + nx * 215, z + nz * 215, r.range(115, 150), u < 0.7 ? 'green' : u < 0.82 ? 'gold' : u < 0.92 ? 'red' : 'blossom']);
      }
    }
    this._trees(trees.filter(([x, z]) => Math.hypot((x - POND.x) / (POND.rx * 1.5), (z - POND.z) / (POND.rz * 1.4)) > 1));
  }

  // ---- groves on the far lawns, each with a drift of wildflowers round it -------------------------------------------------------------------
  _grove(cx, cz, rad, n, pal, seed) {
    const r = this.rng, out = [];
    n = Math.max(3, Math.round(n * (this.low ? 0.55 : 1)));
    for (let a = 0; out.length < n && a < n * 30; a++) {
      const t = r.range(0, TAU), d = rad * Math.sqrt(r.float());
      const x = cx + Math.cos(t) * d, z = cz + Math.sin(t) * d * 0.8, s = r.range(100, 150) * (1.1 - 0.35 * d / rad);
      if (out.some(([ox, oz, os]) => Math.hypot(ox - x, oz - z) < (os + s) * 0.4)) continue;
      if (this._taken(x, z)) continue;
      const u = r.float();
      out.push([x, z, s, u < 0.7 ? 'green' : u < 0.8 ? 'gold' : u < 0.88 ? 'red' : 'blossom']);
    }
    for (let i = 0; i < Math.round(n * 0.7); i++) { const t = r.range(0, TAU), d = rad * r.range(0.8, 1.15); const x = cx + Math.cos(t) * d, z = cz + Math.sin(t) * d * 0.8; if (!this._taken(x, z)) this._shrub(x, z, r.range(18, 28), 0.26 + r.range(-0.02, 0.04), 0.2); }
    // wildflowers round it (kept off what is planted: the beds and walks have marked their ground)
    const R = rad * 1.7;
    this._bed({ x0: cx - R, x1: cx + R, z0: cz - R, z1: cz + R, inside: (x, z) => { const q = Math.hypot((x - cx) / R, (z - cz) / (R * 0.8)); return q > 0.5 && q < 1 && !this._taken(x, z) && !out.some(([ox, oz, os]) => Math.hypot(ox - x, oz - z) < os * 0.45); }, pal, types: ['flat', 'cup', 'spike'], weights: [3, 2, 1], hMin: 13, hMax: 24, seed, gap: 10, keep: 0.8 });
    return out;
  }
  _groves() {
    const list = [];
    const spots = [ // [x, z, radius, trees]
      [-1180, 1500, 170, 10], [1330, 1500, 170, 10], [-920, 1250, 140, 8], [1060, 1250, 140, 8], [330, 1180, 90, 5], [-190, 1180, 90, 5],
      [-1280, 520, 150, 9], [-1300, -820, 160, 9], [-1120, -1500, 160, 9], [-1250, -2150, 170, 10], [-640, -2000, 130, 8],
      [1300, 180, 160, 9], [1380, -480, 160, 9], [1250, -1150, 160, 9], [1320, -1800, 170, 10], [800, -2150, 140, 8], [820, -1700, 120, 7], [-700, -1500, 120, 7],
    ];
    const pals = ['sun', 'blue', 'blush', 'violet', 'ember'];
    spots.forEach(([x, z, rad, n], i) => { if (this._taken(x, z)) return; list.push(...this._grove(x, z, rad, n, pals[i % pals.length], 80 + i)); this.fireflySpots.push([x, z, rad * 1.5, 14]); });
    this._trees(list);
  }

  // ---- fewer, fuller draw calls ----------------------------------------------------------------------------------------------------------
  // What the garden costs the CPU is mostly how many things three has to look at and draw each frame, and above all how many times it has to change material (each
  // change re-uploads the material's uniforms, the point-light arrays among them): not how many triangles there are. So once everything is built:
  //  1. identical materials become one material (the garden asked for a fresh one at nearly every call);
  //  2. instanced chunks that share a geometry and a material are joined into one mesh per 1,200-unit cell (their instances in a shuffled order, so that the
  //     governor's thinning, which keeps the first k, takes an even share of every place);
  //  3. the static meshes (walks, rings, plazas, sundials, the bridge, the walls) are baked into one mesh per material per cell.
  // Out here the sun's shadow map is spread round the bee (explore.js widens it once the camera is past the glass), so what stands in the garden throws a
  // real shadow and the lawns and walks take it: a hedge's across the gravel, a lamp post's down the grass, the wall's along its border. Without them
  // everything looks set down on a green floor. The crowns cast none (theirs are the soft discs outside.js lays, at any distance), nor do the flowers and
  // the grass (finer than the map's texels), nor the walks themselves. Not on the low tier, whose map stays small.
  _sunShadows() {
    if (this.low) return;
    const lit = (o) => o.isMesh && o.material && !Array.isArray(o.material) && o.material.isMeshLambertMaterial && !o.material.transparent;
    const solid = (o) => { const d = o.material.defines || {}; return !('CG_SWAY' in d) && !('CG_CANOPY' in d) && !o.material.polygonOffset; };
    for (const g of [this.group, this.outside.group, this.scenery.group]) g.traverse((o) => {
      if (!lit(o)) return;
      o.receiveShadow = true;
      if (solid(o) && g !== this.scenery.group) o.castShadow = true;
    });
  }
  _finish() {
    const SZ = 1200, cellOf = (x, z) => Math.floor(x / SZ) * 4096 + Math.floor(z / SZ);
    const canon = new Map();
    const sig = (m) => [m.type, m.customProgramCacheKey ? m.customProgramCacheKey() : '', m.color ? m.color.getHex() : '', m.emissive ? m.emissive.getHex() : '', m.vertexColors, m.side, m.transparent, m.opacity, m.depthWrite, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.map ? m.map.uuid : '', m.defines ? Object.keys(m.defines).join() : ''].join('|');
    this.group.traverse((o) => {
      const m = o.material;
      if (!m || m.isShaderMaterial || Array.isArray(m)) return;
      const k = sig(m), c = canon.get(k);
      if (c) o.material = c; else canon.set(k, m);
    });
    // 2. the instanced chunks
    const rng = new RNG('gs-finish'), groups = new Map();
    for (const c of this.chunks) {
      const m = c.mesh;
      if (!m.isInstancedMesh || !m.parent) continue;
      const bs = m.boundingSphere, k = [m.parent.uuid, m.geometry.uuid, m.material.id, c.far, c.thin, cellOf(bs.center.x, bs.center.z)].join('|');
      (groups.get(k) || groups.set(k, []).get(k)).push(c);
    }
    const chunks = [];
    for (const list of groups.values()) {
      if (list.length === 1) { chunks.push(list[0]); continue; }
      const total = list.reduce((a, c) => a + c.mesh.count, 0), first = list[0].mesh, parent = first.parent;
      const dst = new THREE.InstancedMesh(first.geometry, first.material, total);
      const withColor = list.some((c) => c.mesh.instanceColor);
      const tm = new Float32Array(total * 16), tc = new Float32Array(total * 3).fill(1);
      let off = 0;
      for (const c of list) {
        const src = c.mesh, n = src.count;
        tm.set(src.instanceMatrix.array.subarray(0, n * 16), off * 16);
        if (src.instanceColor) tc.set(src.instanceColor.array.subarray(0, n * 3), off * 3);
        off += n;
      }
      const perm = Array.from({ length: total }, (_, i) => i);
      for (let i = total - 1; i > 0; i--) { const j = Math.floor(rng.float() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
      const dm = dst.instanceMatrix.array, dc = withColor ? (dst.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(total * 3).fill(1), 3)).array : null;
      for (let d = 0; d < total; d++) {
        const p = perm[d];
        for (let q = 0; q < 16; q++) dm[d * 16 + q] = tm[p * 16 + q];
        if (dc) { dc[d * 3] = tc[p * 3]; dc[d * 3 + 1] = tc[p * 3 + 1]; dc[d * 3 + 2] = tc[p * 3 + 2]; }
      }
      dst.instanceMatrix.needsUpdate = true;
      dst.computeBoundingSphere();
      dst.frustumCulled = true;
      parent.add(dst);
      for (const c of list) { c.mesh.parent?.remove(c.mesh); c.mesh.dispose(); }
      chunks.push({ mesh: dst, far: list[0].far, n: total, thin: list[0].thin });
    }
    this.chunks = chunks;
    // 3. the static meshes
    const bake = (o, mat) => {
      o.updateMatrix();
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
      g.applyMatrix4(o.matrix);
      for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'color' && name !== 'uv') g.deleteAttribute(name);
      const n = g.attributes.position.count;
      if (!g.attributes.normal) g.computeVertexNormals();
      if (mat.vertexColors) { if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); } else g.deleteAttribute('color');
      if (mat.map) { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); } else g.deleteAttribute('uv');
      return g;
    };
    for (const parent of [this.group, this.poolside]) {
      const batches = new Map();
      for (const o of [...parent.children]) {
        if (!o.isMesh || o.isInstancedMesh || !o.material || o.material.isShaderMaterial || Array.isArray(o.material) || o.name === 'stream') continue;
        const g = bake(o, o.material);
        g.computeBoundingBox();
        const c = g.boundingBox.getCenter(V()), k = [o.material.id, Math.floor(c.x / 2400) * 4096 + Math.floor(c.z / 2400)].join('|');
        let b = batches.get(k);
        if (!b) batches.set(k, (b = { mat: o.material, geos: [], src: [] }));
        b.geos.push(g); b.src.push(o);
      }
      for (const b of batches.values()) {
        if (b.geos.length < 2) { b.geos.forEach((g) => g.dispose()); continue; }
        const merged = new THREE.Mesh(mergeGeometries(b.geos), b.mat);
        merged.frustumCulled = true;
        parent.add(merged);
        for (const o of b.src) { parent.remove(o); o.geometry.dispose(); }
        b.geos.forEach((g) => g.dispose());
      }
    }
  }

  // ---- per frame ----------------------------------------------------------------------------------------------------------------------
  update(dusk, pixelRatio = 1, cam = null) {
    this.dusk = dusk;
    const t = performance.now() * 0.001;
    for (const sp of this.spinners) sp.mesh.rotation.y = t * sp.speed;
    this.streamU.uT.value = t; this.streamU.uSunL.value.copy(SUN_DIR).negate();
    if (this.glow) { this.glow.uniforms.uOpacity.value = 1.5 * dusk * dusk; this.glow.uniforms.uPix.value = pixelRatio; this.glow.visible = dusk > 0.02; }
    if (cam) for (const c of this.chunks) {
      const bs = c.mesh.boundingSphere;
      if (!bs) { c.mesh.visible = true; continue; }
      c.mesh.visible = Math.hypot(bs.center.x - cam.x, bs.center.z - cam.z) - bs.radius < c.far;
    }
  }
  // the governor's switch: the flowers and the meadow thin out, and more from level 3
  setLevel(level) {
    const k = [1, 1, 0.55, 0.25][Math.max(0, Math.min(3, level))];
    for (const c of this.chunks) if (c.thin && c.n) c.mesh.count = Math.max(1, Math.round(c.n * k));
  }
}
