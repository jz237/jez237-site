import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {TANK} from './Case';
import type {PlantFlex} from './PlantFlex';
import {Showered} from './Showered';
import type {Drop} from './Spray';
import type {Feature, Touch} from './Tools';
import type {Moisture} from './Water';

/** One stroke of the pump, how long until the next, and how wide it sprays (metres aside per metre). */
const STROKE = .20, EVERY = .46, WIDE = .20;
/** Inside of the front pane. */
const GLASS = TANK.d / 2 - .0022;
/** Drops on leaves and glass dry in about this long (s); damp air clears in this long. */
const DRIES = 130, CLEARS = 80;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
type Tip = {plant: PlantFlex; shoot: number; rest: THREE.Vector3; weight: number; p: THREE.Vector3; wet: number; size: number};
type Bead = Drop & {run: number; wait: number; trail: number; speed: number};

/**
 * A hand sprayer. It is held over the front edge of the lid and sprays wherever
 * the visitor points: what it reaches gets wet, whoever sits there does too.
 */
export class Mist implements Feature {
  private aim = new THREE.Vector3();
  private aimed = false;
  private held = false;
  /** A finger has just come down: it may be the first of two, so the first stroke waits a moment. */
  private due = false;
  private pump = 0;
  private strokes = 0;
  private from = new THREE.Vector3(0, TANK.h + .03, .47);
  private landing: {t: number; at: THREE.Vector3; from: THREE.Vector3}[] = [];
  private tips?: Tip[];
  private beads: Bead[] = [];
  private falls: {p: THREE.Vector3; v: number; r: number}[] = [];
  private damp = 0;
  private shower: Showered | null = null;
  private had = 0;
  private thirsty = 0;
  private pestered = 0;
  private said = new Map<string, number>();
  private v = new THREE.Vector3(); private w = new THREE.Vector3(); private q = new THREE.Quaternion();
  private inHand = false;

  constructor(private app: DesertTerrarium, private wet: Moisture) {
    app.tools.add({id: 'mist', group: 'play', label: 'Mist', key: 'W', hint: 'Press and hold to spray',
      act: () => {if (this.inHand) this.once(); this.inHand = true; this.wet.begin(); this.app.brain.onSip = p => this.sipped(p);},
      press: t => {this.point(t); this.held = true; if (this.pump <= 0) {if (t.event.pointerType === 'touch') {this.due = true; this.pump = .15;} else this.stroke();} return true;},
      move: t => {if (this.held) this.point(t);},
      release: t => {if (t && this.due) this.stroke(); this.held = this.due = false;}, away: () => {this.held = this.inHand = this.due = false;}});
  }

  /** By key: one puff where it last sprayed, or above the dragon. */
  private once() {if (!this.aimed) this.aim.copy(this.app.rig.spinePoints()[1]); if (this.pump <= 0) this.stroke();}

  /** Towards the animal or a leaf if it is pointed at, else the ground behind. */
  private point(t: Touch) {
    const {rig} = this.app, ray = t.ray.ray, at = this.v; let best = .035, found = false;
    const own = this.app.watching?.mode === 'eye' ? [] : [rig.snout, ...rig.spinePoints()];
    for (const p of [...own, ...this.leaves().map(l => l.p)]) {const d = ray.distanceToPoint(p); if (d < best && p.clone().sub(ray.origin).dot(ray.direction) > 0) {best = d; at.copy(p); found = true;}}
    if (!found) {const p = t.point; if (p) at.copy(p); else ray.at(Math.max(.2, (-.3 - ray.origin.z) / Math.min(-.05, ray.direction.z)), at);}
    this.aim.set(clamp(at.x, -TANK.w / 2 + .04, TANK.w / 2 - .04), clamp(at.y, .07, TANK.h - .2), clamp(at.z, -TANK.d / 2 + .04, TANK.d / 2 - .05)); this.aimed = true;
  }

  /** Every leaf that can carry a drop at its end. */
  private leaves() {
    return this.tips ??= this.app.habitat.plants.flatMap(plant => plant.shoots.flatMap((s, shoot) => {
      const n = s.samples.length, ends = n > 20 ? s.samples.map((_, i) => i).filter(i => i >= 15 && i % 5 === 0) : [n - 1];
      return ends.map(i => ({plant, shoot, rest: s.samples[i], weight: s.sampleWeights?.[i] ?? 1, p: s.samples[i].clone().add(plant.group.position), wet: 0, size: .75 + .5 * this.wet.random()}));
    }));
  }

