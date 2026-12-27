import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {Kept, trying} from './Kept';
import {FRONT, HIDE, LEDGE} from './Layout';
import {mulberry32} from './Textures';
import type {Feature} from './Tools';
import {Trail, type Stand} from './Trail';

const HOUR = 36e5;
/** Away for less than this (h), nothing has happened worth telling. */
export const SHORTEST = 1 / 3;
const {clamp, smoothstep} = THREE.MathUtils;

/** How things stood when the visitor was last here. */
export interface Left {
  /** When that was (ms). */
  at: number;
  /** How full the dish was (0..1), how much of its greens had wilted, and how long the dragon had been hungry (0..1). */
  greens: number; wilt: number; hungry: number;
  /** Where it was. */
  x: number; z: number;
  /** Crickets and the like still running about. */
  prey: number;
  seed: number;
}
/** What came of it. */
export interface Past {
  hours: number; end: 'ledge' | 'glass' | 'hollow' | 'doorway' | 'hide' | null;
  /** Share of a full dish that was there, and that is left. */
  had: number; left: number;
  dug: Stand | null; caught: number; hungry: number; asleep: boolean;
  /** The walks whose tracks can still be seen, the oldest first. */
  walks: {way: Stand[]; ago: number}[];
}

const share = (x: unknown) => typeof x === 'number' && x >= 0 && x <= 1;
const fits = (m: any) => Number.isFinite(m?.at) && share(m.greens) && share(m.wilt) && share(m.hungry) && Number.isFinite(m.x) && Number.isFinite(m.z) && Number.isFinite(m.prey) && Number.isFinite(m.seed);

/** It would take about nine hours over a full dish, eating with more appetite at first. */
export function eaten(had: number, hours: number, appetite = 1) {
  const full = 9 / appetite, left = Math.max(0, had - Math.min(1, hours / full) ** .6);
  return {left: left < .035 ? 0 : left, /** Hours since the last leaf. */ without: Math.max(0, hours - full * had ** (1 / .6))};
}

/** One sentence for what was laid down, and nothing else. */
export function tell(p: Past) {
  const gone = p.had ? (p.had - p.left) / p.had : 0, did: string[] = [];
  if (p.had) did.push(p.left ? gone > .6 ? 'ate most of its greens' : gone > .3 ? 'ate a good part of its greens' : 'nibbled at its greens' : p.had > .9 ? 'ate all its greens' : 'finished its greens');
  if (p.caught && !(p.dug && p.had)) did.push('caught the prey you had left');
  if (p.dug) did.push(`dug a hollow ${where(p.dug)}`);
  if (p.asleep) did.push(p.end ? 'went to sleep in the hide' : 'slept'); else if (p.hungry > .5 && !p.left) did.push('got hungry');
  else if (did.length < 2) {const end = {ledge: 'lay in the warmth', glass: 'came to the front glass', hollow: '', doorway: 'went to lie by the hide', hide: 'went to lie in the hide'}[p.end ?? 'hollow']; if (end) did.push(end);}
  return did.length ? `While you were away it ${did.length > 1 ? `${did.slice(0, -1).join(', ')} and ${did.at(-1)}` : did[0]}.` : '';
}
function where({x, z}: Stand) {
  // (Either may stand on either side.)
  const ledge = Math.abs(x - LEDGE.x), hide = Math.abs(x - HIDE.x);
  if (ledge < .4 && !(hide < .24 && hide < ledge)) return 'near the warm ledge';
  return hide < .24 ? 'in front of the hide' : z > .27 ? 'by the front glass' : 'in the open sand';
}

/** One forepaw's work and the hind foot's behind it, of many recorded: ahead of the body's middle, aside of it (m), which way it throws, how hard, how far. */
const SCOOP = {ahead: .068, aside: .0487, way: 2.79, reach: .056}, KICK = {ahead: -.0563, aside: .0873, way: 3.06, reach: .075};

