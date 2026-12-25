import * as THREE from 'three';
import {groundHeight} from './Ground';
import {TANK} from './Case';

/** Width of floor (m) a tall screen shows when the whole case would be too small on it, and the width that shows it all. */
const CLOSE = .92, WHOLE = TANK.w + .20;
/** The dragon with its tail fills the picture's width when it is followed. */
const DRAGON = .44;

/** Critically damped: starts and stops softly and never overshoots. `time` is how far it trails something that keeps moving (s). */
function glide(at: number, speed: number, goal: number, time: number, dt: number): [number, number] {
  const w = 2 / time, e = at - goal, k = Math.exp(-w * dt), push = (speed + w * e) * dt;
  return [goal + (e + push) * k, (speed - w * push) * k];
}

/**
 * Leads the camera. `home` shows the whole case, or on a tall screen a closer
 * part of it that drifts along with the dragon; `follow` keeps the dragon in the
 * middle while the visitor looks around it; `free` leaves everything to the visitor.
 */
export class View {
  mode: 'home' | 'follow' | 'free' = 'home';
  /** On a tall screen: too narrow for the whole case. */
  drifting = false;
  /** Farthest the visitor may go back (m). */
  farthest = 4.5;
  private aspect = 0;
  /** The default view: what it looks at, and from where relative to that. */
  private homeTarget = new THREE.Vector3(0, TANK.h / 2, 0);
  private homeOffset = new THREE.Vector3(.015, .59, 3);
  /** How far to either side the drifting view goes: a little past the end panes. */
  private range = 0;
  private slack = 0;
  /** Where the dragon was last taken to be, along the case. */
  private along = 0;
  private speed = new THREE.Vector3();
  private turning = new THREE.Vector3();
  /** Distance still to be reached after following began; the visitor's own zoom ends it. */
  private approach: number | null = null;
  private orbit = new THREE.Spherical();
  private wanted = new THREE.Spherical();
  private offset = new THREE.Vector3();
  private goal = new THREE.Vector3();

  constructor(private camera: THREE.PerspectiveCamera, private target: THREE.Vector3) {}

  /** Fits the default view to the window. False while there is no window to fit it to. */
  fit(width: number, height: number) {
    if (!(width > 0 && height > 0)) return false;
    const {camera, homeOffset, homeTarget} = this, first = !this.aspect, was = this.aspect;
    camera.aspect = this.aspect = width / height; camera.updateProjectionMatrix();
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * this.aspect;
    // Close up to a phone's proportions, and from there evenly wider until the whole case fits.
    const span = THREE.MathUtils.clamp(CLOSE + (this.aspect - .60) * 2.85, CLOSE, WHOLE);
    this.drifting = span < WHOLE - .01;
    if (this.drifting) {
      // From higher up than on a wide screen: there is height to spare, and more of the sand to see.
      const distance = span / 2 / half, close = (WHOLE - span) / (WHOLE - CLOSE);
      homeTarget.set(0, THREE.MathUtils.lerp(.34, .27, close), .08);
      homeOffset.setFromSphericalCoords(distance, Math.PI / 2 - THREE.MathUtils.lerp(.14, .33, close), 0);
      this.range = Math.max(0, TANK.w / 2 + .10 - span / 2); this.slack = span * .09;
    } else {
      // High enough to look down on the sand, low enough to keep the sky.
      homeTarget.set(0, TANK.h / 2 - .03, 0);
      homeOffset.set(.015, .59, Math.max(1.9, WHOLE / 2 / half) + TANK.d / 2 - .06);
      this.range = this.slack = 0;
    }
    this.farthest = Math.max(4.5, homeOffset.length() + 1);
    if (first || this.mode === 'home' && this.aspect !== was) this.settle();
    // A phone turned while following: as much of the dragon across the picture as before.
    else if (this.mode === 'follow' && this.aspect !== was)
      this.approach = THREE.MathUtils.clamp((this.approach ?? camera.position.distanceTo(this.target)) * was / this.aspect, .3, 1.7);
    return true;
  }

