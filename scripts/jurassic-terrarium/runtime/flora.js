// Mesozoic planting: tree ferns and cycads where Weatherglass grew broadleaf trees, fern carpets over the
// meadows and horsetails along the water. Plants are built like Weatherglass's own trees (floragen.js:
// textured frond cards with alpha-to-coverage edges), instanced, and bent about their roots by
// Weatherglass's wind field (windAt) plus a per-plant spring when an animal pushes through.
import { groundY } from './soil.js';
import {
  Group, Mesh, InstancedMesh, MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, Matrix4, Quaternion, Vector3,
  Vector4, Vector2, Color, DoubleSide, InstancedBufferAttribute, DynamicDrawUsage, DataTexture, RGBAFormat, UnsignedByteType, LinearFilter,
} from 'three';
import { barkDepth, barkSurface } from './bark.js';
import { underFall } from './channels.js';
import { pathAt } from './paths.js';
import { ShaderChunk } from 'three';

// three's light loop with light through the leaves added: for every light, the part that comes through a
// thin leaf from behind (seen against the light, and onto the face turned away from it), using the
// light's colour after its shadow
const NO_TRANS = /[?&]trans=0/.test(location.search);
const RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
const TRANS_BEGIN = 'vec3 jtTrans = vec3(0.0);\n' + ShaderChunk.lights_fragment_begin.split(RE).join(RE + `
		jtTrans += directLight.color * (pow(saturate(dot(geometryViewDir, -directLight.direction)), 4.0) * 0.9 + saturate(dot(-geometryNormal, directLight.direction)) * 0.35);`);
import { fords } from './nav.js';
import { frondAtlas, plantGeometry, vineGeometry, BASE_H } from './floragen.js';

const UP = new Vector3(0, 1, 0);
const _top = new Vector3();

// Three converts hexadecimal swatches from sRGB on construction.
const JUNGLE = {
  grass: new Color(0x325427),
  dry: new Color(0x6a652f),
  foliage: new Color(0x284c29),
  foliage2: new Color(0x485e2a),
};

export class Flora {
  constructor(ctx, S, rand) {
    this.headClear = { value: new Vector4(0, 0, 0, 0) };
    this.viewClear = { value: new Vector4(0, 0, 0, 0) };
    this.ctx = ctx;
    this.S = S; // metres -> units
    this.rand = rand;
    this.group = new Group();
    this.group.name = 'jurassic-flora';
    this.uniforms = {
      uFTime: { value: 0 },
      uFWind: { value: 0.2 },
      uTint: { value: new Color(1, 1, 1) },
      uFWindDir: { value: new Vector2(0.94, 0.34) },
      // a roar close by: plants within the radius shiver (x, z, radius, strength 0..1)
      uShiver: { value: new Vector4(0, 0, 0, 0) },
      // bodies among the trees, for the branches to part round: (x, y, z, radius) and (vx, vz, speed, 0)
      uBPush: { value: Array.from({ length: Flora.BRANCH_PUSHERS }, () => new Vector4()) },
      uBodyTex: { value: null },
      uBPushV: { value: Array.from({ length: Flora.BRANCH_PUSHERS }, () => new Vector4()) },
    };
    this.obstacles = []; // {x, z, r} trunks for the dinosaurs' route finder
    this.placements = {};
    this.plan();
    this.meadows();
    for (const group of Object.values(this.placements))
      for (const p of group) p.y = groundY(ctx, p.x, p.z);
    // trunks, for the animals' bodies to keep off: the stem's radius at the foot and the height where the
    // crown begins (above it only fronds and branches, which part)
    const RAD = { treefern: 0.035, cycad: 0.085, araucaria: 0.05, redwood: 0.05, ginkgo: 0.04 };
    const CROWN = { treefern: 0.75, cycad: 0.25, araucaria: 0.35, redwood: 0.2, ginkgo: 0.4 };
    // how high the trunk is solid: a conifer's runs up through its crown to near the top (the browse trees'
    // too: a Brachiosaurus feeds from the side of one, its head in the foliage beside the trunk, not
    // through it; main.js nearTree)
    const SOLID = { araucaria: 0.9, redwood: 0.9 };
    this.trunks = [];
    for (const [kind, list] of Object.entries(this.placements)) {
      if (!RAD[kind]) continue;
      for (const p of list) {
        const H = p.wantTop || p.scale * BASE_H[kind];
        this.trunks.push({ x: p.x, z: p.z, r: RAD[kind] * H, y0: p.y, crownY: p.y + (SOLID[kind] ?? CROWN[kind]) * H, leafY: p.y + CROWN[kind] * H, top: p.y + H, kind });
      }
    }
    // each conifer stand is closed as a whole to the route finder (animals go round a grove, not between
    // its trees): a disc over its trees, ignored by the body guard (crownY below everything)
    for (const c of this.stands || []) {
      if (c.trees.length < 2) continue;
      const cx = c.trees.reduce((s, t) => s + t.x, 0) / c.trees.length, cz = c.trees.reduce((s, t) => s + t.z, 0) / c.trees.length;
      const r = Math.max(...c.trees.map((t) => Math.hypot(t.x - cx, t.z - cz))) + 0.06;
      this.trunks.push({ x: cx, z: cz, r, y0: -9, crownY: -9, kind: 'stand' });
    }
  }

  // Keep open approaches on either side of the lake. The high forest
  // stays behind these clearings. Along the near rim, short fern banks
  // leave a sightline over the leaves to the resident animals. Shape
  // the existing layout without rerolling the rest of the landscape.
  meadows() {
    const P = this.placements;
    const opening = (x, z) => {
      const u = x + z * 0.116;
      const west = Math.hypot((u + 5.87) / 2.48, (z - 2.53) / 1.42);
      const east = Math.hypot((u - 6.68) / 1.99, (z - 1.55) / 1.83);
      return Math.min(west, east);
    };
    const clear = new Set();
    for (const kind of ['treefern', 'cycad', 'araucaria', 'ginkgo', 'redwood']) {
      P[kind] = P[kind].filter((p) => {
        const k = opening(p.x, p.z);
        if (k > 1.07) return true;
        if (k > 0.91 && !p.wantTop) {
          p.scale *= 0.43 + (0.51 * (k - 0.91)) / 0.16;
          return true;
        }
        clear.add(p.x + ',' + p.z);
        return false;
      });
    }
    this.obstacles = this.obstacles.filter((p) => !clear.has(p.x + ',' + p.z));
    for (const stand of this.stands || []) stand.trees = stand.trees.filter((p) => !clear.has(p.x + ',' + p.z));
    for (const kind of ['fern', 'fernlet', 'redplant']) {
      for (const p of P[kind]) {
        // The worn slopes extend towards the glass. Broken edges
        // keep little islands of full-height green between the trails.
        const { x, z } = p;
        const verge = Math.sin(4.6 * x + 2.7 * z) * 0.073 + Math.cos(8 * z - x) * 0.057;
        const west = Math.hypot((x + 6.12 + z * 0.18) / 2.76, (z - 2.24) / 2.03);
        const east = Math.hypot((x - 5.76 - z * 0.15) / 2.67, (z - 1.44) / 2.15);
        const r = Math.min(west, east, opening(x, z)) + verge;
        if (r > 1.2) continue;
        const t = Math.max(0, Math.min(1, (r - 0.58) / 0.62));
        const low = kind === 'fern' ? 0.32 : 0.54;
        p.scale *= low + (1 - low) * t * t * (3 - 2 * t);
      }
    }
  }

