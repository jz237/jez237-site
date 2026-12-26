import * as THREE from 'three';
import type {LizardRig} from './LizardRig';
import type {Sightlines} from './Sightlines';
import type {Surface} from './Surface';
import {glide, type Shown} from './View';

const clamp = THREE.MathUtils.clamp, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** From the head's joint (m): over the crown, so that the muzzle runs into the picture from below. Between the eyes
 * themselves, a little lower and farther on, nothing of the animal would be seen, and the skin would cut into the lens. */
const AHEAD = .0050, ABOVE = .0253;
/** Lens on a wide screen and on a tall one (vertical degrees). */
const WIDE = 64, TALL = 84;
/** How far a visitor may look to the side, and up or down (rad). */
const ASIDE = 1.15, NOD = .45;

/**
 * The picture from between the dragon's eyes. A lizard's head turns in flicks
 * that a watcher cannot follow, and nods with every step; here the same turns are
 * made softly, and the horizon stays level, as our own brain would have it.
 */
export class DragonEye {
  readonly shown: Shown = {position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: WIDE};
  /** 0..1 how far its eyes are shut, eased: a blink hardly shows, sleep does. */
  shut = 0;
  /** Where the visitor pulls the view (rad); it swings back when let go. */
  readonly pull = {yaw: 0, pitch: 0, held: false};
  private yaw = 0; private pitch = 0; private yawSpeed = 0; private pitchSpeed = 0;
  private bob = 0; private bobSpeed = 0; private zoom = WIDE; private zoomSpeed = 0; private fresh = true; private rise = 0;
  private side = {yaw: 0, pitch: 0, ys: 0, ps: 0};
  private at = new THREE.Vector3();

  constructor(private rig: LizardRig, private surface: Surface, private sight: Sightlines) {}

  start() {this.fresh = true; this.pull.yaw = this.pull.pitch = 0; this.pull.held = false;}

  /** A drag of so many radians. */
  look(yaw: number, pitch: number) {this.pull.held = true; this.pull.yaw = clamp(this.pull.yaw + yaw, -ASIDE, ASIDE); this.pull.pitch = clamp(this.pull.pitch + pitch, -NOD, NOD);}

  step(dt: number, aspect: number, act: string, prey: THREE.Vector3 | null = null) {
    const {rig, at, shown, side, pull} = this, f = rig.headForward, head = rig.spinePoints()[0];
    const hunting = act.startsWith('hunt');
    // The head points a little down when level (its line runs from the neck to the snout), and hangs low over food.
    let yaw = Math.atan2(-f.x, -f.z), pitch = clamp(Math.asin(clamp(f.y, -1, 1)) * .75 - (act === 'hunt:chew' || act === 'hunt:grip' || act === 'graze' || act === 'drink' ? .22 : .07), -.75, .40);
    if (prey && hunting) {
      // Its eyes are on the prey: so is the picture, which keeps that in its lower half.
      const dx = prey.x - shown.position.x, dy = prey.y - shown.position.y, dz = prey.z - shown.position.z, off = wrap(Math.atan2(-dx, -dz) - yaw), near = Math.hypot(dx, dz);
      if (Math.abs(off) < 1.2) {yaw += off * .7; pitch = clamp(Math.atan2(dy, near) + THREE.MathUtils.degToRad(this.zoom) * .25, -.85, .25);}
    }
    const lens = aspect > 1 ? WIDE : THREE.MathUtils.lerp(TALL, WIDE, clamp((aspect - .5) / .5, 0, 1)), wide = lens + (act === 'hunt:strike' ? 9 : act === 'hunt:approach' ? 5 * clamp(Math.abs(rig.motion.speed) / .25, 0, 1) : 0);
    if (this.fresh) {
      this.fresh = false; this.yaw = yaw; this.pitch = pitch; this.yawSpeed = this.pitchSpeed = this.bobSpeed = this.zoomSpeed = 0; this.bob = head.y; this.zoom = wide; this.shut = 1 - rig.inputs.lid;
      side.yaw = side.pitch = side.ys = side.ps = 0; this.rise = 0;
    }
    // In the last few centimetres the prey runs down the picture fast.
    const quick = hunting ? prey && shown.position.distanceTo(prey) < .14 ? .12 : .22 : .42;
    // Small wanderings of the head are not followed at all until they add up.
    const turn = wrap(yaw - this.yaw), slack = hunting ? .02 : .05, goal = this.yaw + turn - clamp(turn, -slack, slack);
    [this.yaw, this.yawSpeed] = glide(this.yaw, this.yawSpeed, goal, quick, dt);
    [this.pitch, this.pitchSpeed] = glide(this.pitch, this.pitchSpeed, pitch, quick * (hunting ? 1 : 1.25), dt);
    [this.zoom, this.zoomSpeed] = glide(this.zoom, this.zoomSpeed, wide, .30, dt);
    // Half of the nodding of a walk is taken out; more, and the camera would sink into the head.
    [this.bob, this.bobSpeed] = glide(this.bob, this.bobSpeed, head.y, .20, dt);
    if (!pull.held) {const k = Math.exp(-dt / .9); pull.yaw *= k; pull.pitch *= k;}
    [side.yaw, side.ys] = glide(side.yaw, side.ys, pull.yaw, .16, dt); [side.pitch, side.ps] = glide(side.pitch, side.ps, pull.pitch, .16, dt);
    this.shut += (clamp(1 - rig.inputs.lid, 0, 1) - this.shut) * (1 - Math.exp(-dt / .7));

    // It sits on the head itself, which carries it through every turn: only the direction is softened.
    const flat = Math.hypot(f.x, f.z) || 1, up = clamp(this.bob - head.y, -.003, .006);
    at.set(head.x + f.x * AHEAD - f.x / flat * f.y * ABOVE, head.y + f.y * AHEAD + flat * ABOVE + up, head.z + f.z * AHEAD - f.z / flat * f.y * ABOVE);
    // Under a low roof it stoops a little.
    const floor = this.surface.groundAt(at.x, at.z) + .012; let low = 0;
    while (low < .006 && !this.sight.clear(at, .005)) {low += .002; at.y -= .002;}
    this.rise += (low - this.rise) * (1 - Math.exp(-dt / .08)); at.y += low - Math.max(low, this.rise);
    at.y = Math.max(at.y, floor);
    shown.position.copy(at); shown.fov = this.zoom;
    shown.quaternion.setFromEuler(E.set(clamp(this.pitch + side.pitch, -1.1, .8), this.yaw + side.yaw, 0));
  }
}
const E = new THREE.Euler(0, 0, 0, 'YXZ');
