// A Triceratops nest: a low mound of scraped-up earth in a clearing, with a clutch of eggs. One of the
// herd stays close and guards it. A minute or so in, the eggs start to rock, then crack one by one: the
// top of each shell pops off and a hatchling climbs out, small at first and growing quickly, then
// trotting after its mother wherever she goes.
//
// The site is chosen before the route finder is built, so the nest is an obstacle nobody walks over,
// and the planting is cleared round it. `?hatch=<seconds>` sets when the first egg cracks.
import {
  Group,
  Mesh,
  LatheGeometry,
  SphereGeometry,
  MeshStandardMaterial,
  Vector2,
  Vector3,
  Color,
  DoubleSide,
  BufferAttribute,
  BufferGeometry,
  LineSegments,
  LineBasicMaterial,
  Float32BufferAttribute,
} from 'three';

const EGGS = 3;

export class Nest {
  constructor(ctx, flora, rand, { hatchAt } = {}) {
    this.ctx = ctx;
    this.rand = rand;
    const site = this.pickSite(ctx, flora, rand);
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
    this.build(site);
    this.bedding(site);
    ctx.scene.add(this.group);
  }

  pickSite(ctx, flora, rand) {
    const T = ctx.terrain;
    const den = window.__jtDen;
    const trunks = (flora.placements.treefern || []).concat(flora.placements.cycad || []);
    for (let tries = 0; tries < 3000; tries++) {
      // the front half of the case, where it is easy to see
      const x = (rand() * 2 - 1) * 5.5,
        z = 0.2 + rand() * 2.0;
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
      if (ok) return { x, z, y: h };
    }
    return null;
  }

