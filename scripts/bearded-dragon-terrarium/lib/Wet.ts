import * as THREE from 'three';
import {TANK} from './Case';
import type {LizardModel} from './LizardModel';

/** Side of a cell of damp sand (m), and how long sand and skin take to dry (s). */
const CELL = .005, SAND_DRIES = 170, SKIN_DRIES = 190, BEADS_DRY = 95;
/** How far above the water skin is wetted through, by what creeps up between the scales and laps against it, and how far a little; and how much higher that goes on legs, which stir it (m). */
const CREEP = .008, LAP = .021, STIRRED = .009;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Where the sand is damp, as a picture for its shader. */
export class DampSand {
  readonly nx = Math.ceil(TANK.w / CELL); readonly nz = Math.ceil(TANK.d / CELL);
  readonly texture: THREE.DataTexture;
  private wet = new Float32Array(this.nx * this.nz);
  private data = new Uint8Array(this.nx * this.nz);
  private dirty = false; private wait = 0; private waited = 0;
  /** Any of it still damp. */
  any = false;

  constructor() {
    this.texture = new THREE.DataTexture(this.data, this.nx, this.nz, THREE.RedFormat);
    this.texture.magFilter = this.texture.minFilter = THREE.LinearFilter; this.texture.unpackAlignment = 1; this.texture.needsUpdate = true;
  }
  /** Width and depth the picture covers (m). */
  get size() {return new THREE.Vector2(this.nx * CELL, this.nz * CELL);}
  at(x: number, z: number) {const i = Math.floor((x + TANK.w / 2) / CELL), j = Math.floor((z + TANK.d / 2) / CELL); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? 0 : this.wet[j * this.nx + i];}

  /** Water soaks in round a place. */
  drop(x: number, z: number, r: number, amount: number) {
    const fx = (x + TANK.w / 2) / CELL - .5, fz = (z + TANK.d / 2) / CELL - .5, n = Math.max(1, r / CELL);
    for (let j = Math.max(0, Math.ceil(fz - n)); j <= Math.min(this.nz - 1, Math.floor(fz + n)); j++) for (let i = Math.max(0, Math.ceil(fx - n)); i <= Math.min(this.nx - 1, Math.floor(fx + n)); i++) {
      const q = ((i - fx) ** 2 + (j - fz) ** 2) / (n * n), k = j * this.nx + i;
      if (q < 1) this.wet[k] = Math.min(1, this.wet[k] + amount * (1 - q));
    }
    this.dirty = this.any = true;
  }
  step(dt: number) {
    if (!this.any) return;
    // Drying is far too slow to see happen.
    if ((this.waited += dt) >= .5) {
      const t = this.waited / SAND_DRIES; this.waited = 0; this.any = false;
      for (let k = 0; k < this.wet.length; k++) if (this.wet[k]) {this.wet[k] = Math.max(0, this.wet[k] - t * (1.3 - .5 * this.wet[k])); if (this.wet[k]) this.any = true;}
      this.dirty = true;
    }
    if ((this.wait -= dt) < 0 && this.dirty) {
      for (let k = 0; k < this.wet.length; k++) this.data[k] = this.wet[k] * 255;
      this.texture.needsUpdate = true; this.dirty = false; this.wait = .08;
    }
  }
}

/** The skin's picture: seen from above in the shape the body was modelled in, this many texels along and across (sculpt cm). */
const ALONG = 100, ACROSS = 48, X0 = -17.6, Z0 = -7.6, X1 = 13.6, Z1 = 7.6;

/**
 * Which parts of the dragon are wet. A few hundred places on its skin stand for
 * the rest: each is followed in the case, so that water wets what it really
 * reaches. Red is how wet the skin is above, green below, blue the drops on it.
 */
export class WetSkin {
  readonly texture: THREE.DataTexture;
  private data = new Uint8Array(ALONG * ACROSS * 4);
  private spots: {id: number; under: boolean; p: THREE.Vector3; n: THREE.Vector3; wet: number; beads: number; head: boolean; leg: boolean}[] = [];
  private nearest: Uint16Array;
  private turn = 0; private wait = 0; private dirty = false;
  private v = new THREE.Vector3();
  /** The wettest of it, and how much of it is wet. */
  most = 0; share = 0;

