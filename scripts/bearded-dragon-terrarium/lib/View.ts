import * as THREE from 'three';
import {groundHeight} from './Ground';
import {TANK} from './Case';

/** Width of floor (m) a tall screen shows when the whole case would be too small on it, and the width that shows it all. */
const CLOSE = .92, WHOLE = TANK.w + .20;
/** The dragon with its tail fills the picture's width when it is followed. */
const DRAGON = .44;

/** The visitor's own lens (vertical degrees). */
const LENS = 33;
/** How long the way back to the visitor's place takes (s). */
const RETURN = .85;

/** Critically damped: starts and stops softly and never overshoots. `time` is how far it trails something that keeps moving (s). */
export function glide(at: number, speed: number, goal: number, time: number, dt: number): [number, number] {
  const w = 2 / time, e = at - goal, k = Math.exp(-w * dt), push = (speed + w * e) * dt;
  return [goal + (e + push) * k, (speed - w * push) * k];
}

/** A picture from somewhere else than the visitor's place. */
export interface Shown {position: THREE.Vector3; quaternion: THREE.Quaternion; fov: number}

/**
 * Leads the camera. `home` shows the whole case, or on a tall screen a closer
 * part of it that drifts along with the dragon; `follow` keeps the dragon in the
 * middle while the visitor looks around it; `free` leaves everything to the visitor.
 *
 * Somebody else may be shown for a while (`lend`: the automatic camera, the
 * dragon's eye). The visitor's own place is kept up all the while, with its mode
 * and its limits, and is there again at once when the picture is given back.
 */
export class View {
  mode: 'home' | 'follow' | 'free' = 'home';
  /** On a tall screen: too narrow for the whole case. */
  drifting = false;
  /** Farthest the visitor may go back (m). */
  farthest = 4.5;
  private aspect = 0;
  /** 0..1: how far night has come, and how much of a storm there is to see. The default view sinks with the greater, until the sky behind the case is seen under the front rail. */
  get evening() {return this.dusk;}
  set evening(k: number) {if (k !== this.dusk) {this.dusk = k; this.sink();}}
  get skyward() {return this.stormy;}
  set skyward(k: number) {if (k !== this.stormy) {this.stormy = k; this.sink();}}
  private dusk = 0; private stormy = 0;
  private get sunk() {return Math.max(this.dusk, this.stormy);}
  /** The default view's place on a clear day and then. */
  private high = new THREE.Vector3(.015, .59, 3); private low = new THREE.Vector3(.015, .31, 3);
  private sink() {if (this.sunk) this.homeOffset.lerpVectors(this.high, this.low, this.sunk); else this.homeOffset.copy(this.high);}
  /** The default view: what it looks at, and from where relative to that. */
  private homeTarget = new THREE.Vector3(0, TANK.h / 2, 0);
  private homeOffset = new THREE.Vector3(.015, .59, 3);
  /** How far to either side the drifting view goes: a little past the end panes. */
  private range = 0;
  private slack = 0;
  /** Where the dragon was last taken to be, along the case. */
  private along = 0;
  /** Where something of the visitor's is at work, along the case: the drifting view takes it in as well. */
  offered: number | null = null;
  /** The same for a bath or a mirror that stands in the case. */
  placed: number | null = null;
  /** So long (s) it has been there: first it is shown wherever it is, later only while the dragon is about it. */
  private placedFor = 0;
  private speed = new THREE.Vector3();
  private turning = new THREE.Vector3();
  /** Distance still to be reached after following began; the visitor's own zoom ends it. */
  private approach: number | null = null;
  private orbit = new THREE.Spherical();
  private wanted = new THREE.Spherical();
  private offset = new THREE.Vector3();
  private goal = new THREE.Vector3();
  /** Whose picture is shown instead of the visitor's; what it says is read at every step. */
  guest: Shown | null = null;
  /** The visitor's own place while another is shown. */
  private seat = new THREE.Vector3();
  /** On the way back: from where, and how far along (0..1). */
  private left = {position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: LENS};
  private back = 1;
  /** ...and how long that takes (s). */
  private took = RETURN;
  /** The picture jumps to another place with this step instead of moving there. */
  onCut?: () => void;
  /** Asked when the picture is given back: may the camera go there through the case, or must it be a cut? */
  mayGlide: () => boolean = () => true;
  /** The visitor takes hold of the picture while a guest is shown. */
  onGrab?: () => void;

