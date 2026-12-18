// A Triceratops nest: a low mound of scraped-up earth in a clearing, with a clutch of eggs. One of the
// herd stays close and guards it. A minute or so in, the eggs start to rock, then crack one by one: the
// top of each shell pops off and a hatchling climbs out, small at first and growing quickly, then
// trotting after its mother wherever she goes.
//
// The site is chosen before the route finder is built, so the nest is an obstacle nobody walks over,
// and the planting is cleared round it. `?hatch=<seconds>` sets when the first egg cracks.
import { groundY } from './soil.js';
import { clearGrowth, clearSite, seedFor, nestLevel, nestBowl } from './bedding.js';
import { makeShells, openShell, settleShells } from './eggs.js';
import { Group, Vector3, MathUtils } from 'three';

const EGGS = 3;
// Length from hips to forefeet and half-width of a moving stance.
// Include the pad and the outward swing of the step.
const stance = {
  brachiosaurus: [0.845, 0.27],
  triceratops: [0.46, 0.205],
  stegosaurus: [0.33, 0.163],
  trex: [0.13, 0.25],
};
const rim = 0.21;

// Keep a lifted chin or a sweeping tail clear of the shells. Ease up
// from the surrounding soil so a turn across the rim cannot cause a pop.
// The calves stand on the actual bowl surface while they climb out.
export function clearanceFloor(d, x, z) {
  const ground = d.mod.footing.height(x, z);
  const s = d.mod.nest?.site;
  if (!s || d.k < 0.48 || Math.abs(x - s.x) > 0.49 || Math.abs(z - s.z) > 0.49) return ground;
  const lift = 1 - MathUtils.smoothstep(Math.hypot(x - s.x, z - s.z), rim, 0.49);
  return ground + Math.max(0, s.y + 0.17 - ground) * lift;
}

export class Nest {
  constructor(ctx, flora, rand, { hatchAt, habitat } = {}) {
    this.ctx = ctx;
    this.rand = rand;
    // Keep an established clearing if possible. Relocating a blocked nest
    // uses a private stream, so it cannot reshuffle the rest of the habitat.
    let site = this.pickSite(ctx, flora, rand);
    if (site && !clearSite(habitat, site.x, site.z)) site = this.pickSite(ctx, flora, seedFor(site), habitat);
    this.site = site;
    this.t = 0;
    this.hatchAt = hatchAt ?? 45 + rand() * 30;
    this.group = new Group();
    this.group.name = 'nest';
    this.eggs = [];
    this.shells = [];
    this.hatched = 0;
    this.done = false;
    if (!site) return;
    this.obstacle = { x: site.x, z: site.z, r: 0.26 };
    // clear the planting off the mound
    for (const kind of ['fern', 'fernlet', 'redplant', 'horsetail']) {
      const list = flora.placements[kind];
      if (list) flora.placements[kind] = list.filter((p) => Math.hypot(p.x - site.x, p.z - site.z) > 0.32);
    }
    clearGrowth(ctx, site);
    this.build(site);
    nestBowl(this);
    ctx.scene.add(this.group);
  }

  pickSite(ctx, flora, rand, habitat) {
    const T = ctx.terrain;
    const den = window.__jtDen;
    const trunks = (flora.placements.treefern || []).concat(flora.placements.cycad || []);
    for (let tries = 0; tries < 3000; tries++) {
      // the front half of the case, where it is easy to see
      const x = (rand() * 2 - 1) * 5.5,
        z = 0.2 + rand() * 2.0;
      // Leave the open west meadow to passing herds where a quieter
      // sheltered bank is available for the nest.
      if (tries < 2200 && x < -3.95) continue;
      const h = T.height(x, z);
      if (h < 0.06 || h > 0.9 || T.slope(x, z) > 0.1) continue;
      if (Math.max(T.lakeMask(x, z), T.riverMask(x, z)) > 0.02) continue;
      if (den && Math.hypot(x - den.x, z - den.z) < 3.5) continue;
      if (window.__jtPathAt?.(x, z, 0.4)) continue; // not on the footpaths
      const cab = T.shape?.CABIN;
      if (cab && Math.hypot(x - cab.x, z - cab.z) < 1.4) continue;
      if (ctx.modules.terrain?.rocks?.some((r) => r.r > 0.07 && Math.hypot(r.x - x, r.z - z) < r.r + 0.34)) continue;
      if (trunks.some((t) => Math.hypot(t.x - x, t.z - z) < 0.55)) continue;
      // level all round, so the mound sits flat
      let ok = true;
      for (let i = 0; i < 8 && ok; i++) {
        const a = (i / 8) * Math.PI * 2;
        if (Math.abs(T.height(x + Math.cos(a) * 0.3, z + Math.sin(a) * 0.3) - h) > 0.04) ok = false;
      }
      if (ok && (!habitat || clearSite(habitat, x, z))) return { x, z, y: h };
    }
    return null;
  }

  build(site) {
    const rand = this.rand;
    // eggs: pale, olive-speckled, lying a little tilted in the bowl
    this.parts = makeShells(seedFor(site));
    for (let i = 0; i < EGGS; i++) {
      const a = (i / EGGS) * Math.PI * 2 + rand() * 0.5;
      const p = new Vector3(site.x + Math.cos(a) * 0.06, site.y + 0.037, site.z + Math.sin(a) * 0.06);
      p.y = this.floor(p.x, p.z) + 0.034;
      const { mesh: egg, fissure } = this.parts.egg();
      egg.scale.set(0.028, 0.039, 0.027);
      egg.position.copy(p);
      egg.rotation.set(0.23 + 0.065 * i, Math.PI * 0.5 - a, (rand() - 0.5) * 0.46, 'YXZ');
      this.group.add(egg);
      this.eggs.push({
        mesh: egg,
        fissure,
        p,
        a,
        base: egg.rotation.clone(),
        at: this.hatchAt + i * (3.45 + rand() * 0.95),
        done: false,
      });
    }
  }