  constructor(private lizard: LizardModel) {
    const {position, normal} = lizard.mesh.geometry.attributes, taken = new Set<string>(), rest: THREE.Vector3[] = [];
    for (let id = 0; id < position.count; id++) {
      const x = position.getX(id), z = position.getZ(id), under = normal.getY(id) < -.15, key = `${Math.floor(x / 1.15)},${Math.floor(z / .8)},${under}`;
      if (taken.has(key)) continue;
      taken.add(key); rest.push(new THREE.Vector3(x, under ? 1 : 0, z));
      this.spots.push({id, under, p: new THREE.Vector3(), n: new THREE.Vector3().fromBufferAttribute(normal, id), wet: 0, beads: 0, head: x > 9.2, leg: Math.abs(z) > 3.2});
    }
    this.nearest = new Uint16Array(ALONG * ACROSS * 2);
    for (let side = 0; side < 2; side++) for (let j = 0; j < ACROSS; j++) for (let i = 0; i < ALONG; i++) {
      const x = X0 + (i + .5) / ALONG * (X1 - X0), z = Z0 + (j + .5) / ACROSS * (Z1 - Z0); let best = 0, far = Infinity;
      rest.forEach((p, k) => {const d = p.y === side ? (p.x - x) ** 2 + (p.z - z) ** 2 : Infinity; if (d < far) {far = d; best = k;}});
      this.nearest[(j * ALONG + i) * 2 + side] = best;
    }
    this.texture = new THREE.DataTexture(this.data, ALONG, ACROSS); this.texture.magFilter = this.texture.minFilter = THREE.LinearFilter; this.texture.needsUpdate = true;
    for (const s of this.spots) this.follow(s);
  }
  /** For the shader: where the picture lies on the body. */
  static readonly place = new THREE.Vector4(X0, Z0, X1 - X0, Z1 - Z0);

  private follow(s: WetSkin['spots'][number]) {
    const {mesh} = this.lizard; s.p.fromBufferAttribute(mesh.geometry.attributes.position, s.id); mesh.applyBoneTransform(s.id, s.p); s.p.applyMatrix4(mesh.matrixWorld);
  }

  /**
   * One step. `level` tells how high water stands at a place (-Infinity where
   * there is none). Returns the places that have just come out of it, dripping.
   */
  step(dt: number, level?: (x: number, z: number) => number) {
    const {spots} = this, each = Math.min(spots.length, 54);
    if (this.most || level) for (let k = 0; k < each; k++) {
      const s = spots[this.turn = (this.turn + 1) % spots.length]; this.follow(s);
      if (!level) continue;
      const over = s.p.y - level(s.p.x, s.p.z) - (s.leg ? STIRRED : 0); if (over > LAP) continue;
      const wet = 1 - clamp((over - CREEP) / (LAP - CREEP));
      if (s.wet < wet) {this.dirty = true; s.wet = wet;}
      s.beads = Math.max(s.beads, s.p.y < level(s.p.x, s.p.z) ? .35 : .6 * wet);
    }
    if (!this.most && !this.dirty) return;
    if ((this.wait += dt) < .1) return;
    const t = this.wait; this.wait = 0; this.most = 0; let sum = 0;
    for (const s of spots) {
      s.wet = Math.max(0, s.wet - t / SKIN_DRIES); s.beads = Math.max(0, s.beads - t / BEADS_DRY);
      this.most = Math.max(this.most, s.wet); sum += s.wet;
    }
    this.share = sum / spots.length;
    const {data, nearest} = this;
    for (let k = 0; k < ALONG * ACROSS; k++) {
      const top = spots[nearest[k * 2]], low = spots[nearest[k * 2 + 1]];
      data[k * 4] = top.wet * 255; data[k * 4 + 1] = low.wet * 255; data[k * 4 + 2] = top.beads * 255;
    }
    this.texture.needsUpdate = true; this.dirty = false;
  }

  /** Fine spray from `from`: `share(p)` is how much of it passes a place. Returns how much the head and the whole body caught. */
  spray(from: THREE.Vector3, share: (p: THREE.Vector3) => number) {
    let head = 0, heads = 0, body = 0;
    for (const s of this.spots) {
      this.follow(s);
      let caught = share(s.p);
      if (s.head) heads++;
      if (caught < .002) continue;
      // What faces away from it, or hangs in the body's own shade, gets little.
      this.v.subVectors(from, s.p).normalize();
      caught *= s.under ? .08 : 1;
      s.wet = clamp(s.wet + caught * .55); s.beads = clamp(s.beads + caught * .6);
      body += caught; if (s.head) head += caught;
      this.dirty = true;
    }
    if (this.dirty) this.most = Math.max(this.most, .01);
    return {head: head / Math.max(1, heads), body: body / this.spots.length};
  }
  /** A wet place to drip from, or null. */
  drip(random: () => number) {const s = this.spots[Math.floor(random() * this.spots.length)]; return s.wet > .55 && (s.under || s.p.y < .1) ? s.p : null;}
}
