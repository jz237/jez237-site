import * as THREE from 'three';
import type {Feature, Tool, Tools} from './Tools';
import type {LizardBrain} from './LizardBrain';
import type {Fit, Surface} from './Surface';
import type {Nav} from './Nav';
import type {Insects} from './Insects';
import type {SandTracks} from './SandTracks';
import type {Trust} from './Trust';
import type {Ahead} from './Ahead';
import {type Big, type Stage, clearAway, walkClear, within} from './Stage';
import {SurfaceKind} from './Surface';
import {TANK} from './Case';
import {APART, Beside, HandShape, LEFT, RIGHT, atOnce, bothHands, dressed} from './HandShape';
import type {Made, Part} from './HandWork';
import {clothMaterial, hiddenMaterial, painted, skinMaterial, sleeveGeometry} from './HandLook';
import {HandManners, LANE, mood} from './HandManners';

/** What the hands need of the terrarium. */
export interface HandHost {
  surface: Surface; nav: Nav; brain: LizardBrain; insects: Pick<Insects, 'crickets' | 'scatter'> & Partial<Pick<Insects, 'others'>>; trust: Trust;
  /** Only with pictures: where they are shown, what is drawn with them, and what tells the visitor. */
  scene?: THREE.Scene; lizard?: {root: THREE.Object3D; mesh: THREE.Object3D}; habitat?: {panes: THREE.Object3D; sand: {tracks?: SandTracks | null}}; tools?: Tools; view?: {offered: number | null}; modest?: boolean;
  /** How far above its place in the simulation the dragon is drawn. */
  raised: THREE.Vector3;
  compile?(part: THREE.Object3D): Promise<unknown>;
  /** What is made while there is time for it. */
  ahead?: Pick<Ahead, 'add'>;
  say(text: string): void;
  stage: Pick<Stage, 'owner' | 'next' | 'ask' | 'cancel'>;
}

/** The backs of the hands lie this deep in the sand; the wrists between z0 and z1; the middle between x0 and x1 (m). */
const SUNK = .010, PLACE = {x0: -.40, x1: .46, z0: .37, z1: .43};
/** Cells of what is stood on (mm): coarser than what is seen, but its points lie on the same skin. */
const SOLID = 5.5;
/** How high the dragon is lifted and how far towards the visitor (m), and for how long it stays up at least (s). */
const LIFT = new THREE.Vector3(0, .115, .035), UP = 15;
/** Seconds: in through the front, down on the sand, out again; and to lift and let down. */
const REACH = 2.6, LOWER = 1.5, LIFTING = 3.6;
const ease = (t: number) => {t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10);};

/**
 * The visitor's own hands, palms up in the sand. While they lie there they are
 * as solid as a stone. When the dragon has settled on them they are lifted, but
 * only in the picture: the simulation goes on where they lie, and hands and
 * dragon are drawn higher by the same amount. Its tail alone is told that the
 * sand has sunk away, and hangs.
 */
export class HandVisit implements Feature, Big {
  readonly called = 'your hands';
  readonly many = true;
  state: 'away' | 'coming' | 'lowering' | 'down' | 'up' | 'leaving' = 'away';
  readonly manners: HandManners;
  readonly tool: Tool;
  /** The hands as shown. */
  readonly group = new THREE.Group();
  /** They were asked for and not sent away again. */
  wanted = false;
  /** Between the hands, at the wrists. */
  readonly place = new THREE.Vector3(.02, 0, .40);
  /** How far they are raised with the dragon, 0..1, and which way that is going. */
  private lift = 0;
  private lifting = 0;
  private held = 0;
  private t = 0;
  private from = new THREE.Vector3();
  private solid?: THREE.Mesh;
  /** What they will cover, worked out while they come down. */
  private fit?: Fit;
  /** Where the visitor wants them. */
  private wish?: {x: number; z: number};
  private urge = 0;
  /** Time between two pictures (ms), while they are being made: the slower the machine, the larger the pieces the work is done in. */
  private frame = 16;
  private drawnAt = 0;
  /** How much faster the visitor's own time runs than the animal's, on a device too slow for it (1..3). Until they touch the sand the hands move by the visitor's. */
  private haste = 1;
  private seen = {wall: 0, own: 0};
  private shapes = [new HandShape(RIGHT), new HandShape(LEFT)] as const;
  private stir = [{value: [0, 0, 0, 0, 0]}, {value: [0, 0, 0, 0, 0]}];
  private built?: Promise<void>;
  private goal: THREE.Vector3 | null = null;
  private asked = 0;
  private chased: number[] = [];
  private clock = 0;
  private hovering = 0;
  private torn = false;
  /** That has been said. */
  private licked = false;
  private lying = new THREE.Matrix4();
  private told = false;
  /** When they were asked for, and what of them has yet to go to the graphics card. */
  private asking = 0;
  private unseen: THREE.Object3D[][] = [];
  /** How long making them took (ms), all in all and each part beside the page: for the panel of ?report. */
  took?: {all: number; parts: Map<Part, number>; asked?: number};

