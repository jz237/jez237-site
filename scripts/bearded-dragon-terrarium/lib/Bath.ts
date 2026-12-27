import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {Bathing} from './Bathing';
import {type Big, clearAway, walkClear, within} from './Stage';
import {SurfaceKind} from './Surface';
import type {Feature} from './Tools';
import {TUB, TUB_REACH, Tub, offRim} from './Tub';
import type {Moisture} from './Water';

/** Where in the open sand the dish may stand (its middle). */
const PLACES = [[.02, .285], [-.10, .285], [.14, .285], [.24, .29]] as const;
/** It is carried in from above, and out again, in this long (s) and from this high (m). */
const CARRY = 1.5, HIGH = .42;
const ease = (t: number) => {t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t);};
type Moving = {last: THREE.Vector3; r: number; by: number};

/**
 * A warm bath: a wide low dish of water is set into the sand, and the dragon
 * may come and lie in it. Whether it does is up to the dragon.
 */
export class Bath implements Feature, Big {
  readonly called = 'the bath';
  private tub?: Tub;
  private state: 'away' | 'coming' | 'in' | 'going' = 'away';
  private t = 0;
  /** How fast it is being lowered just now, 1..-1: it is slowed, held and raised again while something is under it. */
  private pace = 1;
  private swing = 0;
  /** Its shaders are compiled: from now on the picture does not halt when it appears. */
  private ready = false;
  private urge = 0;
  private lost = 0;
  private at = {x: 0, z: 0};
  private bathing: Bathing | null = null;
  private think = 0;
  private tries = 0;
  /** It has had its bath, or will not have one: the dish need not stay much longer. */
  private over = 0;
  private wanted = false;
  private open = false;
  private told = '';
  private view!: THREE.Scene;
  private bodies: Moving[] = [];
  private p = new THREE.Vector3();
  private breath = 0;
  private steam = 0;
  private stroke = 0;
  private lying = false;
  private held = 0;
  overlay: Feature['overlay'] = null;

  constructor(private app: DesertTerrarium, private wet: Moisture) {
    app.tools.add({id: 'bath', group: 'play', label: 'Warm bath', key: '8', act: () => this.toggle(), on: () => this.wanted || app.stage.next === this});
  }

  private toggle() {
    const {app} = this;
    if (app.stage.cancel(this)) return;
    if (!this.wanted) {app.stage.ask(this); return;}
    this.dismiss();
    if (this.busy) app.say('The bath goes out as soon as the dragon has climbed out.');
  }

  get inside() {return this.state !== 'away';}
  wants(x: number, z: number) {return PLACES.some(([a, b]) => offRim(x - a, z - b) < .07);}
  stay() {
    if (this.state !== 'in') return false;
    this.wanted = true; this.over = 0; this.think = 8; return true;
  }

  enter() {
    const {app} = this, place = this.free();
    if (!place) return false;
    this.wanted = true; this.at = place; this.t = this.held = this.swing = 0; this.pace = 1; this.told = ''; this.state = 'coming'; if (app.view) app.view.placed = place.x;
    this.begin();
    if (app.brain.night || app.brain.mode === 'sleep') this.tell('A shallow dish of warm water. The dragon is asleep and will not come to it now.');
    else app.say('A shallow dish of warm water, for the dragon to lie in.');
    return true;
  }

  begin() {
    const {app} = this; this.wet.begin();
    if (!this.tub) {
      this.tub = new Tub(); this.view = new THREE.Scene(); this.view.add(this.tub.water);
      // Laps at the bath stir the bath, not the water bowl.
      const {brain} = app, bowl = brain.onLap;
      brain.onLap = at => {if (!this.holds(at)) {bowl?.(at); return;} this.tub!.ripples.push(at.x - this.at.x, at.z - this.at.z, .012, -.0011); app.sound.lap(at);};
      // (A copy is rehearsed: if that takes long, the dish itself is in the case by then.)
      if (!app.compile) this.ready = true;
      else void within(Promise.all([app.rehearse?.(this.tub.mesh.clone()) ?? app.compile(this.tub.mesh), app.compile(this.view, this.view)]), 6).then(() => {this.ready = true;});
    }
  }

