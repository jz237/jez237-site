import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {LIZARD_SCALE} from './LizardModel';
import {addMilk, addShed, ShedMap, type Layer, type Piece} from './ShedSkin';
import {Slough} from './Slough';

/**
 * What of a shed can be seen on the body: the skin with the old layer over it,
 * and the loose skin that stands off it, a mesh of its own on the same bones.
 * All of it is made ahead of a shed and taken away after it.
 */
export class OldSkin {
  /** Its shaders are there. */
  ready = false;
  /** The dragon is drawn with it. */
  shown = false;
  private own: THREE.Material;
  private skin: THREE.MeshPhysicalMaterial;
  /** The lids in both states, and how clouded they are. */
  private lids: {lid: THREE.Mesh; own: THREE.Material; milky: THREE.Material}[] = []; readonly milk = {value: 0};
  private loose: THREE.SkinnedMesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  private fallen: THREE.MeshPhysicalMaterial;
  private index: THREE.BufferAttribute;
  /** The pieces changed so that other triangles stand off now, or only a little. */
  private stale = true; private dirty = true;

  constructor(private app: DesertTerrarium, readonly map: ShedMap) {
    const {lizard} = app, base = this.own = lizard.mesh.material as THREE.MeshPhysicalMaterial, uniforms = {uShedNear: {value: map.near}, uShedState: {value: map.state}};
    const layer = (kind: Layer) => {
      const m = (base as THREE.MeshPhysicalMaterial).clone();
      m.onBeforeCompile = (shader, renderer) => {base.onBeforeCompile(shader, renderer); Object.assign(shader.uniforms, uniforms); addShed(shader, kind);};
      m.customProgramCacheKey = () => `${base.customProgramCacheKey()}-shed-${kind}-1`;
      if (kind !== 'skin') {m.side = THREE.DoubleSide; m.transparent = true; m.forceSinglePass = true; m.depthWrite = true; m.sheen = 0; m.specularIntensity = .8; m.envMapIntensity = .8;}
      if (kind === 'loose') {m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1;}
      return m;
    };
    this.skin = layer('skin'); this.fallen = layer('fallen');
    for (const {lid} of lizard.eyes) {
      const own = lid.material as THREE.MeshPhysicalMaterial, milky = own.clone(); this.lids.push({lid, own, milky});
      milky.onBeforeCompile = (shader, renderer) => {own.onBeforeCompile(shader, renderer); shader.uniforms.uMilk = this.milk; addMilk(shader);};
      milky.customProgramCacheKey = () => own.customProgramCacheKey() + '-shed-1';
    }
    const from = lizard.mesh.geometry, g = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(from.attributes)) g.setAttribute(name, a);
    // (The driver makes its vertex shader for numbers as they come most often, floats, and once more, at the first
    // drawing, for any others: a third of a second for this one. So the bones' numbers are floats here.)
    g.setAttribute('skinIndex', new THREE.BufferAttribute(Float32Array.from(from.attributes.skinIndex.array), 4));
    g.setAttribute('lay', map.lay);
    this.index = new THREE.BufferAttribute(new Uint32Array(from.index!.count), 1); this.index.setUsage(THREE.DynamicDrawUsage);
    g.setIndex(this.index); g.setDrawRange(0, 0); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);
    this.loose = new THREE.SkinnedMesh(g, layer('loose')); this.loose.name = 'loose skin'; this.loose.frustumCulled = false; this.loose.receiveShadow = true;
    this.loose.bind(lizard.mesh.skeleton, new THREE.Matrix4()); this.loose.bindMode = THREE.DetachedBindMode;
    this.compiled = this.compile();
  }
  /** Its shaders take longest: they are begun at once, while the skin is still being cut. */
  private compiled: Promise<THREE.Mesh>;
  private async compile() {
    const {mesh} = this.app.lizard, own = {children: {value: []}}, bit = new THREE.Mesh(Slough.sample(), this.fallen); bit.castShadow = bit.receiveShadow = true;
    const all = new THREE.Group(); all.children.push(Object.create(mesh, {...own, material: {value: this.skin}}), Object.create(this.loose, own), bit, ...this.lids.map(l => Object.create(l.lid, {...own, material: {value: l.milky}})));
    await this.app.compile(all); return bit;
  }

  /**
   * Everything that will be drawn, once it is compiled, is drawn once ahead of time, a
   * single empty triangle of it: the graphics driver does its last share of a
   * shader only then, and the picture has to wait for that. So it is done one by
   * one, each `when` nothing much moves.
   */
  async prepare(when: () => boolean) {
    const {app} = this, {mesh, root} = app.lizard, nap = () => new Promise(r => setTimeout(r, 30));
    const bit = await this.compiled, {lid, milky} = this.lids[0];
    for (const [like, material] of [[mesh, this.skin], [this.loose, this.loose.material], [bit, this.fallen], [lid, milky]] as [THREE.Mesh, THREE.Material][]) {
      for (let k = 0; k < 900 && !when(); k++) await nap();
      const g = new THREE.BufferGeometry(); for (const name in like.geometry.attributes) g.setAttribute(name, like.geometry.attributes[name]); g.setIndex([0, 0, 0]);
      let one: THREE.Mesh; if (like instanceof THREE.SkinnedMesh) {const m = one = new THREE.SkinnedMesh(g, material); m.bind(like.skeleton, like.bindMatrix); m.bindMode = like.bindMode;} else one = new THREE.Mesh(g, material);
      one.frustumCulled = false; one.castShadow = like.castShadow; one.receiveShadow = like.receiveShadow; root.add(one);
      for (let n = app.frames + 2, k = 0; app.frames < n && k < 400; k++) await nap();
      one.removeFromParent(); this.drop(g, like.geometry);
    }
    bit.geometry.dispose(); this.ready = true;
  }

  show(on: boolean) {
    if (on === this.shown) return;
    const {lizard} = this.app; this.shown = on; lizard.mesh.material = on ? this.skin : this.own; for (const l of this.lids) l.lid.material = on ? l.milky : l.own;
    // (On the bones like the skin, it is where the skin is, also when the hands are raised with both; see HandVisit.draw.)
    if (on) lizard.mesh.add(this.loose); else this.loose.removeFromParent();
    this.stale = this.dirty = true;
  }
  /** After any change to the pieces; `edges` if one has begun to lift or has come off. */
  changed(edges = false) {this.dirty = true; if (edges) this.stale = true;}

  /** Before each picture. */
  draw() {
    if (!this.shown) return;
    if (this.stale) {const n = this.map.loosened(this.index.array as Uint32Array); this.index.clearUpdateRanges(); this.index.addUpdateRange(0, n); this.index.needsUpdate = true; this.loose.geometry.setDrawRange(0, n); this.loose.visible = n > 0; this.stale = false;}
    if (this.dirty) {this.map.write(); this.dirty = false;}
  }

  /** The piece as it hangs on the body now, as a thing of its own. */
  cut(p: Piece): Slough | null {
    const {lizard} = this.app, {mesh} = lizard, {position: P, normal: Q, aux, skinIndex, skinWeight} = mesh.geometry.attributes, index = mesh.geometry.index!;
    const names = new Map<number, number>(), order: number[] = [], tri: number[] = [];
    for (const t of this.map.of(p.id)) for (let k = 0; k < 3; k++) {const v = index.getX(t * 3 + k); let n = names.get(v); if (n === undefined) {names.set(v, n = order.length); order.push(v);} tri.push(n);}
    if (order.length < 6) return null;
    // It keeps the frame of the bone it lay on, so that its scales are drawn as they were.
    let bone = 0; for (let k = 1; k < 4; k++) if (skinWeight.getComponent(p.vertex, k) > skinWeight.getComponent(p.vertex, bone)) bone = k;
    bone = skinIndex.getComponent(p.vertex, bone);
    const frame = lizard.bones[bone].matrixWorld.clone().multiply(mesh.skeleton.boneInverses[bone]), back = frame.clone().invert(), v = new THREE.Vector3(), n = new THREE.Vector3();
    const count = order.length, at = new Float32Array(count * 3), rest = new Float32Array(count * 3), restN = new Float32Array(count * 3), own = new Float32Array(count * 4), way = new Float32Array(count * 4), middle = new THREE.Vector3();
    const dir = new THREE.Vector3(), limb = /upper|lower|hand|_d\d/;
    order.forEach((id, i) => {
      v.fromBufferAttribute(P, id); n.fromBufferAttribute(Q, id); v.toArray(rest, i * 3); n.toArray(restN, i * 3);
      const [up, along] = this.map.standing(p, v); v.addScaledVector(n.fromBufferAttribute(this.map.lay, id), Math.max(up, .01)).addScaledVector(p.to, along);
      mesh.applyBoneTransform(id, v); v.applyMatrix4(mesh.matrixWorld).applyMatrix4(back); v.toArray(at, i * 3); middle.add(v);
      dir.set(0, 0, 0); let most = 0;
      for (let k = 0; k < 4; k++) {const w = skinWeight.getComponent(id, k), b = lizard.data.bones[skinIndex.getComponent(id, k)]; most = Math.max(most, w); if (w) if (limb.test(b.name)) dir.addScaledVector(v.set(...b.axes[0] as [number, number, number]).normalize(), w); else dir.x -= w;}
      dir.toArray(way, i * 4); way[i * 4 + 3] = p.id + Math.min(.99, most);
      for (let k = 0; k < 4; k++) own[i * 4 + k] = aux.getComponent(id, k);
    });
    middle.divideScalar(count); for (let i = 0; i < count; i++) {at[i * 3] -= middle.x; at[i * 3 + 1] -= middle.y; at[i * 3 + 2] -= middle.z;}
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('rest', new THREE.BufferAttribute(rest, 3)); g.setAttribute('restN', new THREE.BufferAttribute(restN, 3));
    g.setAttribute('aux', new THREE.BufferAttribute(own, 4)); g.setAttribute('way', new THREE.BufferAttribute(way, 4)); g.setIndex(tri); g.computeVertexNormals();
    const out = new THREE.Mesh(g, this.fallen); middle.applyMatrix4(frame);
    out.quaternion.setFromRotationMatrix(new THREE.Matrix4().extractRotation(frame)); out.scale.setScalar(LIZARD_SCALE); out.position.copy(middle);
    return new Slough(out, p.out.clone().applyQuaternion(out.quaternion).normalize(), p.r * LIZARD_SCALE);
  }

  /** Where a piece is in the case just now, and which way it faces. */
  place(p: Piece, out: THREE.Vector3) {
    const {mesh} = this.app.lizard; out.fromBufferAttribute(mesh.geometry.attributes.position, p.vertex); mesh.applyBoneTransform(p.vertex, out); return out.applyMatrix4(mesh.matrixWorld);
  }

  dispose() {this.show(false); this.map.dispose(); this.skin.dispose(); for (const l of this.lids) l.milky.dispose(); this.fallen.dispose(); this.loose.material.dispose(); this.drop(this.loose.geometry, this.app.lizard.mesh.geometry);}
  /** Throws a geometry away, but not the numbers it shares with `other`. */
  private drop(g: THREE.BufferGeometry, other: THREE.BufferGeometry) {for (const name in g.attributes) if (g.attributes[name] === other.attributes[name]) g.deleteAttribute(name); g.dispose();}
}