  constructor(private app: HandHost) {
    this.group.name = 'visitors-hands';
    this.manners = new HandManners(app.brain, () => app.trust.level);
    this.manners.onWay = open => this.reserve(open);
    this.manners.onEvent = what => {
      if (what === 'mounts') app.say('Hold still. It is climbing onto your hands.');
      if (what === 'licks' && !this.licked) {this.licked = true; app.say('It licks your hand. That is how it gets to know you.');}
      if (what === 'chin') app.say('It rests its chin on your fingers. A little more trust and it will climb on.');
      if (what === 'off') {this.t = 0; if (!this.wanted) this.goal = null;}
    };
    this.tool = {
      id: 'hand', group: 'play', label: 'Your hands', key: '7', hint: 'Tap the sand to move your hands · choose them again to take them out',
      on: () => this.wanted || app.stage.next === this,
      act: () => {if (!this.wanted && app.stage.next !== this) this.come(); else if (app.tools?.active === this.tool) this.drop(); else this.putAway();},
      tap: t => {
        const {rig} = this.app.brain;
        if (this.manners.phase === 'rest' && [rig.snout, ...rig.spinePoints()].some(p => t.ray.ray.distanceToPoint(p.clone().add(this.app.raised)) < .03)) {this.manners.stroke(); this.app.say('The dragon closes its eyes.'); return true;}
        if (this.manners.aboard && [rig.snout, ...rig.spinePoints()].some(p => t.ray.ray.distanceToPoint(p.clone().add(this.app.raised)) < .03)) {this.app.say(this.wanted ? 'Hold still until it has settled.' : 'Hold still until it has stepped off.'); return true;}
        // Pointed at the dragon, a hand strokes it rather than go after it.
        if (!this.manners.aboard && [rig.snout, ...rig.spinePoints()].some(p => t.ray.ray.distanceToPoint(p) < .025)) return false;
        if (!t.point) return true;
        if (app.stage.next === this) {this.wish = {x: t.point.x, z: t.point.z}; return true;}
        this.moveTo(t.point); return true;
      },
      away: () => this.putAway(),
      // Its menu is open: whoever chooses them now finds them ready, or nearly.
      soon: () => void this.begin(),
    };
    const {hint} = this.tool; Object.defineProperty(this.tool, 'hint', {get: () => this.manners.aboard ? 'Choose your hands again to let it down' : hint});
    app.tools?.add(this.tool);
    // To a dragon that knows its visitor they will hardly fail to be held out: then they are made in a quiet moment.
    app.ahead?.add(() => this.built ? app.compile?.(this.group) : this.likely ? this.begin() : undefined);
  }
  private get likely() {return mood(this.app.trust.level) > 0;}

  /** Takes this tool out of the visitor's hand, if it is there. */
  private drop() {const t = this.app.tools; if (t?.active === this.tool) t.pick(null);}

  /** Lying in the sand, or lifted from it with the dragon. */
  get here() {return this.state === 'down' || this.state === 'up';}