  /** The nearest place with nothing of the dragon in it, nor just about to be. */
  private free() {
    const {rig} = this.app, I = rig.inputs, c = Math.cos(I.heading), s = -Math.sin(I.heading), ahead = Math.max(0, rig.motion.speed) * 1.2;
    const room = [.065, .035].map(gap => PLACES.map(([x, z]) => ({x, z})).filter(p => this.clear(p, gap) && this.clear({x: p.x - c * ahead, z: p.z - s * ahead}, .02))
      .map(p => ({...p, far: Math.hypot(p.x - I.x, p.z - I.z) + (this.littered(p) ? .25 : 0)})).sort((a, b) => a.far - b.far)[0]);
    return room[0] ?? room[1] ?? null;
  }
  /** Something small lies or runs there. */
  private littered(at: {x: number; z: number}, up = 0, dt = 0) {return clearAway(this.app.insects, at, (x, z, by) => offRim(x - at.x, z - at.z) < .035 + by, up + .16, dt);}
  /** Nothing of the animal stands, lies or is about to step within `gap` of the dish. */
  private clear(at: {x: number; z: number}, gap: number, tail = gap) {
    const {rig} = this.app, beyond = (room: number) => (p: {x: number; z: number}) => offRim(p.x - at.x, p.z - at.z) > TUB.crest + TUB.out + room;
    const out = beyond(gap);
    return out(rig.snout) && rig.spinePoints().every(out) && Array.from({length: 11}, (_, i) => rig.tailPoint(i)).every(beyond(tail)) && rig.standing().every(out);
  }

  /** The dish is taken out as soon as the dragon is not in it, and it is told to leave. */
  dismiss() {
    if (!this.wanted) return;
    this.wanted = false; this.urge = 0; this.app.tools.refresh();
    if (this.state === 'in') this.bathing?.hurry(); else if (this.state === 'coming') this.lift();
  }
  private get busy() {const b = this.bathing; return !!b && b.phase !== 'done' && (this.app.brain.act === 'water' || b.phase !== 'out' && this.app.brain.act === 'travel' && this.app.brain['after'] === 'water');}

  before(dt: number) {
    if (this.state === 'away') return;
    if (this.state === 'coming') {this.lower(dt); return;}
    const {app, tub} = this, {ripples} = tub!, {brain} = app;
    if (this.state === 'going') {
      this.pace = Math.min(1, this.pace + 4 * dt); this.t += dt * this.pace; this.swing += dt;
      const k = this.t / CARRY; this.carry(HIGH * k * k, k);
      if (k >= 1) this.drop();
      return;
    }
    this.t += dt;
    this.stir(dt); ripples.step(dt);
    this.watch(dt); this.vapour(dt);
    // Warm water warms it.
    if (this.bathing?.phase === 'lie') brain.envTemp = Math.max(brain.envTemp, .56);
  }

  /** Carried in and down; held well above whatever is under it, until that is gone. */
  private lower(dt: number) {
    const {app, at} = this, {mesh} = this.tub!;
    if (!this.ready) return;
    if (!mesh.parent) {app.scene.add(mesh); this.overlay = this.paint; app.tools.refresh();}
    const down = this.t / CARRY, up = HIGH * (1 - down) ** 2;
    if (down > .35) app.insects.scatter(this.p.set(at.x, .08, at.z), .24);
    const under = down > .35 && this.littered(at, up, dt), dragon = down > .4 && !this.clear(at, down < .5 ? .03 : .008);
    // (Its head may be higher than its back: the dish goes up again to make room for it.)
    const gate = dragon ? .45 : under ? .5 : Infinity, goal = down < gate ? 1 : down < gate + .02 ? 0 : -1;
    this.pace += Math.min(8 * dt, Math.max(-8 * dt, goal - this.pace)); this.t = Math.max(0, this.t + dt * this.pace); this.swing += dt;
    if (gate < 1) {
      this.held += dt;
      if (dragon && this.held > 1.5 && (this.urge -= dt) <= 0) {this.urge = 1.5; if (app.brain.act !== 'sleep') walkClear(app.brain, (x, z) => offRim(x - at.x, z - at.z) < .06, 'Making room for the bath');}
      if (this.held > (dragon ? 14 : 8)) {app.say('There is no room for the bath just now. Try again in a moment.'); this.lift(); return;}
    }
    const k = 1 - this.t / CARRY;
    this.carry(k > 0 ? HIGH * k * k : 0, k);
    if (k <= 0) this.settle();
  }