  constructor(private camera: THREE.PerspectiveCamera, private target: THREE.Vector3) {}

  /** The camera is not, or not yet, where the visitor has put it. */
  get away() {return !!this.guest || this.back < 1;}
  /** Where the visitor is, whatever is shown. */
  get visitor() {return this.away ? this.seat : this.camera.position;}

  /** Shows what `guest` sees from the next step on, with a cut. */
  lend(guest: Shown) {
    if (!this.away) this.seat.copy(this.camera.position);
    this.guest = guest; this.back = 1; this.put(guest); this.onCut?.();
  }
  /** Gives the picture back to the visitor: a soft move, or a cut if there is no clear way or no moves are wanted. */
  giveBack(softly = !!this.guest && this.mayGlide(), took = RETURN) {
    if (!this.guest) return;
    const {camera, left} = this;
    left.position.copy(camera.position); left.quaternion.copy(camera.quaternion); left.fov = camera.fov;
    this.guest = null; this.back = softly ? 0 : 1; this.took = took;
    if (softly) return;
    camera.position.copy(this.seat); camera.lookAt(this.target); this.zoom(LENS); this.onCut?.();
  }
  private put(s: Shown) {this.camera.position.copy(s.position); this.camera.quaternion.copy(s.quaternion); this.zoom(s.fov);}
  private zoom(fov: number) {if (this.camera.fov !== fov) {this.camera.fov = fov; this.camera.updateProjectionMatrix();}}

  /**
   * One step of whatever is shown; `dt` in real time. `orbit` lets the orbit
   * controls work, always on the visitor's own place: their limits do not touch
   * a guest, and nothing is lost of a drag that brings the picture back.
   */
  move(dt: number, focus: THREE.Vector3, orbit: () => void) {
    const {camera, guest, left, seat} = this;
    if (!this.away) {this.step(dt, focus); orbit(); this.confine(); return;}
    camera.position.copy(seat); this.step(dt, focus); orbit(); this.confine(); seat.copy(camera.position);
    if (guest) return this.put(guest);
    camera.lookAt(this.target);
    this.back = Math.min(1, this.back + dt / this.took);
    let k = 1 - (1 - this.back) ** 3 * (1 + 3 * this.back);
    // A long way back starts and ends slowly, and what is seen gets smaller evenly.
    if (this.took > 2) {const far = left.position.distanceTo(this.target), r = Math.max(1.5, seat.distanceTo(this.target) / Math.max(.2, far)), s = THREE.MathUtils.smootherstep(this.back, 0, 1); k = (r ** s - 1) / (r - 1);}
    if (this.back >= 1) return this.zoom(LENS);
    camera.position.lerpVectors(left.position, seat, k);
    // On a long way what was seen close up stays in the picture until all of it is.
    if (this.took > 2) camera.lookAt(new THREE.Vector3(0, 0, -left.position.distanceTo(focus)).applyQuaternion(left.quaternion).add(left.position).lerp(this.target, k));
    else camera.quaternion.slerpQuaternions(left.quaternion, camera.quaternion.clone(), k);
    this.zoom(THREE.MathUtils.lerp(left.fov, LENS, k));
  }