  get inside() {return this.state !== 'away';}
  /** Do they lie on this part of the sand, or are they raised above it? */
  over(x: number, z: number) {return this.here && this.covers(this.place.x, this.place.z, x, z, .01);}
  wants(x: number, z: number) {return this.covers(.06, .40, x, z, .08);}
  begin() {return this.built ??= this.build();}
  /** Chosen again while they are still there. */
  stay() {
    if (!this.here && this.state !== 'lowering') return false;
    this.wanted = true; this.manners.release = false; return true;
  }
  refused() {this.drop();}

  /** Holds the hands out, as soon as nothing else that takes room is in the case. */
  come(at?: {x: number; z: number}) {this.wish = at; this.app.stage.ask(this);}
  enter() {
    const {app} = this;
    if (!this.choose(this.wish)) return false;
    this.wanted = true; this.manners.release = false; this.asked = 0; this.goal = null; this.t = this.held = 0; this.state = 'coming'; this.group.visible = false;
    void this.begin(); this.told = !!this.solid; this.asking = performance.now(); app.say(this.told ? this.outlook() : 'Your hands are coming.'); return true;
  }
  /** The visitor puts them away, or does not want them after all. */
  private putAway() {
    this.app.stage.cancel(this);
    if (!this.wanted) return;
    this.dismiss();
    if (this.state !== 'away' && this.manners.aboard && this.state !== 'leaving') this.app.say('It is set down first. Your hands leave once it has stepped off.');
  }

  /** What to expect, in a sentence. */
  outlook() {
    const m = mood(this.app.trust.level), why = this.manners.hindrance;
    if (why === 'asleep') return 'The dragon is asleep. Try again when the lamps are on.';
    const {needs} = this.app.brain, full = needs.preySated || !needs.wantsPrey;
    const then = [
      `It does not know you well enough yet and will keep its distance. ${full ? 'It is full just now, but likes fresh greens.' : 'Feed it a few times.'}`,
      `It may come to look. Before it climbs on it has to know you better: ${full ? 'it is full just now, but greens and strokes help' : 'feed it a few more times'}.`,
      `It knows you. A few more ${full ? 'strokes or fresh greens' : 'treats or strokes'}, and it will climb onto your hands.`,
      'Hold still. It will climb on when it is ready.'][m];
    return why === 'cold' ? `It is warming up first. ${then}` : why === 'busy' ? `It has something else to do just now. ${then}` : then;
  }

  /** Takes them out again, gently: first the dragon steps off. */
  leave() {this.putAway();}
  dismiss() {
    if (!this.wanted) return;
    this.wanted = false; this.manners.release = true; this.urge = 0; if (this.state === 'down') this.t = 0; this.drop(); this.app.tools?.refresh();
  }

  /** The visitor points to another place. Under the dragon they are not moved, unless it is asked for twice; and it does not like to be followed about. */
  moveTo(p: {x: number; z: number}) {
    if (this.state === 'coming' || this.state === 'lowering') {this.goal = this.fitted(p); return;}
    if (!this.here) return;
    if (this.manners.aboard) {
      if (this.clock - this.asked < 6 && this.asked) {this.tear(); return;}
      this.asked = this.clock; this.app.say('It is on your hands. Tap again only if you must pull them away.'); return;
    }
    const goal = this.fitted(p), I = this.app.brain.rig.inputs, near = (q: THREE.Vector3) => Math.hypot(I.x - q.x, I.z - q.z + .06);
    if (Math.hypot(goal.x - this.place.x, goal.z - this.place.z) < .03) return;
    const {brain, trust} = this.app;
    if (near(goal) < .40 && near(goal) < near(this.place) - .04 && !this.manners.engaged && brain.mode !== 'sleep') {
      this.chased = this.chased.filter(t => this.clock - t < 40); this.chased.push(this.clock);
      if (this.chased.length > 1) {
        this.chased = []; trust.feel('grabbed'); this.app.say('It does not like to be followed. Let it come to you.');
        if (brain.mode !== 'hunt') brain['startle'](new THREE.Vector3(this.place.x, brain.rig.snout.y, this.place.z - .06));
      }
    }
    this.goal = goal;
  }
  private fitted(p: {x: number; z: number}) {return new THREE.Vector3(THREE.MathUtils.clamp(p.x, PLACE.x0, PLACE.x1), 0, THREE.MathUtils.clamp(p.z + .07, PLACE.z0, PLACE.z1));}

