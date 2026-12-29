import * as THREE from 'three';
import type {Surface} from './Surface';
import type {Cricket} from './Insects';
import {SONG} from './Insects';
import {SurfaceKind} from './Surface';
import {LOOSE_TOP} from './SandGround';
import {BONES, FEELER, LEGS, MM, PARENT, PIVOTS, inverses, type CricketShape, type LegSize} from './CricketShape';

type Doing = Pick<Cricket, 'pos' | 'vel' | 'heading' | 'group' | 'male' | 'airborne' | 'caught' | 'struggle' | 'consumed' | 'jaws' | 'speed' | 'walking' | 'crouchT' | 'landT' | 'flightT' | 'chirpT' | 'singing'>;
interface Leg extends LegSize {
  side: number; index: number; tripod: 0 | 1; bones: THREE.Bone[];
  /** Where the foot stands or is on its way from and to (scene), and how far it is on that way (1 = standing). */
  at: THREE.Vector3; from: THREE.Vector3; to: THREE.Vector3; swing: number; time: number; standing: boolean;
  /** The foot in the cricket's own frame (mm). */
  local: THREE.Vector3;
}
interface Feeler {side: number; bones: THREE.Bone[]; yaw: number; lift: number; yawV: number; liftV: number; toYaw: number; toLift: number; next: number}

const {clamp, lerp, smoothstep} = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), HULL = new THREE.Sphere(new THREE.Vector3(0, .004, 0), .036);
/** Something so light stands on the loose grains that a paw sinks through. */
const crust = (surface: Surface, px: number, pz: number) => surface.kindAt(px, pz) === SurfaceKind.Rock || surface.kindAt(px, pz) === SurfaceKind.Wood ? 0 : LOOSE_TOP * .85;
const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m = new THREE.Matrix4(), e = new THREE.Euler();
/** How far a foot may trail or lead its place beneath the body before it is lifted (mm). */
const REACH = 2.1;

/**
 * Dresses a cricket's movements in a body. The feet stand still on the ground
 * and are lifted three at a time, fore and hind of one side with the middle one
 * of the other; limbs keep their lengths; feelers, palps and tail filaments are
 * never quite at rest. Reads the cricket and never steers it.
 */
export class CricketPose {
  readonly mesh: THREE.SkinnedMesh;
  readonly bones: THREE.Bone[];
  /** The dark close beneath it, finer than the lamps' shadow maps can draw. */
  readonly shade: THREE.Mesh;
  private by = new Map<string, THREE.Bone>();
  private legs: Leg[] = [];
  private feelers: Feeler[];
  private body = new THREE.Vector3(); // offset of the trunk (mm)
  private lean = new THREE.Vector2(); // pitch (nose up) and roll of the trunk (rad)
  private tilt = new THREE.Quaternion(); // of the ground it stands on
  private fly = 0; // pitch in the air
  private roll = 0; private spin = 0;
  private raise = 0;
  private wasAirborne = true;
  private t: number;
  private groom = {side: 1, left: 0, next: 0};
  private state: number;
  private crust = 0; // height of the grains beneath it
  private support = {y: 0, normal: new THREE.Vector3()};