  private drop() {
    this.app.scene.remove(this.tub!.mesh); this.overlay = null; this.state = 'away'; if (this.app.view) this.app.view.placed = null; this.wet.level = undefined; this.app.tools.refresh();
  }

  /** The dish in somebody's hands: it comes down one end first and the water swings in it. */
  private carry(up: number, k: number) {
    const {mesh, water, ripples} = this.tub!, tilt = Math.min(1, up / .05) * .035 * Math.sin(this.swing * 2.1 + 1);
    mesh.position.set(this.at.x, up, this.at.z); mesh.rotation.z = tilt;
    water.position.set(this.at.x, up + TUB.level, this.at.z); water.rotation.z = tilt * .25;
    if (k > .02) {ripples.push(.12 * Math.sin(this.swing * 5), .03, .08, .00022 * Math.sin(this.swing * 9)); ripples.step(1 / 60);}
  }

  private settle() {
    const {app, at} = this, {mesh, water, ripples} = this.tub!;
    mesh.position.set(at.x, 0, at.z); mesh.rotation.z = 0; water.position.set(at.x, TUB.level, at.z); water.rotation.z = 0; mesh.updateMatrixWorld(true);
    const {solid} = this.tub!; solid.position.copy(mesh.position); solid.updateMatrixWorld(true);
    app.surface.place(solid, SurfaceKind.Rock); this.close();
    ripples.push(.08, .02, .05, .0011); ripples.push(-.10, -.02, .05, -.0010);
    this.wet.level = app.sound.water = (x, z) => offRim(x - at.x, z - at.z) < 0 ? TUB.level : -Infinity;
    app.sound.splash(this.p.set(at.x, TUB.level, at.z), .7);
    // A little sand jumps where it comes down.
    for (let k = 0; k < 6; k++) {const t = k * 1.05; app.grains.spray(this.p.set(at.x + Math.cos(t) * TUB_REACH.x, .074, at.z + Math.sin(t) * TUB_REACH.z), new THREE.Vector3(Math.cos(t), .4, Math.sin(t)), .16, 3);}
    this.state = 'in'; this.t = 0; this.think = 2.5 + this.wet.random() * 3; this.tries = 0; this.over = 0; this.bathing = null; this.bodies = [];
  }

  /** Ordinary ways lead round the dish; on its way to the bath it may go in. */
  private close() {
    const {app, at} = this; this.open = false;
    app.nav.reserve(this, {x0: at.x - .32, x1: at.x + .32, z0: at.z - .26, z1: at.z + .26}, (x, z, was) => {
      const off = offRim(x - at.x, z - at.z); return off < .045 ? was + 6 : off < .09 ? was + 1.5 : undefined;
    });
    this.flood(1);
  }
  /** Crickets keep out of the water. */
  private flood(wet: 0 | 1) {
    const {nav} = this.app, {at} = this;
    for (let k = 0; k < nav.wet.length; k++) {const i = k % nav.nx, x = nav.x0 + i * nav.cell, z = nav.z0 + (k - i) / nav.nx * nav.cell; if (offRim(x - at.x, z - at.z) < .012) nav.wet[k] = wet;}
  }

  private lift() {
    const {app} = this, {mesh} = this.tub!;
    if (this.state === 'in') {app.surface.remove(this.tub!.solid); app.nav.release(this); this.flood(0);}
    if (this.bathing && app.brain.water === this.bathing) app.brain.water = null;
    this.bathing = null; this.wet.level = app.sound.water = undefined; this.wanted = false;
    if (!mesh.parent) {this.drop(); return;}
    if (this.state === 'coming') {this.t = Math.max(0, CARRY - this.t); this.pace = -Math.max(0, this.pace);} else {this.t = 0; this.pace = 1; this.swing = 0;}
    this.state = 'going'; app.tools.refresh();
  }