  /** The hands drop away under it. */
  private tear() {
    const {brain, trust} = this.app, I = brain.rig.inputs;
    this.torn = true; this.wanted = false; this.manners.release = true; trust.feel('grabbed'); this.app.say('That frightened it.');
    this.lifting = -1; this.drop(); this.manners.end();
    brain['startle'](new THREE.Vector3(I.x - Math.cos(I.heading) * .2, brain.rig.snout.y, I.z + Math.sin(I.heading) * .2));
  }

  /** The free place nearest to where they are wanted, a little away from the dragon. */
  private choose(at?: {x: number; z: number}) {
    const {brain, nav} = this.app, I = brain.rig.inputs, wish = at ? this.fitted(at) : new THREE.Vector3(THREE.MathUtils.clamp(I.x * .35 + .06, -.12, .22), 0, .40);
    let best: THREE.Vector3 | null = null, least = Infinity;
    for (let x = PLACE.x0; x <= PLACE.x1 + 1e-6; x += .04) for (const z of [.40, .37, .43]) {
      if (this.occupied(x, z, .06)) continue;
      const rooms = [-1, 1].filter(s => nav.reachable(x + s * .27, z + LANE)).length;
      const cost = Math.hypot(x - wish.x, z - wish.z) + (2 - rooms) * .3 + (this.littered(x, z) ? .2 : 0) + Math.max(0, .42 - Math.hypot(x - I.x, z - .06 - I.z)) * 1.5;
      if (cost < least) {least = cost; best = new THREE.Vector3(x, 0, z);}
    }
    this.place.copy(best ?? wish); return !!best;
  }

  /** Under the hands or the arms lying there: is a point of the ground covered? */
  private covers(x: number, z: number, px: number, pz: number, by: number) {
    const u = Math.abs(px - x), v = pz - z;
    return v > -.20 - by && u < (v < .02 ? .13 : .115 + v * .32) + by;
  }
  /** Something small is where they would lie. */
  private littered(x: number, z: number, y = 0, dt = 0) {return clearAway(this.app.insects, {x, z: z - .06}, (px, pz, by) => this.covers(x, z, px, pz, by), y + .16, dt);}
  /** Something of the dragon is where they would lie, or lies on them. */
  occupied(x: number, z: number, by: number) {
    const {rig} = this.app.brain, points = [rig.snout, ...rig.spinePoints(), ...rig.standing()];
    for (let i = 0; i < 10; i++) points.push(rig.tailPoint(i) as never);
    return points.some(p => this.covers(x, z, p.x, p.z, by));
  }