  floor(x, z, soil = groundY(this.ctx, x, z)) {
    const s = this.site;
    if (!s || Math.abs(x - s.x) > 0.38 || Math.abs(z - s.z) > 0.38) return soil;
    return Math.max(soil, nestLevel(x - s.x, z - s.z, s, soil));
  }

  turnRadius(sp, cell) {
    const [fore, side] = stance[sp.id];
    // Allow for the diagonal from the centre of a navigation cell.
    return rim + fore + side + cell * Math.SQRT1_2;
  }

  // Prefer a route with enough room to turn. Blocking this whole
  // circle can cut off a river crossing that is safe to pass side-on.
  planAround(layer, sp) {
    if (!this.site) return;
    const radius = this.turnRadius(sp, layer.g.cell);
    for (const k of layer.open) {
      const p = layer.centre(k);
      const margin = radius - Math.hypot(p.x - this.site.x, p.z - this.site.z);
      if (margin > 0) layer.cost[k] += 4 + 14 * margin;
    }
  }

  // Protect the footprint from heel to toe when neighbours push an
  // adult off its path. Leave calves free to emerge from the bowl.
  keepClear(d, step) {
    if (!this.site || d.k < 0.48) return;
    const [fore, side] = stance[d.sp.id];
    const dx = d.pos.x + step.x - this.site.x,
      dz = d.pos.z + step.z - this.site.z;
    const k = d.k * d.grow;
    const r = rim + side * k;
    if (dx * dx + dz * dz >= (r + fore * k) ** 2) return;
    const fx = Math.sin(d.heading),
      fz = Math.cos(d.heading);
    const along = MathUtils.clamp(-(dx * fx + dz * fz), -0.13 * k, fore * k);
    const x = dx + along * fx,
      z = dz + along * fz;
    const distance = Math.hypot(x, z);
    if (distance >= r || distance < 0.0001) return;
    step.x += x * (r / distance - 1);
    step.z += z * (r / distance - 1);
  }

  reset(hatchAt) {
    this.hatched = 0;
    this.t = 0;
    this.done = false;
    this.hatchAt = hatchAt;
    for (const { m } of this.shells) this.group.remove(m);
    this.shells.length = 0;
    this.eggs.forEach((e, i) => {
      e.mesh.visible = true;
      e.mesh.rotation.copy(e.base);
      e.mesh.position.copy(e.p);
      e.fissure.visible = false;
      e.done = false;
      e.at = hatchAt + i * (3.45 + this.rand() * 0.95);
    });
  }

  // Ease from the shell to the first step, then across to the next
  // sibling. A shared target keeps the guide and film looking at the
  // same part of the clutch as each egg opens.
  closeFocus(out) {
    const { x, y, z } = this.site;
    const age = this.t - this.eggs.at(-1).at;
    const s = MathUtils.smoothstep;
    const amount = s(this.t - this.hatchAt, -5, -1.2) * (1 - s(age, 1.13, 3.27));
    let weight = 0;
    out.set(x, y + 0.05, z);
    for (const e of this.eggs) {
      const t = this.t - e.at;
      const step = 0.038 * s(t, -0.05, 1.18);
      const w = s(t, -2.29, -0.54) * (1 - s(t, 0.91, 2.2));
      weight = Math.max(weight, w);
      out.x += (e.p.x - x + Math.cos(e.a) * step) * w;
      out.y += (e.p.y - y - 0.05) * w;
      out.z += (e.p.z - z + Math.sin(e.a) * step) * w;
    }
    return amount * (0.57 + 0.43 * weight);
  }

  // eggs about to open (or opening): something worth filming
  get hatching() {
    return (!!this.site && this.eggs.some((E) => !E.done && E.at - this.t < 8)) || this.eggs.some((E) => E.done && this.t - E.at < 4);
  }

  // hatch(eggPos) is called when an egg opens: the runtime makes the hatchling
  update(dt, hatch) {
    if (!this.site) return;
    this.t += dt;
    for (const E of this.eggs) {
      if (E.done) continue;
      const until = E.at - this.t;
      if (until < 10) {
        // rocking: gentle at first, then urgent little shoves just before it breaks
        const k = 1 - Math.max(0, until) / 10;
        const w = Math.sin(this.t * (6 + k * 14) + E.a * 3) * (0.05 + k * k * 0.3) * (Math.sin(this.t * 1.7 + E.a) > -0.2 ? 1 : 0.2);
        E.mesh.rotation.set(E.base.x + w * 0.72, E.base.y, E.base.z + w * 0.46);
        E.mesh.position.copy(E.p);
        E.mesh.position.x += 0.018 * w * Math.cos(E.a);
        E.mesh.position.z += 0.018 * w * Math.sin(E.a);
        E.mesh.position.y -= 0.0028 * w;
        if (until < 5) {
          E.fissure.visible = true;
          const geometry = E.fissure.geometry;
          geometry.setDrawRange(0, 2 * Math.floor((Math.min(1, (5 - until) / 4.6) * geometry.attributes.position.count) / 2));
        }
      }
      if (until <= 0) {
        E.done = true;
        openShell(this, E);
        this.hatched++;
        hatch(E.p.clone(), E.a);
      }
    }
    settleShells(this, dt);
  }
}
