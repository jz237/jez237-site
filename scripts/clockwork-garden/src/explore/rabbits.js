import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RNG } from '../core/rng.js';
import { groundY, inPond } from './scenery.js';

// Wild rabbits on the garden's lawns (interactive modes, by day).
//
// A handful sit about on the open grass: they nibble (the head bobs down and up in bursts), now and then sit up and look about with their ears up, and every so often hop
// a few lengths to a fresh patch. APX-9 coming near (within about 70 units, a good deal more if it flies fast, and low) sends one bolting away from it in a run of long
// arcing hops, ears laid back, white tail flashing; it is out of sight a half minute or so, and then it is back on the grass again somewhere near where it began (not
// while the bee is still close). They are out by day and in the cooler evening, in by night, and out of the rain. One instanced mesh; the head and ears move in the vertex
// shader (per-vertex part, per-instance head and flight), so a rabbit costs one matrix a frame.

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// parts: 0 body, 1 head (bobs about the neck), 2 ears (lie back in flight)
function rabbitGeo() {
  const parts = [];
  const add = (g, rgb, part = 0) => {
    const n = g.index ? g.toNonIndexed() : g, k = new THREE.Color(rgb), cnt = n.attributes.position.count;
    n.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: cnt * 3 }, (_, i) => [k.r, k.g, k.b][i % 3]), 3));
    n.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(cnt).fill(part), 1));
    n.deleteAttribute('uv');
    parts.push(n);
  };
  const ell = (sx, sy, sz, x, y, z, c, part = 0, rz = 0) => { const g = new THREE.SphereGeometry(1, 9, 7); g.scale(sx, sy, sz); if (rz) g.rotateZ(rz); g.translate(x, y, z); add(g, c, part); };
  ell(4.5, 3.7, 3.4, -1.6, 3.7, 0, '#85735b');          // the haunches
  ell(5.2, 3.1, 3.0, 1.0, 3.5, 0, '#9b8870');           // the back
  ell(4.2, 1.5, 2.6, 0.8, 1.9, 0, '#dacfba');           // the pale belly
  ell(1.7, 1.7, 1.7, -6.0, 4.1, 0, '#f4f1ea');          // the white scut
  ell(1.2, 0.5, 0.9, -2.4, 0.6, 1.9, '#7a6850');        // hind feet
  ell(1.2, 0.5, 0.9, -2.4, 0.6, -1.9, '#7a6850');
  ell(0.7, 1.3, 0.7, 3.8, 1.2, 1.0, '#9b8870');         // forelegs
  ell(0.7, 1.3, 0.7, 3.8, 1.2, -1.0, '#9b8870');
  // the head, about the neck at (4.3, 4.2)
  ell(2.5, 2.1, 2.1, 6.2, 5.0, 0, '#a08d74', 1);
  ell(1.1, 0.9, 1.5, 8.2, 4.5, 0, '#a08d74', 1);        // the muzzle
  ell(0.35, 0.3, 0.3, 9.2, 4.7, 0, '#cf8b8b', 1);       // the nose
  for (const sd of [-1, 1]) ell(0.4, 0.4, 0.4, 7.0, 5.7, sd * 1.3, '#17130f', 1);
  for (const sd of [-1, 1]) { // the ears, long, tilted back and out
    const e = new THREE.ConeGeometry(0.75, 6, 5); e.translate(0, 3, 0); e.scale(1, 1, 0.45); e.rotateZ(0.28); e.rotateX(sd * 0.22); e.translate(5.6, 6.4, sd * 0.9);
    add(e, '#8a765e', 2);
  }
  return mergeGeometries(parts);
}

