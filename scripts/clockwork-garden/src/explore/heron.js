import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RNG } from '../core/rng.js';
import { POND, inPond } from './scenery.js';
import { WATER_Y } from './pond.js';
import { WEATHER } from '../world/weatherU.js';

// A grey heron at the pool (interactive modes, by day).
//
// It wades in the shallows near the shore, one long leg after another, and stands as still as a post, its head turning a little; now and then it stalks a few
// slow steps, and now and then it strikes (the neck shoots out and down, the bill breaks the water: a dent in the wave field, a few drops, a small splash). APX-9
// coming near, or low over the pool, flushes it: it opens its wings and lifts off with a harsh call, neck folded back, legs trailing, and goes away over the wall;
// half a minute to a couple of minutes later it comes back in over the lawn on slow wingbeats, settles in the shallows and goes on fishing. It sleeps by night,
// is out of the rain, and is gone under ice. One instanced mesh; the wings, neck and legs move in the vertex shader (per-vertex part and side, per-instance flight and strike).

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// parts: 0 body, 1 wing, 2 neck + head, 3 legs
function heronGeo() {
  const parts = [];
  const add = (g, rgb, part = 0, side = 0) => {
    const n = g.index ? g.toNonIndexed() : g, k = new THREE.Color(rgb), cnt = n.attributes.position.count;
    n.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: cnt * 3 }, (_, i) => [k.r, k.g, k.b][i % 3]), 3));
    n.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(cnt).fill(part), 1));
    n.setAttribute('aSide', new THREE.BufferAttribute(new Float32Array(cnt).fill(side), 1));
    n.deleteAttribute('uv');
    parts.push(n);
  };
  const ell = (sx, sy, sz, x, y, z, c, part = 0) => { const g = new THREE.SphereGeometry(1, 10, 7); g.scale(sx, sy, sz); g.translate(x, y, z); add(g, c, part); };
  ell(9.5, 4.6, 4.0, 0, 21, 0, '#8d98a4');            // the back and flanks, blue-grey
  ell(7.5, 3.2, 3.6, 1.5, 19.2, 0, '#d9dde0');        // the paler breast and belly
  const tail = new THREE.ConeGeometry(2.2, 8, 5); tail.rotateZ(Math.PI / 2 + 0.2); tail.translate(-12, 21, 0); add(tail, '#7c8691');
  // the neck: an S, thin and white, from the shoulder up and forward to the head
  const NK = [[6.5, 22.5], [9.0, 27], [7.2, 31.5], [10.0, 35.5], [12.4, 38.2]];
  for (let i = 0; i < NK.length - 1; i++) {
    const [x0, y0] = NK[i], [x1, y1] = NK[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
    const c = new THREE.CylinderGeometry(1.0 - 0.05 * i, 1.25 - 0.05 * i, len + 0.6, 6);
    c.rotateZ(-Math.atan2(x1 - x0, y1 - y0)); c.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
    add(c, i < 2 ? '#e6e9ec' : '#eef0f1', 2);
  }
  ell(3.0, 1.7, 1.7, 14, 38.6, 0, '#f1f2f2', 2);      // the head
  ell(2.6, 0.7, 1.9, 12.2, 39.6, 0, '#1b1c20', 2);    // the black crown stripe
  const plume = new THREE.ConeGeometry(0.35, 6, 4); plume.rotateZ(Math.PI / 2 + 0.25); plume.translate(8.6, 39.4, 0); add(plume, '#1b1c20', 2);
  const bill = new THREE.ConeGeometry(0.95, 10, 5); bill.rotateZ(-Math.PI / 2); bill.translate(21.2, 38.0, 0); add(bill, '#d9ac3a', 2);
  for (const sd of [-1, 1]) ell(0.4, 0.4, 0.4, 15.4, 39.0, sd * 1.5, '#d9c23a', 2); // the eyes
  // legs: long, thin, olive-yellow, a little bent at the knee; they pivot at the hip for flight
  for (const sd of [-1, 1]) {
    const up = new THREE.CylinderGeometry(0.5, 0.65, 8, 4); up.translate(1.5, 14.5, sd * 1.6); add(up, '#b3a14a', 3, sd);
    const lo = new THREE.CylinderGeometry(0.4, 0.5, 11, 4); lo.translate(0.5, 5.5, sd * 1.6); add(lo, '#9a8a40', 3, sd);
    const ft = new THREE.BoxGeometry(4, 0.4, 0.5); ft.translate(2.4, 0.2, sd * 1.6); add(ft, '#8a7c38', 3, sd);
  }
  // wings: a broad trapezoid (grey, black at the tip); the shader folds it down the flank or beats it
  for (const sd of [-1, 1]) {
    const q = [[6, 24, sd * 3], [-6, 24, sd * 3], [-9, 24, sd * 26], [3, 24, sd * 24]];
    const cols = [[0.72, 0.76, 0.8], [0.66, 0.7, 0.75], [0.24, 0.25, 0.28], [0.3, 0.31, 0.35]];
    const g = new THREE.BufferGeometry();
    const idx = sd > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    g.setAttribute('position', new THREE.Float32BufferAttribute(idx.flatMap((i) => q[i]), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(idx.flatMap((i) => cols[i]), 3));
    g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(idx.length).fill(1), 1));
    g.setAttribute('aSide', new THREE.BufferAttribute(new Float32Array(idx.length).fill(sd), 1));
    g.computeVertexNormals();
    parts.push(g);
  }
  return mergeGeometries(parts);
}