  constructor(private of: Doing, shape: CricketShape) {
    // Looks have dice of their own: with or without them a cricket goes the same way.
    this.state = Math.floor((of.heading * 1e6) % 4294967296) >>> 0;
    this.t = this.dice() * 100; this.groom.next = 2 + this.dice() * 6;
    this.bones = BONES.map(name => {const bone = new THREE.Bone(); bone.name = name; this.by.set(name, bone); return bone;});
    const root = of.group, size = .95 + this.dice() * .1;
    for (const name of BONES) {
      const bone = this.by.get(name)!, chain = /^(feeler.)(\d)$/.exec(name), key = chain ? chain[1] : name, at = PIVOTS[key];
      if (chain && chain[2] !== '0') {bone.position.set(FEELER.step * MM, 0, 0); this.by.get(chain[1] + (Number(chain[2]) - 1))!.add(bone); continue;}
      const parent = PARENT[key];
      if (parent) {const p = PIVOTS[parent]; bone.position.set(at[0] - p[0], at[1] - p[1], at[2] - p[2]).multiplyScalar(MM); this.by.get(parent)!.add(bone);} else root.add(bone);
    }
    this.mesh = new THREE.SkinnedMesh(of.male ? shape.male : shape.female, shape.material);
    this.mesh.bind(new THREE.Skeleton(this.bones, inverses().map(i => {const p = new THREE.Vector3().setFromMatrixPosition(i).multiplyScalar(MM); return i.setPosition(p);})), new THREE.Matrix4());
    this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.boundingSphere = HULL.clone();
    this.shade = new THREE.Mesh(shape.shade.geometry, shape.shade.material); this.shade.name = 'shade'; this.shade.renderOrder = 1;
    this.mesh.name = 'cricket'; root.add(this.mesh, this.shade); root.scale.setScalar(size);
    const tint = new THREE.Color(1, 1, 1).multiplyScalar(.82 + this.dice() * .36); tint.g *= .96 + this.dice() * .07; tint.b *= .85 + this.dice() * .3;
    const viewport = new THREE.Vector2();
    this.mesh.onBeforeRender = (renderer, _, camera) => {
      const {uniforms: u, material} = shape, target = renderer.getRenderTarget();
      u.uTint.value.copy(tint); u.uJaws.value = this.of.jaws === null ? -1 : -this.of.jaws / root.scale.x;
      u.uPixel.value = 2 / ((camera as THREE.PerspectiveCamera).projectionMatrix.elements[5] * (target ? target.height : renderer.getDrawingBufferSize(viewport).y));
      (material as THREE.ShaderMaterial).uniformsNeedUpdate = true;
    };
    for (const side of [-1, 1]) LEGS.forEach((leg, index) => {
      const s = side < 0 ? 'L' : 'R';
      this.legs.push({...leg, side, index, tripod: ((side > 0 ? index : index + 1) % 2) as 0 | 1, bones: ['femur', 'tibia', 'tarsus'].map(n => this.by.get(`${n}${s}${index}`)!),
        at: new THREE.Vector3(), from: new THREE.Vector3(), to: new THREE.Vector3(), swing: 1, time: .1, standing: false, local: new THREE.Vector3(leg.foot[0], leg.foot[1], leg.foot[2] * side)});
    });
    this.feelers = [-1, 1].map(side => ({side, bones: Array.from({length: FEELER.bones}, (_, i) => this.by.get(`feeler${side < 0 ? 'L' : 'R'}${i}`)!), yaw: .6, lift: .5, yawV: 0, liftV: 0, toYaw: .6, toLift: .5, next: 0}));
    this.update(0);
  }

  dispose() {this.mesh.skeleton.dispose();}

  private dice() {this.state = Math.imul(this.state, 1664525) + 1013904223 >>> 0; return this.state / 4294967296;}

  update(dt: number, surface?: Surface) {
    const {of} = this; this.t += dt;
    if (surface && !of.caught) {this.crust = lerp(this.crust, crust(surface, of.pos.x, of.pos.z), 1 - Math.exp(-dt * 20)); of.group.position.y += this.crust;}
    this.attitude(dt, surface);
    const follow = 1 - Math.exp(-dt * 24), sway = this.t;
    // The trunk: gathers itself, gives, bobs with its breath, and rides a little lower at a run.
    let bx = 0, by = -.12 + .05 * Math.sin(sway * 5.1), pitch = .02, roll = 0;
    if (of.crouchT > 0) {bx = -.9; by = -1.0; pitch = .16;}
    else if (of.airborne) {by = .5; pitch = 0;}
    else if (of.landT > 0) {by = -1.15 * Math.sin(of.landT / .16 * Math.PI); pitch = -.06;}
    else if (of.singing) {by = -.35; pitch = -.07;}
    else if (of.speed > .004) {by = -.25; roll = .02 * Math.sin(sway * 40);}
    const kick = of.crouchT > 0 ? 1 - Math.exp(-dt * 60) : follow;
    this.body.x = lerp(this.body.x, bx, kick); this.body.y = lerp(this.body.y, by, kick); this.lean.x = lerp(this.lean.x, pitch, kick); this.lean.y = lerp(this.lean.y, roll, follow);
    if (of.jaws !== null) this.body.x = -this.drawnIn();
    const trunk = this.by.get('body')!;
    trunk.position.copy(this.body).multiplyScalar(MM); trunk.quaternion.setFromEuler(e.set(this.lean.y, 0, this.lean.x, 'YZX'));
    this.trunkParts(dt);
    this.moveFeelers(dt);
    this.moveFeet(dt, surface);
    for (const leg of this.legs) this.poseLeg(leg);
    this.shade.visible = !of.airborne && !of.caught;
    this.wasAirborne = of.airborne;
  }

