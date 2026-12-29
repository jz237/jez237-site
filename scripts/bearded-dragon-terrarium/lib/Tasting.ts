import * as THREE from 'three';
import type {LizardBrain} from './LizardBrain';

const {clamp} = THREE.MathUtils;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const STILL = {speed: 0, turn: 0};

/**
 * It goes up to something that stands where it did not stand before, and finds
 * out with its tongue what that is. Like the visitor's hands (see HandManners)
 * it only tells the brain what to do next, for as long as nothing else matters more.
 */
export class Tasting {
  phase: 'come' | 'near' | 'lick' | 'gaze' | 'back' | 'done' = 'come';
  /** How often its tongue has been on it. */
  licks = 0;
  private t = 0;
  private mark = new THREE.Vector3();
  private heading = 0;

  /** `things`: what it is made of. `name`: 'the driftwood'. */
  constructor(private brain: LizardBrain, private things: THREE.Object3D[], private at: {x: number; z: number}, private name: string, private onLick: () => void) {}

  /** Sets out; false if there is no way up to it, or something else to do. */
  begin() {
    const b = this.brain, I = b.rig.inputs; if (b.guide || b.night) return false;
    const ray = new THREE.Raycaster(), dir = new THREE.Vector3(), from = new THREE.Vector3(), normal = new THREE.Vector3(), spots: {x: number; z: number; heading: number; mark: THREE.Vector3; cost: number}[] = [];
    for (const o of this.things) o.updateWorldMatrix(true, true);
    for (const at of [this.at, this.foot()]) if (at && !spots.length) for (let k = 0; k < 40; k++) {
      const a = k / 40 * Math.PI * 2; dir.set(-Math.cos(a), 0, Math.sin(a));
      // Where a mouth held low would meet it.
      const out = .62, x = at.x - dir.x * out, z = at.z - dir.z * out;
      let hit: THREE.Intersection | undefined;
      for (const up of [.014, .022]) {
        from.set(x, 0, z); from.y = Math.max(.05, b.surface.heightAt(clamp(at.x - dir.x * .3, -.9, .9), clamp(at.z - dir.z * .3, -.5, .52))) + up; ray.set(from, dir); ray.far = out; hit = ray.intersectObjects(this.things, true)[0]; if (hit) break;
      }
      if (!hit?.face) continue;
      normal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld); if (-normal.dot(dir) < .45) continue;
      const far = b.rig.reach * 1.35 + .02, sx = hit.point.x - dir.x * far, sz = hit.point.z - dir.z * far, ground = b.surface.heightAt(sx, sz);
      if (!b.nav.reachable(sx, sz) || ground > .11 || b.surface.roofed(sx, sz) || Math.abs(b.surface.heightAt(hit.point.x - dir.x * .02, hit.point.z - dir.z * .02) - ground) > .02 || hit.point.y - ground > .034 || hit.point.y - ground < .004) continue;
      // Seen from in front of the case, and not far to walk.
      spots.push({x: sx, z: sz, heading: Math.atan2(-dir.z, dir.x), mark: hit.point.clone(), cost: Math.hypot(sx - I.x, sz - I.z) - 1.2 * sz + .02 * b.nav.costAt(sx, sz) + .3 * Math.max(0, -dir.z - .4)});
    }
    spots.sort((p, q) => p.cost - q.cost);
    for (const s of spots.slice(0, 5)) {
      if (!b['goTo'](s.x, s.z, 'hand', .15)) continue;
      this.mark.copy(s.mark); this.heading = s.heading; b['faceHeading'] = s.heading; b.status = `Going to look at ${this.name}`; b.guide = this; this.phase = 'come'; this.t = 0; return true;
    }
    return false;
  }

  /** What leans on the wall stands on the ground somewhere else. */
  private foot() {
    const p = new THREE.Vector3(); let n = 0, x = 0, z = 0;
    for (const o of this.things) o.traverse(m => {
      const at = (m as THREE.Mesh).isMesh ? (m as THREE.Mesh).geometry.attributes.position : null; if (!at) return;
      for (let i = 0; i < at.count; i++) {p.fromBufferAttribute(at, i).applyMatrix4(m.matrixWorld); if (p.y > .045 && p.y < .12) {n++; x += p.x; z += p.z;}}
    });
    return n ? {x: x / n, z: z / n} : null;
  }

  /** Once per step: is it still about it? */
  update() {
    const b = this.brain; if (this.phase === 'done') return false;
    const coming = b.mode === 'travel' && b['after'] === 'hand';
    if (b.guide !== this || !(b.mode === 'hand' || coming)) this.end();
    return (this.phase as string) !== 'done';
  }
  private end() {this.phase = 'done'; if (this.brain.guide === this) this.brain.guide = null; return null;}
  private enter(phase: Tasting['phase'], status: string) {this.phase = phase; this.t = 0; this.brain.status = status; return STILL;}

  act(dt: number): {speed: number; turn: number} | null {
    const b = this.brain, I = b.rig.inputs, goal = b['poseGoal'], {mouth} = b.rig; this.t += dt; if (b.night) return this.end();
    const c = Math.cos(I.heading), s = Math.sin(I.heading), ahead = (this.mark.x - mouth.x) * c - (this.mark.z - mouth.z) * s;
    const e = wrap(Math.atan2(-(this.mark.z - I.z), this.mark.x - I.x) - I.heading), look = (p: THREE.Vector3 | null) => {if (p) b['lookPoint'].copy(p); b['looking'] = !!p; I.look = p ? b['lookPoint'] : null;};
    switch (this.phase) {
      case 'come': {
        const turn = wrap(this.heading - I.heading); b['posePreset']('alert'); look(this.mark);
        if (Math.abs(turn) > .10 && this.t < 6) return {speed: 0, turn: b['turnToward'](this.heading)};
        return this.enter('near', `Looking at ${this.name}`);
      }
      case 'near':
        b['posePreset']('alert'); goal.headPitch = clamp((this.mark.y - mouth.y) * 14, -.7, .1); look(this.mark);
        if (this.t < .8) return STILL;
        if (ahead > .009 && this.t < 9) return {speed: Math.abs(e) < .5 ? clamp(ahead * 1.6, .014, .05) : 0, turn: clamp(e * 2, -.5, .5)};
        if (ahead > .045) return this.end();
        return this.enter('lick', `Tasting ${this.name}`);
      case 'lick': {
        b['posePreset']('alert'); goal.headPitch = clamp((this.mark.y - mouth.y) * 14, -.7, .1); goal.clearance = .3; look(this.mark);
        const every = 1.15, k = this.t % every, was = (this.t - dt) % every;
        if (k < .42) {I.tongue = Math.max(I.tongue, Math.sin(k / .42 * Math.PI) * .95); I.jaw = Math.max(I.jaw, I.tongue * .16);}
        if (was < .2 && k >= .2) {this.licks++; this.onLick();}
        return this.t < every * 4 ? STILL : this.enter('gaze', `Looking at ${this.name}`);
      }
      case 'gaze':
        b['posePreset']('alert'); look(this.t < 1.2 ? this.mark : b.cameraPos);
        return this.t < 2.8 ? STILL : this.enter('back', 'Turning away');
      case 'back':
        b['posePreset']('alert'); look(null);
        if (this.t < .4) return STILL;
        return ahead > .06 || this.t > 4 ? this.end() : {speed: -.035, turn: 0};
    }
    return null;
  }
}