  // ---------------------------------------------------------------- where things grow
  plan() {
    const { ctx, rand } = this;
    const T = ctx.terrain;
    const sh = T.shape;
    const box = ctx.box;
    const cabin = sh.CABIN;
    const P = (this.placements = { treefern: [], cycad: [], fern: [], horsetail: [], fernlet: [], redplant: [], araucaria: [], ginkgo: [], redwood: [] });
    const taken = [];
    // the view into the cave stays open: nothing tall grows in the strip in front of its mouth
    const dn = window.__jtDen;
    const denFront = (x, z) => dn && Math.abs(x - dn.x) < 1.3 && z > dn.z && z < dn.z + dn.hz * 2.6;
    // trees keep well back from the footpaths, which double as the big animals' corridors
    const nearFord = (x, z) => fords(T).some((f) => Math.hypot(f.x - x, f.z - z) < (f.trail ? 0.9 : 1.3));
    const free = (x, z, r) => !(r >= 0.1 && (denFront(x, z) || nearFord(x, z))) && !pathAt(x, z, r >= 0.1 ? r + 0.35 : r) && taken.every((t) => Math.hypot(t.x - x, t.z - z) > t.r + r);
    const inBox = (x, z, m) => Math.abs(x) < box.halfW - m && Math.abs(z) < box.halfD - m;
    const denAt = window.__jtDenAt || (() => false);
    const nearCabin = (x, z, r) =>
      (cabin && Math.hypot(x - cabin.x, z - cabin.z) < (cabin.padRadius || 0.75) + r) || denAt(x, z, r) || pathAt(x, z, r);
    const water = (x, z) => Math.max(T.lakeMask(x, z), T.riverMask(x, z));
    const add = (kind, x, z, scale, r, block) => {
      P[kind].push({ x, z, y: T.height(x, z), scale, rot: rand() * Math.PI * 2, v: Math.floor(rand() * 8) });
      taken.push({ x, z, r });
      if (block) this.obstacles.push({ x, z, r: block });
    };
    const groveAt = (cx, cz, n, spread) => {
      for (let i = 0; i < n * 6 && n > 0; i++) {
        const a = rand() * Math.PI * 2, d = spread * Math.sqrt(rand());
        const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
        if (!inBox(x, z, 0.35) || nearCabin(x, z, 0.3) || water(x, z) > 0.2 || T.slope(x, z) > 0.45) continue;
        const kind = rand() < 0.6 ? 'treefern' : 'cycad';
        const r = kind === 'treefern' ? 0.18 : 0.12;
        if (!free(x, z, r)) continue;
        add(kind, x, z, (kind === 'treefern' ? 0.75 : 1.0) + rand() * 0.5, r, kind === 'treefern' ? 0.05 : 0.04);
        n--;
      }
    };
    // tall tree ferns standing over the jungle like the palms in a diorama, around the edges and up the
    // foothills where they frame the scene
    const heroes = [[-7.6, 1.6], [-6.8, -1.6], [-5.2, -2.6], [-3.3, 0.9], [-1.6, -1.9], [2.4, -1.5], [3.4, 1.0],
      [7.5, -2.4], [8.0, 0.4], [7.0, 2.6], [-8.0, -0.3], [0.9, 2.9]];
    for (const [hx, hz] of heroes) {
      for (let t = 0; t < 12; t++) {
        const x = hx + (rand() - 0.5) * 0.6, z = hz + (rand() - 0.5) * 0.6;
        if (!inBox(x, z, 0.4) || nearCabin(x, z, 0.3) || water(x, z) > 0.15 || T.slope(x, z) > 0.6 || !free(x, z, 0.22)) continue;
        add('treefern', x, z, 1.45 + rand() * 0.55, 0.22, 0.06);
        break;
      }
    }
    // browse trees: tall monkey puzzles on open, gentle ground, their crowns at the height a Brachiosaurus
    // feeds (scaled to fit when the mesh loads), placed so it can stand beside them inside the glass
    const browse = [];
    // Keep a sunlit gap in the canopy over the central waterfall ford.
    // Mature feeding trees frame the crossing. Young conifers below them
    // leave room over the channel for a long neck and low flying birds.
    const clearing = (x,z) => Math.hypot((x+.12)/2.08,(z+.22)/2.47);
    for (let tries = 0; tries < 4000 && browse.length < 5; tries++) {
      const x = (rand() * 2 - 1) * 7.2, z = (rand() * 2 - 1) * 2.4;
      const h = T.height(x, z);
      if (h < 0.05 || h > 0.9 || T.slope(x, z) > 0.14 || water(x, z) > 0.05 || nearCabin(x, z, 0.6)) continue;
      if (clearing(x,z) < 1 || !free(x, z, 0.35) || browse.some((b) => Math.hypot(b.x - x, b.z - z) < 2.2)) continue;
      // open ground around it for the browser to stand on
      let open = 0;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, sx = x + Math.cos(a) * 1.7, sz = z + Math.sin(a) * 1.7;
        if (Math.abs(sx) < 6.7 && Math.abs(sz) < 1.75 && T.slope(sx, sz) < 0.2 && water(sx, sz) < 0.1) open++;
      }
      if (open < 2) continue;
      browse.push({ x, z });
      // a tall monkey-puzzle conifer: what a Brachiosaurus actually browsed
      add('araucaria', x, z, 1.6, 0.25, 0.06);
      P.araucaria[P.araucaria.length - 1].wantTop = 2.35; // crown top this far above its foot
    }
    // Jurassic conifers and ginkgos among the tree ferns: monkey puzzles at the back and on the
    // foothills, ginkgos at the meadow edges
    const tall = (kind, n, zRange, scale) => {
      for (let tries = 0; tries < 3000 && n > 0; tries++) {
        const x = (rand() * 2 - 1) * 7.6, z = zRange[0] + rand() * (zRange[1] - zRange[0]);
        const h = T.height(x, z);
        if (h < 0.05 || T.slope(x, z) > 0.4 || water(x, z) > 0.05 || nearCabin(x, z, 0.6) || !free(x, z, 0.4)) continue;
        add(kind, x, z, scale[0] + rand() * (scale[1] - scale[0]), 0.4, 0.06);
        n--;
      }
    };
    tall('araucaria', 6, [-3.4, -0.6], [1.1, 1.8]);
    tall('ginkgo', 5, [-1.6, 2.6], [1.0, 1.5]);
    // conifer stands, as in the reference's receding forest: close groups of monkey puzzles and
    // redwood-type conifers at the back of the meadows and climbing the foothills
    {
      const tier = ctx.quality?.tier ?? 1, centres = [];
      for (let t = 0; t < 6000 && centres.length < (tier === 0 ? 5 : 9); t++) {
        const x = (rand() * 2 - 1) * (box.halfW - 0.8), z = -box.halfD + 0.5 + rand() * (box.halfD + 0.2);
        const h = T.height(x, z);
        if (h < 0.1 || h > 1.7 || T.slope(x, z) > 0.45 || water(x, z) > 0.05 || nearCabin(x, z, 0.8)) continue;
        if (centres.some((c) => Math.hypot(c.x - x, c.z - z) < 1.7)) continue;
        // groves stand at the back or up on the foothills, never across the meadows the animals cross,
        // the stream's fords or the footpaths
        if (z > -1.3 && h < 0.7) continue;
        if (fords(T).some((f) => Math.hypot(f.x - x, f.z - z) < 1.4) || pathAt(x, z, 0.9)) continue;
        centres.push({ x, z });
      }
      for (const c of centres) {
        c.trees = [];
        let n = (tier === 0 ? 3 : 5) + Math.floor(rand() * 3);
        for (let t = 0; t < 120 && n > 0; t++) {
          const a = rand() * Math.PI * 2, d = 0.75 * Math.sqrt(rand()), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
          const h = T.height(x, z);
          if (h < 0.05 || h > 1.9 || T.slope(x, z) > 0.5 || water(x, z) > 0.05 || nearCabin(x, z, 0.4) || !inBox(x, z, 0.35) || !free(x, z, 0.15)) continue;
          const kind = rand() < 0.6 ? 'redwood' : 'araucaria';
          add(kind, x, z, kind === 'redwood' ? 0.75 + rand() * 0.75 : 0.7 + rand() * 0.6, 0.15, 0.05);
          c.trees.push({ x, z });
          n--;
        }
      }
      this.stands = centres;
    }
    for(const kind of ['araucaria','redwood','ginkgo','treefern']){
      for(const p of P[kind]){
        if(p.wantTop)continue;
        const t=Math.min(1,Math.max(0,(clearing(p.x,p.z)-.68)/.49));
        const cap=Math.max(.43,1.54-p.y+.029*p.v);
        p.scale += (Math.min(p.scale,cap/BASE_H[kind])-p.scale)*(1-t*t*(3-2*t));
      }
    }
    // where Weatherglass's hero trees stood, and a few groves
    groveAt(-3.95, 0.25, 4, 0.6);
    groveAt(-3.75, 2.4, 3, 0.45);
    groveAt(3.3, 0.35, 3, 0.5);
    groveAt(-4.95, 1.5, 3, 0.4);
    // scattered tree ferns and cycads by the terrain's tree suitability
    let tries = 0;
    let want = 34;
    while (want > 0 && tries++ < 12000) {
      const x = (rand() * 2 - 1) * (box.halfW - 0.4), z = (rand() * 2 - 1) * (box.halfD - 0.4);
      // meadow edges and the lower mountain slopes, like the palms climbing the peaks in a jungle diorama
      const s = Math.max(sh.suitability(x, z, 'tree'), 0.7 * sh.suitability(x, z, 'pine'));
      if (rand() > s * 1.6 || water(x, z) > 0.15 || nearCabin(x, z, 0.35) || T.slope(x, z) > 0.62) continue;
      const kind = rand() < 0.55 ? 'treefern' : 'cycad';
      const r = kind === 'treefern' ? 0.2 : 0.13;
      if (!free(x, z, r)) continue;
      add(kind, x, z, (kind === 'treefern' ? 0.65 : 0.9) + rand() * 0.5, r, kind === 'treefern' ? 0.05 : 0.04);
      want--;
    }
    // ferns carpet the meadows, thickest under the tree ferns
    const tier = ctx.quality?.tier ?? 1; // 0 low, 1 medium, 2 high
    tries = 0;
    want = [180, 330, 450][tier] ?? 330;
    while (want > 0 && tries++ < 20000) {
      const x = (rand() * 2 - 1) * (box.halfW - 0.15), z = (rand() * 2 - 1) * (box.halfD - 0.15);
      const g = sh.suitability(x, z, 'grass');
      const near = P.treefern.some((t) => Math.hypot(t.x - x, t.z - z) < 0.5);
      if (rand() > g * 1.4 + (near ? 0.5 : 0) || water(x, z) > 0.1 || nearCabin(x, z, 0.1)) continue;
      if (!free(x, z, 0.035)) continue;
      add('fern', x, z, 1.3 + rand() * 1.0, 0.035, 0);
      want--;
    }
    // a carpet of small ferns over everything that isn't water, rock, path or building
    tries = 0;
    want = [700, 1400, 2200][tier] ?? 1400;
    while (want > 0 && tries++ < 60000) {
      const x = (rand() * 2 - 1) * (box.halfW - 0.1), z = (rand() * 2 - 1) * (box.halfD - 0.1);
      const g = Math.max(sh.suitability(x, z, 'grass'), 0.6 * sh.suitability(x, z, 'flower'));
      const sl = T.slope(x, z);
      if (rand() > g * 1.8 + 0.15 || water(x, z) > 0.08 || nearCabin(x, z, 0.05) || sl > 0.7) continue;
      add('fernlet', x, z, 1.3 + rand() * 1.3, 0.0, 0);
      want--;
    }
    // the understorey: a skirt of big ferns round the foot of every tree fern and cycad, and a ring of
    // smaller ones outside it, so the planting rises in layers (carpet, ferns, skirts, cycads, tree ferns)
    // to the canopy. Its own random numbers, so everything placed after it stays where it was.
    if (tier > 0 && new URLSearchParams(location.search).get('understorey') !== '0') {
      let seed = 0x5eed1234;
      const r2 = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      const put = (kind, x, z, scale) => P[kind].push({ x, z, y: T.height(x, z), scale, rot: r2() * Math.PI * 2, v: Math.floor(r2() * 8) });
      for (const host of [...P.treefern.map((h) => ({ ...h, cy: false })), ...P.cycad.map((h) => ({ ...h, cy: true }))]) {
        const n = tier > 1 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + r2() * 0.9, d = 0.09 + r2() * 0.1;
          const x = host.x + Math.cos(a) * d, z = host.z + Math.sin(a) * d;
          if (Math.abs(x) > box.halfW - 0.12 || Math.abs(z) > box.halfD - 0.12) continue;
          if (water(x, z) > 0.08 || nearCabin(x, z, 0.08) || T.slope(x, z) > 0.65 || pathAt(x, z, 0.04)) continue;
          put('fern', x, z, 1.9 + r2() * 0.9);
        }
        for (let i = 0; i < 1; i++) {
          const a = r2() * Math.PI * 2, d = 0.2 + r2() * 0.14;
          const x = host.x + Math.cos(a) * d, z = host.z + Math.sin(a) * d;
          if (Math.abs(x) > box.halfW - 0.12 || Math.abs(z) > box.halfD - 0.12) continue;
          if (water(x, z) > 0.08 || nearCabin(x, z, 0.08) || T.slope(x, z) > 0.65 || pathAt(x, z, 0.04)) continue;
          const u = r2();
          put(u < 0.2 ? 'redplant' : 'fernlet', x, z, u < 0.2 ? 1.2 + r2() * 0.8 : 1.8 + r2() * 1.0);
        }
      }
    }
    // crimson rosettes in drifts under the tree ferns and along the paths
    tries = 0;
    want = [80, 160, 240][tier] ?? 160;
    while (want > 0 && tries++ < 30000) {
      const host = P.treefern.length && rand() < 0.7 ? P.treefern[Math.floor(rand() * P.treefern.length)] : null;
      const x = host ? host.x + (rand() - 0.5) * 0.9 : (rand() * 2 - 1) * (box.halfW - 0.2);
      const z = host ? host.z + (rand() - 0.5) * 0.9 : (rand() * 2 - 1) * (box.halfD - 0.2);
      if (Math.abs(x) > box.halfW - 0.15 || Math.abs(z) > box.halfD - 0.15) continue;
      if (water(x, z) > 0.08 || nearCabin(x, z, 0.05) || T.slope(x, z) > 0.6) continue;
      if (!free(x, z, 0.03)) continue;
      add('redplant', x, z, 1.2 + rand() * 1.0, 0.03, 0);
      want--;
    }
    // horsetails crowd the shore of the lake and the river banks
    tries = 0;
    want = [40, 70, 90][tier] ?? 70;
    while (want > 0 && tries++ < 20000) {
      const x = (rand() * 2 - 1) * (box.halfW - 0.2), z = (rand() * 2 - 1) * (box.halfD - 0.2);
      const w = water(x, z);
      if (w < 0.05 || w > 0.36 || underFall(x,z,.045) || T.slope(x, z) > 0.5 || nearCabin(x, z, 0.2)) continue;
      if (!free(x, z, 0.03)) continue;
      add('horsetail', x, z, 0.55 + rand() * 0.54, 0.03, 0);
      want--;
    }
    // A root beside the final drop can be in a shallow lake cell even
    // though the upper whorls project into a fast sheet of falling water.
    // Search nearby quiet margins without consuming any habitat randomness.
    for (const kind of ['fern', 'fernlet', 'redplant']) {
      P[kind] = P[kind].filter(({ x,z,scale }) => {
        const level = ctx.modules.water?.jtChannel?.(x,z);
        return level == null || level < groundY(ctx,x,z) + scale * BASE_H[kind] * 0.16;
      });
    }
    P.horsetail = P.horsetail.filter((p) => {
      const quiet = (x,z) => {
        if (underFall(x,z,0.077 + p.scale * 0.112) || T.riverMask(x,z) > 0.15 || T.slope(x,z) > 0.38) return false;
        const level = ctx.modules.water?.surfaceAt(x,z);
        return level == null || level - groundY(ctx,x,z) < 0.047;
      };
      if (quiet(p.x,p.z)) return true;
      for (let i = 1; i <= 88; i++) {
        const r = Math.sqrt(i) * 0.085, a = p.rot + i * 2.399963;
        const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
        if (!inBox(x,z,0.2) || nearCabin(x,z,0.2)) continue;
        const w = water(x,z);
        if (w < 0.05 || w > 0.36 || !quiet(x,z) || !free(x,z,0.047)) continue;
        p.x = x;
        p.z = z;
        taken.push({ x,z,r: 0.047 });
        return true;
      }
      return false;
    });
  }

  // ---------------------------------------------------------------- meshes
  async load() {
    this.lods = [];
    this.plants = [];
    this.live = [];
    this.grid = new Map();
    this.cell = 0.5;
    const tier = this.ctx.quality?.tier ?? 1;
    const raised=tier>0 && new URLSearchParams(location.search).get('relief')!=='0';
    const {map,bump}=await frondAtlas(tier === 0 ? 1024 : 2048,raised);
    this.atlas=map;
    this.relief=bump;
    const M = new Matrix4(), q = new Quaternion(), s = new Vector3(), t = new Vector3(), col = new Color();
    for (const [kind, list] of Object.entries(this.placements)) {
      // Keep stray pinnae out of the sheet without changing the random
      // sequence used by later plantings or the animal paths.
      const low = kind === 'fern' || kind === 'fernlet' || kind === 'redplant';
      const variants = kind === 'treefern' || kind === 'cycad' ? 4 : kind === 'araucaria' || kind === 'ginkgo' || kind === 'redwood' ? 3 : 3;
      for (let vi = 0; vi < variants; vi++) {
        const mine = list.filter((p) => p.v % variants === vi && !(low && underFall(p.x,p.z,.042 + .81 * p.scale * BASE_H[kind])));
        if (!mine.length) continue;
        const geo = plantGeometry(kind, vi);
        const H = geo.boundingBox.max.y; // height at scale 1
        const im = new InstancedMesh(geo, this.material(kind), mine.length);
        const attr = new InstancedBufferAttribute(new Float32Array(mine.length * 2), 2);
        attr.setUsage(DynamicDrawUsage);
        geo.setAttribute('aBend', attr);
        const mo = Flora.MOTION[kind] || Flora.MOTION.fern;
        mine.forEach((p, i) => {
          q.setFromAxisAngle(UP, p.rot);
          // same size as the planting it replaces; browse trees sized so the crown is at the wanted height
          const sc = p.wantTop ? p.wantTop / H : (p.scale * BASE_H[kind]) / H;
          s.set(sc, p.wantTop ? sc : sc * (0.92 + ((p.v * 0.137) % 0.16)), sc);
          t.set(p.x, p.y - 0.004, p.z);
          M.compose(t, q, s);
          im.setMatrixAt(i, M);
          // a little colour variation per plant
          // colour per plant: the fern carpet in many shades (deep, fresh, yellow-green, a few bronze flushes
          // of new growth); trees vary less
          const r1 = (p.v * 0.618 + i * 0.31) % 1, r2 = (i * 0.137 + p.v * 0.29) % 1;
          const k = 1.0 + r1 * 0.26;
          if (kind === 'fern' || kind === 'fernlet') {
            if (r2 < 0.08) col.setRGB(k * 1.25, k * 0.85, k * 0.55); // bronze new growth
            else if (r2 < 0.35) col.setRGB(k * 1.08, k * 1.06, k * 0.78); // yellow-green
            else if (r2 < 0.6) col.setRGB(k * 0.8, k * 0.95, k * 0.92); // deep blue-green
            else col.setRGB(k, k, k * 0.95);
          } else col.setRGB(k, k * (0.97 + ((i * 0.13) % 0.06)), k * 0.95);
          im.setColorAt(i, col);
          p.top = p.y + H * s.y; // crown height, for browsers
          const rec = { kind, matrices:im.instanceMatrix, x: p.x, z: p.z, y: p.y, H: Math.max(0.02, H * s.y), give: mo.give, k: mo.k, crown: !!mo.crown,
            attr, i, bx: 0, bz: 0, vx: 0, vz: 0, tx: 0, tz: 0, live: false };
          this.plants.push(rec);
          const key = Math.floor(p.x / this.cell) * 4096 + Math.floor(p.z / this.cell);
          if (!this.grid.has(key)) this.grid.set(key, []);
          this.grid.get(key).push(rec);
        });
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.castShadow = kind === 'treefern' || kind === 'cycad' || kind === 'araucaria' || kind === 'ginkgo' || kind === 'redwood';
        if (im.castShadow) im.customDepthMaterial = this.depthMaterial(kind);
        im.receiveShadow = true;
        im.frustumCulled = false;
        im.name = `flora-${kind}-${vi}`;
        this.group.add(im);
        // distant ferns: a simpler twin with the same instances; each plant crossfades between the two by
        // its distance from the camera (aFar), sharing the wind and push bend
        if (kind === 'fern' || kind === 'fernlet') {
          const fg = plantGeometry(kind, vi, { far: true });
          const farA = new InstancedBufferAttribute(new Float32Array(mine.length), 1);
          farA.setUsage(DynamicDrawUsage);
          geo.setAttribute('aFar', farA);
          fg.setAttribute('aBend', attr);
          fg.setAttribute('aFar', farA);
          im.material = this.material(kind, { lod: 'near' });
          const twin = new InstancedMesh(fg, this.material(kind, { lod: 'far' }), mine.length);
          twin.instanceMatrix = im.instanceMatrix;
          twin.instanceColor = im.instanceColor;
          twin.receiveShadow = true;
          twin.frustumCulled = false;
          twin.name = `flora-${kind}-far-${vi}`;
          this.group.add(twin);
          // Keep the original arrays for the simulation and the simple twin. Compact only
          // nearby instances into the expensive geometry, including both ends of the fade.
          im.instanceMatrix=twin.instanceMatrix.clone().setUsage(DynamicDrawUsage);
          im.instanceColor=twin.instanceColor.clone().setUsage(DynamicDrawUsage);
          geo.setAttribute('aFar',farA.clone());
          geo.setAttribute('aBend',attr.clone());
          this.lods.push({nearMesh:im,farMesh:twin,farA,attr,order:new Uint32Array(mine.length),
            pos:mine.map(p=>[p.x,p.y,p.z]),version:-1});
          im.count=0;
        }
      }
    }
    this.buildVines();
  }

  // vines hanging from the tall tree-fern crowns, strung with small leaves
  buildVines() {
    const rand = this.rand;
    const anchors = [];
    for (const p of this.placements.treefern) {
      if (!p.top || p.top - p.y < 0.9 || rand() < 0.35) continue;
      const n = 2 + Math.floor(rand() * 3), crownR = (p.top - p.y) * 0.32;
      for (let i = 0; i < n; i++) {
        const a = rand() * Math.PI * 2, r = crownR * (0.5 + rand() * 0.5);
        anchors.push({ x: p.x + Math.cos(a) * r, y: p.top - (p.top - p.y) * 0.06, z: p.z + Math.sin(a) * r,
          drop: (p.top - p.y) * (0.12 + rand() * 0.22), dx: Math.cos(a), dz: Math.sin(a), ph: rand() * 6 });
      }
    }
    if (!anchors.length) return;
    const geo = vineGeometry(anchors, rand);
    const m = new Mesh(geo, this.material('vine', { vine: true }));
    m.name = 'flora-vines';
    m.castShadow = false;
    m.receiveShadow = true;
    m.frustumCulled = false;
    this.group.add(m);
  }

  // How each kind moves. flex: wind bend (radians per unit of wind); give: how far a body can push it
  // aside (0 = not at all); curve: how the bend is spread up the plant (higher = stiff stem, supple top);
  // k: spring stiffness, i.e. how fast it swings back once released.
  // full-detail ferns within this distance of the camera (units), fading to the simpler version over the band
  static BRANCH_PUSHERS = 24;
  static LOD_NEAR = 2.65;
  static LOD_BAND = 1.79;

  static MOTION = {
    fern: { flex: 0.48, give: 1.0, curve: 1.3, k: 70 },
    fernlet: { flex: 0.56, give: 1.0, curve: 1.2, k: 90 },
    redplant: { flex: 0.3, give: 0.8, curve: 1.4, k: 110 },
    horsetail: { flex: 0.5, give: 0.9, curve: 1.1, k: 60 },
    treefern: { flex: 0.15, give: 0.22, curve: 3.0, k: 25, crown: true },
    cycad: { flex: 0.12, give: 0.35, curve: 2.0, k: 45 },
    araucaria: { flex: 0.07, give: 0.2, curve: 2.6, k: 30, crown: true },
    ginkgo: { flex: 0.12, give: 0.15, curve: 2.2, k: 35, crown: true },
    redwood: { flex: 0.06, give: 0.18, curve: 2.6, k: 30, crown: true },
    vine: { flex: 0.5, give: 0.0, curve: 1.2, k: 40 },
  };

  // Every plant bends about its own root by a 2D bend vector (radians at the tip, pointing where the
  // top goes): wind (computed here in the shader, gusts rolling across the case) plus a per-plant
  // spring bend (aBend, simulated on the CPU when an animal pushes through it).
  // the bend about the root (wind field + spring + shiver), shared by the colour and shadow materials
  bendChunk(kind) {
    const M = Flora.MOTION[kind] || Flora.MOTION.fern;
    return `#include <begin_vertex>
  #ifdef USE_INSTANCING
  mat4 toW = modelMatrix * instanceMatrix;
  #else
  mat4 toW = modelMatrix;
  #endif
  #ifdef VINE
  vec3 base = aRoot;
  vec2 aBendV = vec2(0.0);
  #else
  vec3 base = toW[3].xyz;
  vec2 aBendV = aBend;
  #endif
  float ph = dot(base.xz, vec2(3.7, 2.9));${M.crown || kind === 'cycad' ? '' : `
  // on a game trail the fronds are trodden down: lower, splayed out (see trails.js)
  {
    float tr = jtTrample(base.xz);
    transformed.y *= 1.0 - 0.6 * tr;
    transformed.xz *= 1.0 + 0.3 * tr;
  }`}
  // Weatherglass's wind: the simulated field (the wind tool, gusts) and its travelling gusts
  vec2 wv = windAt(base.xz);
  float wl = length(wv);
  vec2 bend = aBendV + wv * ${(M.flex * 0.42).toFixed(3)}
    + uFWindDir * ${(M.flex * 0.06).toFixed(3)} * sin(uFTime * 0.9 + ph)                               // never quite still
    + vec2(sin(uFTime * 5.3 + aPh + ph), cos(uFTime * 4.7 + aPh * 1.3)) * ${(M.flex * 0.05).toFixed(3)} * min(wl, 2.0); // flutter
  float shD = length(base.xz - uShiver.xy);
  if (uShiver.w > 0.0 && shD < uShiver.z)
    bend += vec2(sin(uFTime * 41.0 + ph * 3.0), cos(uFTime * 37.0 + ph * 2.0)) * uShiver.w * (1.0 - shD / uShiver.z) * 0.22;
  float bl = min(length(bend), 1.35);
  if (bl > 1e-4) {
    float ang = bl * pow(clamp(aT, 0.0, 1.3), ${M.curve.toFixed(2)});
    vec3 axis = vec3(bend.y, 0.0, -bend.x) / max(length(bend), 1e-5);
    vec3 vw = (toW * vec4(transformed, 1.0)).xyz;
    vec3 r = vw - base;
    float c = cos(ang), s = sin(ang);
    vec3 rr = r * c + cross(axis, r) * s + axis * dot(axis, r) * (1.0 - c);
    transformed += inverse(mat3(toW)) * (rr - r);
  }${M.crown || kind === 'cycad' ? `
  // branches part round a body moving through them (a back, a neck, a head), shivering while it moves
  // and dragged a little its way; the trunk and the branch roots stay put
  #ifndef VINE
  {
    vec3 bw = (toW * vec4(transformed, 1.0)).xyz;
    float wB = (1.0 - aTrunk) * smoothstep(0.03, 0.22, length(bw.xz - base.xz));
    if (wB > 0.0) {
      vec3 disp = vec3(0.0);
      for (int i = 0; i < 24; i++) {
        vec4 P = uBPush[i];
        if (P.w <= 0.0) continue;
        vec3 dv = bw - P.xyz;
        float d = length(dv), R = P.w + 0.18;
        if (d >= R) continue;
        float f = 1.0 - d / R;
        vec3 away = dv / max(d, 1e-4);
        away.y *= 0.4;
        vec4 V = uBPushV[i];
        disp += away * f * f * 0.12;
        disp += vec3(sin(uFTime * 19.0 + aPh * 7.0 + d * 30.0), 0.5 * sin(uFTime * 23.0 + aPh * 5.0), cos(uFTime * 17.0 + aPh * 6.0)) * f * min(V.z, 0.5) * 0.06;
        disp.xz += V.xy * f * 0.08;
      }
      transformed += inverse(mat3(toW)) * (disp * wB);
    }
  }
  #endif` : ''}`;
  }

  head() {
    return `${this.ctx.GLSL_COMMON}
uniform float uFTime;
uniform vec2 uFWindDir;
uniform vec4 uShiver;
uniform vec4 uBPush[24];
uniform vec4 uBPushV[24];
attribute float aT;
attribute float aPh;
attribute float aTrunk;
#if defined(LOD_NEAR) || defined(LOD_FAR)
attribute float aFar;
varying float vLod;
#endif
#ifdef VINE
attribute vec3 aRoot;
#else
attribute vec2 aBend;
#endif
`;
  }

  hookUniforms(sh) {
    Object.assign(sh.uniforms, this.ctx.uniforms);
    const U = this.uniforms;
    sh.uniforms.uFTime = U.uFTime;
    sh.uniforms.uFWindDir = U.uFWindDir;
    sh.uniforms.uShiver = U.uShiver;
    sh.uniforms.uTint = U.uTint;
    sh.uniforms.uBPush = U.uBPush;
    sh.uniforms.uBPushV = U.uBPushV;
    sh.uniforms.uHeadClear = this.headClear;
    sh.uniforms.uViewClear = this.viewClear;
    sh.uniforms.uBodyTex = U.uBodyTex;
  }

  // Shaded like Weatherglass's foliage: frond atlas with alpha-to-coverage, ambient occlusion in the heart
  // of the plant (vertex colour), per-plant colour variation (instance colour), a soft glow when lit from
  // behind, and alpha kept up at a distance so canopies stay full instead of thinning and sparkling.
  material(kind, { vine = false, lod = null } = {}) {
    const tier = this.ctx.quality?.tier ?? 1;
    const m = new MeshStandardMaterial({
      map: this.atlas, vertexColors: true, roughness: 0.78, metalness: 0, side: DoubleSide,
      alphaTest: 0.5, alphaToCoverage: tier > 0, envMapIntensity: 0.55,
    });
    if (this.relief && !vine && lod !== 'far') {
      m.bumpMap = this.relief;
      m.bumpScale = 1.25;
    }
    if (vine) m.defines = { VINE: 1 };
    if (lod) m.defines = { ...(m.defines || {}), [lod === 'far' ? 'LOD_FAR' : 'LOD_NEAR']: 1 };
    m.onBeforeCompile = (sh) => {
      this.hookUniforms(sh);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n' + this.head() + 'varying vec3 vFWorld;\nvarying vec3 vRoot;\nvarying float vTrunk;')
        .replace('#include <begin_vertex>', this.bendChunk(kind))
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vFWorld = (toW * vec4(transformed, 1.0)).xyz;\n  vRoot = base;\n  vTrunk = aTrunk;\n  #if defined(LOD_NEAR)\n  vLod = 1.0 - aFar;\n  if (aFar > 0.999) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);\n  #elif defined(LOD_FAR)\n  vLod = aFar;\n  if (aFar < 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);\n  #endif');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec4 uViewClear;\nuniform vec4 uHeadClear;\nuniform sampler2D uBodyTex;\nuniform vec2 uFieldMin;\nuniform vec2 uFieldSize;\nuniform vec3 uTint;\nuniform vec3 uLightDir;\nuniform vec3 uLightColor;\nvarying vec3 vFWorld;\nvarying vec3 vRoot;\nvarying float vTrunk;\n#if defined(LOD_NEAR) || defined(LOD_FAR)\nvarying float vLod;\n#endif')
        .replace('#include <map_fragment>', `
  float barkRise=0.;
  if (vTrunk > 0.5) {
    // jtTrunk
  } else {
    vec4 tx = texture2D(map, vMapUv);
    vec2 ts = vMapUv * vec2(textureSize(map, 0));
    float lod = max(0.0, 0.5 * log2(max(dot(dFdx(ts), dFdx(ts)), dot(dFdy(ts), dFdy(ts)))));
    // close up: crisp leaflets. Once they are small on screen their outlines would flicker as the view
    // moves, so they soften and swell into one another: the frond reads as a solid, steady shape
    vec4 soft = texture2D(map, vMapUv, 1.5);
    float far = smoothstep(1.5, 3.0, lod);
    tx.rgb = mix(tx.rgb, soft.rgb, far);
    tx.a = clamp(mix(tx.a * (1.0 + lod * 0.32), soft.a * (1.0 + lod * 0.55), far), 0.0, 1.0);
    #if defined(LOD_NEAR) || defined(LOD_FAR)
    tx.a *= vLod; // crossfade between the near and far versions (alpha-to-coverage dissolves smoothly)
    #endif
    // Fade only close fronds between the subject and the lens.
    if (uViewClear.w > 0.001) {
      vec3 ray = uViewClear.xyz - cameraPosition;
      vec3 df = vFWorld - cameraPosition;
      float t = dot(df, ray) / max(dot(ray, ray), .001);
      float keep = smoothstep(.38, 1., length(df - t * ray) / (uViewClear.w * clamp(t + .30, .35, 1.)));
      tx.a *= mix(keep, 1., smoothstep(.82, 1., t));
      // An animal may browse deep into a crown. Clear just the foreground
      // leaflets across its face while retaining the foliage behind its jaw.
      if(uHeadClear.w>.001) {
        vec3 faceRay = uHeadClear.xyz-cameraPosition;
        float h = dot(df, faceRay) / max(dot(faceRay,faceRay),.001);
        float edge = length(df-h*faceRay) / (uHeadClear.w * clamp(h+.28,.32,1.));
        tx.a *= mix(smoothstep(.47,1.,edge),1.,smoothstep(.99,1.055,h));
      }
    }
    diffuseColor *= tx;
  }
  // A branch-by-branch cutout left a dark trunk across the animal. Fade the
  // entire foreground tree from its base so the crown never floats on its own.
  if (uViewClear.w > .001) {
    // A side branch can reach the lens from a trunk well off axis.
    vec3 df = vFWorld - cameraPosition;
    float len = min(length(uViewClear.xyz - cameraPosition), 2.0);
    diffuseColor.a *= smoothstep(len * .11, len * .29, length(df));
    for(int i=0;i<2;i++){
      vec4 target=i==0?uViewClear:uHeadClear;
      if(target.w<=.001) continue;
      vec3 look = target.xyz - cameraPosition;
      vec3 root = vRoot - cameraPosition;
      float t = dot(root.xz,look.xz) / max(dot(look.xz,look.xz),.001);
      if(t>-.04 && t<1. && root.y<look.y*t+.11) {
        float lateral = length(root.xz-t*look.xz);
        float r = max(.20,target.w)*clamp(t+.28,.31,1.);
        float cover = 1.0-smoothstep(.60,1.05,lateral/r);
        diffuseColor.a *= 1.0-cover*(1.0-smoothstep(.895,.997,t));
      }
    }
  }`)
        .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= uTint;')
        .replace('#include <lights_fragment_begin>', NO_TRANS ? 'vec3 jtTrans = vec3(0.0);\n#include <lights_fragment_begin>' : TRANS_BEGIN)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  {
    // shade under and round the animals' bodies: ferns at their feet sit in their shadow
    // (a little map of the shade, painted each frame from the bodies: R = how deep, G = how high it reaches)
    vec2 bs = texture2D(uBodyTex, clamp((vFWorld.xz - uFieldMin) / uFieldSize, 0.0, 1.0)).rg;
    float occ = bs.r * smoothstep(bs.g * 4.0 - 1.0, bs.g * 4.0 - 1.15, vFWorld.y);
    reflectedLight.indirectDiffuse *= 1.0 - 0.7 * occ;
    reflectedLight.directDiffuse *= 1.0 - 0.55 * occ;
  }
  if (vTrunk < 0.5) {
    // light through the leaves: each light's own colour after its shadow (so a frond in shade does not
    // glow), strongest looking towards the light through the leaf and on the face turned away from it;
    // the light comes through yellower and more saturated, as it does through a real leaf
    vec3 thru = diffuseColor.rgb * vec3(1.05, 1.22, 0.45);
    reflectedLight.directDiffuse += thru * jtTrans * 0.5;
    // and a little of the sky's light through them too
    vec3 V = normalize(cameraPosition - vFWorld);
    reflectedLight.indirectDiffuse += thru * uLightColor * pow(clamp(dot(V, -uLightDir), 0.0, 1.0), 3.0) * 0.06;
  }`);
      if (!vine && !lod && kind !== 'horsetail' && kind !== 'redplant') barkSurface(sh);
    };
    m.customProgramCacheKey = () => `jt-flora-${kind}${vine ? '-vine' : ''}${lod ? '-' + lod : ''}`;
    return m;
  }

  depthMaterial(kind) {
    const m = new MeshDepthMaterial({ map: this.atlas, alphaTest: 0.5, depthPacking: RGBADepthPacking, side: DoubleSide });
    m.onBeforeCompile = (sh) => {
      this.hookUniforms(sh);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n' + this.head())
        .replace('#include <begin_vertex>', this.bendChunk(kind));
      barkDepth(sh);
    };
    m.customProgramCacheKey = () => `jt-flora-depth-${kind}`;
    return m;
  }

  // which ferns are near enough for the full-detail version: by distance from the camera, with a fade band
  updateLod() {
    if (!this.lods?.length) return;
    this._lodN = ((this._lodN || 0) + 1) % 4;
    if (this._lodN && this._lodSet) return;
    this._lodSet=true;
    const c = this.ctx.camera.position;
    const mobile = this.ctx.quality?.tier === 0;
    const near = mobile?1.55:Flora.LOD_NEAR, band = mobile?1.13:Flora.LOD_BAND;
    for (const L of this.lods) {
      const a = L.farA.array;
      let changed = false, wantNear=false, wantFar=false;
      for (let i = 0; i < a.length; i++) {
        const p = L.pos[i];
        const d = Math.hypot(p[0] - c.x, p[1] - c.y, p[2] - c.z);
        const f = Math.min(1, Math.max(0, (d - near) / band));
        wantNear ||= f<1;
        wantFar ||= f>0;
        if (Math.abs(f - a[i]) > 0.02 || (f !== a[i] && (f === 0 || f === 1))) {
          a[i] = f;
          changed = true;
        }
      }
      const mesh=L.nearMesh, twin=L.farMesh;
      mesh.visible=wantNear;
      twin.visible=wantFar;
      if (changed || !L.initialized || L.plantVersion!==twin.instanceMatrix.version) {
        L.plantVersion=twin.instanceMatrix.version;
        L.initialized=true;
        let count=0;
        for(let i=0;i<a.length;i++) if(a[i]<1) {
          L.order[count]=i;
          for(let j=0;j<16;j++) mesh.instanceMatrix.array[16*count+j]=twin.instanceMatrix.array[16*i+j];
          for(let j=0;j<3;j++) mesh.instanceColor.array[3*count+j]=twin.instanceColor.array[3*i+j];
          mesh.geometry.attributes.aFar.array[count]=a[i];
          count++;
        }
        mesh.count=count;
        mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
        mesh.geometry.attributes.aFar.needsUpdate=L.farA.needsUpdate=true;
        L.version=-1;
      }
    }
  }

  // The hand tool: grab any planted tree by its crown and pull it about, as with Weatherglass's own
  // trees (the same priority, so whichever crown is nearest under the pointer is taken). It leans after
  // the hand, shakes leaves loose and startles the birds as it goes; let go, it whips back and sways to
  // rest; a click without a drag flicks it.
  installHand() {
    const input = this.ctx.input;
    if (!input?.addHandler || this._hand) return;
    this._hand = true;
    this.held = new Map();
    const trees = this.plants.filter((p) => p.crown || p.kind === 'cycad' || p.H > 0.3);
    const tmp = new Vector3(), R = new Vector3(), Z = new Vector3(), D = new Vector3(), at = new Vector3();
    const axes = () => {
      const cam = this.ctx.camera;
      R.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
      Z.set(-R.z, 0, R.x);
      if (Z.dot(cam.getWorldDirection(D)) < 0) Z.negate();
    };
    const crown = (p) => tmp.set(p.x, p.y + p.H * 0.68, p.z);
    const shake = (p, k) => {
      const c = crown(p);
      this.ctx.events?.emit?.('tree:shake', { x: c.x, y: c.y, z: c.z, kind: 'pine', strength: Math.min(1.5, k) });
      this.mod?.effects?.leafBurst?.(c.clone(), 2 + Math.floor(k * 4));
    };
    input.addHandler({
      name: 'jt-flora', priority: 25, tools: ['hand'], cursor: 'grab', activeCursor: 'grabbing',
      hitTest: (ptr) => {
        const ray = ptr.ray, o = ray.origin, d = ray.direction;
        let best = null, bt = Infinity;
        for (const p of trees) {
          const c = crown(p), r = Math.max(0.07, p.H * (p.crown ? 0.3 : 0.4));
          const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z, b = ox * d.x + oy * d.y + oz * d.z;
          const disc = b * b - (ox * ox + oy * oy + oz * oz - r * r);
          if (disc < 0) continue;
          let t = -b - Math.sqrt(disc);
          if (t < 0) t = -b + Math.sqrt(disc);
          if (t > 0 && t < bt) (bt = t), (best = p);
        }
        if (!best) return null;
        const g = this.ctx.terrain.raycast(ray, D);
        if (g && g.distanceTo(o) < bt - 0.15) return null;
        return { distance: bt, p: best, point: o.clone().addScaledVector(d, bt) };
      },
      onHover: (hit) => {
        if (hit && hit.p !== this._hov) this.held.has(hit.p) || this.nudge(hit.p, 0.06);
        this._hov = hit?.p || null;
      },
      onDown: (hit) => {
        this.grab = { p: hit.p, anchor: hit.point.clone(), lx: 0, lz: 0, travel: 0, emitT: 0 };
        this.held.set(hit.p, { x: 0, z: 0 });
        this.ctx.audio?.play?.('whoosh', { volume: 0.1, pitch: 1.3 });
        return true;
      },
      onMove: () => {
        const g = this.grab;
        if (!g) return;
        const pt = this.ctx.input.rayToCameraPlane(g.anchor, at); // (its own vector: axes() reuses D)
        if (!pt) return;
        axes();
        const dx = pt.x - g.anchor.x, dy = pt.y - g.anchor.y, dz = pt.z - g.anchor.z;
        const across = dx * R.x + dz * R.z, push = dy + dx * Z.x + dz * Z.z;
        const p = g.p, f = Math.max(0.3, Math.min(1, (g.anchor.y - p.y) / p.H));
        let bx = (R.x * across + Z.x * push) / (p.H * 0.6 * f), bz = (R.z * across + Z.z * push) / (p.H * 0.6 * f);
        const m = Math.hypot(bx, bz), lim = p.crown ? 0.85 : 1.1;
        if (m > 1e-5) (bx *= (lim * Math.tanh(m / lim)) / m), (bz *= (lim * Math.tanh(m / lim)) / m);
        const step = Math.hypot(bx - g.lx, bz - g.lz);
        g.travel += step;
        g.lx = bx;
        g.lz = bz;
        this.held.set(p, { x: bx, z: bz });
        if (g.emitT <= 0 && step > 0.05) (g.emitT = 0.15), shake(p, Math.min(0.8, step * 3));
      },
      onFrame: (ptr, dt) => {
        if (this.grab) this.grab.emitT -= dt;
      },
      onUp: () => {
        const g = this.grab;
        if (!g) return;
        this.grab = null;
        this.held.delete(g.p);
        // a click: a flick away from us; a drag: let go to whip back
        if (g.travel < 0.05) {
          axes();
          g.p.vx += Z.x * 9;
          g.p.vz += Z.z * 9;
        }
        shake(g.p, Math.max(0.4, Math.hypot(g.lx, g.lz)));
        this.ctx.audio?.play?.('whoosh', { volume: 0.22 });
      },
    });
  }

  // a light touch (the pointer passing over a crown)
  nudge(p, k) {
    p.vx += (Math.random() - 0.5) * k * 20;
    p.vz += (Math.random() - 0.5) * k * 20;
    if (!p.live) {
      p.live = true;
      this.live.push(p);
    }
  }

  // a roar at (x, z): plants within r shiver, fading out
  shiver(x, z, r, strength = 1) {
    this.uniforms.uShiver.value.set(x, z, r, strength);
  }

  // the same bodies, for the shade they cast on the planting round them
  setBodies(list) {
    // painted into a small map over the field (one lookup per pixel in the plants' shader, however many
    // bodies there are): R = depth of shade, G = (height it reaches + 1) / 4
    const W = 160, H = 80;
    if (!this.bodyTex) {
      this.bodyData = new Uint8Array(W * H * 4);
      this.bodyTex = new DataTexture(this.bodyData, W, H, RGBAFormat, UnsignedByteType);
      this.bodyTex.magFilter = this.bodyTex.minFilter = LinearFilter;
      this.uniforms.uBodyTex.value = this.bodyTex;
    }
    const D = this.bodyData, U = this.ctx.uniforms, mx = U.uFieldMin.value.x, mz = U.uFieldMin.value.y;
    const sx = W / U.uFieldSize.value.x, sz = H / U.uFieldSize.value.y;
    D.fill(0);
    for (const b of list) {
      const R = b.r * 2.6, top = Math.min(255, Math.max(0, ((b.y + b.r * 0.2 + 1) / 4) * 255));
      const x0 = Math.max(0, Math.floor((b.x - R - mx) * sx)), x1 = Math.min(W - 1, Math.ceil((b.x + R - mx) * sx));
      const z0 = Math.max(0, Math.floor((b.z - R - mz) * sz)), z1 = Math.min(H - 1, Math.ceil((b.z + R - mz) * sz));
      for (let j = z0; j <= z1; j++) {
        for (let i = x0; i <= x1; i++) {
          const d = Math.hypot((i + 0.5) / sx + mx - b.x, (j + 0.5) / sz + mz - b.z);
          const t = Math.min(1, Math.max(0, (R - d) / (R - b.r * 0.4)));
          const v = t * t * (3 - 2 * t) * 255, k = (j * W + i) * 4;
          if (v > D[k]) D[k] = v;
          if (v > 4 && top > D[k + 1]) D[k + 1] = top;
        }
      }
    }
    this.bodyTex.needsUpdate = true;
  }

  // spheres along animals' bodies (from the runtime each frame): {x, y, z, r}
  setPushers(list) {
    this.pushers = list;
  }

  // The springs: plants touched by a body are driven towards a bend away from it (flattened when the
  // body is right over them); released, they swing back and wobble a little before settling. Only
  // plants that are being touched or still moving are simulated.
  simulate(dt) {
    if (!this.plants || dt <= 0) return;
    dt = Math.min(dt, 1 / 30);
    const G = this.grid, cs = this.cell;
    const touched = this._touched || (this._touched = new Set());
    touched.clear();
    for (const s of this.pushers || []) {
      const reachMax = s.r + 0.45;
      const i0 = Math.floor((s.x - reachMax) / cs), i1 = Math.floor((s.x + reachMax) / cs);
      const j0 = Math.floor((s.z - reachMax) / cs), j1 = Math.floor((s.z + reachMax) / cs);
      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          const list = G.get(i * 4096 + j);
          if (!list) continue;
          for (const p of list) {
            if (!p.give) continue;
            // vertical: low bodies push low plants; only a head up in the fronds pushes a crown
            if (p.crown ? s.y < p.y + p.H * 0.6 || s.y > p.y + p.H * 1.25 : s.y - s.r > p.y + p.H * 1.15 || s.y + s.r < p.y) continue;
            const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz);
            const reach = s.r + (p.crown ? p.H * 0.25 : p.H * 0.55);
            if (d >= reach) continue;
            const k = 1 - d / reach;
            const force = s.pile ? Math.min(1, s.r * 14) * k * 3.65 : (0.35 + 1.25 * k) * k * 1.6;
            const mag = Math.min(1.45, force) * p.give;
            const ux = d > 1e-4 ? dx / d : 1, uz = d > 1e-4 ? dz / d : 0;
            if (!touched.has(p) || mag > Math.hypot(p.tx, p.tz)) {
              p.tx = ux * mag;
              p.tz = uz * mag;
            }
            touched.add(p);
            if (!p.live) {
              p.live = true;
              this.live.push(p);
            }
          }
        }
      }
    }
    // a tree held in the hand: driven towards where it is being pulled
    for (const [p, t] of this.held || []) {
      p.tx = t.x;
      p.tz = t.z;
      touched.add(p);
      if (!p.live) {
        p.live = true;
        this.live.push(p);
      }
    }
    const dirty = this._dirty || (this._dirty = new Set());
    dirty.clear();
    for (let n = this.live.length - 1; n >= 0; n--) {
      const p = this.live[n];
      const on = touched.has(p);
      if (!on) p.tx = p.tz = 0;
      // pushed: give way quickly; released: a softer, under-damped return (a little overshoot)
      const K = on ? p.k * 2.5 : p.k, C = 2 * Math.sqrt(K) * (on ? 0.9 : 0.38);
      p.vx += (K * (p.tx - p.bx) - C * p.vx) * dt;
      p.vz += (K * (p.tz - p.bz) - C * p.vz) * dt;
      p.bx += p.vx * dt;
      p.bz += p.vz * dt;
      if (!on && Math.abs(p.bx) + Math.abs(p.bz) + 0.1 * (Math.abs(p.vx) + Math.abs(p.vz)) < 0.002) {
        p.bx = p.bz = p.vx = p.vz = 0;
        p.live = false;
        this.live[n] = this.live[this.live.length - 1];
        this.live.pop();
      }
      const a = p.attr.array;
      a[p.i * 2] = p.bx;
      a[p.i * 2 + 1] = p.bz;
      dirty.add(p.attr);
    }
    for (const attr of dirty) attr.needsUpdate = true;
    for(const L of this.lods || []) {
      if(!L.nearMesh.visible || L.version===L.attr.version) continue;
      const bend=L.nearMesh.geometry.attributes.aBend;
      for(let i=0;i<L.nearMesh.count;i++) {
        bend.array[2*i]=L.attr.array[2*L.order[i]];
        bend.array[2*i+1]=L.attr.array[2*L.order[i]+1];
      }
      bend.needsUpdate=true;
      L.version=L.attr.version;
    }
  }

  update(dt) {
    // a deep, mossy jungle floor instead of a bright meadow: Weatherglass recomputes its seasonal
    // palette every frame and copies it into the terrain and grass shaders afterwards
    const sea = this.ctx.world.seasonal;
    if (sea?.grass) {
      sea.grass.lerp(JUNGLE.grass, 0.75);
      sea.grassDry?.lerp(JUNGLE.dry, 0.7);
      sea.foliage?.lerp(JUNGLE.foliage, 0.35);
      sea.foliage2?.lerp(JUNGLE.foliage2, 0.35);
    }
    const U = this.uniforms;
    U.uFTime.value += dt;
    this.updateLod();
    this.simulate(dt);
    // the idle sway follows Weatherglass's prevailing wind, so plants, smoke and mist all lean one way
    const amb = this.ctx.wind?.ambient, al = amb ? Math.hypot(amb.x, amb.y) : 0;
    const wd = U.uFWindDir.value, k = 1 - Math.exp(-dt * 0.8);
    if (al > 1e-3) wd.set(wd.x + (amb.x / al - wd.x) * k, wd.y + (amb.y / al - wd.y) * k).normalize();
    U.uShiver.value.w = Math.max(0, U.uShiver.value.w - dt * 0.6);
    // seasons: ferns brown a little in autumn and dull in winter
    const env = this.ctx.modules.life?.env;
    if (env) {
      const a = env.autumn || 0, wi = env.winter || 0;
      U.uTint.value.setRGB(1 + 0.18 * a - 0.12 * wi, 1 - 0.08 * a - 0.12 * wi, 1 - 0.3 * a - 0.05 * wi);
    }
  }
}
