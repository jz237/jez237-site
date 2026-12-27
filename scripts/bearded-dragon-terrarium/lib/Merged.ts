import * as THREE from 'three';

// Every mesh costs the processor a good deal each time it is drawn, however
// small it is, and it is drawn once for the picture and once for every lamp.
// Many small things of one material that hardly ever move are cheaper as one.

/** One of the things drawn as one: `mesh` says how it looks and whether it is there, `at` where (it keeps its turn and size). */
export interface Part {mesh: THREE.Mesh; at: THREE.Vector3}

/** The parts must share a material and have the same attributes (a missing `color` counts as white). Call `changed` when one has moved, come or gone. */
export class Merged extends THREE.Mesh {
  private dirty = true;
  private from: number[] = [];
  /** Each part's points, turned and sized as it lies, still round its own middle. */
  private own: Float32Array;
  private lists: THREE.TypedArray[] = [];

  constructor(private parts: Part[], material: THREE.Material) {
    super(new THREE.BufferGeometry(), material);
    this.castShadow = this.receiveShadow = true;
    const first = parts[0].mesh.geometry, names = Object.keys(first.attributes);
    let points = 0, corners = 0;
    for (const {mesh: {geometry: g}} of parts) {const n = g.attributes.position.count; this.from.push(points); points += n; corners += g.index?.count ?? n;}
    for (const name of names) {
      const n = first.attributes[name].itemSize, all = new Float32Array(points * n);
      parts.forEach(({mesh}, i) => all.set(mesh.geometry.attributes[name].array as Float32Array, this.from[i] * n));
      this.geometry.setAttribute(name, new THREE.BufferAttribute(all, n));
    }
    parts.forEach(({mesh}, i) => {
      const {index, attributes} = mesh.geometry, from = this.from[i];
      this.lists.push(Uint32Array.from(index ? index.array : {length: attributes.position.count}, (v, k) => from + (index ? v : k)));
    });
    this.own = new Float32Array(points * 3); this.shape(); this.geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(corners), 1));
  }

  changed() {this.dirty = true;}

  /** The parts' points anew, when their size, turn or colours have changed. */
  shape() {
    const p = new THREE.Vector3(), turn = new THREE.Matrix3(), {normal, color} = this.geometry.attributes as Record<string, THREE.BufferAttribute>;
    this.parts.forEach(({mesh}, i) => {
      const from = this.from[i], {position: at, normal: out, color: tint} = mesh.geometry.attributes as Record<string, THREE.BufferAttribute>;
      turn.getNormalMatrix(new THREE.Matrix4().compose(new THREE.Vector3(), mesh.quaternion, mesh.scale));
      for (let k = 0; k < at.count; k++) {
        p.fromBufferAttribute(at, k).multiply(mesh.scale).applyQuaternion(mesh.quaternion).toArray(this.own, (from + k) * 3);
        if (normal) {p.fromBufferAttribute(out, k).applyNormalMatrix(turn); normal.setXYZ(from + k, p.x, p.y, p.z);}
      }
      if (color && tint) (color.array as Float32Array).set(tint.array as Float32Array, from * color.itemSize);
    });
    if (normal) normal.needsUpdate = true; if (color) color.needsUpdate = true;
    this.dirty = true;
  }

  private lay() {
    this.dirty = false;
    const {position} = this.geometry.attributes as Record<string, THREE.BufferAttribute>, to = position.array as Float32Array, index = this.geometry.index!, {own} = this;
    let n = 0;
    this.parts.forEach(({mesh, at}, i) => {
      if (!mesh.visible) return;
      for (let k = this.from[i] * 3, end = (this.from[i + 1] ?? position.count) * 3; k < end; k += 3) {to[k] = own[k] + at.x; to[k + 1] = own[k + 1] + at.y; to[k + 2] = own[k + 2] + at.z;}
      (index.array as Uint32Array).set(this.lists[i] as Uint32Array, n); n += this.lists[i].length;
    });
    position.needsUpdate = index.needsUpdate = true; this.geometry.setDrawRange(0, n); this.visible = n > 0;
    this.geometry.computeBoundingSphere(); if (this.geometry.boundingBox) this.geometry.computeBoundingBox();
  }

  /** (Asked for before every picture, and before the lamps look: only then is there any work.) */
  override updateMatrixWorld(force?: boolean) {if (this.dirty) this.lay(); super.updateMatrixWorld(force);}
}
