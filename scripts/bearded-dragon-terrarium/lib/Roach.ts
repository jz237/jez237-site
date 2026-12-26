import * as THREE from 'three';
import type {Nav} from './Nav';
import type {Surface} from './Surface';
import type {Visitor} from './Prey';
import {TANK} from './Case';
import {Crannies} from './Crannies';
import {RoachPose, type RoachLook} from './RoachPose';
export {roachLook, type RoachLook} from './RoachPose';

const {clamp} = THREE.MathUtils;
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** At full speed over a short way (m/s), and when it is worn out or only looking round. */
const DASH = .34, WEARY = .085, STROLL = .045;
/** It can run like that for so long in all before it must rest (s), and goes to ground so often. */
const WIND = 3.6, NERVE = 2;
/** After this long it stays where it is dark: it digs itself in, as they do by day (s). */
const STAY = 420;

/**
 * A dubia roach (Blaptica dubia), a large nymph: it cannot climb glass or fly,
 * and it hardly ever stops in the open. It runs in short bursts along walls and
 * stones to the nearest roof, sits there with only its feelers moving, and after
 * a while comes out again. A few such dashes wear it out.
 */
export class Roach implements Visitor {
  readonly kind = 'roach';
  readonly group = new THREE.Group();
  readonly pos = new THREE.Vector3();
  private ends = [new THREE.Vector3(), new THREE.Vector3()];
  /** Before and behind its middle: it is twice as long as wide. */
  get line() {
    this.ends.forEach((p, i) => {const k = i ? -.009 : .009; p.set(this.pos.x + Math.cos(this.heading) * k, this.pos.y + .004, this.pos.z - Math.sin(this.heading) * k);});
    return this.ends;
  }
  readonly vel = new THREE.Vector3();
  readonly pose?: RoachPose;
  heading = Math.random() * Math.PI * 2;
  airborne = true; caught = false; eaten = false; hidden = false; struggle = 0; consumed = 0; jaws: number | null = null;
  age = 0;
  /** Along the ground (m/s). */
  speed = 0;
  /** Just landed: seconds it still gives at the knees. */
  landT = 0;
  /** Digging itself in: 0..1. */
  sunk = 0;
  private doing: 'still' | 'run' | 'stroll' | 'hide' = 'still';
  private wait = .35 + Math.random() * .5;
  private way: THREE.Vector2[] = [];
  private wind = WIND;
  private nerve = NERVE;
  private wary = 0;
  private bout = 0; private veer = 0; private stuck = 0;

  constructor(at: THREE.Vector3, private surface: Surface, look?: RoachLook) {
    this.pos.copy(at); this.group.position.copy(at); if (look) this.pose = new RoachPose(this, look);
  }
  private get map() {return Crannies.of(this.surface);}

  startle(from: THREE.Vector3) {if (!this.caught && !this.airborne) this.flee(from);}

  update(dt: number, surface: Surface, nav: Nav, dragon: THREE.Vector3 | null) {
    this.age += dt; this.landT = Math.max(0, this.landT - dt); this.map.look(dt);
    if (this.caught) {this.speed = 0; this.pose?.update(dt, surface); return;}
    if (this.airborne) this.fall(dt, surface); else this.live(dt, surface, nav, dragon);
    this.group.position.copy(this.pos); this.group.position.y -= this.sunk * .011;
    if (this.pose) this.pose.update(dt, surface); else this.group.rotation.set(0, this.heading, 0);
  }

  private fall(dt: number, surface: Surface) {
    const {pos, vel} = this, was = pos.y; vel.y -= 9.81 * dt; pos.addScaledVector(vel, dt);
    const hx = TANK.w / 2 - .014, hz = TANK.d / 2 - .014; pos.x = clamp(pos.x, -hx, hx); pos.z = clamp(pos.z, -hz, hz);
    const floor = this.floor(surface, was); if (pos.y > floor) return;
    pos.y = floor; this.landT = .2;
    if (vel.y < -1) {vel.y *= -.12; vel.x *= .4; vel.z *= .4; return;}
    this.airborne = false; vel.set(0, 0, 0); this.doing = 'still'; this.wait = .25 + Math.random() * .45;
  }