  /** Whether the dragon comes, and what is to be said about it. */
  private watch(dt: number) {
    const {app, bathing} = this, {brain} = app, act = brain.act;
    if (this.open && !this.busy && act !== 'travel') this.close();
    if (!this.wanted) bathing?.hurry();
    // Left standing in it, tail or all, by whatever came between, it walks out by itself.
    const {rig} = brain, at = this.at, wet = !this.busy && ![rig.snout, ...rig.spinePoints(), ...rig.standing()].every(p => offRim(p.x - at.x, p.z - at.z) > 0);
    if (act !== 'travel' && !this.busy && (wet && bathing || !this.wanted && !this.clear(at, .004, -.008)) && (this.urge -= dt) <= 0) {
      this.urge = 1.5; walkClear(brain, (x, z) => offRim(x - at.x, z - at.z) < .05, 'Walking clear of the bath');
    }
    // Crossing it on its way elsewhere it does not dawdle.
    if (wet && !this.wanted && act === 'travel') {brain['hurry'] = true; brain['cruise'] = Math.max(brain['cruise'], .13); brain['pauseT'] = 0;}
    this.lost = wet ? this.lost + dt : 0;
    if (bathing) {
      const out = !this.busy && act !== 'travel' && (!wet || this.lost > 25);
      if (out) {
        const went = bathing.soaked > 12, tired = bathing.phase === 'out';
        if (went) app.trust.feel('bath');
        if (app.stage.next) {/* (what is said now is that the next one is coming) */}
        else if (went && !brain.night) app.say('Out again, wet and dark. It leaves wet prints and soon dries in the warmth.');
        else if (tired && !went && this.wanted) app.say('It has looked the bath over and would rather stay dry.');
        // (Something else came first, a cricket or a fright: it may come back.)
        if (brain.water === bathing) brain.water = null;
        this.bathing = null; if (went) this.over = 45; else if (tired) this.over = 75; else this.think = act === 'startle' ? 40 : 15;
      }
    } else if (this.over > 0 && (this.over -= dt) <= 0) this.dismiss();
    else if (!this.over && this.wanted && (this.think -= dt) <= 0) this.ask();
    if (!this.wanted && !this.busy && this.clear(this.at, .004, -.008)) this.lift();
  }

  private tell(text: string) {if (this.told !== text) {this.told = text; this.app.say(text);}}

  private ask() {
    const {app} = this, {brain} = app, act = brain.act, trust = app.trust.level, r = this.wet.random();
    this.think = 6;
    if (this.t > 200) {this.over = .01; this.tell('The dragon does not want a bath just now. The dish is taken out again.'); return;}
    if (brain.night || act === 'sleep') {this.tell('A shallow dish of warm water. The dragon is asleep and will not come to it now.'); return;}
    if (act.startsWith('hunt')) {this.tell('It has a cricket on its mind. The bath can wait.'); return;}
    if (!['idle', 'bask', 'travel', 'soak', 'display', 'drink', 'dig'].includes(act)) return;
    if (brain.bodyTemp < .36) {this.tell('It is still too cold to be interested. It warms up under the lamp first.'); return;}
    // A thirsty one, or one a little too warm, is the more easily tempted.
    const keen = Math.min(1, trust * .9 + (brain.needs.wantsWater ? .2 : 0) + (brain.bodyTemp > .7 ? .1 : 0));
    if (brain.rig.needsRecovery || brain.rig.traversing && !brain.rig.canRedirect) {this.think = 1; return;}
    if (r > .30 + keen * .9) {
      brain['lookPoint'].set(this.at.x, TUB.level, this.at.z); brain['looking'] = true; brain['lookT'] = 2.5; this.think = 18;
      if (++this.tries >= 3) {this.over = 20; this.tell('It keeps its distance: it does not know you well enough for a bath yet.');} else this.tell('It has seen the bath, and thinks about it.');
      return;
    }
    app.nav.release(this); this.open = true; this.flood(1);
    const bathing = new Bathing(brain, this.at, this.wet.random, keen);
    if (bathing.begin()) {this.bathing = bathing; brain.water = bathing; this.tell('The dragon has noticed the bath and comes to look.');}
    else {this.close(); if (++this.tries >= 4) {this.over = 5; this.tell('It finds no way to the bath from there.');}}
  }

  private holds(p: {x: number; z: number}) {return this.state === 'in' && offRim(p.x - this.at.x, p.z - this.at.z) < 0;}

