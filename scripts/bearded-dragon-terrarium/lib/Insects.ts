import * as THREE from 'three';
import type {Surface} from './Surface';
import type {Nav} from './Nav';
import {TANK} from './Case';
import {WATER_LEVEL, poolDistance} from './Ground';
import {CricketPose} from './CricketPose';
import {cricketShape, sample, type CricketShape} from './CricketShape';
import type {Prey, Visitor} from './Prey';

const rnd = () => Math.random();
/** The same turn, the short way round. */
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** A chirp: three strokes of the wings, 42 ms apart, a little over two chirps a second. */
export const SONG = {pulses: 3, period: .042, every: .43};
/** For so long after it is dropped in, it hops and runs about before it settles (s). */
const UNEASY = 35;

/**
 * A feeder cricket (Acheta domesticus): falls in from the lid, then walks in
 * short bouts, stands feeling about, sometimes hops, and if it is a male sings,
 * until it is caught. This class moves it; CricketPose gives it a body.
 */
export class Cricket implements Prey {
  readonly kind = 'cricket';
  readonly group = new THREE.Group();
  readonly pos = new THREE.Vector3();
  readonly vel = new THREE.Vector3();
  readonly male = rnd() < .5;
  /** Its looks, if it was given any: a simulation without pictures needs none. */
  readonly pose?: CricketPose;
  heading = rnd() * Math.PI * 2;
  airborne = true;
  caught = false;
  eaten = false;
  /** While held: how hard it kicks (0..1), and how much of it is already eaten (0..1). */
  struggle = 0;
  consumed = 0;
  /** Held in the jaws: how far from the middle of the mouth it is held (m). */
  jaws: number | null = null;
  age = 0;
  /** Along the ground (m/s). */
  speed = 0;
  walking = false;
  /** Gathering itself for a hop, and giving at the knees after one: seconds left. */
  crouchT = 0;
  landT = 0;
  /** Seconds since take-off. */
  flightT = 0;
  /** Seconds since the last chirp began, while it sings. */
  chirpT = Infinity;
  singing = false;
  /** What happened in the last step, for the sand, the water and the ear. */
  splashed = false; hopped = 0; landed = 0; chirped = false;
  private hopT = .5 + rnd();
  private walkT = .2 + rnd();
  private boutT = 0;
  private pace = .03;
  private veer = 0;
  private aside = 0;
  private scared = false;
  /** Where it turns to before it leaps. */
  private face = this.heading;
  private songT = 14 + rnd() * 20;

  /** Something alarming at `from`: hop away from it right now. */
  startle(from: THREE.Vector3) {
    if (this.caught || this.airborne) return;
    this.face = Math.atan2(-(this.pos.z - from.z), this.pos.x - from.x) + (rnd() - .5) * .8;
    this.hopT = this.crouchT = 0; this.scared = true; this.hush();
  }

  /** Falls silent, and stays so for a while. */
  hush() {
    if (this.singing) {this.singing = false; this.chirpT = Infinity;}
    this.songT = Math.max(this.songT, 8 + rnd() * 10);
  }

  constructor(start: THREE.Vector3, shape?: CricketShape) {
    this.pos.copy(start); this.group.position.copy(start);
    if (shape) this.pose = new CricketPose(this, shape);
  }

  update(dt: number, surface: Surface, nav: Nav) {
    this.age += dt; this.chirpT += dt;
    this.splashed = this.chirped = false; this.hopped = this.landed = 0;
    if (this.caught) {
      this.walking = this.singing = false; this.speed = this.crouchT = this.landT = 0;
      this.pose?.update(dt, surface);
      return;
    }
    if (this.airborne) this.fly(dt, surface); else this.ground(dt, surface, nav);
    this.group.position.copy(this.pos);
    if (this.pose) this.pose.update(dt, surface); else this.group.rotation.set(0, this.heading, 0);
  }