  /** The sand, or the top of whatever it is on; under a roof always the sand. */
  private floor(surface: Surface, y: number) {const {x, z} = this.pos, top = surface.heightAt(x, z); return top > y + .008 ? surface.groundAt(x, z) : top;}

  private live(dt: number, surface: Surface, nav: Nav, dragon: THREE.Vector3 | null) {
    const {pos, map} = this, floor = this.floor(surface, pos.y);
    // Over an edge it simply falls.
    if (floor < pos.y - .006) {this.airborne = true; this.vel.set(Math.cos(this.heading) * Math.max(.08, this.speed), 0, -Math.sin(this.heading) * Math.max(.08, this.speed)); this.hidden = false; return;}
    pos.y = floor;
    const onSand = Math.abs(floor - surface.groundAt(pos.x, pos.z)) < .004, near = dragon ? Math.hypot(dragon.x - pos.x, dragon.z - pos.z) : 9;
    this.wind = Math.min(WIND, this.wind + dt * (this.doing === 'hide' ? .1 : this.speed ? 0 : .07)); this.wary = Math.max(0, this.wary - dt); this.nerve = Math.min(NERVE, this.nerve + dt / 90);
    // Air moved by something large is felt with the hairs on its tail, though not every time and not at once.
    if (near < .13 && dragon && this.doing !== 'hide' && this.doing !== 'run' && this.wary <= 0) {this.wary = .5 + Math.random() * .5; if (Math.random() < .55) this.flee(dragon);}
    this.wait -= dt; this.calm -= dt;
    switch (this.doing) {
      case 'still': {
        this.go(0, dt);
        if (this.wait > 0) break;
        if (!onSand) {this.doing = 'stroll'; this.bout = 2; this.veer = 0; break;}
        // Out in the open it looks for a roof; one that has had enough of running no longer cares.
        if (this.nerve >= 1 && this.calm <= 0 && this.age > .8 && Math.random() < .75 && this.find(dragon)) break;
        this.doing = 'stroll'; this.bout = .5 + Math.random() * 1.6; this.veer = (Math.random() - .5) * 3; break;
      }
      case 'stroll': {
        const fx = Math.cos(this.heading), fz = -Math.sin(this.heading), x = pos.x + fx * .016, z = pos.z + fz * .016;
        const open = onSand ? map.passable(x, z) && nav.reachable(x, z) || !nav.reachable(pos.x, pos.z) && map.passable(x, z) : Math.abs(x) < TANK.w / 2 - .014 && Math.abs(z) < TANK.d / 2 - .014 && surface.heightAt(x, z) < pos.y + .006;
        this.heading += (open ? this.veer : this.veer < 0 ? -5 : 5) * dt; this.go(open ? onSand ? STROLL : .11 : .012, dt);
        if ((this.bout -= dt) < 0) {this.doing = 'still'; this.wait = .4 + Math.random() * (this.nerve >= 1 ? 1.2 : 4);}
        break;
      }
      case 'run': {
        // It does not go on listening to what is already upon it.
        if (near < .17 && this.wait > .06 && !this.leaving) this.wait = .06;
        this.follow(dt);
        if (!this.way.length) {
          if (map.covered(pos.x, pos.z)) {this.doing = 'hide'; this.wait = 7 + Math.random() * 13; this.nerve--;} else {this.doing = 'still'; this.wait = .15 + Math.random() * .9;}
        }
        break;
      }
      case 'hide': {
        this.go(0, dt); this.hidden = this.speed < .01;
        if (this.age > STAY) {this.sunk = Math.min(1, this.sunk + dt / 9); if (this.sunk >= 1) this.eaten = true; break;}
        // It comes out when nothing has stirred outside for a while, but not into the dragon's mouth; in the end it comes anyway.
        if (this.wait > 0 || near < .17 && this.wait > -14) break;
        const way = map.route(pos.x, pos.z, (x, z, covered) => {
          const far = Math.hypot(x - pos.x, z - pos.z); return !covered && nav.reachable(x, z) && far > .12 && (!dragon || Math.hypot(x - dragon.x, z - dragon.z) > .14) ? .02 + Math.abs(far - .2) : 0;
        }, dragon);
        if (way) {this.way = way; this.hidden = false; this.doing = 'run'; this.leaving = true; this.calm = 14 + Math.random() * 26;} else this.wait = 4;
      }
    }
    if (this.doing !== 'hide') this.hidden = false;
  }
  private leaving = false;
  /** Nothing has frightened it lately: it looks for something to eat, for so many seconds. */
  private calm = 0;