  /** Fits the default view to the window. False while there is no window to fit it to. */
  fit(width: number, height: number) {
    if (!(width > 0 && height > 0)) return false;
    if (!this.away) return this.adapt(width, height);
    const shown = this.camera.position.clone();
    this.camera.position.copy(this.seat); this.adapt(width, height); this.seat.copy(this.camera.position); this.camera.position.copy(shown);
    return true;
  }
  private adapt(width: number, height: number) {
    const {camera, homeOffset, homeTarget} = this, first = !this.aspect, was = this.aspect;
    camera.aspect = this.aspect = width / height; camera.updateProjectionMatrix();
    const half = Math.tan(THREE.MathUtils.degToRad(LENS / 2)) * this.aspect;
    // Close up to a phone's proportions, and from there evenly wider until the whole case fits.
    const span = THREE.MathUtils.clamp(CLOSE + (this.aspect - .60) * 2.85, CLOSE, WHOLE);
    this.drifting = span < WHOLE - .01;
    if (this.drifting) {
      // From higher up than on a wide screen: there is height to spare, and more of the sand to see.
      const distance = span / 2 / half, close = (WHOLE - span) / (WHOLE - CLOSE);
      homeTarget.set(0, THREE.MathUtils.lerp(.34, .27, close), .08);
      this.high.setFromSphericalCoords(distance, Math.PI / 2 - THREE.MathUtils.lerp(.14, .33, close), 0); this.low.setFromSphericalCoords(distance, Math.PI / 2 - THREE.MathUtils.lerp(.09, .11, close), 0);
      this.range = Math.max(0, TANK.w / 2 + .10 - span / 2); this.slack = span * .09;
    } else {
      // High enough to look down on the sand, low enough to keep the sky.
      homeTarget.set(0, TANK.h / 2 - .03, 0);
      this.high.set(.015, .59, Math.max(1.9, WHOLE / 2 / half) + TANK.d / 2 - .06); this.low.set(.015, .31, this.high.z);
      this.range = this.slack = 0;
    }
    this.sink(); this.farthest = Math.max(4.5, homeOffset.length() + 1);
    if (first || this.mode === 'home' && this.aspect !== was) this.settle();
    // A phone turned while following: as much of the dragon across the picture as before.
    else if (this.mode === 'follow' && this.aspect !== was)
      this.approach = THREE.MathUtils.clamp((this.approach ?? camera.position.distanceTo(this.target)) * was / this.aspect, .3, 1.7);
    return true;
  }

  /** The default view as it would be now: from where, and what it looks at. */
  home(position: THREE.Vector3, target: THREE.Vector3) {
    target.copy(this.homeTarget); target.x = this.driftTo(this.along); position.copy(target).add(this.homeOffset);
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
  reset() {this.giveBack(); this.enter('home');}

  follow(on: boolean) {
    this.giveBack();
    if (on) {
      this.enter('follow');
      this.approach = THREE.MathUtils.clamp(DRAGON / 2 / (Math.tan(THREE.MathUtils.degToRad(LENS / 2)) * this.camera.aspect), .42, 1.7);
    } else if (this.mode === 'follow') this.enter('free');
  }

  private enter(mode: View['mode']) {this.mode = mode; this.speed.set(0, 0, 0); this.turning.set(0, 0, 0); this.approach = null;}

  /** The visitor takes hold: the default view lets go at once, following goes on around the dragon. */
  touched() {
    if (this.guest) this.onGrab?.();
    if (this.guest) return;
    this.hasten();
    this.approach = null; if (this.mode === 'home') this.enter('free');
  }

  /** The visitor does not wait for a long way back to end. */
  hasten() {if (this.back < 1 && this.took > 1) {this.left.position.copy(this.camera.position); this.left.quaternion.copy(this.camera.quaternion); this.left.fov = this.camera.fov; this.back = 0; this.took = RETURN;}}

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
      // The visitor's arms come from the front: looked at from there the dragon is seen over them, not through a sleeve.
      if (this.offered !== null && Math.abs(target.x + offset.x - this.offered) < .34 && offset.z > .1) {
        const o = this.orbit.setFromVector3(offset);
        if (o.phi > .92) {[o.phi, this.turning.y] = glide(o.phi, this.turning.y, .9, .5, dt); offset.setFromSpherical(o);}
      }
    } else {
      this.placedFor = this.placed === null ? 0 : this.placedFor + dt;
      const at = this.offered ?? (this.placedFor < 12 || Math.abs(this.along - this.placed!) < .7 ? this.placed : null);
      goal.copy(this.homeTarget); goal.x = this.driftTo(at === null ? this.along : at + THREE.MathUtils.clamp((this.along - at) / 2, -.26, .26));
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