  /** How far it has been drawn into the mouth (mm): at the last bites only the brow shows. */
  private drawnIn() {return smoothstep(this.of.consumed, 0, .9) * 15;}

  private attitude(dt: number, surface?: Surface) {
    const {of} = this, {group} = of;
    if (of.caught) {if (of.jaws === null) group.rotation.set(.16 * Math.sin(this.t * 19), of.heading, .10 + .12 * Math.sin(this.t * 23), 'YZX'); return;}
    if (of.airborne) {
      if (!this.wasAirborne) {this.roll = 0; this.spin = (this.dice() - .5) * 5;}
      const along = Math.hypot(of.vel.x, of.vel.z);
      this.fly = lerp(this.fly, along > .05 ? clamp(Math.atan2(of.vel.y, along) * .55, -.7, .8) : .1 * Math.sin(this.t * 7), 1 - Math.exp(-dt * 16)); this.roll += this.spin * dt * (of.flightT < .12 ? 1 : 0);
      this.tilt.slerp(q.identity(), 1 - Math.exp(-dt * 12));
    } else {
      this.fly = lerp(this.fly, 0, 1 - Math.exp(-dt * 22)); this.roll = lerp(this.roll, 0, 1 - Math.exp(-dt * 22));
      if (surface) {surface.normalAt(of.pos.x, of.pos.z, a); if (a.y < .55) a.lerp(UP, .5).normalize(); this.tilt.slerp(q.setFromUnitVectors(UP, a), 1 - Math.exp(-dt * 14));}
    }
    group.quaternion.copy(this.tilt).multiply(q.setFromAxisAngle(UP, of.heading)).multiply(q2.setFromEuler(e.set(this.roll, 0, this.fly, 'YZX')));
  }

  private trunkParts(dt: number) {
    const {of, t} = this, turn = (name: string, rx: number, ry: number, rz: number) => this.by.get(name)!.quaternion.setFromEuler(e.set(rx, ry, rz, 'YZX'));
    const still = of.speed < .004 && !of.airborne && !of.caught, k = of.caught ? of.struggle : 0;
    turn('head', .03 * Math.sin(t * .7), .10 * Math.sin(t * .53) * (still ? 1 : .3), .05 * Math.sin(t * .9) + (this.groom.left > 0 ? -.12 : 0));
    // It breathes with its belly, and curls it when it is held.
    const breath = .022 * Math.sin(t * 9.5), curl = .22 * k * Math.sin(t * 13);
    turn('abdomen0', 0, curl * .6, breath * .5 + .15 * k); turn('abdomen1', 0, curl, breath + .15 * k); turn('abdomen2', 0, curl, breath + (of.airborne ? .08 : 0));
    // Singing: both fore wings raised, and rubbed across each other once for every pulse.
    this.raise = lerp(this.raise, of.singing ? 1 : 0, 1 - Math.exp(-dt * (of.singing ? 9 : 14)));
    const stroke = of.singing && of.chirpT >= 0 && of.chirpT < SONG.pulses * SONG.period ? Math.sin(of.chirpT / SONG.period * Math.PI * 2) : 0;
    for (const s of [-1, 1]) turn(s < 0 ? 'wingL' : 'wingR', -.10 * s * this.raise, s * (.10 * this.raise + .13 * this.raise * stroke), -.62 * this.raise - .05 * stroke * this.raise - (of.airborne ? .05 : 0) - .1 * k * Math.abs(Math.sin(t * 21)));
    for (const s of [-1, 1]) {
      const n = s < 0 ? 'L' : 'R', tap = still ? Math.max(0, Math.sin(t * 2.1 + s)) : .3;
      // Palps hang from the head, their tips feeling the ground in turn; tail filaments spread and quiver.
      turn(`palp${n}`, s * -.25, 0, Math.PI + .55 + .25 * tap * Math.sin(t * 17 + s * 1.6) + (of.airborne || of.caught ? .3 : 0));
      turn(`cercus${n}`, 0, s * (.36 + .05 * Math.sin(t * 3.1 + s)), -.13 - .04 * Math.sin(t * 2.3 + s * 2) - (of.airborne ? .12 : 0));
    }
  }

