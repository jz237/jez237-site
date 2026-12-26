import * as THREE from 'three';
import type {LizardModel} from './LizardModel';

/** Dark juice on the lips after something soft: a film with one hanging drop, licked off a little later. */
export class Juice {
  readonly group = new THREE.Group();
  private spots: {vertex: number; size: number; mesh: THREE.Mesh}[] = [];
  private amount = 0; private going = 0; private left = 0;
  private p = new THREE.Vector3(); private n = new THREE.Vector3(); private o = new THREE.Vector3(); private v = new THREE.Vector3(); private m = new THREE.Matrix4();

  constructor(private lizard: LizardModel) {
    this.group.name = 'juice'; this.group.visible = false;
  }

  /** Models it before the first drop; the shaders are another matter. */
  make() {
    if (this.spots.length) return this.group;
    const {mesh: {geometry}, data} = this.lizard, at = geometry.getAttribute('position'), [nx, ny] = data.mouth[0];
    const drop = new THREE.SphereGeometry(1, 14, 12), wet = new THREE.MeshPhysicalMaterial({color: new THREE.Color(.075, .008, .045), roughness: .1, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: .8, depthWrite: false});
    // It has run down from the lip: a thin tail above, the drop below.
    const q = drop.getAttribute('position'); for (let i = 0; i < q.count; i++) {const y = q.getY(i), k = y > 0 ? 1 - .72 * y ** .7 : 1; q.setXYZ(i, q.getX(i) * k, y > 0 ? y * 2.6 : y, q.getZ(i) * k);} drop.computeVertexNormals();
    // On the skin of the lower lip, a little to either side of the tip.
    for (const [x, y, z, size] of [[nx - .05, ny - .17, .30, .0008], [nx - .16, ny - .15, .52, .00045], [nx - .30, ny - .2, -.62, .0007], [nx - .42, ny - .15, -.8, .0004], [nx - .6, ny - .15, .95, .0005]]) {
      let best = 0, least = Infinity;
      for (let i = 0; i < at.count; i++) {const d = (at.getX(i) - x) ** 2 + (at.getY(i) - y) ** 2 + (at.getZ(i) - z) ** 2; if (d < least) {least = d; best = i;}}
      const mesh = new THREE.Mesh(drop, wet); this.group.add(mesh); this.spots.push({vertex: best, size, mesh});
    }
    return this.group;
  }

  wet() {this.make(); this.going = 1; this.left = 4;}
  /** Swallowed: it licks its lips. */
  dry() {this.left = Math.min(this.left, 1.6);}
  after(dt: number) {
    if ((this.left -= dt) < 0) this.going = 0;
    this.amount += THREE.MathUtils.clamp(this.going - this.amount, -dt * .9, dt * 1.2);
  }

  /** Before each picture, so that the drops move with the skin they are on. */
  draw() {
    this.group.visible = this.amount > .01; if (!this.group.visible) return;
    const {mesh} = this.lizard, normal = mesh.geometry.getAttribute('normal');
    for (const {vertex, size, mesh: drop} of this.spots) {
      mesh.getVertexPosition(vertex, this.p); this.o.fromBufferAttribute(mesh.geometry.getAttribute('position') as THREE.BufferAttribute, vertex); this.n.fromBufferAttribute(normal as THREE.BufferAttribute, vertex);
      this.o.addScaledVector(this.n, .01); mesh.applyBoneTransform(vertex, this.o); this.p.applyMatrix4(mesh.matrixWorld); this.o.applyMatrix4(mesh.matrixWorld).sub(this.p).normalize();
      drop.position.copy(this.p); // (hanging down along the skin)
      this.n.crossVectors(THREE.Object3D.DEFAULT_UP, this.o).normalize(); this.m.makeBasis(this.n, this.v.crossVectors(this.o, this.n), this.o); drop.quaternion.setFromRotationMatrix(this.m);
      const s = size * this.amount; drop.scale.set(s, s, s * .4);
    }
  }
}
