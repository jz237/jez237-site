import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RNG } from '../core/rng.js';
import { groundY } from './scenery.js';

// Robins in the garden (interactive modes, by day).
//
// A dozen or so small birds sit where a robin would: on the benches' backs, the lamps' arms, the kitchen garden's scarecrow and wall, the pergola's beams. Each
// turns its head now and then, and hops. APX-9 coming near (within a few lengths, or a good deal farther if it is flying hard) startles one: it flits up and away
// from the bee on quick wingbeats, to be gone for half a minute or so, and then comes back in over the lawn and settles on its spot again (not while the bee is
// still near it). They roost by night and are out in rain. One instanced mesh (a merged bird: back, breast, head, beak, tail, legs, two wings); the wings are
// folded or beating in the vertex shader, by a per-bird flag, so a bird in the air costs nothing on the CPU beyond its position.

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function birdGeo() {
  const parts = [];
  const col = (g, c, wing = 0, side = 0) => {
    const n = g.index ? g.toNonIndexed() : g, k = new THREE.Color(c), cnt = n.attributes.position.count;
    n.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: cnt * 3 }, (_, i) => [k.r, k.g, k.b][i % 3]), 3));
    n.setAttribute('aWing', new THREE.BufferAttribute(Float32Array.from({ length: cnt * 2 }, (_, i) => (i % 2 ? side : wing)), 2));
    n.deleteAttribute('uv');
    return n;
  };
  const ell = (sx, sy, sz, x, y, z, c) => { const g = new THREE.SphereGeometry(1, 9, 6); g.scale(sx, sy, sz); g.translate(x, y, z); parts.push(col(g, c)); };
  ell(0.46, 0.24, 0.26, 0, 0.3, 0, '#6a5238');          // the back
  ell(0.3, 0.2, 0.22, 0.2, 0.22, 0, '#e2602a');        // the red breast
  ell(0.3, 0.12, 0.2, -0.05, 0.14, 0, '#d8d0c0');      // the belly
  ell(0.2, 0.19, 0.19, 0.5, 0.42, 0, '#6a5238');       // the head
  ell(0.12, 0.11, 0.14, 0.58, 0.38, 0, '#e2602a');     // the face
  const beak = new THREE.ConeGeometry(0.05, 0.16, 5); beak.rotateZ(-Math.PI / 2); beak.translate(0.74, 0.42, 0); parts.push(col(beak, '#2a2420'));
  for (const sd of [-1, 1]) { ell(0.035, 0.035, 0.035, 0.62, 0.48, sd * 0.1, '#0a0a0a'); } // the eyes
  const tail = new THREE.BufferGeometry();
  tail.setAttribute('position', new THREE.Float32BufferAttribute([-0.38, 0.32, -0.05, -0.38, 0.32, 0.05, -0.78, 0.22, 0, -0.38, 0.32, 0.05, -0.38, 0.32, -0.05, -0.78, 0.22, 0], 3));
  tail.computeVertexNormals(); parts.push(col(tail, '#5a4630'));
  for (const sd of [-1, 1]) { const lg = new THREE.CylinderGeometry(0.014, 0.014, 0.2, 3); lg.translate(0.05, 0.1, sd * 0.07); parts.push(col(lg, '#4a3c30')); } // legs
  // the wings: a triangle from the shoulder out to a tip, pivoting at the shoulder (the shader folds or beats them)
  for (const sd of [-1, 1]) {
    const w = new THREE.BufferGeometry();
    w.setAttribute('position', new THREE.Float32BufferAttribute([0.15, 0.4, sd * 0.2, -0.2, 0.4, sd * 0.2, -0.05, 0.4, sd * 0.78, 0.15, 0.4, sd * 0.2, -0.05, 0.4, sd * 0.78, -0.2, 0.4, sd * 0.2], 3));
    w.computeVertexNormals(); parts.push(col(w, '#5a4630', 1, sd));
  }
  return mergeGeometries(parts);
}