  private moveFeelers(dt: number) {
    const {of, groom} = this, busy = of.caught ? 1.5 : of.walking ? 1 : .45;
    // Now and then it stops to draw a feeler through its jaws with a forefoot.
    const idle = !of.airborne && !of.caught && !of.walking && !of.singing && of.crouchT <= 0;
    if (!idle) groom.left = 0; else if (groom.left > 0) groom.left -= dt; else if ((groom.next -= dt) < 0) {groom.side = this.dice() < .5 ? -1 : 1; groom.left = 1.6 + this.dice() * 2; groom.next = 7 + this.dice() * 16;}
    for (const f of this.feelers) {
      const cleaning = groom.left > 0 && groom.side === f.side;
      if ((f.next -= dt) < 0) {
        // A new place to feel, each feeler for itself: quick and wide on the move, slow at rest.
        f.next = (.12 + .5 * this.dice()) / busy; f.toYaw = .18 + 1.0 * this.dice(); f.toLift = (of.walking ? .12 : .3) + .55 * this.dice();
        if (!of.walking && this.dice() < .25) f.next *= 2.5;
      }
      let yaw = f.toYaw, lift = f.toLift, w = of.walking || of.caught ? 15 : 9;
      if (of.airborne) {yaw = .75; lift = .75; w = 25;}
      if (cleaning) {yaw = -.02; lift = -.46 + .06 * Math.sin(this.t * 7); w = 12;}
      f.yawV += ((yaw - f.yaw) * w * w - f.yawV * w * 1.3) * dt; f.liftV += ((lift - f.lift) * w * w - f.liftV * w * 1.3) * dt; f.yaw += f.yawV * dt; f.lift += f.liftV * dt;
      f.bones.forEach((bone, i) => {
        // It arches forward and droops, and the thin end lags behind the root.
        const whip = i ? .010 * Math.sqrt(i) : 0, tremble = i ? .012 * Math.sin(this.t * 11 - i * .9 + f.side) : 0;
        const lag = of.airborne ? .10 : 0;
        if (!i) bone.quaternion.setFromEuler(e.set(0, -f.side * f.yaw, f.lift, 'YZX'));
        else bone.quaternion.setFromEuler(e.set(0, -f.side * (.035 + lag * .5) + f.side * clamp(f.yawV * whip, -.15, .15) + tremble, -.095 - clamp(f.liftV * whip, -.15, .15) + tremble + lag * .6 + (cleaning ? .25 : 0), 'YZX'));
      });
    }
  }

