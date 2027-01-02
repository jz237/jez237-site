import * as THREE from 'three';
import {TANK} from './Case';
import {mulberry32} from './Textures';

const COUNT = 250, GRAVITY = 9.81, FADE = .7;
type Grain = {p: THREE.Vector3; /** Where it was a step ago. */ from: THREE.Vector3; v: THREE.Vector3; spin: THREE.Vector3; turn: THREE.Euler; size: number; /** Seconds left once lying; negative while flying. */ rest: number; live: boolean};

/**
 * Sand thrown by a paw. Only a picture: it reads the surface and never feeds
 * back into it, and draws from its own random sequence.
 */
export class SandGrains {
  readonly mesh: THREE.InstancedMesh;
  private grains: Grain[] = Array.from({length: COUNT}, () => ({p: new THREE.Vector3(), from: new THREE.Vector3(), v: new THREE.Vector3(), spin: new THREE.Vector3(), turn: new THREE.Euler(), size: 0, rest: 0, live: false}));
  private next = 0;
  private live = 0;
  private random = mulberry32(4177);
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3();

  /** `lift`: how far the sand shows above the surface's contact level. */
  constructor(private surface: {heightAt(x: number, z: number): number}, private lift = 0) {
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .95}), COUNT);
    this.mesh.name = 'thrown-sand'; this.mesh.receiveShadow = true;
    // Grains cross the whole case; bounds from their first position would hide them.
    this.mesh.frustumCulled = false; this.mesh.visible = false;
    const colour = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      this.mesh.setMatrixAt(i, this.m.makeScale(0, 0, 0));
      this.mesh.setColorAt(i, colour.setHex(0xcfa974).multiplyScalar(.9 + this.random() * .4));
    }
  }

  private floor(x: number, z: number) {return this.surface.heightAt(x, z) + this.lift;}
  get flying() {return this.grains.reduce((n, g) => n + (g.live && g.rest < 0 ? 1 : 0), 0);}
  get idle() {return this.live === 0;}

  /** Throws `count` grains from `at` along `dir`; `strength` 1 is a hind kick of about 1 m/s, a forepaw's scoop about .4. `rise`: how much of it is thrown up besides; `wide`: across how much they start (m). */
  spray(at: THREE.Vector3, dir: THREE.Vector3, strength: number, count: number, rise = 1, wide = .014) {
    const R = this.random, length = dir.length() || 1;
    for (let i = 0; i < Math.min(count, COUNT); i++) {
      // When all are in use the oldest is thrown again.
      const g = this.grains[this.next]; this.next = (this.next + 1) % COUNT;
      if (!g.live) this.live++;
      g.live = true; g.rest = -1; g.size = .0002 + R() * R() * .00035;
      const speed = strength * (.35 + R() * .75);
      g.p.set(at.x + (R() - .5) * wide, at.y + R() * .004, at.z + (R() - .5) * wide);
      g.p.y = Math.max(g.p.y, this.floor(g.p.x, g.p.z) + g.size);
      g.from.copy(g.p);
      g.v.copy(dir).multiplyScalar(speed / length);
      g.v.x += (R() - .5) * .5 * speed; g.v.z += (R() - .5) * .5 * speed; g.v.y += (.35 + R() * .7) * speed * rise;
      g.turn.set(R() * 6, R() * 6, R() * 6); g.spin.set(R() - .5, R() - .5, R() - .5).multiplyScalar(40);
    }
    this.mesh.visible = this.live > 0;
  }

  update(dt: number) {
    if (!this.live) return;
    this.grains.forEach((g, i) => {
      if (!g.live) return;
      let shown = 1;
      g.from.copy(g.p);
      if (g.rest < 0) {
        g.v.y -= GRAVITY * dt; g.v.multiplyScalar(1 - .6 * dt);
        const x = THREE.MathUtils.clamp(g.p.x + g.v.x * dt, .008 - TANK.w / 2, TANK.w / 2 - .008), z = THREE.MathUtils.clamp(g.p.z + g.v.z * dt, .008 - TANK.d / 2, TANK.d / 2 - .008);
        g.p.y += g.v.y * dt;
        // A stone face stops a grain; it drops at the foot instead of jumping to the top.
        if (this.floor(x, z) > g.p.y + .01) g.v.x = g.v.z = 0;
        else {g.p.x = x; g.p.z = z;}
        g.turn.x += g.spin.x * dt; g.turn.y += g.spin.y * dt; g.turn.z += g.spin.z * dt;
        if (g.p.y <= this.floor(g.p.x, g.p.z) + g.size * .5) g.rest = 1.2 + this.random() * 2.2 + FADE;
      } else {
        g.rest -= dt; shown = Math.min(1, g.rest / FADE);
        if (g.rest <= 0) {g.live = false; this.live--; shown = 0;}
      }
      // Lying grains ride the sand, which may be dug again beneath them.
      if (g.rest >= 0) g.p.y = this.floor(g.p.x, g.p.z) + g.size * .5 * shown;
      this.mesh.setMatrixAt(i, this.m.compose(g.p, this.q.setFromEuler(g.turn), this.s.setScalar(g.size * shown)));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = this.live > 0;
  }

  /** Shows the grains `alpha` of the way from the step before to the last one. */
  present(alpha: number) {
    if (!this.live) return;
    const at = this.mesh.instanceMatrix.array;
    this.grains.forEach(({from, p, live}, i) => {
      if (live) this.s.lerpVectors(from, p, alpha).toArray(at, i * 16 + 12);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
