import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Feature, Tool, Touch} from './Tools';
import {NATURE, type PreyKind, type Visitor} from './Prey';
import {TANK} from './Case';
import {LEDGE} from './Layout';
import {Outline} from './Rolling';
import {Ball, Blueberry, ballLook, berryLook} from './Round';
import {Hornworm, hornwormLook} from './Hornworm';
import {Roach, roachLook} from './Roach';
import {Juice} from './Juice';
import {sample} from './CricketShape';

type Food = 'hornworm' | 'roach' | 'blueberry';
/** So many of each at once, and so many live things in all. */
const MOST: Record<Food, number> = {hornworm: 3, roach: 3, blueberry: 5}, CROWD = 14;
const SAYS: Record<Food | 'cricket', string> = {
  cricket: 'A cricket drops in. Watch the dragon notice, stalk and strike.',
  hornworm: 'A hornworm drops in. Too slow to run, so the dragon takes its time.',
  roach: 'A roach drops in. It runs for cover, so watch the shadows.',
  blueberry: 'A blueberry drops in. Watch where it rolls.',
};

/** Everything else that can be dropped in: more to eat, and a ball. Each kind is modelled when it is first asked for. */
export class Treats implements Feature {
  readonly food: Tool[];
  ball: Ball | null = null;
  private looks: Partial<Record<Food | 'ball', any>> = {};
  private outline?: Outline;
  private juice?: Juice;
  private grabbed: {id: number; x: number; y: number; from: THREE.Vector3; time: number; last: PointerEvent} | null = null;
  private plane = new THREE.Plane(new THREE.Vector3(0, 1, 0));
  private p = new THREE.Vector3();
  private night = false;
  /** Since when a berry has lain where the dragon cannot get at it; and those dropped in the dark, which it has not seen yet. */
  private lost = new WeakMap<Visitor, number>();
  private late = new WeakSet<Visitor>();
  private flicked = -10;

  constructor(private app: DesertTerrarium) {
    const food = (id: Food, label: string): Tool => ({id, group: 'feed', label, key: {hornworm: '3', roach: '4', blueberry: '5'}[id], hint: `Tap inside to drop a ${id}`, act: () => {this.drop(id);}, tap: t => {if (t.point) this.drop(id, t.point); return true;}});
    this.food = [food('hornworm', 'Hornworm'), food('roach', 'Roach'), food('blueberry', 'Blueberry')];
    app.tools.add({id: 'ball', group: 'play', label: 'Ball', key: 'B', hint: 'Tap or flick the ball · choose it again to take it out', on: () => !!this.ball,
      act: () => this.toggle(), tap: t => this.send(t)},
    {id: 'roll', group: 'play', label: 'Roll the ball', key: 'N', ready: () => !!this.ball, act: () => this.past()});
    this.listen();
    app.insects.onEaten = c => {app.trust.feel(c.kind === 'blueberry' ? 'berry' : 'fed'); if (c.kind === 'blueberry') this.juice?.dry();};
    app.insects.rolling = () => {const b = this.ball?.body; return b && b.grounded && b.speed > .02 ? {pos: b.at, level: Math.min(1, b.speed / .8)} : null;};
  }

  /** There is room for one more live thing. */
  room(kind: PreyKind) {
    const {crickets, others} = this.app.insects, all = crickets.length + others.filter(c => c.kind !== 'ball' && c.kind !== 'blueberry').length;
    if (kind !== 'blueberry' && all >= CROWD || kind in MOST && others.filter(c => c.kind === kind && !c.caught).length >= MOST[kind as Food]) {
      this.app.say(kind === 'cricket' ? 'There are plenty of insects in there now.' : `There are enough ${kind === 'blueberry' ? 'blueberries' : kind + (kind === 'roach' ? 'es' : 's')} in there for now.`); return false;
    }
    return true;
  }