  // -------------------------------------------------------------------------
  /** Skin, sleeves and the solid, made when the hands are first wanted or soon will be: beside the page, or here a little at a time. */
  private async build() {
    const {app} = this, from = performance.now(), pause = () => new Promise<void>(go => setTimeout(go));
    const slowly = async <T>(work: Generator<void, T>) => {
      for (;;) {const from = performance.now(), most = THREE.MathUtils.clamp(this.frame * .5, 7, 40); while (performance.now() - from < most) {const s = work.next(); if (s.done) return s.value;} await pause();}
    };
    // The largest first: so they are done soonest by several at once.
    const fine = app.modest ? 2.6 : 1.9, beside = new Beside(), parts = new Map<Part, Promise<unknown>>();
    for (const p of [0, 1, 2, 'skin0', 'skin1', 'sleeve0', 'sleeve1'] as const) parts.set(p, beside.make(p, p === 2 ? SOLID : fine));
    const get = async <P extends Part>(p: P) => (await parts.get(p) as Made[P] | null) ?? await slowly((await import('./HandWork')).making(p, p === 2 ? SOLID : fine));
    const cloth = [clothMaterial(false), clothMaterial(true)], behind = hiddenMaterial();
    for (const i of [0, 1] as const) {
      const side = i ? -1 : 1, hand = new THREE.Mesh(dressed(await get(i)), skinMaterial(painted(await get(`skin${i}`)), this.stir[i])); await pause();
      hand.scale.set(side * .001, .001, .001); hand.position.x = side * APART * .001;
      const sleeve = sleeveGeometry(await get(`sleeve${i}`)), arm = new THREE.Mesh(sleeve, cloth), shade = new THREE.Mesh(sleeve, behind);
      arm.scale.x = shade.scale.x = side; arm.position.x = shade.position.x = hand.position.x;
      // The arm that dissolves in the dark is drawn over the room, not over its own far side: its depth comes first.
      shade.renderOrder = 1; hand.renderOrder = arm.renderOrder = 2;
      for (const m of [hand, arm]) {m.castShadow = m.receiveShadow = true; m.frustumCulled = false;}
      this.group.add(hand, arm, shade); await pause();
    }
    const solid = this.body(dressed(await get(2))); beside.close(); await pause();
    solid.geometry.computeBoundsTree(); await pause();
    // Shown only when their shaders are ready, so that the picture does not halt.
    await within(app.compile?.(this.group), 6);
    // Points and maps go to the graphics card with the next pictures, one hand and one sleeve at a time, too small to be seen.
    if (app.scene) {const [a, b, c, d, e, f] = this.group.children; this.unseen = [[a], [b, c], [d], [e, f]]; for (let i = 0; i < 30 && this.unseen.length; i++) await new Promise(go => setTimeout(go, 20));}
    this.unseen = []; this.solid = solid; this.took = {all: performance.now() - from, parts: beside.took};
  }
  /** Without pictures: only what can be stood on, at once. */
  prepare() {this.solid = this.body(atOnce(bothHands(...this.shapes, SOLID))); this.built = Promise.resolve();}
  private body(g: THREE.BufferGeometry) {const m = new THREE.Mesh(g.scale(.001, .001, .001), new THREE.MeshBasicMaterial()); m.name = 'hands-solid'; return m;}

  private reserve(open: boolean) {
    if (!this.here) return;
    const {x, z} = this.place;
    this.app.nav.reserve(this, {x0: x - .24, x1: x + .24, z0: z - .27, z1: TANK.d / 2}, (px, pz) =>
      open && Math.abs(pz - z - LANE) < .035 ? 3 : this.covers(x, z, px, pz, .055) ? Infinity : undefined);
  }

  /** Down on the sand: from now on they are solid. */
  private settle() {
    const {app} = this, {x, z} = this.place, tip = (hand: 0 | 1) => this.shapes[hand ? 0 : 1].tips.slice(0, 4).map(t => new THREE.Vector3(x + (hand ? 1 : -1) * (APART + t.at[0]) * .001, this.place.y + (t.at[1] + 3) * .001, z + (t.at[2] - 6) * .001));
    this.solid!.position.set(x, this.place.y, z); this.solid!.updateMatrixWorld(true);
    app.surface.place(this.solid!, SurfaceKind.Rock, this.fit); this.fit = undefined; this.state = 'down'; this.t = 0; this.reserve(false);
    this.manners.begin({x, wrist: z, tips: [tip(0), tip(1)]}); if (!this.wanted) this.manners.release = true;
    // What they leave in the sand, to be seen once they are gone.
    const tracks = app.habitat?.sand.tracks;
    if (tracks) for (const [i, side] of [[0, 1], [1, -1]] as const) {
      const at = (q: readonly number[]) => [x + side * (APART + q[0]) * .001, z + q[2] * .001] as const, s = this.shapes[i];
      tracks.flatten(x + side * .044, z - .050, Math.PI / 2, .052, .041, 1.9, .95);
      s.joints.forEach((j, k) => {const [ax, az] = at(j[k === 4 ? 0 : 0]), [bx, bz] = at(j[k === 4 ? 2 : 1]); tracks.drag(ax, az, bx, bz, .0085, 1.7);});
    }
  }
  /** Lifted off the sand, they are only a picture again. */
  private unsettle() {this.manners.end(!this.wanted); this.app.nav.release(this); this.app.surface.remove(this.solid!);}