  private fly(dt: number, surface: Surface) {
    const {pos, vel} = this, x = pos.x, y = pos.y, z = pos.z;
    this.flightT += dt; this.walking = false; this.speed = 0;
    vel.y -= 9.8 * dt; pos.addScaledVector(vel, dt);
    // stay inside the glass
    const hx = TANK.w / 2 - .01, hz = TANK.d / 2 - .01;
    if (Math.abs(pos.x) > hx) {pos.x = Math.sign(pos.x) * hx; vel.x *= -.3;}
    if (Math.abs(pos.z) > hz) {pos.z = Math.sign(pos.z) * hz; vel.z *= -.3;}
    let floor = surface.heightAt(pos.x, pos.z);
    if (pos.y > floor) return;
    if (y < floor - .012) {
      // It flew into the side of a stone, not on to the top of it: it drops where it still had room.
      const back = Math.hypot(vel.x, vel.z) || 1;
      for (let k = 0; k < 10; k++) {
        pos.x = x - vel.x / back * .004 * k; pos.z = z - vel.z / back * .004 * k; floor = surface.heightAt(pos.x, pos.z);
        if (floor < y + .006) break;
      }
      vel.x *= -.2; vel.z *= -.2;
      if (pos.y > floor) return;
    }
    pos.y = floor; this.airborne = false; this.landed = Math.max(.05, -vel.y); this.landT = .16; vel.set(0, 0, 0);
    // After a hop it stands still a moment; after a fright it runs on.
    if (this.scared) {this.scared = false; this.walking = true; this.boutT = .4 + rnd() * .4; this.pace = .07; this.veer = (rnd() - .5) * 2;}
    else {this.walkT = .5 + rnd() * 1.2; this.walking = false;}
    if (poolDistance(pos.x, pos.z) < 0 && floor <= WATER_LEVEL + .001) {
      // landed in the pool: kick back toward the shore
      this.splashed = true; this.landed = 0; vel.set(-Math.cos(this.heading) * .6, 1.2, Math.sin(this.heading) * .6); this.leave();
    }
  }

  private leave() {this.airborne = true; this.flightT = this.crouchT = this.landT = 0; this.hopped = this.vel.length();}

  private ground(dt: number, surface: Surface, nav: Nav) {
    const {pos} = this;
    pos.y = surface.heightAt(pos.x, pos.z); // the sand may be dug from under it, or heaped up
    this.landT = Math.max(0, this.landT - dt);
    if (this.crouchT > 0) {
      this.speed = 0; this.walking = false;
      this.heading += angle(this.face - this.heading) * Math.min(1, dt / this.crouchT);
      if ((this.crouchT -= dt) <= 0) {pos.addScaledVector(this.vel, dt); this.leave();}
      return;
    }
    if (!this.singing || this.hopT <= 0) this.hopT -= dt;
    if (this.hopT < 0) {this.gather(nav); return;}
    this.sing(dt);
    this.walkT -= dt;
    if (!this.walking && !this.singing && this.walkT < 0) {
      this.walking = true; this.boutT = .35 + rnd() * 1.7; this.pace = .02 + rnd() * .028; this.veer = (rnd() - .5) * 1.8; this.aside = 0;
    }
    if (this.walking && (this.boutT -= dt) < 0) {this.walking = false; this.walkT = this.age < UNEASY ? .4 + rnd() * 1.2 : .5 + rnd() * 2.6;}
    const fx = Math.cos(this.heading), fz = -Math.sin(this.heading);
    const clear = (turn: number, far = .009) => {
      const h = this.heading + turn, x = pos.x + Math.cos(h) * far, z = pos.z - Math.sin(h) * far;
      return Math.abs(x) < TANK.w / 2 - .012 && Math.abs(z) < TANK.d / 2 - .012 && nav.dry(x, z) && Math.abs(surface.heightAt(x, z) - pos.y) < far * .8;
    };
    let goal = this.walking ? this.pace : 0;
    if (this.walking) {
      if (clear(0)) {this.heading += this.veer * dt; if (this.aside && clear(this.aside * .3)) this.aside = 0;}
      else {
        // Something in the way: it feels along it to the side that is open.
        this.aside ||= clear(.9) ? 1 : clear(-.9) ? -1 : this.veer < 0 ? -1 : 1;
        this.heading += this.aside * 4 * dt; goal = Math.min(goal, .006); this.boutT = Math.max(this.boutT, .1); this.walkT -= dt;
        if (this.walkT < -4) {this.walking = false; this.walkT = 1;}
      }
    }
    this.speed += THREE.MathUtils.clamp(goal - this.speed, -.5 * dt, .3 * dt);
    if (this.speed > 1e-4) {
      const x = pos.x + fx * this.speed * dt, z = pos.z + fz * this.speed * dt;
      if (nav.dry(x, z) && Math.abs(surface.heightAt(x, z) - pos.y) < .004) {pos.x = x; pos.z = z; pos.y = surface.heightAt(x, z);} else this.speed = 0;
    }
  }