  /** What a kind looks like, made when it is first wanted. */
  private look<T>(kind: Food | 'ball', make: () => T): T {return this.looks[kind] ??= make();}

  /** The same in advance, a kind at a time (see Ahead.ts). */
  get pieces() {
    const {app} = this, make = [['hornworm', hornwormLook, true], ['roach', roachLook, true], ['blueberry', berryLook, false], ['ball', ballLook, false]] as const;
    return [...make.map(([kind, look, bones]) => () => app.compile(sample(this.look(kind, look as () => Parameters<typeof sample>[0]), bones))), () => {app.scene.add((this.juice ??= new Juice(app.lizard)).group); return app.compile(this.juice.make());}];
  }

  /** Says what has been dropped in, and what the dragon will make of it just now. */
  announce(kind: Food | 'cricket', below = false) {
    const {app} = this, {brain, brain: {needs}} = app, {a} = NATURE[kind], drops = `A${a.slice(1)} drops in`;
    app.say(brain.night || brain.mode === 'sleep' ? `${drops}. The dragon is asleep and may find it when it wakes.`
      : needs.preySated || needs.satiety >= .9 ? `${drops}, but the dragon is full and may let it be for a few minutes. Fresh greens${app.trust.strokes ? ' or a gentle stroke' : ''} will please it now.`
      : !needs.wantsPrey ? `${drops}. The dragon is tired and rests first.`
      : below ? `${drops}, down on the sand. The dragon may climb down for it.` : SAYS[kind]);
  }

  /** Lying on its ledge? A berry dropped there would roll off, and out of reach. */
  private get perched() {const {surface, rig: {snout}} = this.app; return Math.hypot(snout.x - LEDGE.x, snout.z - LEDGE.z) < .5 && surface.heightAt(snout.x, snout.z) > .11;}

  drop(kind: Food, at?: THREE.Vector3 | null): Visitor | null {
    const {app} = this, below = kind === 'blueberry' && !at && this.perched;
    if (kind === 'blueberry') this.clearLost();
    if (!this.room(kind)) return null;
    if (below) at = new THREE.Vector3(-.50 + .14 * Math.random(), 0, .20 + .10 * Math.random());
    const place = app.besideHead(at, kind === 'roach' ? .18 : .09), from = new THREE.Vector3(place?.[0] ?? 0, TANK.h - .03, place?.[1] ?? .25);
    const c = kind === 'blueberry' ? new Blueberry(from, this.look(kind, berryLook))
      : kind === 'roach' ? new Roach(from, app.surface, this.look(kind, roachLook)) : new Hornworm(from, this.look(kind, hornwormLook));
    if (kind === 'blueberry' && !this.juice) app.scene.add((this.juice = new Juice(app.lizard)).group);
    if (app.brain.night) this.late.add(c);
    this.enter(c); this.announce(kind, below);
    return c;
  }

  private enter(c: Visitor) {
    this.app.reveal(c.group); this.app.insects.add(c); this.app.sound.prepare(c.kind === 'ball' ? 'tock' : 'squish');
    if (c.kind === 'blueberry' && this.juice) void this.app.compile(this.juice.make());
  }

  /** A berry that lies where the dragon cannot get at it makes room for a fresh one. */
  private clearLost() {
    for (const c of this.app.insects.others) if (!c.caught && this.app.time - (this.lost.get(c) ?? Infinity) > 30) c.eaten = true;
  }

  private toggle() {
    const {app} = this;
    if (this.ball) {this.ball.eaten = true; this.ball = null; app.tools.pick(null); app.say('The ball is put away.'); return;}
    // (From up on the ledge it would run down and out of a small screen's picture.)
    const {snout} = app.brain.rig, up = app.brain.surface.heightAt(snout.x, snout.z) > .10;
    const place = app.besideHead(up ? new THREE.Vector3(-.60 + .16 * Math.random(), 0, .18 + .10 * Math.random()) : null, .16);
    this.ball = new Ball(new THREE.Vector3(place?.[0] ?? .1, .32, place?.[1] ?? .3), this.look('ball', ballLook));
    this.ball.body.vel.set((Math.random() - .5) * .3, 0, .1); this.enter(this.ball); app.say('A cork ball. Tap it, or flick it along.');
  }