  /** A breath of steam while the water is fresh, and what can be heard of a bather. */
  private vapour(dt: number) {
    const {app, wet, bathing} = this, {random} = wet;
    if ((this.steam -= dt) < 0 && this.t < 240) {
      this.steam = .32; const t = random() * Math.PI * 2, r = Math.sqrt(random()) * .8;
      wet.air.add(this.p.set(this.at.x + Math.cos(t) * r * TUB.a, TUB.level + .012, this.at.z + Math.sin(t) * r * TUB.b), new THREE.Vector3(.012 * (random() - .5), .030 + .02 * random(), .012 * (random() - .5)), 4, 0, .022 + .016 * random(), 2.4 + 1.4 * random(), .055 * (1 - this.t / 300));
    }
    const lying = bathing?.phase === 'lie', {inputs} = app.rig;
    if (lying && !this.lying) app.sound.splash(app.rig.spinePoints()[3], .8);
    this.lying = lying;
    if ((this.stroke -= dt) < 0 && (inputs.paddle ?? 0) > .5) {this.stroke = .75 + .3 * random(); app.sound.splash(app.rig.snout, .3);}
    // Drops from its beard and flanks make rings of their own.
    if (lying && random() < dt * .5) {const p = app.rig.snout; if (this.holds(p) && p.y > TUB.level + .012) {this.tub!.ripples.push(p.x - this.at.x, p.z - this.at.z, .009, -.0010); app.sound.drip(p, .45);}}
  }

  /** Thrown up where a paw goes in. */
  private spatter(p: THREE.Vector3, speed: number) {
    const {air, random} = this.wet, v = new THREE.Vector3();
    for (let k = 0, n = Math.min(14, 3 + speed * 22); k < n; k++) {
      const a = random() * Math.PI * 2, out = .10 + .30 * random();
      air.add(this.p.set(p.x + Math.cos(a) * .008, TUB.level + .001, p.z + Math.sin(a) * .008), v.set(Math.cos(a) * out, .25 + (.35 + speed) * random(), Math.sin(a) * out), .9, 8.8, .0004 + .0007 * random() ** 2, .16 + .12 * random(), 1);
    }
  }

  /** Whatever of the animal moves through the surface pushes the water before it. */
  private stir(dt: number) {
    const {rig, lizard} = this.app, {ripples} = this.tub!, {at} = this, spine = rig.spinePoints();
    if (offRim(rig.inputs.x - at.x, rig.inputs.z - at.z) > .30) {this.bodies = []; return;}
    const seen: [THREE.Vector3, number, number][] = [[rig.mouth.clone(), .010, .0010]];
    for (let i = 0; i < 6; i++) seen.push([spine[i], [.014, .016, .024, .028, .026, .019][i], .0030]);
    for (let i = 0; i < 8; i++) seen.push([rig.tailPoint(i), .013 - i * .001, .0014]);
    for (const l of lizard.data.limbs) for (const b of [l.bones.lower, l.bones.hand]) seen.push([new THREE.Vector3().setFromMatrixPosition(lizard.bones[b].matrix), .011, .0017]);
    const paws = seen.length;
    seen.forEach(([p, r, by], i) => {
      const b = this.bodies[i] ??= {last: p.clone(), r, by}, dx = p.x - at.x, dz = p.z - at.z, moved = b.last.distanceTo(p);
      // How much of it is in the water, most where it cuts the surface.
      const dip = (q: THREE.Vector3) => ease((TUB.level + r - q.y) / (2 * r));
      if (moved > 1e-5 && moved < .03 && offRim(dx, dz) < .01) {
        const now = dip(p) * by, was = dip(b.last) * by;
        ripples.push(dx, dz, r * 1.5, now); ripples.push(b.last.x - at.x, b.last.z - at.z, r * 1.5, -was);
      }
      if (i > 14 && i < paws && (i - 15) % 2 && b.last.y > TUB.level + .004 && p.y <= TUB.level + .004 && moved / dt > .10 && offRim(dx, dz) < -.012) this.spatter(p, moved / dt);
      b.last.copy(p);
    });
    // Its sides go in and out as it breathes: rings hardly to be seen, but never quite still.
    const breath = rig.breathing.air;
    if (offRim(spine[3].x - at.x, spine[3].z - at.z) < 0) for (const i of [2, 3]) ripples.push(spine[i].x - at.x, spine[i].z - at.z, .036, (breath - this.breath) * .0011);
    this.breath = breath;
  }

  private paint = (behind: THREE.Texture, far: THREE.Texture) => {
    const {app} = this, {width, height} = app.post;
    this.tub!.show(behind, far, app.camera, width, height); app.renderer.render(this.view, app.camera);
  };
  draw() {if (this.overlay && !this.tub!.ripples.still) this.tub!.ripples.picture();}
  *moving() {if (this.state === 'coming' || this.state === 'going') {yield this.tub!.mesh; yield this.tub!.water;}}
}