export class Heron {
  // pond: the Pond (its wave field, drops and rings); the heron is added to pond.group
  constructor({ scenery, pond, quality }) {
    this.pond = pond;
    this.rng = new RNG('heron');
    this.group = new THREE.Group();
    this.group.name = 'heron';
    const r = this.rng;
    // wading spots: just inside the shore, at a few places along the long sides
    this.spots = [];
    for (const a of [0.15 * TAU, 0.22 * TAU, 0.33 * TAU, 0.62 * TAU, 0.7 * TAU, 0.82 * TAU]) {
      for (let k = 0.93; k > 0.6; k -= 0.01) {
        const x = POND.x + Math.cos(a) * POND.rx * k, z = POND.z + Math.sin(a) * POND.rz * k;
        if (inPond(x, z, 0.93)) { this.spots.push([x, z]); break; }
      }
    }
    const n = 1;
    this.b = { x: 0, z: 0, y: WATER_Y, yaw: 0, state: 'gone', t: 0, away: 6, wade: 0, nextStep: 6, nextStrike: 5, stepT: 0, stepLen: 0, headT: 0, strike: 0, strikeT: -1, fly: 0, vx: 0, vy: 0, vz: 0, gx: 0, gy: 0, gz: 0, s: 0.85, calledAt: -9 };
    const geo = heronGeo();
    this.flyAttr = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    this.strikeAttr = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    this.legAttr = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    geo.setAttribute('aFly', this.flyAttr); geo.setAttribute('aStrike', this.strikeAttr); geo.setAttribute('aStep', this.legAttr);
    this.uni = { uT: { value: 0 } };
    const mat = scenery.ext({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide });
    const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey;
    mat.onBeforeCompile = (sh, rr) => {
      prev.call(mat, sh, rr);
      sh.uniforms.uHeronT = this.uni.uT;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute float aPart, aSide, aFly, aStrike, aStep; uniform float uHeronT;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          {
            vec3 p = transformed;
            if ( aPart > 0.5 && aPart < 1.5 ) {
              // a wing: folded down the flank at rest, beating slowly in flight, about the axis through the shoulder
              float th = mix( 0.5, sin( uHeronT * 6.5 ) * 0.62 - 0.08, aFly );
              float y0 = 24.0, z0 = aSide * 3.0;
              p.z = z0 + ( p.z - z0 ) * mix( 0.2, 1.0, aFly ); // (folded: the span closes up along the flank)
              float A = aSide * th, dy = p.y - y0, dz = p.z - z0;
              p.y = y0 + dy * cos( A ) - dz * sin( A );
              p.z = z0 + dy * sin( A ) + dz * cos( A );
            } else if ( aPart > 1.5 && aPart < 2.5 ) {
              // the neck and head: drawn back in flight (shorter, lower), shot forward and down in a strike (about the shoulder)
              float pull = aFly * 0.5;
              p.x = 6.0 + ( p.x - 6.0 ) * ( 1.0 - pull * 0.45 );
              p.y = 22.0 + ( p.y - 22.0 ) * ( 1.0 - pull * 0.35 );
              float A = aStrike * 1.1;
              float dx = p.x - 6.5, dy = p.y - 22.5;
              p.x = 6.5 + dx * cos( A ) + dy * sin( A ) + aStrike * 3.0;
              p.y = 22.5 - dx * sin( A ) + dy * cos( A ) - aStrike * 1.0;
            } else if ( aPart > 2.5 ) {
              // a leg: trailing behind in flight (about the hip), lifted and set down in a step (alternate sides)
              float hx = 1.5, hy = 18.5;
              float A = aFly * 1.25 + ( 1.0 - aFly ) * aStep * max( 0.0, sin( uHeronT * 2.4 * 3.14159 + aSide * 1.5708 ) ) * 0.5;
              float dx = p.x - hx, dy = p.y - hy;
              p.x = hx + dx * cos( A ) + dy * sin( A );
              p.y = hy - dx * sin( A ) + dy * cos( A );
            }
            transformed = p;
          }`);
    };
    mat.customProgramCacheKey = () => key.call(mat) + '-heron';
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.layers.enable(1); // (reflected in the pool)
    this.group.add(this.mesh);
    pond.group.add(this.group);
    this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._s = V();
    this.onCall = null; // (x, y, z): it flushed and called
  }

  _land(spot) {
    const b = this.b, r = this.rng;
    b.x = spot[0]; b.z = spot[1]; b.y = WATER_Y - 0.5;
    b.yaw = Math.atan2(POND.z - b.z, POND.x - b.x) + r.range(-0.9, 0.9); // (facing out over the water, more or less)
    b.state = 'wade'; b.fly = 0; b.strike = 0; b.strikeT = -1; b.stepT = 0; b.nextStep = r.range(5, 12); b.nextStrike = r.range(6, 16);
  }

  // bee: { pos, speed }; day: 1 by day, 0 by night; rain 0..1
  update(clock, dt, bee, day, rain = 0, cam = null) {
    const b = this.b, r = this.rng, pond = this.pond, k = Math.min(dt, 0.05);
    this.uni.uT.value = clock;
    const out = day > 0.4 && rain < 0.7 && WEATHER.uCover.value < 0.45;
    const dx = bee?.pos ? b.x - bee.pos.x : 1e5, dz = bee?.pos ? b.z - bee.pos.z : 1e5, hv = bee?.pos ? bee.pos.y - WATER_Y : 1e5;
    const dh = Math.hypot(dx, dz);
    const scare = dh < 80 + (bee?.speed || 0) * 1.3 && hv < 140;
    if (b.state === 'gone') {
      b.t += k;
      if (b.t > b.away && out && this.spots.length && !(bee?.pos && Math.hypot(bee.pos.x - POND.x, bee.pos.z - POND.z) < 140)) {
        // in over the wall on slow wings: from upwind-ish, 300-450 units out, 90 up, to a spot
        const spot = this.spots[Math.floor(r.range(0, this.spots.length))], a = r.range(0, TAU), d = r.range(320, 460);
        b.state = 'return'; b.t = 0; b.fly = 1; b.x = spot[0] + Math.cos(a) * d; b.z = spot[1] + Math.sin(a) * d; b.y = WATER_Y + r.range(80, 120);
        b.gx = spot[0]; b.gz = spot[1]; b.gy = WATER_Y + 4;
      } else { this.mesh.visible = false; return; }
    }
    this.mesh.visible = true;
    let step = 0;
    if (b.state === 'wade') {
      if (!out) { b.state = 'gone'; b.t = 0; b.away = r.range(10, 30); this.mesh.visible = false; return; }
      if (scare) { // flush
        b.state = 'flee'; b.t = 0; b.fly = 0;
        const a = Math.atan2(dz, dx) + r.range(-0.5, 0.5);
        b.vx = Math.cos(a) * 26; b.vz = Math.sin(a) * 26; b.vy = 34; b.yaw = Math.atan2(b.vz, b.vx); b.away = r.range(35, 110);
        if (clock - b.calledAt > 20) { b.calledAt = clock; this.onCall?.(b.x, b.y + 30, b.z); }
        pond.sim?.splat(b.x, b.z, 3.2, -0.6); pond._burst(b.x, b.z, 12, 20, 40); pond.ring('misc', b.x, b.z, clock, 0.6);
      } else {
        b.nextStep -= k; b.nextStrike -= k; b.headT -= k;
        if (b.strikeT >= 0) { // a strike: out fast, a moment, back slower
          b.strikeT += k;
          const u = b.strikeT / 0.75;
          b.strike = u < 0.2 ? u / 0.2 : u < 0.4 ? 1 : Math.max(0, 1 - (u - 0.4) / 0.6);
          if (u >= 0.2 && !b.hit) { b.hit = true; const bx = b.x + Math.cos(b.yaw) * 20 * b.s, bz = b.z + Math.sin(b.yaw) * 20 * b.s; if (pond.simOn) pond.sim.splat(bx, bz, 1.8, -0.7); pond._burst(bx, bz, 5, 12, 30); pond.ring('misc', bx, bz, clock, 0.4); pond.onDabble?.(bx, bz, 0.4); }
          if (u >= 1) { b.strikeT = -1; b.strike = 0; b.hit = false; b.nextStrike = r.range(8, 22); }
        } else if (b.nextStrike < 0 && b.stepT <= 0) { b.strikeT = 0; b.hit = false; }
        if (b.stepT > 0) { // a slow stride forward on alternate legs
          b.stepT -= k; const sp = b.stepLen / 1.2;
          const nx = b.x + Math.cos(b.yaw) * sp * k, nz = b.z + Math.sin(b.yaw) * sp * k;
          if (inPond(nx, nz, 0.93)) { b.x = nx; b.z = nz; pond.sim && pond.simOn && r.float() < 0.12 && pond.sim.splat(b.x, b.z, 1.6, -0.12); } else b.stepT = 0;
          step = 1;
        } else if (b.nextStep < 0 && b.strikeT < 0) { b.stepT = 1.2; b.stepLen = r.range(6, 22); b.nextStep = r.range(7, 16); b.yaw += r.range(-0.35, 0.35); }
        if (b.headT < 0) { b.headT = r.range(1.5, 4); b.yaw += r.range(-0.08, 0.08); }
      }
    } else if (b.state === 'flee') {
      b.t += k; b.fly = Math.min(1, b.fly + k * 3);
      b.vx += (Math.cos(b.yaw) * 44 - b.vx) * k * 0.6; b.vz += (Math.sin(b.yaw) * 44 - b.vz) * k * 0.6; b.vy += (22 - b.vy) * k * 0.4;
      b.x += b.vx * k; b.z += b.vz * k; b.y += b.vy * k;
      if (b.t > 14 || Math.hypot(b.x - POND.x, b.z - POND.z) > 1700 || b.y > WATER_Y + 700) { b.state = 'gone'; b.t = 0; }
    } else if (b.state === 'return') {
      b.t += k; b.fly = 1;
      const tx = b.gx - b.x, tz = b.gz - b.z, ty = b.gy - b.y, dist = Math.hypot(tx, tz);
      const sp = Math.max(16, Math.min(40, dist * 0.35)), l = Math.hypot(tx, ty, tz) || 1;
      b.x += (tx / l) * sp * k; b.z += (tz / l) * sp * k; b.y += (ty / l) * sp * k * 0.9;
      b.yaw = Math.atan2(tz, tx);
      b.fly = dist > 25 ? 1 : Math.max(0.2, dist / 25);
      if (dist < 4 && b.y < WATER_Y + 8 || b.t > 40) this._land([b.gx, b.gz]);
    }
    // the matrix: the bird's +x along its heading
    const fly = b.state === 'flee' || b.state === 'return';
    const pitch = fly ? Math.atan2(b.state === 'flee' ? b.vy : (b.gy - b.y) * 0.5, Math.max(1, Math.hypot(b.vx || 8, b.vz || 8))) * 0.6 : 0;
    this._e.set(0, -b.yaw, pitch);
    this._m4.compose(V(b.x, b.y + (fly ? 0 : 0.5 + Math.sin(clock * 0.5) * 0.12), b.z), this._q.setFromEuler(this._e), this._s.setScalar(b.s));
    this.mesh.setMatrixAt(0, this._m4); this.mesh.instanceMatrix.needsUpdate = true;
    this.flyAttr.array[0] = b.fly; this.strikeAttr.array[0] = b.strike; this.legAttr.array[0] = step;
    this.flyAttr.needsUpdate = this.strikeAttr.needsUpdate = this.legAttr.needsUpdate = true;
    if (cam) this.mesh.visible = Math.abs(b.x - cam.x) < 1200 && Math.abs(b.z - cam.z) < 1200; // (not drawn from far away)
  }
}