  /** Tapped beside the ball: it is rolled there, unless that is where the dragon is. */
  private send(t: Touch) {
    const {ball, app} = this;
    if (!ball) return false;
    if ([app.rig.snout, ...app.rig.spinePoints()].some(p => t.ray.ray.distanceToPoint(p) < .025) || !t.point) return false;
    const {at} = ball.body, dx = t.point.x - at.x, dz = t.point.z - at.z, way = Math.hypot(dx, dz);
    if (way > .03) this.flick(dx, dz, Math.min(1.5, Ball.speedFor(way)));
    return true;
  }
  /** Rolled past the dragon, close before its head: for whoever has no pointer to aim with. */
  private past() {
    const {rig: {snout, inputs: {heading}}} = this.app, {at} = this.ball!.body, off = .16;
    let dx = snout.x + Math.cos(heading) * off - at.x, dz = snout.z - Math.sin(heading) * off - at.z; const way = Math.hypot(dx, dz);
    // It lies there already: across in front of it, to the side where there is more room.
    if (way < .12) {const s = Math.sign(at.z * Math.cos(heading) + at.x * Math.sin(heading)) || 1; dx = -Math.sin(heading) * s; dz = -Math.cos(heading) * s;}
    this.flick(dx, dz, Math.min(1.5, Ball.speedFor(Math.max(.3, way + .1))));
  }
  private flick(x: number, z: number, speed: number) {this.ball!.flick(x, z, speed); this.flicked = this.app.time; this.app.sound.tock(this.ball!.body.at, .35);}