  /** Folds its hind legs beneath it and picks a hop that lands on open ground. */
  private gather(nav: Nav) {
    this.hopT = this.scared || this.age < UNEASY ? 1.5 + rnd() * 4 : 4 + rnd() * 10;
    let s = .35 + rnd() * .45;
    const from = this.scared ? this.face : this.heading; this.face = from;
    for (let k = 0; k < 8; k++) {
      const h = from + (rnd() - .5) * 2.2 * (k + 1) * .5;
      if (nav.dry(this.pos.x + Math.cos(h) * s * .3, this.pos.z - Math.sin(h) * s * .3)) {this.face = h; break;}
      if (k === 7) s = .15;
    }
    this.vel.set(Math.cos(this.face) * s, .9 + rnd() * .5, -Math.sin(this.face) * s);
    // The further it has to turn first, the longer it takes.
    const turn = Math.abs(angle(this.face - this.heading));
    this.crouchT = this.scared ? Math.max(.03, turn / 30) : Math.max(.11, turn / 14); this.speed = 0; this.walking = false;
  }

  private sing(dt: number) {
    if (!this.male || this.walking || this.speed > 0) return;
    this.songT -= dt;
    if (!this.singing) {if (this.songT < 0) {this.singing = true; this.songT = 4 + rnd() * 9; this.chirpT = SONG.every - .35;}}
    else if (this.songT < 0 && this.chirpT > .2) {this.singing = false; this.chirpT = Infinity; this.songT = 12 + rnd() * 26; this.walkT = .4 + rnd(); return;}
    if (this.singing && this.chirpT >= SONG.every) {this.chirpT = (rnd() - .5) * .03; this.chirped = true;}
  }
}

export class Insects {
  readonly group = new THREE.Group();
  readonly crickets: Cricket[] = [];
  /** Whatever else was dropped in (see Prey.ts). */
  readonly others: Visitor[] = [];
  /** The dragon's snout: a cricket falls silent when that comes near. */
  dragon: THREE.Vector3 | null = null;

  /** `shape`: null for a simulation without pictures. */
  constructor(private surface: Surface, private nav: Nav, private shape: CricketShape | null = cricketShape()) {}

  onSplash?: (x: number, z: number) => void;
  /** A cricket is let in; it moves the same whether it is shown yet or not. */
  onNew?: (c: Cricket) => void;
  /** A singing male begins a chirp: so many strokes, so many seconds apart. */
  onChirp?: (c: {pos: THREE.Vector3}, pulses: number, period: number, strength: number) => void;
  /** Take-off and landing, by speed in m/s. */
  onHop?: (c: {pos: THREE.Vector3}, strength: number) => void;
  onLand?: (c: {pos: THREE.Vector3}, strength: number) => void;
  /** Swallowed. */
  onEaten?: (c: Prey) => void;
  /** Something round is rolling: where, and how loudly (0..1). */
  rolling?: () => {pos: THREE.Vector3; level: number} | null;

