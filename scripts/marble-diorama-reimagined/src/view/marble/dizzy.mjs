// Little gilt stars and two bluebirds that circle a dizzy marble. Built once per marble, shown when needed.
import { THREE, U } from '../kit.mjs'; import { positionLocal, sin, abs, vec3, uniform, color, mix, step, float } from 'three/tsl';
export class Dizzy {
  constructor(kit) {
    this.object = new THREE.Group(); this.on = 0; const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.05 : 0.115; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const star = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 2 }), gold = kit.mat({ color: 0xffc23a, metal: 0.35, rough: 0.25, emissive: 0xb06a08, xray: false });
    const bird = kit.mat({ color: mix(color(0x2f9ff0), color(0xfff1d8), step(0.0, positionLocal.y.negate().sub(0.012))), rough: 0.6, emissive: 0x0a2c4a, side: THREE.DoubleSide, xray: false }); bird.positionNode = positionLocal.add(vec3(0, abs(positionLocal.x).sub(0.04).max(0).mul(sin(U.time.mul(26))).mul(1.1), 0));
    const b = new THREE.BufferGeometry(), v = [], tri = (...p) => v.push(...p); const body = new THREE.SphereGeometry(0.05, 10, 8).scale(0.8, 0.85, 1.7).toNonIndexed(), head = new THREE.SphereGeometry(0.036, 10, 8).translate(0, 0.035, 0.085).toNonIndexed(), beak = new THREE.ConeGeometry(0.012, 0.045, 5).rotateX(Math.PI / 2).translate(0, 0.032, 0.135).toNonIndexed(); for (const g of [body, head, beak]) v.push(...g.attributes.position.array);
    for (const q of [-1, 1]) { tri(q * 0.02, 0.02, 0.05, q * 0.2, 0.02, -0.02, q * 0.02, 0.02, -0.05); tri(q * 0.02, 0.02, 0.05, q * 0.15, 0.02, 0.05, q * 0.2, 0.02, -0.02); } tri(-0.012, 0.01, -0.07, 0.045, 0.02, -0.15, 0.012, 0.01, -0.07); tri(-0.012, 0.01, -0.07, -0.045, 0.02, -0.15, 0.012, 0.01, -0.07); b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); b.computeVertexNormals();
    this.items = Array.from({ length: 5 }, (_, k) => { const o = kit.mesh(k % 5 > 2 ? b : star, k % 5 > 2 ? bird : gold, { receive: false }); this.object.add(o); return o; }); kit.disposables.push(star, b); this.object.visible = true; this.warm = 0; this.items.forEach((o) => o.scale.setScalar(1e-4));
  }
  update(dt, dizzy, world) {
    this.on += ((dizzy ? 1 : 0) - this.on) * (1 - Math.exp(-(dizzy ? 9 : 7) * dt)); this.object.visible = this.on > 0.01 || ++this.warm < 4; if (!this.object.visible) return; const t = U.time.value; this.object.quaternion.copy(world).invert();
    for (let k = 0; k < this.items.length; k++) { const o = this.items[k], bird = k > 2, a = bird ? -t * 4.2 + (k - 3) * Math.PI : t * 3.4 + (k * Math.PI * 2) / 3, r = (bird ? 0.8 : 0.62) * (0.5 + 0.5 * this.on); o.position.set(Math.cos(a) * r, (bird ? 0.78 : 0.6) + Math.sin(a * 2 + k) * 0.07, Math.sin(a) * r); o.rotation.set(0, bird ? -a + Math.PI : t * 5 + k, bird ? -0.35 : 0.2); o.scale.setScalar(Math.max(1e-4, this.on * (bird ? 1.45 : 1.25))); }
  }
}