export class Robins {
  // spots: [[x, y, z]]: where a robin might sit (world, y the height of its feet)
  constructor({ scenery, spots, quality }) {
    this.group = new THREE.Group();
    this.group.name = 'robins';
    const rng = new RNG('robins');
    this.rng = rng;
    this.low = quality?.tier === 'low';
    // a dozen, from the spots, kept apart
    const want = this.low ? 6 : 14, picked = [];
    const pool = [...spots];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng.float() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    for (const p of pool) {
      if (picked.length >= want) break;
      if (picked.every((q) => Math.hypot(q[0] - p[0], q[2] - p[2]) > 160)) picked.push(p);
    }
    const n = picked.length;
    this.birds = picked.map((p, i) => ({ home: V(p[0], p[1], p[2]), pos: V(p[0], p[1], p[2]), state: 'perch', t: 0, yaw: rng.range(0, TAU), yawT: 0, hop: 0, nextTurn: rng.range(1, 4), nextHop: rng.range(2, 8), vel: V(), goal: V(), s: rng.range(4.6, 5.8), away: 0, ph: rng.range(0, 100), pitch: 0 }));
    const geo = birdGeo();
    this.flyAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(n, 1)), 1);
    this.phAttr = new THREE.InstancedBufferAttribute(Float32Array.from({ length: Math.max(n, 1) }, (_, i) => this.birds[i]?.ph || 0), 1);
    geo.setAttribute('aFly', this.flyAttr); geo.setAttribute('aPh', this.phAttr);
    this.uni = { uT: { value: 0 } };
    const mat = scenery.ext({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide });
    const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey;
    mat.onBeforeCompile = (sh, r) => {
      prev.call(mat, sh, r);
      sh.uniforms.uRobinT = this.uni.uT;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec2 aWing; attribute float aFly, aPh; uniform float uRobinT;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          if ( aWing.x > 0.5 ) {
            // a wing: folded down the flank at rest, beating when the bird is flying (about an axis through the shoulder)
            float th = mix( 1.2, sin( uRobinT * 42.0 + aPh ) * 0.95 - 0.1, aFly ); // (positive turns the tips down)
            float A = aWing.y * th;
            float y0 = 0.4, z0 = aWing.y * 0.2, dy = transformed.y - y0, dz = transformed.z - z0;
            transformed.y = y0 + dy * cos( A ) - dz * sin( A );
            transformed.z = z0 + dy * sin( A ) + dz * cos( A );
          }`);
    };
    mat.customProgramCacheKey = () => key.call(mat) + '-robin';
    this.mesh = new THREE.InstancedMesh(geo, mat, Math.max(n, 1));
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = n;
    this.group.add(this.mesh);
    this.mesh.visible = n > 0;
    this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YZX'); this._s = V(); this._zero = new THREE.Matrix4().makeScale(0, 0, 0);
  }

  // bee: { pos, speed }; day: 1 by day, 0 by night; rain 0..1
  update(clock, dt, bee, day, rain = 0, cam = null) {
    this.uni.uT.value = clock;
    const k = Math.min(dt, 0.05), r = this.rng, m4 = this._m4, q = this._q, e = this._e, sc = this._s;
    const out = day > 0.35 && rain < 0.6;
    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      let fly = 0;
      const dx = bee?.pos ? b.pos.x - bee.pos.x : 1e5, dz = bee?.pos ? b.pos.z - bee.pos.z : 1e5, dy = bee?.pos ? b.pos.y - bee.pos.y : 1e5;
      const near = Math.hypot(dx, dz) < 38 + (bee?.speed || 0) * 0.9 && Math.abs(dy) < 80;
      if (b.state === 'perch') {
        if (!out) { this.mesh.setMatrixAt(i, this._zero); this.flyAttr.array[i] = 0; continue; } // (roosting, or sheltering)
        if (near) { // off it goes, away from the bee and up, to the far side of whatever is behind it
          const a = Math.atan2(dz, dx) + r.range(-0.5, 0.5), d = r.range(120, 200);
          b.state = 'flee'; b.t = 0; b.goal.set(b.pos.x + Math.cos(a) * d, b.pos.y + r.range(40, 90), b.pos.z + Math.sin(a) * d);
          b.vel.copy(b.goal).sub(b.pos).setLength(r.range(80, 105)); b.yaw = Math.atan2(-b.vel.z, b.vel.x); b.away = r.range(25, 70);
        } else {
          b.hop = Math.max(0, b.hop - k * 6);
          b.nextTurn -= k; b.nextHop -= k;
          if (b.nextTurn < 0) { b.nextTurn = r.range(1.2, 4.5); b.yawT = b.yaw + r.range(-0.9, 0.9); }
          b.yaw += (b.yawT - b.yaw) * Math.min(1, k * 7);
          if (b.nextHop < 0) { b.nextHop = r.range(3, 9); b.hop = 1; }
        }
      } else if (b.state === 'flee') {
        b.t += k; b.pos.addScaledVector(b.vel, k);
        b.pos.y += Math.sin(b.t * 14) * 8 * k; // (a flitting climb)
        fly = 1;
        if (b.pos.distanceTo(b.goal) < 12 || b.t > 4) { b.state = 'gone'; b.t = 0; }
      } else if (b.state === 'gone') {
        b.t += k;
        if (b.t > b.away && !(bee?.pos && Math.hypot(b.home.x - bee.pos.x, b.home.z - bee.pos.z) < 110) && out) {
          const a = r.range(0, TAU), d = r.range(150, 220);
          b.state = 'return'; b.t = 0; b.pos.set(b.home.x + Math.cos(a) * d, b.home.y + r.range(45, 85), b.home.z + Math.sin(a) * d);
        } else { this.mesh.setMatrixAt(i, this._zero); this.flyAttr.array[i] = 0; continue; }
      } else if (b.state === 'return') {
        b.t += k; fly = 1;
        const to = b.home.clone().sub(b.pos), dist = to.length();
        b.vel.copy(to).setLength(Math.max(24, Math.min(80, dist * 0.9)));
        b.pos.addScaledVector(b.vel, k);
        b.yaw = Math.atan2(-b.vel.z, b.vel.x);
        if (dist < 3 || b.t > 6) { b.state = 'perch'; b.pos.copy(b.home); b.nextTurn = 1; }
      }
      // the matrix: the bird along +x, turned by yaw (about y, three's sign: -atan2(z, x)); pitched along its path in the air
      if (fly) { const hv = Math.hypot(b.vel.x, b.vel.z); b.yaw = Math.atan2(-b.vel.z, b.vel.x); b.pitch = Math.atan2(b.vel.y, Math.max(hv, 1)) * 0.7; } else b.pitch = 0;
      e.set(0, b.yaw, b.pitch);
      m4.compose(V(b.pos.x, b.pos.y + (fly ? 0 : Math.sin(Math.min(1, b.hop) * Math.PI) * 2.4), b.pos.z), q.setFromEuler(e), sc.setScalar(b.s));
      this.mesh.setMatrixAt(i, m4);
      this.flyAttr.array[i] = fly;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.flyAttr.needsUpdate = true;
    if (cam) { // (not drawn when none of them is anywhere near the camera: a bird is a few pixels at a thousand units)
      let near = false;
      for (const b of this.birds) if (b.state !== 'gone' && Math.abs(b.pos.x - cam.x) < 1100 && Math.abs(b.pos.z - cam.z) < 1100) { near = true; break; }
      this.mesh.visible = near;
    }
  }
}