  before(dt: number) {
    if (this.state === 'away') return;
    this.clock += dt; this.t += this.state === 'coming' ? dt * this.haste : dt;
    const {app, manners} = this, {brain, surface} = app;
    // Before anything is there to be seen the work has to be done.
    if (this.state === 'coming' && !this.solid) {this.t = 0; if (!this.wanted) this.put(); return;}
    if (!this.told) {this.told = true; if (this.wanted) this.app.say(this.outlook());}
    if (this.here) {
      const night = brain.night;
      if (this.state === 'down' && manners.settled && !this.torn) {
        this.state = 'up'; this.lifting = 1; this.held = 0; app.say('It has settled on your hands.');
      }
      if (this.state === 'up') {
        this.held += dt;
        if (this.lift >= 1 && this.held > LIFTING + UP + 6 * Math.sin(this.clock) ** 2 || !this.wanted || night || !manners.engaged) this.lifting = -1;
        if (this.lifting < 0 && this.lift <= 0) {
          this.state = 'down'; this.lifting = 0; this.t = 0; manners.release = true; app.trust.feel(this.torn ? 'grabbed' : 'held');
          for (const c of app.insects.crickets) if (this.covers(this.place.x, this.place.z, c.pos.x, c.pos.z, .02)) c.startle(this.place);
        }
      } else if (!manners.engaged && this.wanted) manners.release = false;
      manners.update(dt);
      if (this.state === 'down') this.maybeGo();
    }
    // The lift, its small sway, and what of it the tail is told.
    if (this.lifting) this.lift = THREE.MathUtils.clamp(this.lift + this.lifting * dt / (this.torn ? .4 : LIFTING), 0, 1);
    const up = ease(this.lift);
    app.raised.copy(LIFT).multiplyScalar(up); app.raised.y += up * (.0035 * Math.sin(this.clock * .9) + .0016 * Math.sin(this.clock * 2.3 + 1)); app.raised.x = up * .004 * Math.sin(this.clock * .55);
    surface.tailContacts.sunk = app.raised.y;
    // To the dragon the visitor's face is as much lower as it is higher.
    brain.cameraPos.sub(app.raised);
    if (app.view) app.view.offered = this.place.x;
    if (!this.here) this.travel();
    if (!this.group.visible) return;
    this.pose(up);
    this.pane();
  }

  /** Off to another place, or out, once nothing stands on them. */
  private maybeGo() {
    const {manners} = this, gone = !this.wanted, away = this.goal;
    if (!gone && !away) {this.torn = false; return;}
    if (gone && !manners.aboard && manners.engaged && !(manners.backing && this.occupied(this.place.x, this.place.z, .004) && this.t < 9)) manners.end();
    const {brain} = this.app;
    if (manners.aboard) {
      // It has been given all the time in the world to step off: now it is hurried.
      if (gone && this.t > 26 && brain.mode !== 'startle') {this.t = 12; brain['startle'](new THREE.Vector3(this.place.x, brain.rig.snout.y, this.place.z + .1));}
      return;
    }
    // Its tail should be off as well: it walks on a little; after a while they are drawn out from under it.
    if (this.occupied(this.place.x, this.place.z, .004) && this.t < 9) {
      if (gone && !manners.engaged && (this.urge -= 1 / 60) <= 0) {this.urge = 1.5; walkClear(brain, (x, z) => this.covers(this.place.x, this.place.z, x, z, .02), 'Walking on');}
      return;
    }
    this.unsettle(); this.torn = false; this.t = 0; this.from.copy(this.place);
    if (gone) this.state = 'leaving';
    else {this.place.copy(away!); this.goal = null; this.state = 'lowering'; this.hovering = 1;}
  }

  /** Height of the backs of the hands in the sand there. */
  private level(x: number, z: number) {
    let y = 0; for (const [u, v] of [[0, -.06], [-.05, -.03], [.05, -.03], [-.04, -.10], [.04, -.10]]) y += this.app.surface.groundAt(x + u, z + v) / 5;
    return y - SUNK;
  }

