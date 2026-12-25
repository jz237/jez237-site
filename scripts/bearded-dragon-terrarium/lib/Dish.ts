import * as THREE from 'three';
import type {Surface} from './Surface';

import {createFoodTray, FOOD_HEIGHT} from './FoodTray';

/** One leaf or chunk: where it lies in the full dish, where it settles as the
 * heap goes down, and its half-size. */
interface Piece {mesh: THREE.Mesh; origin: THREE.Vector3; home: THREE.Vector3; at: THREE.Vector3; rest: THREE.Vector3; half: THREE.Vector3}

/**
 * A shallow stone dish of chopped greens and squash on the floor. The dragon
 * grazes from it now and then, a mouthful at a time: what it takes goes up with
 * its jaws and vanishes in them, and the heap goes down until it is refilled.
 */
export class Dish {
  readonly group = new THREE.Group();
  readonly bowl: THREE.Mesh;
  readonly centre = new THREE.Vector3();
  readonly radius = 0.057;
  private pieces: Piece[] = [];
  /** What hangs from the jaws, with its offset from the middle of the mouthful. */
  private mouthful: {mesh: THREE.Mesh; dx: number; turn: number}[] = [];
  readonly foodHeight = FOOD_HEIGHT;

  constructor(surface: Pick<Surface, 'heightAt'>, x: number, z: number, stonePhoto?: THREE.Texture) {
    this.centre.set(x, surface.heightAt(x, z), z);
    const {bowl, portions} = createFoodTray(this.centre, this.radius, stonePhoto);
    this.bowl = bowl;
    this.group.add(bowl, ...portions);
    for (const portion of portions) for (const child of portion.children) {
      const mesh = child as THREE.Mesh, home = portion.position.clone().add(mesh.position);
      mesh.geometry.computeBoundingBox();
      this.pieces.push({mesh, origin: portion.position, home, at: home.clone(), rest: home.clone(), half: mesh.geometry.boundingBox!.getSize(new THREE.Vector3()).multiplyScalar(.5)});
    }
    this.group.name = 'greens-dish';
  }

  /** Pieces left in the dish, and how many it holds when full. */
  get remaining() {return this.pieces.reduce((n, p) => n + (p.mesh.visible ? 1 : 0), 0);}
  get capacity() {return this.pieces.length;}
  /** How far out the rim reaches in the direction of (dx, dz). */
  rim(dx: number, dz: number) {
    const angle = Math.atan2(dz / .86, dx / 1.08);
    return this.radius * 1.13 * 1.045 * Math.hypot(Math.cos(angle) * 1.08, Math.sin(angle) * .86);
  }

  /** The piece that lies handiest for a mouth coming down at `p`: the nearest,
   * and rather one on top of the heap. `score` may add a preference. */
  choose(p: THREE.Vector3, score: (at: THREE.Vector3) => number = () => 0) {
    let best: Piece | null = null, least = Infinity;
    for (const q of this.pieces) if (q.mesh.visible) {
      const cost = Math.hypot(q.at.x - p.x, q.at.z - p.z) - (q.at.y - this.centre.y) + score(q.at);
      if (cost < least) {least = cost; best = q;}
    }
    return best;
  }

  /** From `p` to the surface of a piece as it lies there. */
  distance(piece: Piece, p: THREE.Vector3) {
    const q = p.clone().sub(piece.at).applyQuaternion(piece.mesh.quaternion.clone().invert());
    return q.distanceTo(q.clone().clamp(piece.half.clone().negate(), piece.half));
  }

  /** The jaws close on a piece and whatever lies against it. */
  bite(piece: Piece, mouth: THREE.Vector3) {
    this.swallow();
    const near = this.pieces.filter((q) => q !== piece && q.mesh.visible && this.distance(q, mouth) < .005)
      .sort((a, b) => a.at.distanceToSquared(mouth) - b.at.distanceToSquared(mouth)).slice(0, 2);
    [piece, ...near].forEach((q, i) => {
      q.mesh.visible = false;
      const mesh = new THREE.Mesh(q.mesh.geometry, q.mesh.material);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = 'mouthful';
      mesh.position.copy(q.at);
      this.group.add(mesh);
      this.mouthful.push({mesh, dx: [0, .004, -.004][i], turn: [.25, -.5, .8][i]});
    });
    // The muzzle draws the rest of the heap together as it goes down.
    const full = this.remaining / this.capacity, spread = .35 + .65 * Math.sqrt(full);
    for (const q of this.pieces) if (q.mesh.visible) q.rest.set(
      THREE.MathUtils.lerp(this.centre.x, q.home.x, spread), this.centre.y + .009 + (q.home.y - this.centre.y - .009) * (.3 + .7 * full),
      THREE.MathUtils.lerp(this.centre.z, q.home.z, spread));
  }

  get inJaws() {return this.mouthful.length > 0;}

  /** The mouthful sticks out crosswise in front of the jaws and is drawn in and
   * shortened as it is chewed (`eaten` 0..1). */
  carry(mouth: THREE.Vector3, forward: THREE.Vector3, eaten: number) {
    const side = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(side, forward);
    const basis = new THREE.Matrix4().makeBasis(side, up, forward.clone().negate());
    for (const {mesh, dx, turn} of this.mouthful) {
      mesh.position.copy(mouth).addScaledVector(forward, .007 * (1 - 1.8 * eaten)).addScaledVector(side, dx * (1 - eaten)).addScaledVector(up, -.0015);
      mesh.quaternion.setFromRotationMatrix(basis).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, .15)));
      mesh.scale.setScalar(Math.max(.05, 1 - eaten));
    }
  }

  swallow() {
    for (const {mesh} of this.mouthful) this.group.remove(mesh);
    this.mouthful.length = 0;
  }

  /** The heap slides together a little after each bite. */
  settle(dt: number) {
    const k = 1 - Math.exp(-5 * dt);
    for (const q of this.pieces) if (q.mesh.visible) {q.at.lerp(q.rest, k); q.mesh.position.copy(q.at).sub(q.origin);}
  }

  /** Is `p` (a pointer hit) on the dish? */
  hit(p: THREE.Vector3) {return Math.hypot(p.x - this.centre.x, p.z - this.centre.z) < this.radius * 1.3 && Math.abs(p.y - this.centre.y) < 0.03;}

  refill() {
    for (const q of this.pieces) {q.mesh.visible = true; q.at.copy(q.home); q.rest.copy(q.home); q.mesh.position.copy(q.at).sub(q.origin);}
  }
}