  /**
   * The ball itself can be tapped or flicked whenever nothing else is in hand.
   * It gets the pointer before the view and the other tools do.
   */
  private listen() {
    const {app} = this, canvas = app.renderer.domElement, ray = new THREE.Raycaster(), at = new THREE.Vector2();
    const cast = (e: PointerEvent) => {const b = canvas.getBoundingClientRect(); ray.setFromCamera(at.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), app.camera); return ray.ray;};
    const over = (e: PointerEvent) => {
      const {ball} = this; if (!ball || app.journal?.page.open || app.tools.active && app.tools.active.id !== 'ball') return false;
      // A finger covers more than the ball does from across the room.
      const far = app.camera.position.distanceTo(ball.body.at), slack = (e.pointerType === 'mouse' ? 8 : 22) / canvas.clientHeight * 2 * Math.tan(THREE.MathUtils.degToRad(app.camera.fov / 2)) * far;
      return cast(e).distanceToPoint(ball.body.at) < ball.body.r + slack;
    };
    canvas.addEventListener('pointerdown', e => {
      // A second finger: it was no flick, but the first half of a pinch.
      if (this.grabbed && e.pointerId !== this.grabbed.id) {const {last} = this.grabbed; this.grabbed = null; app.pinch(last); return;}
      if (e.button !== 0 || !e.isPrimary || !over(e)) return;
      e.stopImmediatePropagation(); this.plane.constant = -this.ball!.body.at.y;
      const from = cast(e).intersectPlane(this.plane, new THREE.Vector3()) ?? this.ball!.body.at.clone();
      this.grabbed = {id: e.pointerId, x: e.clientX, y: e.clientY, from, time: performance.now(), last: e};
    }, {capture: true});
    canvas.addEventListener('pointermove', e => {
      if (this.grabbed) {if (e.pointerId === this.grabbed.id) {this.grabbed.last = e; e.stopImmediatePropagation();} return;}
      if (this.ball && e.pointerType === 'mouse' && !e.buttons) canvas.style.cursor = over(e) ? 'pointer' : '';
    }, {capture: true});
    const end = (e: PointerEvent) => {
      const g = this.grabbed; if (!g || e.pointerId !== g.id) return;
      this.grabbed = null; if (e.target === canvas) {app.watching?.released(e.pointerId); e.stopImmediatePropagation();}
      if (!this.ball || e.type === 'pointercancel') return;
      const to = cast(e).intersectPlane(this.plane, this.p), drawn = Math.hypot(e.clientX - g.x, e.clientY - g.y);
      if (to && drawn > 7) {
        // As fast as it was drawn along, within reason.
        const x = to.x - g.from.x, z = to.z - g.from.z, seconds = Math.max(.05, (performance.now() - g.time) / 1000);
        this.flick(x, z, THREE.MathUtils.clamp(Math.hypot(x, z) / seconds * .8, .35, 1.7)); return;
      }
      // Tapped: away from the visitor, and to the side it was not hit on.
      const b = this.ball.body.at, away = this.p.copy(b).sub(app.camera.position).setY(0).normalize(), side = (g.from.x - b.x) * -away.z + (g.from.z - b.z) * away.x, turn = THREE.MathUtils.clamp(-side / this.ball.body.r, -1, 1) * .8;
      this.flick(away.x * Math.cos(turn) - away.z * Math.sin(turn), away.z * Math.cos(turn) + away.x * Math.sin(turn), .75);
    };
    addEventListener('pointerup', end, {capture: true}); addEventListener('pointercancel', end, {capture: true});
  }

  after(dt: number) {
    const {app} = this, {others} = app.insects;
    if (!others.length) {this.outline = undefined; this.juice?.after(dt); this.night = app.brain.night; return;}
    const {rig, brain, surface, sound, habitat: {sand: {tracks}}} = app;
    // Berries left over are cleared away with the old greens in the morning.
    if (this.night && !brain.night) for (const c of others) if (c.kind === 'blueberry' && !c.caught) {if (!this.late.delete(c)) c.eaten = true;}
    this.night = brain.night;
    const round = others.filter((c): c is Ball | Blueberry => c instanceof Ball || c instanceof Blueberry);
    if (round.length) (this.outline ??= new Outline(rig)).follow(dt); else this.outline = undefined;
    for (const c of round) {
      const {body} = c, x = body.at.x, z = body.at.z;
      if (c.kind === 'blueberry') {if (body.speed > .01 || app.nav.reachable(x, z)) this.lost.delete(c); else if (!this.lost.has(c)) this.lost.set(c, app.time);}
      if (c instanceof Ball) c.bold = app.trust.level;
      c.roll(dt, surface, this.outline!.parts, rig.snout);
      if (body.knock) sound.tock(body.at, Math.min(1, body.knock) * (c.kind === 'ball' ? 1 : .35), c.kind === 'ball' ? 1 : 1.5);
      if (body.thud) sound.patter(body.at, Math.min(1, body.thud) * (c.kind === 'ball' ? 1.6 : .9));
      if (body.onSand && !c.caught) {const way = Math.hypot(body.at.x - x, body.at.z - z); if (way > .0004) tracks?.drag(x, z, body.at.x, body.at.z, c.kind === 'ball' ? .0024 : .0013, .45);}
      // Hit hard by the visitor's ball it starts; rolled against, it only looks.
      if (c.kind === 'ball' && body.struck > .5 && app.time - this.flicked < 3 && ['idle', 'bask', 'travel', 'graze', 'drink', 'dig'].includes(brain.mode)) {this.flicked = -10; app.trust.feel('pestered'); brain.startle(body.at);}
    }
    for (const c of others) {
      if (c instanceof Roach && !c.caught) app.treads.insect(c);
      if (c instanceof Hornworm) {c.after(dt, surface); c.mark(tracks);}
      if (c instanceof Blueberry && c.caught && c.consumed > .1) this.juice?.wet();
    }
    this.juice?.after(dt);
  }
  draw() {this.juice?.draw();}
}