  private stroke() {
    const {app, aim, from, wet} = this, {random} = wet;
    wet.begin(); this.pump = EVERY; this.due = false; this.strokes++;
    // The hand moves along the lid with where it aims, and is never twice in quite the same place.
    this.w.set(clamp(aim.x * .8 + app.camera.position.x * .12, -1, 1) + .02 * (random() - .5), TANK.h + .03, clamp(aim.z + .22, .30, .50));
    if (this.strokes === 1 || from.distanceTo(this.w) > .5) from.copy(this.w); else from.lerp(this.w, .6);
    const far = from.distanceTo(aim), air = wet.air, dir = this.v.subVectors(aim, from).divideScalar(far), n = app['modest'] ? 260 : 780;
    const side = new THREE.Vector3(1, 0, 0).addScaledVector(dir, -dir.x).normalize(), up = side.clone().cross(dir), go = new THREE.Vector3(), at = new THREE.Vector3();
    const throwOne = (wide: number) => {const a = random() * Math.PI * 2, r = wide * Math.sqrt(-Math.log(1 - .97 * random()) * .5); go.copy(dir).addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r);};
    for (let k = 0; k < n; k++) {
      throwOne(WIDE * 1.3);
      // A few coarser drops fly on to where they are aimed; the finest are stopped by the air on the way and hang there.
      const coarse = random() < .22, reach = far * (coarse ? .9 + .5 * random() : .2 + .85 * random()), tau = .07 + .09 * random();
      at.copy(from).addScaledVector(go, .05);
      air.add(at, go.multiplyScalar(reach / tau), tau, coarse ? .10 + .22 * random() : .01 + .05 * random(), coarse ? .00014 + .00010 * random() : .00006 + .00008 * random(), coarse ? .7 + random() : 1 + 2.4 * random(), .5 + .5 * random(), STROKE * random());
    }
    for (let k = 0; k < 11; k++) {
      throwOne(WIDE * .7); const reach = far * (.25 + .75 * random());
      air.add(at.copy(from).addScaledVector(go, .08), go.multiplyScalar(reach / .16), .16, .03, .04 + .05 * random(), 1.4 + 1.6 * random(), .075, STROKE * random());
    }
    this.landing.push({t: .16, at: aim.clone(), from: from.clone()});
    app.sound.spray(from);
  }

  /** How much of a stroke passes a place. */
  private share(l: Mist['landing'][number], p: THREE.Vector3) {
    const d = this.w.subVectors(l.at, l.from).normalize(), q = this.v.subVectors(p, l.from), along = q.dot(d);
    if (along < .05) return 0;
    const aside = q.addScaledVector(d, -along).length() / (along * WIDE);
    return aside > 2 ? 0 : Math.exp(-aside * aside * 1.6) * clamp(1.35 - along * .55, .25, 1) * (this.app.surface.roofed(p.x, p.z) ? 0 : 1);
  }

  /** What a stroke wets when it arrives. */
  private land(l: Mist['landing'][number]) {
    const {app, wet} = this, {random} = wet, {surface, rig, brain} = app, d = new THREE.Vector3(), p = new THREE.Vector3();
    const spine = rig.spinePoints(), away = l.at.clone().sub(l.from).normalize();
    for (let k = 0; k < 46; k++) {
      const a = random() * Math.PI * 2, r = WIDE * Math.sqrt(-Math.log(1 - .97 * random()) * .62);
      d.copy(away); d.x += Math.cos(a) * r; d.z += Math.sin(a) * r;
      if (d.y > -.1) continue;
      p.copy(l.from).addScaledVector(d, (.074 - l.from.y) / d.y);
      if (Math.abs(p.x) > TANK.w / 2 || Math.abs(p.z) > TANK.d / 2 || surface.kindAt(p.x, p.z) !== 0 || surface.roofed(p.x, p.z) || spine.some(s => Math.hypot(s.x - p.x, s.z - p.z) < .032)) continue;
      wet.sand!.drop(p.x, p.z, .0045 + .0065 * random() ** 2, .10 + .34 * random());
    }
    const caught = wet.skin!.spray(l.from, q => .42 * this.share(l, q));
    for (const tip of this.leaves()) tip.wet = Math.min(1.25, tip.wet + .34 * this.share(l, tip.p) * (.5 + random()));
    // A little of it drifts against the pane.
    const near = clamp((l.at.z + .15) / .5);
    for (let k = 0; k < 3 + 11 * near; k++) if (this.beads.length < 210) {
      const x = l.from.x + (l.at.x - l.from.x) * random() + (random() + random() - 1) * .20;
      if (Math.abs(x) < TANK.w / 2 - .02) this.beads.push({p: new THREE.Vector3(x, .13 + .50 * random() ** .8, GLASS), r: .0006 + .0011 * random() ** 2, tall: .9 + .2 * random(), run: 0, wait: random() * 4, trail: 0, speed: 0});
    }
    // Where drops land on drops they become one, and one that has grown heavy runs.
    for (const b of this.beads) if (random() < .05 + .10 * near && Math.abs(b.p.x - l.at.x) < .25) b.r = Math.min(.0030, b.r * 1.35);
    this.damp = Math.min(38, this.damp + 1.7);
    app.insects.scatter(l.at, .13);
    this.feel(l, caught.head, caught.body, brain.act);
  }

  private feel(l: Mist['landing'][number], head: number, body: number, act: string) {
    const {app, wet} = this, {brain, trust} = app;
    if (head + body < .012) {
      // A wet leaf is worth a look, sooner or later.
      if (brain.act !== 'sleep' && this.leaves().some(t => t.wet > .4)) this.thirsty = Math.max(this.thirsty, 3 + 3 * wet.random());
      return;
    }
    const much = head * 1.6 + body; this.had += much;
    if (act === 'sleep') {this.tell('sleep', 'It is asleep. Let it sleep, and spray again by day.'); return;}
    if (this.shower && act === 'water') {this.shower.caught(much); return;}
    if (act !== 'idle' && act !== 'bask' || brain.rig.needsRecovery || brain.rig.digging) {
      // Busy with something else it only blinks, and licks its snout in passing.
      if (head > .05 && !act.startsWith('hunt')) brain['snoutLickT'] = Math.max(brain['snoutLickT'], 1.4);
      return;
    }
    const patience = (1.1 + 6 * trust.level) * (.75 + .5 * wet.random()) * (brain.needs.wantsWater ? 1.4 : 1) * (brain.bodyTemp > .7 ? 1.3 : 1);
    this.shower = new Showered(brain, wet.random, patience, this.had, enough => this.end(enough, l.at));
    brain.water = this.shower; brain['setMode']('water', 'In the spray');
    this.tell('first', 'It shuts its eyes and lifts its head into the fine spray.');
  }

  private end(enough: boolean, at: THREE.Vector3) {
    const {app, wet} = this, {brain, rig, nav, trust} = app, I = rig.inputs;
    if (enough) {
      const ways = Array.from({length: 16}, (_, k) => {const turn = (k % 2 ? 1 : -1) * Math.ceil(k / 2) / 8 * Math.PI, a = I.heading + turn, far = .30 + .14 * wet.random(); return {x: I.x + Math.cos(a) * far, z: I.z - Math.sin(a) * far, cost: Math.abs(turn)};})
        .filter(p => nav.reachable(p.x, p.z) && Math.hypot(p.x - at.x, p.z - at.z) > .24).sort((a, b) => a.cost - b.cost);
      for (const p of ways.slice(0, 5)) if (brain['goTo'](p.x, p.z, 'idle')) {brain['status'] = 'Walking out of the spray'; break;}
      this.pestered = 6; trust.feel('pestered'); this.tell('enough', 'That was enough for it. It walks out of the spray.', 6);
    } else this.thirsty = .6 + 1.5 * wet.random();
  }
  private tell(id: string, text: string, again = 45) {const {time} = this.app; if (time - (this.said.get(id) ?? -1e9) < again) return; this.said.set(id, time); this.app.say(text);}

  before(dt: number) {
    const {app} = this, {brain} = app;
    if ((this.pump -= dt) <= 0 && this.held) this.stroke();
    if (!this.strokes) return;
    for (const l of this.landing) if ((l.t -= dt) <= 0) this.land(l);
    this.landing = this.landing.filter(l => l.t > 0);
    this.had = Math.max(0, this.had - dt * (.03 + this.had * .02));
    if (this.shower && (brain.act !== 'water' || brain.water !== this.shower)) {if (brain.water === this.shower) brain.water = null; this.shower = null;}
    // Sprayed again on its way out, it minds.
    this.pestered = Math.max(0, this.pestered - dt);
    if (this.damp > 0) {const was = this.damp; this.damp = Math.max(0, was - dt * (was / CLEARS + .02)); app.damp = Math.max(0, this.damp);}
    let wettest = 0; const tips: THREE.Vector3[] = [];
    for (const t of this.leaves()) if (t.wet > 0) {
      const {plant} = t, bend = plant.bends[t.shoot];
      t.p.copy(t.rest); if (bend) t.p.applyQuaternion(this.q.setFromAxisAngle(plant.shoots[t.shoot].axis, bend * THREE.MathUtils.smoothstep(t.weight, .015, .22)));
      t.p.add(plant.group.position);
      t.wet = Math.max(0, t.wet - dt / DRIES);
      // Too heavy, it lets go.
      if (t.wet > 1) {this.falls.push({p: t.p.clone(), v: 0, r: .0014 * t.size}); t.wet = .35;}
      if (t.wet > .3) {tips.push(t.p); wettest = Math.max(wettest, t.wet);}
    }
    brain.leafTips = tips; brain.leavesWet = Math.min(1, wettest);
    this.visit(dt, tips);
    this.trickle(dt);
  }

  /** It goes to a wet leaf within reach and drinks from it. */
  private visit(dt: number, tips: THREE.Vector3[]) {
    if (!this.thirsty || (this.thirsty -= dt) > 0) return;
    this.thirsty = 0; const {brain, trust} = this.app, {random} = this.wet;
    if (this.held && this.pump > 0) {this.thirsty = 1.5; return;}
    if (!tips.length || !['idle', 'bask'].includes(brain.act) || brain.night || brain.rig.needsRecovery || random() > .35 + .3 * trust.level + (brain.needs.wantsWater ? .35 : 0)) return;
    const s = brain['sipSpot']();
    if (s && brain['goTo'](s[0], s[1], 'sip')) {brain['faceHeading'] = s[2]; brain['status'] = 'Going to a wet leaf'; this.tell('leaf', 'It goes to drink the drops off a leaf.');}
  }

  /** Drops on the pane wait, run a little, catch again, and leave small ones behind; those from the leaves fall. */
  private trickle(dt: number) {
    const {random, sand} = this.wet, {app} = this, more: Bead[] = [];
    for (const b of this.beads) {
      b.r -= dt / DRIES * .0011;
      if ((b.wait -= dt) < 0) {
        if (b.run > 0) {b.run = 0; b.wait = .3 + random() * (b.r > .0021 ? 1.6 : 14);} else if (b.r > .00165) {b.run = .008 + .06 * random(); b.speed = (.02 + 16 * b.r) * (.6 + random()); b.wait = b.run / b.speed;} else b.wait = 3 + 5 * random();
      }
      const v = b.run > 0 ? b.speed : 0; b.tall += ((v ? 1.55 : 1.12) - b.tall) * Math.min(1, dt * 7);
      if (!v) continue;
      b.p.y -= v * dt; b.p.x += Math.sin(b.p.y * 170 + b.speed * 900) * v * dt * .16;
      if ((b.trail += v * dt) > .007 + .008 * random()) {b.trail = 0; if (this.beads.length + more.length < 230) more.push({p: b.p.clone().setY(b.p.y + b.r * 1.5), r: .00045 + .0004 * random(), tall: 1.2, run: 0, wait: 1e3, trail: 0, speed: 0}); b.r *= .975;}
      for (const o of this.beads) if (o !== b && o.r > 0 && o.r < b.r && Math.abs(o.p.x - b.p.x) < b.r + o.r && Math.abs(o.p.y - b.p.y) < b.r * 1.4 + o.r) {b.r = Math.min(.0032, Math.cbrt(b.r ** 3 + o.r ** 3)); o.r = 0;}
      if (b.p.y < .085) b.r = 0;
    }
    this.beads = this.beads.filter(b => b.r > .00035).concat(more);
    for (const f of this.falls) {
      f.v += 9.8 * dt; f.p.y -= f.v * dt; const ground = app.surface.heightAt(f.p.x, f.p.z);
      if (f.p.y < ground) {f.p.y = ground; f.r = 0; if (app.surface.kindAt(f.p.x, f.p.z) === 0) sand!.drop(f.p.x, f.p.z, .007, .8); app.sound.drip(f.p, .4);}
    }
    this.falls = this.falls.filter(f => f.r > 0);
  }

  /** Each lap takes some of the drop it drinks from. */
  private sipped(p: THREE.Vector3) {
    const {app} = this; app.sound.lap(p); app.brain.needs.drink(.01);
    for (const t of this.tips ?? []) if (t.p.distanceTo(p) < .02) t.wet = Math.max(0, t.wet - .10);
  }

  /** Everything of it that is to be seen as a drop. */
  *drops(): Iterable<Drop> {
    yield* this.beads;
    for (const f of this.falls) yield {p: f.p, r: f.r, tall: 1.1};
    for (const t of this.tips ?? []) if (t.wet > .16) {const r = .0014 * t.size * Math.cbrt(Math.min(1, t.wet)); yield {p: this.w.copy(t.p).setY(t.p.y - r * .7), r, tall: 1.22};}
  }
  get any() {return this.strokes > 0 && (this.beads.length > 0 || this.falls.length > 0 || !!this.tips?.some(t => t.wet > .16));}
}