export class Rabbits {
  // spots: [[x, z]]: open grass
  constructor({ scenery, spots, quality }) {
    this.group = new THREE.Group();
    this.group.name = 'rabbits';
    const rng = new RNG('rabbits');
    this.rng = rng;
    const want = quality?.tier === 'low' ? 4 : 9, picked = [];
    const pool = [...spots];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng.float() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    for (const p of pool) {
      if (picked.length >= want) break;
      if (picked.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 260)) picked.push(p);
    }
    const n = picked.length;
    this.rs = picked.map((p, i) => ({ hx: p[0], hz: p[1], x: p[0], z: p[1], yaw: rng.range(0, TAU), state: 'sit', t: 0, head: 0, nibble: rng.range(1, 5), nextHop: rng.range(4, 12), hopT: -1, hopLen: 0, vx: 0, vz: 0, fly: 0, s: rng.range(0.9, 1.15), away: 0, grow: 1, up: 0, ph: rng.range(0, 99) }));
    const geo = rabbitGeo();
    this.headAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(n, 1)), 1);
    this.flyAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(n, 1)), 1);
    geo.setAttribute('aHead', this.headAttr); geo.setAttribute('aFly', this.flyAttr);
    const mat = scenery.ext({ color: '#ffffff', vertexColors: true });
    const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey;
    mat.onBeforeCompile = (sh, r) => {
      prev.call(mat, sh, r);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute float aPart, aHead, aFly;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          {
            vec3 p = transformed;
            if ( aPart > 0.5 ) {
              // the head: nose down to the grass when nibbling (about the neck)
              float A = aHead * 0.75, dx = p.x - 4.3, dy = p.y - 4.2;
              p.x = 4.3 + dx * cos( A ) + dy * sin( A );
              p.y = 4.2 - dx * sin( A ) + dy * cos( A );
              if ( aPart > 1.5 ) {
                // the ears: up when alert, laid flat along the back when running (about their roots)
                float B = aFly * 1.05 - aHead * 0.2, ex = p.x - 5.6, ey = p.y - 6.4;
                p.x = 5.6 + ex * cos( B ) + ey * sin( B );
                p.y = 6.4 - ex * sin( B ) + ey * cos( B );
              }
            }
            transformed = p;
          }`);
    };
    mat.customProgramCacheKey = () => key.call(mat) + '-rabbit';
    this.mesh = new THREE.InstancedMesh(geo, mat, Math.max(n, 1));
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = n;
    this.mesh.visible = n > 0;
    this.group.add(this.mesh);
    this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YZX'); this._s = V(); this._zero = new THREE.Matrix4().makeScale(0, 0, 0);
  }

  _ok(x, z) { return !inPond(x, z, 1.25); }

  // bee: { pos, speed }; day: 1 by day, 0 by night; rain 0..1
  update(clock, dt, bee, day, rain = 0, cam = null) {
    const k = Math.min(dt, 0.05), r = this.rng, out = day > 0.3 && rain < 0.6;
    for (let i = 0; i < this.rs.length; i++) {
      const b = this.rs[i];
      const dx = bee?.pos ? b.x - bee.pos.x : 1e5, dz = bee?.pos ? b.z - bee.pos.z : 1e5, gy = groundY(b.x, b.z);
      const near = Math.hypot(dx, dz) < 70 + (bee?.speed || 0) * 1.1 && (bee?.pos ? bee.pos.y - gy : 1e5) < 110;
      let hopping = false;
      if (b.state === 'gone') {
        b.t += k;
        if (b.t > b.away && out && !(bee?.pos && Math.hypot(b.hx - bee.pos.x, b.hz - bee.pos.z) < 140)) {
          const a = r.range(0, TAU), d = r.range(0, 60);
          b.x = b.hx + Math.cos(a) * d; b.z = b.hz + Math.sin(a) * d;
          if (!this._ok(b.x, b.z)) { b.x = b.hx; b.z = b.hz; }
          b.state = 'sit'; b.grow = 0; b.head = 0; b.nibble = r.range(1, 4); b.hopT = -1;
        } else { this.mesh.setMatrixAt(i, this._zero); continue; }
      }
      if (b.state === 'sit') {
        if (!out) { b.state = 'gone'; b.t = 0; b.away = r.range(20, 60); this.mesh.setMatrixAt(i, this._zero); continue; }
        b.grow = Math.min(1, b.grow + k * 2.5);
        if (near) { // bolt: away from the bee, a run of long hops
          const a = Math.atan2(dz, dx) + r.range(-0.45, 0.45);
          b.state = 'flee'; b.t = 0; b.yaw = a; b.vx = Math.cos(a) * 78; b.vz = Math.sin(a) * 78; b.away = r.range(25, 70); b.hopT = 0;
        } else {
          b.nibble -= k; b.nextHop -= k;
          // nibbling: the head down in bursts, then up to look about
          const up = b.nibble < 0 && b.nibble > -r.range(1.2, 2.4);
          if (b.nibble < -2.4) b.nibble = r.range(2.5, 7);
          b.up += ((b.nibble < 0 ? 1 : 0) - b.up) * Math.min(1, k * 6);
          b.head = b.nibble < 0 ? 0 : 0.5 + 0.5 * Math.sin(clock * 7.5 + b.ph) * (0.6 + 0.4 * Math.sin(clock * 1.7 + b.ph * 2));
          if (b.hopT >= 0) { // a short hop: two or three, to a fresh patch
            b.hopT += k;
            const u = b.hopT / 0.42;
            const nx = b.x + Math.cos(b.yaw) * (b.hopLen / 0.42) * k, nz = b.z + Math.sin(b.yaw) * (b.hopLen / 0.42) * k;
            if (this._ok(nx, nz)) { b.x = nx; b.z = nz; }
            hopping = true;
            if (u >= 1) { b.hopT = -1; if (b.hopsLeft > 0) { b.hopsLeft--; b.hopT = 0; } }
          } else if (b.nextHop < 0 && b.nibble > 0) { b.nextHop = r.range(6, 16); b.hopsLeft = Math.floor(r.range(0, 3)); b.hopT = 0; b.hopLen = r.range(5, 12); b.yaw += r.range(-1.2, 1.2); b.head = 0; }
        }
      } else if (b.state === 'flee') {
        b.t += k; b.fly = Math.min(1, b.fly + k * 5); b.head = 0;
        const sp = 1 - Math.min(1, Math.max(0, (b.t - 1.6) / 0.8)) * 0.8; // (it slows at the end of the run)
        const nx = b.x + b.vx * k * sp, nz = b.z + b.vz * k * sp;
        if (this._ok(nx, nz)) { b.x = nx; b.z = nz; } else { b.vx *= -0.6; b.vz *= -0.6; b.yaw += Math.PI; }
        hopping = true; b.hopT = (b.t % 0.36) / 0.36 * 0.42;
        if (b.t > 2.4) { b.state = 'gone'; b.t = 0; b.fly = 0; this.mesh.setMatrixAt(i, this._zero); continue; }
      }
      // the matrix: the rabbit's +x along its heading; a hop is an arc, pitched along it
      const fl = b.state === 'flee';
      const hp = hopping ? Math.min(1, Math.max(0, b.hopT / (fl ? 0.42 : 0.42))) : 0;
      const hh = hopping ? Math.sin(Math.PI * hp) * (fl ? 9 : 4.6) : 0;
      const pitch = hopping ? Math.cos(Math.PI * hp) * (fl ? 0.55 : 0.3) : (b.up > 0.5 ? 0.35 * b.up : 0); // (sitting up to look)
      this._e.set(0, -b.yaw, pitch);
      this._m4.compose(V(b.x, gy - 0.6 + hh, b.z), this._q.setFromEuler(this._e), this._s.setScalar(b.s * b.grow));
      this.mesh.setMatrixAt(i, this._m4);
      this.headAttr.array[i] = b.head; this.flyAttr.array[i] = fl ? 1 : 0;
    }
    this.mesh.instanceMatrix.needsUpdate = true; this.headAttr.needsUpdate = true; this.flyAttr.needsUpdate = true;
    if (cam) { // (not drawn when none of them is anywhere near the camera)
      let near = false;
      for (const b of this.rs) if (b.state !== 'gone' && Math.abs(b.x - cam.x) < 1000 && Math.abs(b.z - cam.z) < 1000) { near = true; break; }
      this.mesh.visible = near;
    }
  }
}