  /** In through the open front, over the sand, and down; or the other way. */
  private travel() {
    const {app, place, t} = this, g = this.group.position, high = .055;
    if (this.state === 'coming') {
      place.y = this.level(place.x, place.z); this.group.visible = true;
      const k = ease(t / REACH); g.set(place.x, place.y + high + .03 * (1 - k), place.z + (1 - k) * .62);
      if (t >= REACH) {this.state = 'lowering'; this.t = 0; this.hovering = 0; app.insects.scatter(new THREE.Vector3(place.x, place.y + .02, place.z - .06), .21);}
      if (!this.wanted) {this.state = 'leaving'; this.t = LOWER * .5 + (1 - ease(t / REACH)) * REACH; this.from.copy(place);}
      return;
    }
    if (this.state === 'lowering') {
      // First across to another place, if they were asked to move.
      if (!this.fit) place.y = this.level(place.x, place.z);
      if (this.hovering > 0) {
        this.hovering = Math.max(0, 1 - this.t / 1.9); const k = ease(1 - this.hovering);
        g.lerpVectors(this.from, place, k); g.y += high * Math.sin(Math.min(1, k * 1.15) * Math.PI / 2) ** .7;
        if (!this.hovering) {this.t = 0; app.insects.scatter(new THREE.Vector3(place.x, place.y + .02, place.z - .06), .21);}
        return;
      }
      const clear = !this.occupied(place.x, place.z, .012) && !this.littered(place.x, place.z, g.y, 1 / 60);
      if (!clear && this.t < .97 * LOWER) {
        app.insects.scatter(new THREE.Vector3(place.x, place.y + .02, place.z - .06), .21);
        // It is in the way: they wait above it, and then go down somewhere else.
        this.held += 1 / 60; this.t = Math.max(0, this.t - 1 / 30);
        if (this.held > 5) {this.held = 0; this.fit = undefined; this.from.copy(place).setY(place.y); if (this.choose(place)) {this.hovering = 1; this.t = 0;} else {this.dismiss(); app.say('There is no room for your hands just now. Try again in a moment.');}}
      } else if (this.wanted && !this.hovering) {
        // What the feet will need to know of them is worked out on the way down, not all at once at the end.
        if (!this.fit) {this.solid!.position.set(place.x, place.y, place.z); this.solid!.updateMatrixWorld(true); this.fit = app.surface.fitting(this.solid!);}
        this.fit.go(2);
      }
      const k = ease(this.t / LOWER); g.set(place.x, place.y + high * (1 - k), place.z);
      if (this.t >= LOWER) {this.held = 0; g.copy(place); this.settle();}
      if (!this.wanted && this.state === 'lowering') {this.fit = undefined; this.from.copy(place); this.t = LOWER * (1 - this.t / LOWER); this.state = 'leaving';}
      return;
    }
    const k = ease(t / LOWER), out = ease((t - LOWER * .5) / REACH);
    g.set(this.from.x, this.from.y + high * k + .03 * out, this.from.z + out * .62);
    if (t > LOWER * .5 + REACH) this.put();
  }

  private put() {
    this.state = 'away'; this.group.visible = false; this.group.removeFromParent(); this.app.raised.set(0, 0, 0); this.app.surface.tailContacts.sunk = 0;
    this.fit = undefined; this.app.tools?.refresh();
    if (this.app.view) this.app.view.offered = null;
    this.open = 0; this.pane(true);
  }

  /** Where the hands are drawn; a hair of tilt goes with the sway. */
  private pose(up: number, force = 0) {
    const {group, app} = this;
    if (force) group.visible = true;
    if (group.visible && app.scene && group.parent !== app.scene) app.scene.add(group);
    if (this.here) group.position.copy(this.place).add(app.raised);
    const air = this.here ? 0 : THREE.MathUtils.clamp((group.position.y - this.place.y) / .06, 0, 1.2);
    group.rotation.set(.07 * air + up * .085 + up * .010 * Math.sin(this.clock * .8), 0, up * .012 * Math.sin(this.clock * .63 + 2));
    group.updateMatrixWorld(true);
  }