  /** Off to a roof that is out of the dragon's reach, if there is one. */
  private find(foe: THREE.Vector3 | null) {
    const way = this.map.route(this.pos.x, this.pos.z, (x, z, covered) => !covered || foe && Math.hypot(x - foe.x, z - foe.z) < .1 ? 0 : 1.001 - this.map.shelter(x, z), foe);
    if (!way) return false;
    this.way = way; this.doing = 'run'; this.leaving = false; return true;
  }

  private flee(from: THREE.Vector3) {
    this.wait = Math.min(this.wait, 0); this.calm = 0; this.hidden = false;
    if (this.wind > .4 && this.nerve >= 1 && this.find(from)) return;
    // Nowhere to go, or no breath left: a few steps out of the way.
    this.doing = 'stroll'; this.bout = .35 + Math.random() * .5; this.veer = clamp(angle(Math.atan2(-(this.pos.z - from.z), this.pos.x - from.x) - this.heading), -2, 2) * 3;
  }

  /** Runs along its way, in bursts, and slower in the bends. */
  private follow(dt: number) {
    const {way, pos} = this;
    // Whatever lies behind it by now is done with.
    const off = (p: THREE.Vector2) => Math.hypot(p.x - pos.x, p.y - pos.z);
    let next = 0; for (let k = 1; k < 7 && way[k]; k++) if (off(way[k]) < off(way[next])) next = k;
    if (way.length && off(way[next]) < .012) next++;
    if (next) {way.splice(0, next); this.stuck = 0;}
    if (!way.length) return;
    if ((this.stuck += dt) > 1.5) {way.length = 0; this.stuck = 0; return;}
    if (this.wait > 0 && !this.leaving) {this.go(0, dt); this.stuck = 0; return;}
    // It looks ahead over places that are open all the way.
    let to = way[0]; for (let k = 1; k < 4 && way[k]; k++) {const u = way[k]; if ([.33, .66, 1].every(q => this.map.passable(pos.x + (u.x - pos.x) * q, pos.z + (u.y - pos.z) * q))) to = u; else break;}
    const turn = angle(Math.atan2(-(to.y - pos.z), to.x - pos.x) - this.heading), full = this.leaving ? STROLL * 1.8 : this.wind > 0 ? DASH : WEARY;
    this.heading += clamp(turn, -16 * dt, 16 * dt); this.go(full * clamp(1.25 - Math.abs(turn), .08, 1), dt);
    if (full === DASH) this.wind -= dt * (this.speed / DASH);
    // Now and then it stops dead for a moment, as if to listen.
    if (!this.leaving && way.length > 12 && Math.random() < dt * 1.1) this.wait = .15 + Math.random() * .4;
  }

  private go(goal: number, dt: number) {
    const {pos, surface} = this; this.speed += clamp(goal - this.speed, -5 * dt, 3.2 * dt); if (this.speed < 1e-4) {this.speed = 0; return;}
    const x = pos.x + Math.cos(this.heading) * this.speed * dt, z = pos.z - Math.sin(this.heading) * this.speed * dt;
    if (Math.abs(x) > TANK.w / 2 - .012 || Math.abs(z) > TANK.d / 2 - .012 || surface.kindAt(x, z) === 3) {this.speed = 0; return;}
    // On the sand it keeps to places where it fits; from anywhere else it may walk out.
    const low = Math.abs(pos.y - surface.groundAt(pos.x, pos.z)) < .004;
    if (low && !this.map.passable(x, z) && this.map.passable(pos.x, pos.z)) {this.speed = 0; return;}
    pos.x = x; pos.z = z; pos.y = Math.max(pos.y - .006, this.floor(surface, pos.y));
  }

  *moves() {yield this.group; if (this.pose) yield* this.pose.bones;}
  dispose() {this.pose?.dispose();}
}
