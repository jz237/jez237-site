import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (t: number) => {t = clamp(t); return t * t * (3 - 2 * t);};
/** Paper-thin horn of this size falls no faster (m/s). */
const FALLS = .42;

/** What it falls past, lands on and is moved by. */
export interface Around {
  /** Height of whatever lies under a place. */
  height(x: number, z: number): number;
  /** Standing water, or -Infinity. */
  water(x: number, z: number): number;
  sand(x: number, z: number): boolean;
  /** Trunk and tail as balls it slides off. */
  body: {at: THREE.Vector3; r: number}[];
}

/**
 * A piece of shed skin: it slips off the body, sways down as light things do,
 * lies down on what is there, and stays until it is covered by sand, blown on,
 * or taken out.
 */
export class Slough {
  phase: 'falls' | 'settles' | 'lies' | 'sinks' | 'taken' | 'gone' = 'falls';
  /** Seconds it has lain there. */
  age = 0;
  onSand = false;
  private t = 0;
  private v = new THREE.Vector3();
  private turn = new THREE.Quaternion();
  private goal: Float32Array | null = null; private start: Float32Array | null = null;
  private base = 0; private sunk = 0;
  private a = new THREE.Vector3(); private q = new THREE.Quaternion();
  private sway: number; private way: number;

  /** `out`: the way it faced; `r`: about half its width (m). */
  constructor(readonly mesh: THREE.Mesh, private out: THREE.Vector3, readonly r: number, private rnd: () => number = Math.random) {
    mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'shed skin';
    this.sway = rnd() * 6.28; this.way = rnd() * 6.28; this.v.copy(out).multiplyScalar(.10); this.v.y += .03;
    mesh.geometry.computeBoundingSphere();
  }
  /** One of the same make, for its shader. */
  static sample() {
    const g = new THREE.BufferGeometry(), n = (k: number) => new THREE.Float32BufferAttribute(new Float32Array(3 * k), k);
    for (const [name, k] of [['position', 3], ['normal', 3], ['rest', 3], ['restN', 3], ['aux', 4], ['way', 4]] as const) g.setAttribute(name, n(k)); g.setIndex([0, 1, 2]); return g;
  }

  /** Lays it down at once somewhere, as if it had been there for some time. */
  put(x: number, z: number, by: Around) {
    const {mesh, a} = this, h = by.height(x, z), flip = this.rnd() < .5 ? -1 : 1; mesh.position.set(x, h + .004, z);
    mesh.quaternion.premultiply(this.q.setFromUnitVectors(this.out, UP.clone().multiplyScalar(flip))).premultiply(this.q.setFromAxisAngle(UP, this.rnd() * 6.28)); a.set(0, 0, 0);
    this.lie(by); (mesh.geometry.attributes.position.array as Float32Array).set(this.goal!); mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.computeVertexNormals();
    this.phase = 'lies'; this.goal = this.start = null; this.out.set(0, 1, 0); this.age = this.rnd() * 120;
  }
  /** A breath of air under it, the way `along` points. */
  blow(along: THREE.Vector3) {if (this.phase === 'gone' || this.phase === 'taken') return; this.phase = 'falls'; this.t = 0; this.v.copy(along); this.goal = null; this.out.set(0, 1, 0);}
  /** Picked up by the visitor. */
  take() {if (this.phase !== 'gone') {this.phase = 'taken'; this.t = 0;}}
  /** Sand drifts over it. */
  bury() {if (this.phase === 'lies') {this.phase = 'sinks'; this.t = 0;}}

