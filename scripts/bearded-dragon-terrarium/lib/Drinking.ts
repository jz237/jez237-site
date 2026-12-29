import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {WATER_LEVEL} from './Ground';
import type {Moisture} from './Water';
import type {Feature} from './Tools';

const UP = new THREE.Vector3(0, 1, 0);

/**
 * What a drink from the bowl does to the water: every lap makes rings and
 * throws up a few drops, and afterwards the chin drips for a while. Only seen
 * and heard; the animal knows nothing of it.
 */
export class Drinking implements Feature {
  /** How wet the chin is (0..1). */
  private wet = 0;
  /** The drop that hangs from it, and how much of it there is (0..1). */
  private bead?: THREE.Mesh;
  private full = 0;
  private still = new THREE.Vector3();
  private at = new THREE.Vector3();
  constructor(private app: DesertTerrarium, private water: Moisture) {
    const {brain} = app, was = brain.onLap; if (!app.habitat?.water?.touch) return;
    brain.onLap = p => {was?.(p); this.lap();};
  }

  private lap() {
    const {app, water} = this, {random} = water, tip = app.lizard.tongueShown, bowl = app.habitat.water;
    this.wet = Math.min(1, this.wet + .16);
    if (!bowl.holds(tip.x, tip.z)) return;
    bowl.step(app.time);
    if (!this.bead) {
      this.bead = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhysicalMaterial({color: 0xcfe0dc, transparent: true, opacity: .55, roughness: .04, clearcoat: 1, depthWrite: false})); this.bead.visible = false; app.scene.add(this.bead); void app.compile?.(this.bead);
    }
    water.breathe(); bowl.touch(tip.x, tip.z, .8 + random() * .4);
    // The tongue flings a little up as it leaves the water.
    const f = app.rig.headForward, off = .10 + random() * .05, most = 5 + Math.floor(random() * 6), from = new THREE.Vector3(tip.x, WATER_LEVEL + .0008, tip.z), v = new THREE.Vector3();
    bowl.touch(tip.x, tip.z, .7, off);
    for (let i = 0; i < most; i++) {
      const a = random() * Math.PI * 2, out = .03 + random() * .13, up = .22 + random() * random() * .55, life = up / 4.9;
      v.set(Math.cos(a) * out - f.x * .05, up, Math.sin(a) * out - f.z * .05); water.air.add(from, v, 1, 9.8, .0008 + random() * .0010, life, 1, off);
      const x = from.x + v.x * life, z = from.z + v.z * life; if (i < 2 && bowl.holds(x, z)) bowl.touch(x, z, .3, off + life);
    }
  }

  /** The lowest point under the front of the shown jaw. */
  private chin(out: THREE.Vector3) {return this.app.lizard.chinShown(out);}

  after(dt: number) {
    const {app, water} = this, {random} = water;
    if (!this.bead) return;
    if (this.wet <= 0) return;
    // It gathers under the chin while the head is up, slower the less there is.
    this.wet = Math.max(0, this.wet - dt * .055); const drinking = app.brain.act === 'drink', p = this.chin(this.at), over = app.habitat.water.holds(p.x, p.z), ground = over ? WATER_LEVEL : app.surface.heightAt(p.x, p.z), fall = p.y - ground;
    if (fall < .004) {this.full = 0; return;}
    this.full += dt * (drinking ? 1.5 : 1.1) * (.25 + this.wet) * (.6 + .8 * random());
    if (this.full < 1) return;
    this.full = 0; const life = Math.sqrt(fall / 4.9), late = 1 / 60;
    p.y -= .0016; water.air.add(p, this.still, 1, 9.8, .0013, life, 1, late);
    if (over) {
      app.habitat.water.touch(p.x, p.z, .75, life); const from = new THREE.Vector3(p.x, WATER_LEVEL + .0005, p.z), v = new THREE.Vector3();
      for (let i = 0; i < 3; i++) {const a = random() * 6.28, up = .16 + random() * .2; water.air.add(from, v.set(Math.cos(a) * .06, up, Math.sin(a) * .06), 1, 9.8, .0006, up / 4.9, 1, life + late);}
      app.sound.drip(from, .55);
    } else water.sand?.drop(p.x, p.z, .004, .6);
  }

  draw() {
    this.app.habitat?.water?.step?.(this.app.time); const {bead} = this; if (!bead) return;
    const k = this.wet > 0 ? this.full : 0; bead.visible = k > .12; if (!bead.visible) return;
    const r = .0013 * Math.cbrt(k); this.chin(bead.position).addScaledVector(UP, -r * .75); bead.scale.set(r, r * (1 + .45 * k), r);
  }
}