  /** The default view, at once. */
  settle() {
    this.goal.copy(this.homeTarget); this.goal.x = this.driftTo(this.along);
    this.target.copy(this.goal); this.camera.position.copy(this.goal).add(this.homeOffset);
    this.speed.set(0, 0, 0); this.turning.set(0, 0, 0);
  }

  /** Starts where the dragon is instead of gliding there. */
  begin(x: number) {this.along = x; if (this.mode === 'home') this.settle();}

  /** Glides back to the default view. */
  reset() {this.enter('home');}

  follow(on: boolean) {
    if (on) {
      this.enter('follow');
      this.approach = THREE.MathUtils.clamp(DRAGON / 2 / (Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect), .42, 1.7);
    } else if (this.mode === 'follow') this.enter('free');
  }

  private enter(mode: View['mode']) {this.mode = mode; this.speed.set(0, 0, 0); this.turning.set(0, 0, 0); this.approach = null;}

  /** The visitor takes hold: the default view lets go at once, following goes on around the dragon. */
  touched() {this.approach = null; if (this.mode === 'home') this.enter('free');}

  private driftTo(x: number) {return THREE.MathUtils.clamp(x, -this.range, this.range);}

  /** One simulation step. `focus` is the dragon's own middle. */
  step(dt: number, focus: THREE.Vector3) {
    // While it potters about within the middle of the picture the drifting view stays still.
    this.along = THREE.MathUtils.clamp(this.along, focus.x - this.slack, focus.x + this.slack);
    if (!this.aspect || this.mode === 'free') return;
    const {camera, target, speed, goal, offset} = this;
    offset.copy(camera.position).sub(target);
    if (this.mode === 'follow') {
      goal.copy(focus);
      // It bobs a little as it walks; the picture need not.
      [target.x, speed.x] = glide(target.x, speed.x, goal.x, .30, dt);
      [target.y, speed.y] = glide(target.y, speed.y, goal.y, .60, dt);
      [target.z, speed.z] = glide(target.z, speed.z, goal.z, .30, dt);
      if (this.approach !== null) {
        const length = offset.length(), [d, v] = glide(length, this.turning.x, this.approach, .55, dt);
        offset.setLength(d); this.turning.x = v;
        if (Math.abs(d - this.approach) < .002) this.approach = null;
      }
    } else {
      goal.copy(this.homeTarget); goal.x = this.driftTo(this.along);
      const time = this.range ? .6 : .45;
      [target.x, speed.x] = glide(target.x, speed.x, goal.x, time, dt);
      [target.y, speed.y] = glide(target.y, speed.y, goal.y, .45, dt);
      [target.z, speed.z] = glide(target.z, speed.z, goal.z, .45, dt);
      // Round the case, not through it.
      const o = this.orbit.setFromVector3(offset), w = this.wanted.setFromVector3(this.homeOffset), t = this.turning;
      [o.radius, t.x] = glide(o.radius, t.x, w.radius, .45, dt);
      [o.phi, t.y] = glide(o.phi, t.y, w.phi, .45, dt);
      [o.theta, t.z] = glide(o.theta, t.z, w.theta, .45, dt);
      offset.setFromSpherical(o);
    }
    camera.position.copy(target).add(offset);
  }

  /** Keeps what the visitor looks at inside the case and the camera above the table. */
  confine() {
    const {camera, target, offset} = this;
    offset.copy(target);
    target.set(THREE.MathUtils.clamp(target.x, -TANK.w / 2, TANK.w / 2), THREE.MathUtils.clamp(target.y, .04, TANK.h), THREE.MathUtils.clamp(target.z, -TANK.d / 2, TANK.d / 2));
    camera.position.add(offset.subVectors(target, offset));
    const {x, z} = camera.position, inside = Math.abs(x) < TANK.w / 2 + .02 && Math.abs(z) < TANK.d / 2 + .02;
    const low = inside ? groundHeight(x, z) + .015 : .02;
    if (camera.position.y < low) {camera.position.y = low; camera.lookAt(target);}
  }
}