  step(dt: number, by: Around) {
    const {mesh, v, a} = this, p = mesh.position; this.t += dt;
    if (this.phase === 'falls') {
      // It meets the air flat on: it sinks slowly, swinging from side to side.
      const swing = Math.sin(this.sway + this.t * 7.5), k = 1 - Math.exp(-dt * 7);
      v.y += (-FALLS - v.y) * k * clamp(this.t * 5); a.set(Math.cos(this.way), 0, Math.sin(this.way)).multiplyScalar(swing * .10);
      v.x += (a.x - v.x) * k * .6; v.z += (a.z - v.z) * k * .6;
      p.addScaledVector(v, dt);
      for (const b of by.body) {
        a.subVectors(p, b.at); const d = a.length(), r = b.r + .003; if (d >= r || d < 1e-5) continue;
        // (Over the flank and down, not through it.)
        a.divideScalar(d); p.addScaledVector(a, Math.min(r - d, .45 * dt)); const into = v.dot(a); if (into < 0) v.addScaledVector(a, -into); a.y = 0; v.addScaledVector(a, .5 * dt);
      }
      // It turns flat, whichever side comes up, and rocks a little.
      a.copy(this.out); const flip = a.y < -.2 ? -1 : 1; this.q.setFromUnitVectors(a, UP.clone().multiplyScalar(flip)); this.turn.identity().slerp(this.q, 1 - Math.exp(-dt * 3.2));
      this.q.setFromAxisAngle(a.set(Math.sin(this.way), 0, -Math.cos(this.way)), Math.cos(this.sway + this.t * 7.5) * 1.6 * dt); this.turn.premultiply(this.q);
      mesh.quaternion.premultiply(this.turn); this.out.applyQuaternion(this.turn);
      const water = by.water(p.x, p.z), under = Math.max(by.height(p.x, p.z), water);
      if (p.y < under + this.r * .28 + .001 || this.t > 9) this.lie(by);
      return;
    }
    if (this.phase === 'settles') {
      const k = smooth(this.t / .55), at = mesh.geometry.attributes.position as THREE.BufferAttribute, arr = at.array as Float32Array;
      for (let i = 0; i < arr.length; i++) arr[i] = this.start![i] + (this.goal![i] - this.start![i]) * k;
      at.needsUpdate = true;
      if (this.t >= .55) {this.phase = 'lies'; this.goal = this.start = null; mesh.geometry.computeVertexNormals();}
      return;
    }
    if (this.phase === 'lies') {
      this.age += dt;
      // What it lay on may have gone (water, a hand, a bath): then it falls on.
      if (Math.floor(this.age * 2) !== Math.floor((this.age - dt) * 2)) {
        const under = Math.max(by.height(p.x, p.z), by.water(p.x, p.z));
        if (under < this.base - .004) this.blow(a.set(0, 0, 0)); else if (under > this.base + .03) this.phase = 'gone'; else if (under > this.base + .0025) {p.y += under - this.base; this.base = under;}
      }
      return;
    }
    if (this.phase === 'sinks') {const d = dt * .006 / 80; p.y -= d; if ((this.sunk += d) > .007) this.phase = 'gone'; return;}
    if (this.phase === 'taken') {
      // Between two fingers: up and out of the case.
      const k = smooth(this.t / .9); p.y += k * .75 * dt; p.z += k * .25 * dt; mesh.rotateX(dt * .7); if (this.t > 1.25) this.phase = 'gone';
    }
  }

  /** Comes to rest: it gives way to what is under it, and stays a little curled. */
  private lie(by: Around) {
    const {mesh, a} = this, at = mesh.geometry.attributes.position as THREE.BufferAttribute, n = at.count, p = mesh.position;
    this.phase = 'settles'; this.t = 0; this.start = Float32Array.from(at.array as Float32Array); this.goal = new Float32Array(n * 3);
    this.base = Math.max(by.height(p.x, p.z), by.water(p.x, p.z)); this.onSand = by.sand(p.x, p.z) && by.water(p.x, p.z) < this.base; mesh.updateMatrixWorld(true);
    const back = mesh.matrixWorld.clone().invert(), world: number[] = []; let low = Infinity, least = Infinity;
    for (let i = 0; i < n; i++) {a.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld); a.toArray(world, i * 3); low = Math.min(low, a.y);}
    // Dry, it curls: its sides roll up, or it stands on them like a tile, and it buckles across.
    const ca = Math.cos(this.way), sa = Math.sin(this.way), dome = Math.sin(this.sway * 5) < -.2, high = this.r * (.26 + .20 * Math.abs(Math.sin(this.sway * 3))), R = Math.max(this.r * .95, .004);
    for (let i = 0; i < n; i++) {
      a.fromArray(world, i * 3); const h = a.y - low, u = ((a.x - p.x) * ca + (a.z - p.z) * sa) / R, w = ((a.z - p.z) * ca - (a.x - p.x) * sa) / R;
      const roll = Math.min(1.6, u * u), wave = .5 + .5 * Math.sin(w * 3.1 + this.sway) * Math.cos(u * 2.3 + this.way), curl = high * (dome ? Math.max(0, 1 - roll) * (.75 + .25 * wave) : roll * (.45 + .55 * wave)) + this.r * .07 * wave, up = .0022 * (1 - Math.exp(-h / .006)) + curl;
      // What rolls up draws in.
      const drawn = 1 - .13 * Math.min(1, u * u); a.x = p.x + (u * drawn * ca - w * sa) * R; a.z = p.z + (u * drawn * sa + w * ca) * R;
      let g = Math.max(by.height(a.x, a.z), by.water(a.x, a.z)); if (Math.abs(g - this.base) > .006) g = this.base;
      a.y = g + .0003 + up; least = Math.min(least, up); a.toArray(this.goal, i * 3);
    }
    // However it has curled, somewhere it touches the ground.
    for (let i = 0; i < n; i++) {a.fromArray(this.goal, i * 3); a.y -= least; a.applyMatrix4(back).toArray(this.goal, i * 3);}
  }

  dispose() {this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.phase = 'gone';}
}
