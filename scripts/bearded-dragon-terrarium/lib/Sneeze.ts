import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Feature} from './Tools';
import type {Moisture} from './Water';

const SIDE = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/**
 * What a sneeze blows out: fine salt water from two nostrils, a cone that the
 * air stops within a hand's breadth and that hangs there for a moment where the
 * lamps shine through it. Without it the head only ducks, and nobody knows why.
 */
export class Sneeze implements Feature {
  constructor(private app: DesertTerrarium, private wet: Moisture) {
    const {habits} = app.brain, grains = habits.onBlow; habits.onBlow = (at, dir, force) => {grains?.(at, dir, force); this.blow(at, dir, force);};
  }
  /** What shows water in the air is made before it draws breath, and drawn once with a drop that nobody sees: the graphics driver does its last share only then, and would stop the picture in the middle of the blow. */
  before() {
    const {app, wet} = this, {habits} = app.brain; if (this.tried || !habits.on || (habits.doing ?? habits.now?.what) !== 'sneeze') return;
    wet.breathe(); if (!wet.ready) return; this.tried = true;
    for (const size of [0, .01]) wet.air.add(app.rig.snout, new THREE.Vector3(), 1, 0, size, .1, 1e-5);
  }
  private tried = false;

  private blow(at: THREE.Vector3, dir: THREE.Vector3, force: number) {
    const {air, random} = this.wet; if (!air) return;
    const {raised} = this.app, p = new THREE.Vector3(), v = new THREE.Vector3(), nose = at.clone().add(raised).addScaledVector(dir, .003); SIDE.crossVectors(dir, UP).normalize();
    const out = (wide: number, nostril: number) => {v.copy(dir).addScaledVector(SIDE, nostril * .16 + (random() - .5) * wide); v.y += (random() - .5) * wide; p.copy(nose).addScaledVector(SIDE, nostril * .0032); return v;};
    for (let i = 0; i < 20 * force; i++) {
      const tau = .05 + .06 * random(), reach = (.006 + .09 * random() ** 1.6) * (.5 + .5 * force);
      air.add(out(.34, i % 2 ? 1 : -1) && p, v.multiplyScalar(reach / tau), tau, .03 + .12 * random(), .00009 + .00012 * random(), .35 + .7 * random(), .8 + .2 * random());
    }
    air.add(out(.1, 0) && p, v.multiplyScalar(.035 * force / .07), .07, .03, .014 + .010 * random(), .45 + .4 * random(), .07 * force);
  }
}