  /** Where a foot belongs beneath the body as it moves (scene), on the ground there. */
  private place(leg: Leg, lead: number, surface: Surface, out: THREE.Vector3) {
    const {of} = this, s = of.group.scale.x * MM, cos = Math.cos(of.heading), sin = Math.sin(of.heading), wide = 1 + .04 * Math.sin(leg.index * 9 + leg.side);
    const fx = leg.foot[0] * s + lead, fz = leg.foot[2] * leg.side * s * wide;
    out.set(of.pos.x + cos * fx + sin * fz, 0, of.pos.z - sin * fx + cos * fz);
    surface.supportAt(out.x, out.z, of.pos.y + .009, this.support); out.y = this.support.y + crust(surface, out.x, out.z);
    // Over an edge or against a wall there is nothing to stand on: it holds on nearer the body.
    if (Math.abs(out.y - of.group.position.y) > .006) out.y = clamp(out.y, of.group.position.y - .006, of.group.position.y + .006);
    return out;
  }

  private moveFeet(dt: number, surface?: Surface) {
    const {of} = this, {group} = of, s = group.scale.x * MM;
    const inverse = q2.copy(group.quaternion).invert();
    const toLocal = (p: THREE.Vector3, out: THREE.Vector3) => {out.copy(p).sub(group.position).applyQuaternion(inverse).multiplyScalar(1 / s); out.y += leg0; return out;};
    const leg0 = .25; // the ankle stands this far above the sole
    if (of.caught || !surface) {
      for (const l of this.legs) {
        const k = of.caught ? of.struggle : 0, w = 19 + l.index * 3.3 + l.side;
        l.standing = false; l.local.set(l.foot[0] + (l.hind ? 2.5 : 0) + 2.6 * k * Math.sin(this.t * w), l.foot[1] - (of.caught ? 1.2 : 0) + 2.2 * k * Math.sin(this.t * w * 1.17 + l.side), (l.foot[2] - 1.2 * k + 1.3 * k * Math.cos(this.t * w * .9)) * l.side);
        if (of.jaws !== null) l.local.x -= this.drawnIn();
      }
      return;
    }
    if (of.airborne) {
      const push = of.flightT < .05, fall = of.flightT > .06 && of.vel.y < 0;
      for (const l of this.legs) {
        // The hind feet push until the legs are straight, then trail; the others tuck in, and reach out for the landing.
        if (l.hind && push && l.standing) {
          toLocal(l.at, d);
          if (Math.hypot(d.x - l.hip[0], d.y - l.hip[1], d.z - l.hip[2] * l.side) < (l.femur + l.tibia) * .97) {l.local.copy(d); continue;}
        }
        l.standing = false;
        if (l.hind) a.set(-17.2, fall ? -.6 : -2.8, 3.4 * l.side); else a.set(l.foot[0] + (fall ? 1.6 : -2.4), l.foot[1] + (fall ? -.6 : 1.6), l.foot[2] * l.side * (fall ? 1.12 : .7));
        a.x += .25 * Math.sin(this.t * 31 + l.index); l.local.lerp(a, 1 - Math.exp(-dt * (l.hind ? 60 : 26)));
      }
      return;
    }
    if (this.wasAirborne || !this.legs[0].standing) for (const l of this.legs) {this.place(l, 0, surface, l.at); l.swing = 1; l.standing = true;}
    // Which feet have been left behind (or run ahead)?
    const lead = clamp(of.speed * .045, 0, REACH * MM * .85), moving = of.speed > .003;
    const off = this.legs.map(l => l.swing < 1 ? 0 : this.place(l, 0, surface, a).distanceTo(l.at) / MM);
    for (const tripod of [0, 1]) {
      if (this.legs.some(l => l.tripod !== tripod && l.swing < 1)) continue;
      const worst = Math.max(...this.legs.map((l, i) => l.tripod === tripod ? off[i] : 0)), other = Math.max(...this.legs.map((l, i) => l.tripod !== tripod ? off[i] : 0));
      if (worst < (moving ? REACH : 1.1) || worst < other) continue;
      this.legs.forEach((l, i) => {
        if (l.tripod !== tripod || off[i] < .35 || l.swing < 1) return;
        l.from.copy(l.at); l.swing = 0; l.time = clamp(.0021 / Math.max(of.speed, .016) + .012 * l.index, .032, .12);
        if (!moving) {l.time = .1 + .03 * l.index;}
      });
    }
    const cleaning = this.groom.left > 0 ? this.groom.side : 0;
    for (const l of this.legs) {
      if (l.swing < 1) {
        this.place(l, lead, surface, l.to); l.swing = Math.min(1, l.swing + dt / l.time);
        const k = l.swing * l.swing * (3 - 2 * l.swing);
        l.at.lerpVectors(l.from, l.to, k); if (l.swing < 1) l.at.y = Math.max(l.at.y, lerp(l.from.y, l.to.y, k)) + (l.hind ? .0009 : .0013) * Math.sin(k * Math.PI);
      }
      toLocal(l.at, l.local);
      if (cleaning === l.side && l.index === 0) {
        // up behind the feeler, out along it, and back to the jaws
        const k = (this.t * 1.3) % 1, u = k < .35 ? k / .35 : 1 - (k - .35) / .65, on = clamp(Math.min(this.groom.left * 5, 1), 0, 1);
        a.set(8.6 + 3.6 * u, 2.7 + .4 * u + .5 * Math.sin(k * 6.28), (.75 + .5 * u) * l.side); l.local.lerp(a, on); l.swing = 1;
      }
      // A foot that cannot follow slips rather than stretch the leg.
      const [hx, hy, hz] = l.hip, far = (l.femur + l.tibia) * .985; a.set(hx, hy, hz * l.side).add(this.body); b.copy(l.local).sub(a);
      if (b.length() > far) l.local.copy(a).add(b.setLength(far));
    }
  }