  /** The front pane is slid aside for the arms. */
  private open = 0;
  /** Which way it is slid (-1..1) and how far; it follows the hands within a second. */
  private aside = 0;
  private wide = .5;
  private pane(shut = false) {
    const pane = this.app.habitat?.panes.children[2]; if (!pane) return;
    this.open = shut ? 0 : THREE.MathUtils.clamp(this.open + (this.state === 'leaving' && this.t > REACH ? -1.4 : 1) / 60, 0, 1);
    // (As far as both arms need, also where they come in by the middle.)
    const side = this.place.x > .03 ? -1 : 1, wide = Math.max(.5, .5 + (side * this.place.x + .24) / TANK.w), fresh = this.open <= .02 || !this.aside;
    this.aside = fresh ? side : THREE.MathUtils.clamp(side, this.aside - 2 / 60, this.aside + 2 / 60) || 1e-3; this.wide = fresh ? wide : THREE.MathUtils.clamp(wide, this.wide - 1 / 120, this.wide + 1 / 120);
    const away = ease(this.open) * this.wide;
    pane.scale.x = 1 - away; pane.position.x = this.aside * away * TANK.w / 2;
  }

  *moving() {if (this.state !== 'away' && this.group.visible) yield this.group;}

  /** Just before the picture: the dragon is moved with the hands that hold it. */
  draw() {
    // (One that has been fed and stroked meanwhile will soon be offered them.)
    if (!this.built) {if (this.app.ahead && this.likely && ++this.quiet > 600) void this.begin();}
    else if (!this.solid) {
      const now = performance.now(); if (this.drawnAt) this.frame = Math.min(200, now - this.drawnAt); this.drawnAt = now;
      if (this.state === 'coming' && this.asking && now - this.asking > 2000) {this.asking = 0; this.app.say('Your hands are not ready yet. The first time takes a few seconds.');}
    }
    const next = this.state === 'away' || this.state === 'coming' && !this.solid ? this.unseen.shift() : undefined;
    if (next) {
      this.tiny = true; this.app.scene!.add(this.group); this.group.visible = true; this.group.position.copy(this.place).setY(.2); this.group.scale.setScalar(1e-5);
      for (const part of this.group.children) part.visible = next.includes(part);
      return;
    }
    if (this.state === 'away' || !this.group.visible) {this.haste = 1; this.seen.wall = 0; return;}
    const wall = performance.now() / 1000, {seen} = this;
    if (seen.wall && this.clock > seen.own) this.haste += (THREE.MathUtils.clamp((wall - seen.wall) / (this.clock - seen.own), 1, 3) - this.haste) * .3;
    if (!seen.wall || this.clock > seen.own) {seen.wall = wall; seen.own = this.clock;}
    // Fingers are never quite still, unless there is something on them.
    const quiet = this.manners.aboard || this.manners.phase === 'chin' ? 0 : 1, t = this.clock;
    this.stir.forEach((s, h) => {for (let i = 0; i < 5; i++) {const goal = quiet * (i === 4 ? .8 : 1.7) * (Math.sin(t * (.31 + .07 * i) + i * 1.9 + h * 2.4) * .6 + Math.sin(t * (.83 + .05 * i) + i * 4.1 + h) * .4); s.value[i] += (goal - s.value[i]) * .04;}});
    const {root, mesh} = this.app.lizard ?? {};
    if (!root || !mesh || !this.app.raised.y) return;
    this.group.updateMatrix(); this.lying.makeTranslation(-this.place.x, -this.place.y, -this.place.z).premultiply(this.group.matrix);
    this.lying.decompose(root.position, root.quaternion, root.scale);
    // The skin follows its bones, which are moved with the root already; the mesh itself stays where it was.
    this.lying.invert().decompose(mesh.position, mesh.quaternion, mesh.scale); root.updateMatrixWorld(true); this.shown = true;
  }
  private shown = false;
  private tiny = false;
  private quiet = 0;
  /** And back again: nothing of it reaches the simulation. */
  drawn() {
    if (this.tiny) {this.tiny = false; this.group.visible = false; this.group.scale.setScalar(1); this.group.removeFromParent(); for (const part of this.group.children) part.visible = true;}
    const {root, mesh} = this.app.lizard ?? {};
    if (!this.shown || !root || !mesh) return;
    for (const o of [root, mesh]) {o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);}
    root.updateMatrixWorld(true); this.shown = false;
  }
}