  build(site) {
    const rand = this.rand;
    // the mound: a shallow bowl with a raised rim of scraped earth and leaf litter
    const prof = [
      [0, 0.004],
      [0.06, 0.006],
      [0.12, 0.02],
      [0.17, 0.042],
      [0.2, 0.046],
      [0.235, 0.03],
      [0.27, 0.008],
      [0.29, -0.01],
    ]
      .map(([r, y]) => new Vector2(r, y))
      .reverse();
    const g = new LatheGeometry(prof, 40);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const earth = new Color(0x4a3524),
      dry = new Color(0x6b5332),
      litter = new Color(0x3d4a22),
      c = new Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i),
        r = Math.hypot(x, z);
      const n = Math.sin(x * 61 + z * 17) * Math.sin(z * 53 - x * 23);
      pos.setY(i, pos.getY(i) + n * 0.004 * Math.min(1, r / 0.1));
      c.copy(earth)
        .lerp(dry, 0.5 + 0.5 * n)
        .lerp(litter, r > 0.19 ? 0.45 + 0.3 * n : 0.1);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.computeVertexNormals();
    const mound = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: DoubleSide }));
    mound.receiveShadow = true;
    mound.position.set(site.x, site.y + 0.002, site.z);
    this.group.add(mound);
    // eggs: pale, olive-speckled, lying a little tilted in the bowl
    const cracks = new LineBasicMaterial({ color: 0x392d20 });
    this.eggMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: DoubleSide });
    const eggGeo = speckled(new SphereGeometry(1, 18, 14));
    const capGeo = speckled(new SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.42));
    const cupGeo = speckled(new SphereGeometry(1, 18, 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58));
    this.capGeo = capGeo;
    this.cupGeo = cupGeo;
    for (let i = 0; i < EGGS; i++) {
      const a = (i / EGGS) * Math.PI * 2 + rand() * 0.5;
      const p = new Vector3(site.x + Math.cos(a) * 0.06, site.y + 0.037, site.z + Math.sin(a) * 0.06);
      const egg = new Mesh(eggGeo, this.eggMat);
      egg.scale.set(0.024, 0.034, 0.024);
      egg.position.copy(p);
      egg.rotation.set(0.5 * Math.cos(a), rand() * 6, 0.5 * Math.sin(a));
      egg.castShadow = true;
      this.group.add(egg);
      const fissure = new LineSegments(this.fracture(a), cracks);
      fissure.visible = false;
      egg.add(fissure);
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

  // Fine pale stems, folded blades and a darker outer ring of damp leaves.
  bedding(site) {
    const pos = [],
      col = [],
      g = new BufferGeometry(),
      tone = new Color();
    const random = (i) => 0.5 + 0.5 * Math.sin(i * 7.2386 + Math.sin(i * 13.272) * 174.3);
    for (let i = 0; i < 460; i++) {
      const a = i * 2.399,
        r = 0.093 + 0.171 * random(9 * i),
        x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      const y = 0.015 + 0.034 * Math.max(0, 1 - Math.abs(r - 0.191) * 10.35) + 0.009 * random(4 * i + 1);
      const angle = a + 1.57 + (random(i * 3) - 0.5) * 1.3,
        c = Math.cos(angle),
        s = Math.sin(angle);
      const length = 0.013 + 0.037 * random(5 * i),
        w = i % 4 ? 0.0017 : 0.0068;
      const pt = (u, v, h) => [x + (u * c * length - v * s * w), y + h, z + (u * s * length + v * c * w)];
      const l = pt(-1, 0, -0.002),
        d = pt(0, 1, 0.002),
        k = pt(0, -1, 0.002),
        q = pt(1, 0, 0.001),
        mid = pt(0, 0, 0.005);
      tone.setHex([0x9b673a, 0x73612f, 0x633a24, 0x453119, 0x917737, 0x6e462a][i % 6]);
      for (const v of [l, d, mid, d, q, mid, q, k, mid, k, l, mid]) {
        pos.push(...v);
        const f = v === mid ? 1.16 : 0.72;
        col.push(tone.r * f, tone.g * f, tone.b * f);
      }
    }
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const litter = new Mesh(g, new MeshStandardMaterial({ side: DoubleSide, vertexColors: true, roughness: 0.95 }));
    litter.position.set(site.x, site.y, site.z);
    litter.receiveShadow = true;
    this.group.add(litter);
  }

  fracture(offset) {
    const pos = [];
    const point = (a, h) => [Math.sin(a) * Math.cos(h) * 1.012, Math.sin(h) * 1.012, Math.cos(a) * Math.cos(h) * 1.012];
    for (let i = 0; i < 48; i++) {
      const a = offset + (i * Math.PI) / 24,
        h = 0.25 + Math.sin(i * 3.92699) * 0.11;
      pos.push(...point(a, h), ...point(a + Math.PI / 24, 0.25 + Math.sin((i + 1) * 3.92699) * 0.11));
      if (i % 7 === 0)
        pos.push(...point(a, h), ...point(a + 0.076, h - 0.14), ...point(a + 0.076, h - 0.14), ...point(a - 0.09, h - 0.34));
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    return g;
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
      e.fissure.visible = false;
      e.done = false;
      e.at = hatchAt + i * (3.45 + this.rand() * 0.95);
    });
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
        E.mesh.rotation.set(E.base.x + w, E.base.y, E.base.z + w * 0.6);
        if (until < 5) {
          E.fissure.visible = true;
          const geometry = E.fissure.geometry;
          geometry.setDrawRange(0, 2 * Math.floor((Math.min(1, (5 - until) / 4.6) * geometry.attributes.position.count) / 2));
        }
      }
      if (until <= 0) {
        E.done = true;
        this.crack(E);
        this.hatched++;
        hatch(E.p.clone(), E.a);
      }
    }
    // shell pieces: the cap flies off and settles, everything fades after a while
    for (const S of this.shells) {
      if (S.rest) {
        const fade = Math.max(0, 1 - (this.t - S.at - 34) / 22);
        if (fade < 1) S.m.scale.copy(S.base).multiplyScalar(fade);
        if (fade === 0) S.m.visible = false;
        continue;
      }
      S.v.y -= dt * 1.6;
      S.m.position.addScaledVector(S.v, dt);
      S.m.rotation.x += S.spin * dt;
      const floor = this.site.y + 0.022;
      if (S.m.position.y < floor) {
        S.m.position.y = floor;
        S.rest = true;
      }
    }
  }

  crack(E) {
    E.mesh.visible = false;
    const cup = new Mesh(this.cupGeo, this.eggMat);
    cup.scale.copy(E.mesh.scale);
    cup.position.copy(E.p);
    cup.rotation.set(0.15, E.base.y, 0.1);
    const cap = new Mesh(this.capGeo, this.eggMat);
    cap.scale.copy(E.mesh.scale);
    cap.position.copy(E.p).y += 0.012;
    cap.rotation.copy(E.base);
    this.group.add(cup, cap);
    const out = new Vector3(Math.cos(E.a), 0, Math.sin(E.a));
    this.shells.push({
      m: cap,
      at: this.t,
      base: cap.scale.clone(),
      v: new Vector3(out.x * 0.25, 0.45, out.z * 0.25),
      spin: 6 + this.rand() * 6,
      rest: false,
    });
    this.shells.push({ m: cup, at: this.t, base: cup.scale.clone(), v: new Vector3(0, 0, 0), spin: 0, rest: true });
  }
}

// cream shell with olive-brown speckles, as vertex colours
function speckled(g) {
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  const base = new Color(0xbfae8a),
    spot = new Color(0x5a4528),
    c = new Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const n = Math.sin(x * 23 + y * 7) * Math.sin(y * 19 - z * 13) * Math.sin(z * 29 + x * 11);
    c.copy(base).lerp(spot, n > 0.35 ? 0.7 : n > 0.2 ? 0.25 : 0);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
  return g;
}