  /** Crickets near a point (a lightning strike, a tap) jump away. */
  scatter(p: THREE.Vector3, r: number) {
    for (const c of this.crickets) if (c.pos.distanceTo(p) < r) c.startle(p);
    // (A hornworm would only rear up and stay where it is.)
    for (const c of this.others) if (c.kind !== 'hornworm' && c.pos.distanceTo(p) < r) c.startle(p);
  }

  release(): Cricket {
    const x = (Math.random() - 0.5) * (TANK.w * 0.6), z = (Math.random() - 0.5) * (TANK.d * 0.4) + 0.04;
    const c = new Cricket(new THREE.Vector3(x, TANK.h - 0.03, z), this.shape ?? undefined);
    this.crickets.push(c);
    this.group.add(c.group); this.onNew?.(c);
    return c;
  }

  /** What is drawn of a cricket, without the cricket: for its shaders to be made ahead. */
  sample() {const {male: geometry, material, shade} = this.shape!; return sample({geometry, material, shade}, true);}

  add<T extends Visitor>(c: T): T {this.others.push(c); this.group.add(c.group); return c;}

  /** All that could be eaten is gone, unseen. Says how many there were. */
  clear() {
    const eaten = [...this.others.filter(c => c.kind !== 'ball')], n = this.crickets.length + eaten.length;
    for (const c of this.crickets.splice(0)) {this.group.remove(c.group); c.pose?.dispose();}
    for (const c of eaten) {this.others.splice(this.others.indexOf(c), 1); this.group.remove(c.group); c.dispose();}
    return n;
  }

  /** What moves besides the crickets themselves; with a crowd about, limbs are not smoothed between steps. */
  *moving() {
    yield* this.group.children;
    if (this.crickets.length < 7) for (const c of this.crickets) if (c.pose && c.group.visible) yield* c.pose.bones;
    for (const c of this.others) yield* c.moves();
  }

  update(dt: number) {
    for (const c of this.crickets) {
      if (c.singing && this.dragon && c.pos.distanceTo(this.dragon) < .24) c.hush();
      c.update(dt, this.surface, this.nav);
      if (c.splashed) this.onSplash?.(c.pos.x, c.pos.z);
      if (c.hopped) this.onHop?.(c, c.hopped);
      if (c.landed) this.onLand?.(c, c.landed);
      if (c.chirped) this.onChirp?.(c, SONG.pulses, SONG.period, 1);
    }
    for (let i = this.crickets.length - 1; i >= 0; i--) if (this.crickets[i].eaten) {
      const [c] = this.crickets.splice(i, 1); this.group.remove(c.group); c.pose?.dispose(); this.onEaten?.(c);
    }
    for (const c of this.others) c.update(dt, this.surface, this.nav, this.dragon);
    for (let i = this.others.length - 1; i >= 0; i--) if (this.others[i].eaten) {
      const [c] = this.others.splice(i, 1); this.group.remove(c.group); c.dispose(); if (c.caught) this.onEaten?.(c);
    }
  }

  /** Everything free on the ground, or not far off it, that does not hide. */
  available(): Prey[] {
    const free = (c: Prey) => !c.caught && !(c.airborne && c.pos.y > 0.4);
    const all: Prey[] = [...this.crickets, ...this.others];
    return all.filter(c => free(c) && !c.hidden && (c.kind === 'cricket' || !c.eaten));
  }

  /** Nearest of them; a ball counts only while it rolls. */
  nearest(p: THREE.Vector3) {
    let best: Prey | null = null, bd = Infinity;
    for (const c of this.available()) {
      const d = c.kind === 'ball' && !c.moving ? Infinity : c.pos.distanceTo(p);
      if (d < bd) {bd = d; best = c;}
    }
    return best;
  }
}