  /** Hip, knee and ankle, by the lengths of thigh and shin; the knee stands up and out. */
  private poseLeg(l: Leg) {
    const {of} = this, {femur: f, tibia: s} = l, trunk = this.by.get('body')!;
    const hip = a.set(l.hip[0], l.hip[1], l.hip[2] * l.side).applyQuaternion(trunk.quaternion).add(this.body), foot = b.copy(l.local);
    const reach = c.copy(foot).sub(hip), far = clamp(reach.length(), Math.abs(f - s) + .25, f + s - .02); reach.normalize();
    // which way the knee points
    if (l.hind) d.set(.1, 1, .07 * l.side); else d.set(l.index ? -.1 : -.25, 1, .55 * l.side);
    d.addScaledVector(reach, -d.dot(reach)).normalize();
    const along = (f * f + far * far - s * s) / (2 * far), up = Math.sqrt(Math.max(0, f * f - along * along));
    const knee = d.multiplyScalar(up).addScaledVector(reach, along).add(hip), ankle = foot.copy(hip).addScaledVector(reach, far);
    const thigh = x.copy(knee).sub(hip).normalize(), shin = y.copy(ankle).sub(knee).normalize();
    z.crossVectors(thigh, shin); if (z.lengthSq() < 1e-6) z.copy(Z); else z.normalize();
    const set = (bone: THREE.Bone, at: THREE.Vector3, along: THREE.Vector3, square: THREE.Vector3) => {
      const ax = c.crossVectors(along, square).normalize(), az = tmp.crossVectors(ax, along);
      bone.position.copy(at).multiplyScalar(MM); bone.quaternion.setFromRotationMatrix(m.makeBasis(ax, along, az));
    };
    set(l.bones[0], hip, thigh, z); set(l.bones[1], knee, shin, z);
    // The foot lies along the ground; off it, it carries on from the shin.
    const loose = !l.standing || of.caught || l.index === 0 && this.groom.left > 0 && this.groom.side === l.side;
    if (loose) toe.copy(shin).addScaledVector(tmp2.set(l.hind ? -.5 : .5, .1, .2 * l.side), .8).normalize();
    else {toe.set(l.hind ? -1 : l.index ? .35 : .8, -.05, l.hind ? .22 * l.side : l.index ? .95 * l.side : .55 * l.side).normalize(); if (l.swing < 1) toe.addScaledVector(shin, .5 * Math.sin(l.swing * Math.PI)).normalize();}
    set(l.bones[2], ankle, toe, tmp2.set(-toe.z, 0, toe.x).normalize());
  }
}
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), toe = new THREE.Vector3();
