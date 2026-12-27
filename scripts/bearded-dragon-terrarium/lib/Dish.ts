import * as THREE from 'three';
import type {Surface} from './Surface';

import {createFoodTray, FOOD_HEIGHT} from './FoodTray';
import {Merged} from './Merged';

/** One leaf or chunk: where it lies in the full dish, where it settles as the
 * heap goes down, and its half-size. */
interface Piece {mesh: THREE.Mesh; home: THREE.Vector3; at: THREE.Vector3; rest: THREE.Vector3; half: THREE.Vector3; colour?: THREE.Color}

/** What cut squash turns to. */
const BROWN = new THREE.Color(0x8a5a24);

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
  /** All leaves as they lie there, and all chunks: what the page draws, instead of each piece by itself. */
  private heap: Merged[] = [];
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
      mesh.geometry.computeBoundingBox(); mesh.position.copy(home);
      this.pieces.push({mesh, home, at: home.clone(), rest: home.clone(), half: mesh.geometry.boundingBox!.getSize(new THREE.Vector3()).multiplyScalar(.5)});
    }
    for (const portion of portions) portion.position.set(0, 0, 0);
    this.group.name = 'greens-dish';
  }

  /**
   * For the page, which has to draw it: two heaps instead of some fifty meshes.
   * (Not done at once, since everything three.js makes takes a random number for
   * its name: a seeded run without pictures would become another one.)
   */
  asOne() {
    if (this.heap.length) return;
    // The chunks differ in nothing but their colour: that goes into their points.
    const chunks = this.pieces.filter(q => !(q.mesh.material as THREE.MeshStandardMaterial).vertexColors), one = (chunks[0]?.mesh.material as THREE.MeshStandardMaterial | undefined)?.clone();
    if (one) {one.vertexColors = true; one.color.set(0xffffff);}
    for (const q of chunks) {
      const {mesh} = q; q.colour = (mesh.material as THREE.MeshStandardMaterial).color;
      mesh.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count * 3), 3)); this.paint(q, 0); mesh.material = one!;
    }
    for (const material of new Set(this.pieces.map(q => q.mesh.material as THREE.Material))) {
      const heap = new Merged(this.pieces.filter(q => q.mesh.material === material), material); heap.name = 'greens-heap'; this.heap.push(heap); this.group.add(heap);
    }
    for (const {mesh} of this.pieces) mesh.removeFromParent();
  }

  /** Which pieces have been eaten, and taking the same ones out of a full dish. */
  get eaten() {return this.pieces.flatMap((q, i) => q.mesh.visible ? [] : [i]);}
  without(eaten: number[]) {for (const i of eaten) {const q = this.pieces[i]; if (q) q.mesh.visible = false;} this.heap.forEach(h => h.changed());}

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
      q.mesh.visible = false; this.heap.forEach(h => h.changed());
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
    // (`position` is where the piece was last drawn: a movement too small to see is not worth a drawing.)
    for (const q of this.pieces) if (q.mesh.visible) {q.at.lerp(q.rest, k); if (q.mesh.position.distanceToSquared(q.at) > 4e-10) {q.mesh.position.copy(q.at); this.heap.forEach(h => h.changed());}}
  }

  /** Eaten down to `left` pieces, bite by bite as `mouth` would come to it, and the heap at rest. */
  eatenDownTo(left: number, mouth: THREE.Vector3) {
    for (let piece; this.remaining > left && (piece = this.choose(mouth));) this.bite(piece, left < this.remaining - 2 ? piece.at.clone() : mouth);
    this.swallow(); this.settle(9);
  }

  /** The colour of a chunk whose points carry it, `how` limp. */
  private paint({mesh, colour}: Piece, how: number) {
    const c = colour!.clone().lerp(BROWN, how * .6), to = mesh.geometry.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < to.count; i++) to.setXYZ(i, c.r, c.g, c.b);
    to.needsUpdate = true;
  }

  private fresh = new Map<THREE.Mesh, THREE.Mesh['material']>();
  /** Cut leaves left lying go limp: duller, browner and a little shrunken (0 fresh .. 1), until others are put out. */
  wilt(how: number) {
    this.freshen();
    if (!(how > 0)) return;
    const limp = new Map<THREE.Material, THREE.Material>();
    for (const q of this.pieces) {
      const {mesh} = q, was = mesh.material as THREE.MeshStandardMaterial;
      let m = limp.get(was) as THREE.MeshStandardMaterial | undefined;
      if (!m) {
        limp.set(was, m = was.clone()); m.onBeforeCompile = was.onBeforeCompile; m.customProgramCacheKey = was.customProgramCacheKey;
        // (The leaves' own green is almost without red: olive takes several times as much of it.)
        if (q.colour) {/* its points carry the colour */} else if (was.vertexColors) m.color.setRGB(1 + 3.6 * how, 1 - .15 * how, 1 + .6 * how); else m.color.lerp(BROWN, how * .6);
        m.roughness = Math.min(1, was.roughness + .2 * how);
      }
      this.fresh.set(mesh, was); mesh.material = m; mesh.scale.set(1 - .16 * how, 1 - .45 * how, 1 - .22 * how); if (q.colour) this.paint(q, how);
    }
    for (const h of this.heap) {const was = h.material as THREE.Material; this.fresh.set(h, was); h.material = limp.get(was)!; h.shape();}
  }
  private freshen() {
    if (!this.fresh.size) return;
    for (const m of new Set([...this.fresh.keys()].map(mesh => mesh.material as THREE.Material))) m.dispose();
    for (const [mesh, m] of this.fresh) {mesh.material = m; mesh.scale.setScalar(1);}
    this.fresh.clear(); for (const q of this.pieces) if (q.colour) this.paint(q, 0);
    this.heap.forEach(h => h.shape());
  }

  /** Is `p` (a pointer hit) on the dish? */
  hit(p: THREE.Vector3) {return Math.hypot(p.x - this.centre.x, p.z - this.centre.z) < this.radius * 1.3 && Math.abs(p.y - this.centre.y) < 0.03;}

  refill() {
    this.freshen();
    for (const q of this.pieces) {q.mesh.visible = true; q.at.copy(q.home); q.rest.copy(q.home); q.mesh.position.copy(q.at);}
    this.heap.forEach(h => h.changed());
  }
}