/**
 * Life goes on while nobody looks. When the visitor comes back, a past is laid
 * down before anything can be seen: greens eaten, the tracks of its last walks, a
 * hollow it has dug, and the dragon where the last of those walks ended.
 * Nothing is played back; the marks are put straight into the sand (see Trail).
 * `?away=<hours>` (and a seed after a comma) shows it.
 */
export class Meanwhile implements Feature {
  past: Past | null = null;
  /** How long the last past took to work out, and its marks to make (ms). */
  took = 0; made = 0;
  /** Marks still to be made, in their order. */
  private marks: (() => void)[] = [];
  private next = 0;
  private kept: Kept<Left>;
  private seen = Date.now();
  private saved = Date.now();
  /** The simulation is running: on loading, the dragon lies on the ledge already. */
  private started = false;
  private sayAt = Infinity;
  private visitAt = Infinity;
  private trail: Trail;

  constructor(private app: DesertTerrarium, query = new URLSearchParams(location.search)) {
    const asked = query.get('away')?.split(',').map(Number), {habitat, surface} = app, tracks = habitat.sand.tracks!;
    // A visit with a trust of its own, or one that only takes pictures, is not one to be remembered.
    const aside = !!asked || ['trust', 'sim', 'frames', 'capture', 'film'].some(k => query.has(k));
    this.kept = aside || trying(query) ? new Kept<Left>('away', null) : new Kept<Left>('away');
    this.trail = new Trail(app.lizard, app.treads, tracks, app.nav, (x, z) => !(surface.kindAt(x, z) % 4) && surface.heightAt(x, z) < .12, () => this.random(), mark => {this.marks.push(mark);});
    const left = asked ? this.now(this.seen - (asked[0] || 0) * HOUR, asked[1]) : this.kept.read(fits);
    if (left) {
      this.comeBack(left, (this.seen - left.at) / HOUR, true);
      // They hold nothing up: some are made while the graphics card prepares the first picture, the rest in the
      // first tenth of a second after it, while the veil over the page is still as good as closed.
      const go = () => {if (this.started) return; this.mark(3); if (this.marks.length) setTimeout(go);};
      setTimeout(go);
    }
    this.off = aside && !asked;
    if (aside) return;
    const keep = () => {this.keep();};
    addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => {if (document.hidden) keep();});
  }
  private random = mulberry32(1);
  /** Nothing goes on in a visit that is only to be looked at. */
  private off: boolean;

  /** Makes marks for so long (ms), or all of them. */
  private mark(ms = Infinity) {
    if (!this.marks.length) return;
    const start = performance.now();
    while (this.next < this.marks.length && performance.now() - start < ms) this.marks[this.next++]();
    if (this.next === this.marks.length) {this.marks = []; this.next = 0;}
    this.made += performance.now() - start;
  }

  private now(at = Date.now(), seed = Math.floor(at) % 1e9): Left {
    const {dish, rig, insects, brain} = this.app, two = (v: number) => Math.round(v * 100) / 100;
    return {at, greens: two(dish.remaining / dish.capacity), wilt: two(this.wilted), hungry: two(brain.needs.hungry), x: two(rig.inputs.x), z: two(rig.inputs.z),
      prey: insects.crickets.length + insects.others.filter(c => c.kind !== 'ball').length, seed};
  }
  private wilted = 0;
  private keep() {this.saved = Date.now(); this.kept.write(this.now(this.saved));}

  before(dt: number) {
    const {app} = this, now = Date.now(), gone = (now - this.seen) / HOUR;
    this.seen = now; this.started = true; this.mark(12);
    // The page has lain in the background, or the computer has slept: the clock on the wall knows, the simulation does not.
    if (gone >= SHORTEST && !this.off) {this.again(gone, now); return;}
    if (now - this.saved > 6e4 || now < this.saved) this.keep();
    if ((this.sayAt -= dt) <= 0) {
      this.sayAt = Infinity;
      const text = this.past && tell(this.past); if (text) app.say(text);
      app.moments.happened('returned');
    }
    // A hungry or a trusting one comes to the glass, if there is nothing in the dish to go to.
    if ((this.visitAt -= dt) <= 0) {
      const {brain, trust} = app, wants = brain.needs.hungry > .3 || trust.level >= .5;
      this.visitAt = wants && !app.dish.remaining && brain.calm && !brain.comeTo(app.camera.position.x) && this.visitAt > -30 ? 1 : Infinity;
    }
  }

  /** Back at a page that has stayed open. What was on the screen dissolves into what is there now. */
  private again(hours: number, now: number) {
    const {app} = this, {brain, stage, watching} = app, left = this.now(now - hours * HOUR);
    watching.dissolve(1100); watching.stop();
    // Whatever it was at then is long over; only what stands in the case, or a hand that holds it, still keeps it where it is.
    this.comeBack(left, hours, !stage.owner && !stage.next && !brain.guide && !brain.water && brain.mode !== 'sleep');
    // Bones and view are where they are now, without a way there.
    for (const bone of app.lizard.bones) app['poseInterpolation']?.jump(bone);
  }

  /** `free`: it may have moved about. Otherwise it is found as it was, and only what it ate is gone. */
  private comeBack(left: Left, hours: number, free: boolean) {
    // (A clock that was put back says nothing.)
    if (!(hours >= SHORTEST)) return;
    this.mark(); this.made = 0;
    const start = performance.now(), {app} = this, {brain, dish, insects} = app;
    this.random = mulberry32(left.seed);
    const night = smoothstep(Math.sin((app.hours - 6) / 12 * Math.PI), 0, .18) < .1, {random} = this;
    const {left: greens, without} = eaten(left.greens, hours, .85 + .3 * random());
    const pieces = Math.min(Math.round(left.greens * dish.capacity) - 2, Math.round(greens * dish.capacity)), mouth = dish.centre.clone();
    const p: Past = this.past = {hours, end: null, had: left.greens, left: 0, dug: null, caught: free ? Math.min(left.prey, 9) : 0, hungry: 0, asleep: night, walks: []};
    mouth.x += .02; mouth.y += .03; mouth.z += .005;
    dish.eatenDownTo(Math.max(0, pieces), mouth); p.left = dish.remaining / dish.capacity;
    dish.wilt(this.wilted = p.left ? clamp(left.wilt + (hours - 1.5) / 9, 0, .95) : 0);
    // Without food for long it is hungry and glad of some; more than that never comes of it.
    const {needs} = brain;
    needs.hungry = p.hungry = p.left ? 0 : clamp(1 - (1 - left.hungry) * Math.exp(-without / 14), 0, 1);
    needs.satiety = .2 * (1 - p.hungry); needs.thirst = .1 + .2 * random(); needs.prey = 1; needs.preySated = false; needs.fatigue = 0;
    if (hours > 1) needs.greens = 1;
    if (free) {insects.clear(); this.lay(p, left, night);} else p.end = null;
    this.sayAt = 1.4;
    if (!night) {
      const looks = 6 + 4 * random();
      app.notice.greet(1.1 + random(), looks); this.visitAt = looks + 3;
    }
    this.took = performance.now() - start;
  }

  /** The last twenty minutes, from which something can still be seen. */
  private lay(p: Past, left: Left, night: boolean) {
    const {app, trail, random} = this, {brain, surface, habitat, treads} = app, tracks = habitat.sand.tracks!, spots = brain.haunts, from = (a: number, b: number) => a + (b - a) * random();
    /** Off the foot of the incline, on its way down from the warmth or up to it. */
    const foot = (heading: number): Stand => ({x: LEDGE.x + .62, z: LEDGE.z + .34, heading});
    const old = p.hours > 1, dig = !night && random() < (old ? .85 : .6) ? this.digPlace() : null;
    // It lies somewhere else than where it was left, and seldom where a first visit finds it.
    const ends = ([['glass', .36], ['hollow', dig ? .26 : 0], ['doorway', .20], ['ledge', .10], ['hide', .08]] as [Exclude<Past['end'], null>, number][]).filter(([, w]) => w > 0).map(([name, w]) => ({name, at: this.place(name, dig, spots), w}));
    const open = ends.filter(e => e.at && Math.hypot(e.at.x - left.x, e.at.z - left.z) > .2 && this.free(e.at));
    let pick = random() * open.reduce((n, e) => n + e.w, 0), end = open.find(e => (pick -= e.w) <= 0) ?? open[0] ?? ends[0];
    if (night) end = {name: 'hide', at: spots.hide, w: 1};
    p.end = end.name;
    const goal = end.name === 'ledge' ? foot(Math.PI) : end.at!, stops: {at: Stand; dig?: boolean; back?: number}[] = [];
    if (p.had > p.left || p.hungry) stops.push({at: spots.dish ?? foot(0)});
    if (dig) stops.push({at: dig, dig: true});
    if (end.name !== 'hollow') stops.push({at: goal, back: end.name === 'doorway' ? .17 : 0});
    if (end.name === 'doorway') stops.at(-1)!.at = {...goal, z: goal.z + .17};
    let at = foot(-.35), tail: {x: number; z: number}[] | null = null;
    // How long ago (min) it got to each of them: a hollow slumps in minutes, a paw's print in a quarter of an hour.
    const times = stops.map(() => 0); times[stops.length - 1] = from(.6, 1.4);
    for (let i = stops.length - 2; i >= 0; i--) times[i] = times[i + 1] + (stops[i].dig ? from(.7, 1.1) : stops[i + 1].dig ? from(4, 9) : from(5, 11));
    stops.forEach((s, i) => {
      const last = i === stops.length - 1, walk = trail.walk(at, s.at, last && p.end !== 'ledge', s.back);
      if (!walk) return;
      at = walk.end; tail = walk.tail; p.walks.push({way: walk.way, ago: times[i]});
      if (s.dig) {
        trail.rest(at); this.dig(at); p.dug = {...at};
        // A step forward puts the belly where the sand was taken out.
        at = {...at, x: at.x + Math.cos(at.heading) * .04, z: at.z - Math.sin(at.heading) * .04};
      }
      if (!last) trail.rest(at);
      const seconds = (times[i] - (times[i + 1] ?? 0)) * 60;
      this.marks.push(() => tracks.pass(seconds)); surface.sand.relax(seconds, last ? {x: at.x, z: at.z, r: .18} : undefined);
    });
    if (p.dug) brain.dug(times[stops.findIndex(s => s.dig)] * 60);
    if (p.end === 'ledge') {if (this.started) brain.found(spots.bask, 'bask', 'Basking under the lamp'); return;}
    // Where its last steps have brought it; in the narrow places as it is known to fit there.
    const lies = end.name === 'hide' || !p.walks.length ? end.at! : at;
    const joints = end.name !== 'hide' && tail && p.end !== 'hollow' ? this.laid(tail) : undefined;
    brain.found(lies, night ? 'sleep' : 'idle', night ? 'Asleep' : {glass: 'Watching', hollow: 'Resting in the hollow', doorway: 'Resting by the hide', hide: 'Resting in the hide', ledge: ''}[end.name], joints);
    brain.bodyTemp = night ? .3 : end.name === 'hide' ? .40 : .46;
    // In the narrow den its elbows find their way clear of the walls within a tenth of a second; that is not to be seen.
    if (end.name === 'hide') for (let i = 0; i < 12; i++) this.marks.push(() => app.rig.update(1 / 60));
    // The sand has given under it by now.
    this.marks.push(() => {for (let i = 0; i < 6; i++) treads.step(.3);});
  }

  /** The tail's joints on the ground they lie on. */
  private laid(tail: {x: number; z: number}[]) {
    const {radii} = this.app.rig.tail, {surface} = this.app;
    return tail.map(({x, z}, i) => new THREE.Vector3(x, surface.groundAt(x, z) + radii[i], z));
  }

  private place(name: Exclude<Past['end'], null>, dig: Stand | null, spots: {bask: Stand; hide: Stand}): Stand | null {
    const {random, app: {brain, nav}} = this;
    if (name === 'ledge') return spots.bask;
    if (name === 'hide') return spots.hide;
    if (name === 'hollow') return dig;
    if (name === 'doorway') return {x: HIDE.x + .005 * random(), z: HIDE.z + .19, heading: -Math.PI / 2 + (random() - .5) * .1};
    for (let n = 0; n < 12; n++) {
      const p = nav.nearestWalkable(-.5 + random(), FRONT - .165 - .03 * random(), nav.mainRegion), heading = -Math.PI / 2 + (random() - .5) * .5;
      if (p && p[1] > FRONT - .22 && brain.offPlants(p[0], p[1], heading)) return {x: p[0], z: p[1], heading};
    }
    return null;
  }

  /** No ball lies there. */
  private free(at: {x: number; z: number}) {return this.app.insects.others.every(c => Math.hypot(c.pos.x - at.x, c.pos.z - at.z) > .2);}

  /** One of the places where it digs, off the plants, facing much the way it comes from the dish. */
  private digPlace(): Stand | null {
    const {random, app: {brain, nav}} = this, {digs} = brain.haunts;
    for (let n = 0; n < 20; n++) {
      const [x, z] = digs[Math.floor(random() * digs.length)], heading = (random() - .5) * 1.5;
      if (nav.reachable(x, z) && brain.offPlants(x, z, heading) && this.free({x, z})) return {x, z, heading};
    }
    return null;
  }

  /** What some dozen bouts of scooping and kicking on both sides have moved. */
  private dig(at: Stand) {
    const {random, app: {surface, habitat}} = this, c = Math.cos(at.heading), s = Math.sin(at.heading), scrapes: number[][] = [];
    const spot = (ahead: number, aside: number) => ({x: at.x + c * ahead + s * aside, z: at.z - s * ahead + c * aside});
    for (const side of [1, -1]) for (const [stroke, times] of [[SCOOP, 6], [KICK, 3]] as const) for (let n = 0; n < times; n++) {
      const way = at.heading + side * (stroke.way + (random() - .5) * .16), reach = stroke.reach, clear = [[.0613, -side * .0636], [-.027, side * .0723], [-.027, -side * .0723]].map(([a, b]) => ({...spot(a, b), r: .016}));
      const paw = spot(stroke.ahead + (random() - .5) * .008, side * (stroke.aside + (random() - .5) * .003)), dx = Math.cos(way), dz = -Math.sin(way);
      surface.sand.scoop(paw, {x: dx, z: dz}, 1, stroke === KICK ? [] : clear, reach);
      // Its claws draw a few furrows on the way.
      if (n % 2) for (const a of [-.005, .0005, .006]) {
        const from = .004 + random() * .02, to = from + .014 + random() * .024, aside = a + (random() - .5) * .003;
        scrapes.push([paw.x + dx * from - dz * aside, paw.z + dz * from + dx * aside, paw.x + dx * to - dz * aside, paw.z + dz * to + dx * aside]);
      }
    }
    // Loosened sand keeps no older print; what walks over it later does leave its own.
    const wipe = habitat.sand.freshlyDug(surface); if (wipe) this.marks.push(wipe);
    this.marks.push(() => {for (const [ax, az, bx, bz] of scrapes) habitat.sand.tracks!.drag(ax, az, bx, bz, .0011, .8);});
  }
}
