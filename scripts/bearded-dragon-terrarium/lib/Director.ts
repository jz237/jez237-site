import * as THREE from 'three';
import {TANK} from './Case';
import {HIDE} from './Layout';
import {mulberry32} from './Textures';
import {glide, type Shown} from './View';
import type {Limb, Sightlines} from './Sightlines';
import type {Surface} from './Surface';
import type {Doing, Habit} from './Habits';

/** What the film is about. Everything here is only read. */
export interface Set {
  readonly surface: Surface;
  readonly sight: Sightlines;
  readonly rig: {
    readonly snout: THREE.Vector3; readonly mouth: THREE.Vector3; readonly headForward: THREE.Vector3; readonly inputs: {x: number; z: number; heading: number; jaw: number};
    readonly motion: {speed: number}; readonly pawPlaces: readonly THREE.Vector3[]; spinePoints(): readonly THREE.Vector3[]; tailPoint(i: number): THREE.Vector3;
    readonly model: {bones: readonly THREE.Object3D[]; data: {limbs: readonly {bones: {upper: number; lower: number; hand: number}}[]}};
  };
  /** How much higher it is shown than its bones are, when it lies on the visitor's hands; the points above have that in them already. */
  readonly raised?: THREE.Vector3;
  /** What the dragon is doing (LizardBrain.act), the prey it is after, and the way it means to go. */
  act(): string;
  prey(): Insect | null;
  way(): readonly (readonly [number, number])[];
  crickets(): Iterable<Insect>;
  /** A small habit it is at, or about to begin (see Habits.now). */
  habit?(): Doing | null;
  /** The mirror it stands before, the way that looks, and whether it answers with a wave: its near arm then. */
  glass?(): {x: number; z: number; yaw: number; waves: boolean} | null;
  /** A storm stands over the desert, and lightning is to be expected. */
  wild?(): boolean;
  /** The visitor's default view: the whole case. */
  home(position: THREE.Vector3, target: THREE.Vector3): void;
}
interface Insect {readonly pos: THREE.Vector3; readonly heading: number; readonly airborne: boolean; readonly caught: boolean; readonly eaten: boolean}

/** What kind of moment it is. */
type Scene = 'rest' | 'sleep' | 'walk' | 'hunt' | 'eat' | 'graze' | 'drink' | 'dig' | 'display' | 'storm' | Habit;
const SCENES: Record<string, Scene> = {sleep: 'sleep', travel: 'walk', startle: 'walk', graze: 'graze', drink: 'drink', sip: 'drink', soak: 'rest', dig: 'dig', display: 'display', shelter: 'storm',
  'hunt:grip': 'eat', 'hunt:chew': 'eat', 'hunt:swallow': 'eat', 'hunt:lick': 'eat'};
export const sceneOf = (act: string): Scene => SCENES[act] ?? (act.startsWith('hunt') ? 'hunt' : 'rest');

type Subject = 'eye' | 'head' | 'chest' | 'flank' | 'body' | 'paw' | 'cricket' | 'pair' | 'case' | 'leg';
interface Kind {
  name: string;
  of: Subject;
  /** How much is to be seen across the picture (m), the lens (vertical degrees on a wide screen), and how open its iris is. */
  span: number; lens: number; iris: number;
  /** From where: degrees round from the way it faces, and up. */
  round: [number, number]; up: [number, number];
  /** How long at most (s); how far it creeps up meanwhile (share of the distance); or it goes along with the animal. */
  secs: number; push?: number; ride?: boolean;
  /** How much each kind of moment asks for it. */
  for: Partial<Record<Scene, number>>;
  /** A place of its own instead of one round the subject. */
  place?: 'home' | 'sand' | 'hide' | 'quarry' | 'shoulder';
}

/** The shots of a wildlife film. */
const KINDS: readonly Kind[] = [
  {name: 'case', of: 'case', span: 2.4, lens: 33, iris: 0, round: [0, 0], up: [0, 0], secs: 9, push: .07, place: 'home', for: {rest: .5, sleep: .8, walk: .5, hunt: .12, graze: .2, drink: .3, dig: .3, storm: 2.6}},
  {name: 'full', of: 'body', span: .50, lens: 32, iris: .35, round: [25, 115], up: [5, 24], secs: 11, push: .10, for: {rest: 1, sleep: .8, walk: .5, graze: .7, drink: .8, dig: .7, eat: .25}},
  {name: 'portrait', of: 'head', span: .135, lens: 27, iris: .75, round: [18, 72], up: [1, 17], secs: 12, push: .13, for: {rest: 1.5, sleep: 1.2, dig: .3, drink: .7}},
  {name: 'eye', of: 'eye', span: .078, lens: 21, iris: .8, round: [58, 94], up: [1, 14], secs: 8, push: .09, for: {rest: 1, sleep: .8}},
  {name: 'flank', of: 'flank', span: .25, lens: 27, iris: .6, round: [68, 112], up: [6, 24], secs: 10, push: .15, for: {rest: .8, sleep: 1.2}},
  {name: 'along', of: 'chest', span: .20, lens: 30, iris: .7, round: [150, 176], up: [9, 24], secs: 10, push: .12, for: {rest: .9, sleep: .4, graze: .3}},
  {name: 'paw', of: 'paw', span: .060, lens: 24, iris: .8, round: [30, 105], up: [6, 26], secs: 7, push: .08, for: {rest: .5}},
  {name: 'cricket', of: 'cricket', span: .066, lens: 23, iris: .8, round: [25, 100], up: [4, 20], secs: 7, for: {rest: .9, walk: .2, sleep: .3}},
  {name: 'low', of: 'body', span: .46, lens: 32, iris: .55, round: [0, 0], up: [0, 0], secs: 10, push: .08, place: 'sand', for: {rest: 1, dig: .8, drink: .5, graze: .4}},
  {name: 'coming', of: 'head', span: .30, lens: 36, iris: .55, round: [0, 0], up: [0, 0], secs: 10, place: 'sand', for: {walk: 2.6}},
  {name: 'hide', of: 'head', span: .40, lens: 42, iris: .4, round: [0, 0], up: [0, 0], secs: 9, place: 'hide', for: {rest: .5, walk: .7}},
  {name: 'den', of: 'head', span: .14, lens: 44, iris: .5, round: [0, 0], up: [0, 0], secs: 11, push: .06, place: 'hide', for: {rest: .3, sleep: 1.6, storm: 1.8, yawn: .05}},
  {name: 'door', of: 'chest', span: .46, lens: 32, iris: .4, round: [135, 178], up: [3, 14], secs: 11, push: .12, for: {sleep: 1.1, storm: 1}},
  {name: 'beside', of: 'body', span: .40, lens: 30, iris: .5, round: [55, 105], up: [4, 13], secs: 10, ride: true, for: {walk: 1.6}},
  {name: 'behind', of: 'chest', span: .37, lens: 36, iris: .5, round: [156, 174], up: [14, 27], secs: 9, ride: true, for: {walk: 1.1}},
  {name: 'above', of: 'body', span: .62, lens: 34, iris: 0, round: [60, 120], up: [52, 72], secs: 8, for: {walk: .5, dig: .4, rest: .15}},
  {name: 'stare', of: 'head', span: .125, lens: 27, iris: .7, round: [12, 62], up: [1, 13], secs: 6, for: {hunt: 1.3}},
  {name: 'duel', of: 'pair', span: .20, lens: 30, iris: .35, round: [66, 114], up: [3, 15], secs: 8, for: {hunt: 1.4}},
  {name: 'quarry', of: 'head', span: .30, lens: 56, iris: .35, round: [0, 0], up: [0, 0], secs: 7, place: 'quarry', for: {hunt: 1.5}},
  {name: 'shoulder', of: 'cricket', span: .16, lens: 36, iris: .3, round: [0, 0], up: [0, 0], secs: 7, ride: true, place: 'shoulder', for: {hunt: .8}},
  {name: 'strike', of: 'pair', span: .115, lens: 28, iris: .45, round: [46, 90], up: [2, 17], secs: 14, for: {}},
  {name: 'chew', of: 'head', span: .105, lens: 26, iris: .7, round: [15, 88], up: [1, 15], secs: 10, push: .10, for: {eat: 1}},
  {name: 'table', of: 'head', span: .17, lens: 30, iris: .55, round: [8, 58], up: [6, 26], secs: 11, push: .08, for: {graze: 2, drink: 1.5}},
  {name: 'bite', of: 'head', span: .105, lens: 26, iris: .7, round: [55, 100], up: [3, 18], secs: 8, for: {graze: 1.4, drink: 1.2}},
  // Before a mirror: the whole animal with its image if that can be had, and the beard from near.
  {name: 'rival', of: 'body', span: .56, lens: 33, iris: .25, round: [15, 105], up: [4, 19], secs: 12, push: .07, for: {display: 2.4}},
  {name: 'beard', of: 'head', span: .21, lens: 28, iris: .5, round: [12, 80], up: [1, 15], secs: 9, push: .08, for: {display: 1.5}},
  // From before it, where the arm next to the mirror can be seen going round.
  {name: 'wave', of: 'head', span: .30, lens: 30, iris: .4, round: [0, 62], up: [5, 30], secs: 12, push: .06, for: {display: 8}},
  // Its small habits, each from where it can be seen: into the open mouth, along the stretched leg, and on the side of the paw that is at work.
  {name: 'yawn', of: 'head', span: .155, lens: 27, iris: .5, round: [32, 78], up: [-2, 14], secs: 9, push: .07, for: {yawn: 1}},
  {name: 'yawn aside', of: 'head', span: .20, lens: 30, iris: .45, round: [12, 105], up: [0, 34], secs: 9, for: {yawn: .1}},
  {name: 'sneeze', of: 'head', span: .17, lens: 28, iris: .45, round: [38, 88], up: [2, 15], secs: 8, for: {sneeze: 1}},
  {name: 'sneeze aside', of: 'head', span: .25, lens: 30, iris: .4, round: [15, 110], up: [2, 36], secs: 8, for: {sneeze: .1}},
  {name: 'stretch', of: 'leg', span: .20, lens: 28, iris: .35, round: [92, 145], up: [17, 36], secs: 11, push: .07, for: {stretch: 1}},
  {name: 'stretch aside', of: 'leg', span: .27, lens: 30, iris: .3, round: [60, 165], up: [14, 52], secs: 11, for: {stretch: .1}},
  {name: 'scratch', of: 'leg', span: .22, lens: 28, iris: .35, round: [52, 108], up: [7, 24], secs: 11, push: .07, for: {scratch: 1}},
  {name: 'scratch aside', of: 'leg', span: .27, lens: 30, iris: .3, round: [30, 130], up: [8, 48], secs: 11, for: {scratch: .1}},
  {name: 'wipe', of: 'head', span: .17, lens: 27, iris: .4, round: [38, 84], up: [3, 18], secs: 9, push: .07, for: {wipe: 1}},
  {name: 'wipe aside', of: 'head', span: .22, lens: 30, iris: .35, round: [0, 100], up: [4, 42], secs: 9, for: {wipe: .1}},
  {name: 'digging', of: 'chest', span: .27, lens: 32, iris: .5, round: [25, 100], up: [4, 14], secs: 10, for: {dig: 2}},
];
export const SHOTS = KINDS.map(k => k.name);

/** Shortest a shot may be unless something forces it (s), and in a hunt. */
const LEAST = 5, LEAST_HUNT = 2.6;
/** So long of each storm the whole case is shown from across the room, with the sky in which lightning strikes (s). */
const SKY = 6;
/** A cut shows the subject from at least so much farther round (rad), or so many times larger or smaller. */
const ANGLE = THREE.MathUtils.degToRad(30), SIZE = 1.8;
/** A habit is over in seconds. So far into it (s) a cut to it is still worth while; and so long the picture stays on it afterwards. */
const WORTH: Record<Habit, number> = {yawn: 1.5, sneeze: .5, stretch: 2.6, scratch: 2.2, wipe: 1.8}, AFTER = 1.1;
const isHabit = (s: Scene): s is Habit => s in WORTH;
/** Within this of the line between hunter and prey a camera stands on it, and on neither side. */
const ON_LINE = THREE.MathUtils.degToRad(14);
/** A waving hand at its highest, from the shoulders: ahead, aside and up (m). */
const HAND = [0, .064, .012];
const UP = new THREE.Vector3(0, 1, 0);
const v = () => new THREE.Vector3();
const clamp = THREE.MathUtils.clamp;
const ease = (u: number) => {u = clamp(u, 0, 1); return u * u * (3 - 2 * u);};

interface Shot {
  kind: Kind;
  from: THREE.Vector3; to: THREE.Vector3;
  /** Where the camera stands from the subject, for one that goes along. */
  offset: THREE.Vector3;
  dir: THREE.Vector3; insect: Insect | null; score: number; paw: number;
  /** How far from the subject it began (m). */
  far: number;
  /** For a habit: what it is about, and where the paw works, both as they were then: it lies still meanwhile. */
  spot?: THREE.Vector3; works?: THREE.Vector3 | null;
}

/** Says from where the dragon is filmed, second by second. */
export class Director {
  /** The picture as it is now. */
  readonly shown: Shown = {position: v(), quaternion: new THREE.Quaternion(), fov: 33};
  /** How far away it is sharp (m, along the view), and how open the iris is (0: everything is sharp). */
  focus = 1; iris = 0;
  /** How dark the place is that is filmed: 0 the lit case, 1 inside the hide. */
  shade = 0;
  /** What time runs at, for slow motion. */
  pace = 1;
  shot: Shot | null = null;
  /** How long the present shot has been running (s). */
  t = 0;
  cuts = 0;
  /** The last cut was forced on it: the view was blocked, or the strike would not wait. */
  forced = false;
  /** Only still pictures: the visitor prefers no moves. */
  calm = false;
  /** Which side of the hunt the camera is on, seen from the hunter to its prey. */
  side = 0;
  private r: () => number;
  private body: Limb[] = [];
  /** The same with its beard, which is in a camera's way but hides nothing that matters. */
  private whole: Limb[] = []; private beard: Limb = {a: v(), b: v(), r: .031};
  private aim = v(); private aimSpeed = v(); private wish = v();
  private speed = v();
  private lead = 0; private leadSpeed = 0; private rise = 0;
  private facing = v();
  private unseen = 0; private stuck = 0; private wait = 0; private tries = 0;
  private slow = 0; private rest = 0;
  private recent: string[] = [];
  private aspect = 1.6;
  private habit: Doing | null = null;
  /** How long the habit that is filmed has been over (s). */
  private over = 0;
  /** How long the sky of this storm has been in the picture (s). */
  private sky = 0;

  constructor(private set: Set, seed = 20261226) {this.r = mulberry32(seed);}

  /** Begins a film; the first shot follows with the next step. */
  start() {this.shot = null; this.t = 0; this.pace = 1; this.slow = this.rest = 0; this.side = 0; this.recent = [];}

  /** One step, `dt` in the visitor's own seconds. True at a cut. */
  step(dt: number, aspect: number): boolean {
    this.aspect = aspect; this.t += dt; this.trace();
    const {rig} = this.set, act = this.set.act(), habit = this.habit = this.set.habit?.() ?? null, film = this.shot?.kind;
    // (Too late for the best of it: the film goes on with what it has.)
    const scene = habit && (film?.for[habit.what] || habit.t < WORTH[habit.what]) ? habit.what : sceneOf(act);
    if (this.facing.lengthSq() < .5) this.facing.copy(rig.headForward);
    this.facing.lerp(rig.headForward, 1 - Math.exp(-dt / .5)).normalize();
    this.time(dt, act);
    const {shot} = this;
    if (shot) this.run(shot, dt);
    if (!this.set.wild?.()) this.sky = 0; else if (film?.name === 'case') this.sky += dt;
    this.wait = Math.max(0, this.wait - dt);
    const why = !shot ? 'start' : this.wait > 0 ? '' : this.due(shot, act, scene);
    if (!why) return false;
    const next = this.choose(act, scene, why);
    // Nothing better to be had just now: it stays, and looks again in a moment.
    if (!next) {this.wait = why === 'blocked' ? .08 : .25; return false;}
    this.forced = why === 'blocked' || why === 'strike';
    this.begin(next, dt); return true;
  }

  /** Slower and slower towards the strike, and back to life while it chews. */
  private time(dt: number, act: string) {
    const tense = act === 'hunt:fix' || act === 'hunt:strike' || act === 'hunt:grip';
    // A chase in which it aims again and again is not slowed down every time, nor for long.
    this.slow = tense ? this.slow + dt : 0; this.rest = Math.max(0, this.rest - dt);
    if (tense && this.slow > (act === 'hunt:fix' ? 2.2 : 6)) this.rest = 3;
    const want = !tense || this.rest > 0 ? 1 : act === 'hunt:fix' ? .42 : act === 'hunt:strike' ? .20 : .5;
    this.pace += (want - this.pace) * (1 - Math.exp(-dt / (want < this.pace ? .10 : .45)));
    if (Math.abs(this.pace - 1) < .004) this.pace = 1;
  }

  /** The animal as so many rods, for what it hides and where no camera may stand. */
  private trace() {
    const {rig} = this.set, spine = rig.spinePoints(), {body} = this; let n = 0;
    const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {const l = body[n++] ??= {a: v(), b: v(), r}; l.a.copy(a); l.b.copy(b); l.r = r;};
    rod(rig.snout, spine[0], .015);
    for (let i = 0; i < 5; i++) rod(spine[i], spine[i + 1], [.020, .021, .024, .028, .024][i]);
    // It is a flat animal, nearly 10 cm across and 4 cm high: a rod along each flank as well.
    for (const s of [-1, 1]) for (let i = 2; i < 4; i++) {const l = N3.subVectors(spine[i], spine[i + 1]).setY(0).normalize(), x = -l.z * s * .024, z = l.x * s * .024; rod(P.copy(spine[i]).add(R.set(x, -.004, z)), Q.copy(spine[i + 1]).add(R), .020);}
    for (let i = 0; i < 10; i++) rod(i ? rig.tailPoint(i - 1) : spine[5], rig.tailPoint(i), .014 * (1 - i / 12));
    this.beard.a.copy(spine[0]).lerp(rig.snout, .15); this.beard.b.copy(spine[1]); this.beard.a.y -= .010; this.beard.b.y -= .010;
    const {bones, data} = rig.model, at = (k: number, out: THREE.Vector3) => {out.setFromMatrixPosition(bones[k].matrix); if (this.set.raised) out.add(this.set.raised); return out;};
    for (const {bones: b} of data.limbs) {at(b.upper, P); at(b.lower, Q); rod(P, Q, .013); at(b.hand, P); rod(Q, P, .010);}
    if (this.whole.length !== n + 1) this.whole = [...body, this.beard];
  }

  /** Why the present shot should end now, or nothing. */
  private due(shot: Shot, act: string, scene: Scene) {
    const {t} = this, {rig} = this.set, {name} = shot.kind, near = this.gap();
    // Nobody cuts away in the middle of the blow for a leg that passes before it, nor at the end of a yawn because it turns its head.
    if (this.unseen > (act === 'hunt:strike' || shot.spot ? 1.3 : .5) || this.stuck > .6) return 'blocked';
    if (name === 'quarry' && (!shot.insect || shot.insect.airborne || shot.insect.caught || near < .075)) return 'blocked';
    if ((name === 'cricket' || name === 'shoulder') && (!shot.insect || shot.insect.caught || shot.insect.airborne)) return 'blocked';
    if (name === 'coming' && this.shown.position.distanceTo(this.set.rig.snout) < .13) return 'blocked';
    // The strike takes a third of a second and is seen from the side, near, or it is not seen at all.
    const holds = name === 'strike';
    if (!holds && t > 1.2 && (act === 'hunt:fix' || act === 'hunt:approach' && near < .068 && t > 1.6)) return 'strike';
    if (holds && scene === 'hunt') return near > .22 && t > LEAST_HUNT || near > .11 && t > 7 ? 'over' : '';
    if (holds && scene === 'eat') return act !== 'hunt:grip' && t > LEAST && this.pace > .97 ? 'over' : '';
    // A small habit does not wait for the end of a shot; and once it is in the picture, that stays until it is over and a moment longer.
    if (isHabit(scene)) return shot.kind.for[scene] ? '' : t > 1.1 && (!shot.spot || this.over > .6) || this.habit!.t > -.2 ? 'habit' : '';
    if (shot.spot) return scene !== 'hunt' && scene !== 'walk' && (this.over < AFTER || t < 3) ? '' : t > 1.5 ? 'other' : '';
    // The first lightning is for the whole picture, whatever the animal is doing just then; only a hunt goes before it.
    if (this.set.wild?.() && this.sky < SKY && scene !== 'hunt' && scene !== 'eat') return name !== 'case' && t > 2.5 ? 'sky' : '';
    const least = scene === 'hunt' ? LEAST_HUNT : LEAST, fits = (shot.kind.for[scene] ?? 0) > 0;
    // It has turned its back on the lens, and with it the beard that this is about.
    if (scene === 'display' && t > 1.6 && this.facing.dot(P.subVectors(rig.snout, this.shown.position).setY(0).normalize()) > .12) return 'other';
    if (t < least) return '';
    if (!fits) return 'other';
    if ((name === 'eye' || name === 'portrait') && rig.inputs.jaw > .15) return 'other';
    // It has turned to face the lens, or away: no picture of an eye any more.
    if (name === 'eye' && Math.abs(this.facing.dot(P.subVectors(rig.snout, this.shown.position).normalize())) > .85) return 'other';
    return t > Math.min(14, shot.kind.secs) ? 'over' : '';
  }

  /** From the jaws to the prey (m). */
  private gap() {const prey = this.set.prey(); return prey && !prey.caught ? prey.pos.distanceTo(this.set.rig.mouth) : Infinity;}

  private choose(act: string, scene: Scene, why: string): Shot | null {
    const {r, recent} = this, now = this.shot;
    let kinds: Kind[];
    if (why === 'strike' || why === 'sky') kinds = KINDS.filter(k => k.name === (why === 'sky' ? 'case' : why));
    else {
      // In the order in which a draw by weight brings them out.
      kinds = KINDS.map(k => {
        let w = (k.for[scene] ?? 0) * (recent.includes(k.name) ? recent.at(-1) === k.name ? .04 : .3 : 1);
        // A film begins by showing where it is and who it is about.
        if (!now && scene !== 'display' && !isHabit(scene)) w = ['case', 'full', 'low'].includes(k.name) ? w + .5 : 0;
        // Basking with its mouth open it is a sight from a little way off, not from a hand's breadth.
        if ((k.name === 'eye' || k.name === 'portrait') && this.set.rig.inputs.jaw > .1) w = 0;
        // A waving arm is not in a picture of the head.
        if (k.name === 'beard' || k.name === 'wave') w *= +((k.name === 'wave') === !!this.set.glass?.()?.waves);
        if (this.calm && (k.ride || k.name === 'coming' || k.name === 'quarry')) w = 0;
        return {k, order: w > 0 ? isHabit(scene) ? -w : -Math.log(1 - r()) / w * +(k.name !== 'wave') : Infinity};
      }).filter(x => x.order < Infinity).sort((a, b) => a.order - b.order).map(x => x.k);
    }
    for (const kind of kinds) {
      let best: Shot | null = null;
      for (let i = 0; i < (kind.place === 'home' ? 1 : why === 'strike' || isHabit(scene) ? 28 : 14); i++) {
        const s = this.candidate(kind, i);
        if (s && (!best || s.score > best.score) && this.follows(s)) best = s;
      }
      if (best) return best;
    }
    // Nothing near can be had of a habit: then the film begins as ever.
    if (isHabit(scene) && why === 'start') {this.habit = null; return this.choose(act, sceneOf(act), why);}
    // Better the whole case than a picture of nothing.
    return why === 'start' || why === 'blocked' && ++this.tries > 4 ? this.candidate(KINDS[0], 0) : null;
  }

  /** One place for this kind of shot, if a camera can stand there and sees what it is about. */
  private candidate(kind: Kind, i: number): Shot | null {
    const {r, set, body} = this, {rig, sight, surface} = set, spine = rig.spinePoints();
    const shot: Shot = {kind, from: v(), to: v(), offset: v(), dir: v(), insect: null, score: 0, paw: i % 2, far: 0};
    if (kind.name === 'cricket') {
      for (const c of set.crickets()) if (!c.caught && !c.eaten && !c.airborne && (!shot.insect || r() < .5)) shot.insect = c;
      if (!shot.insect) return null;
    } else if (kind.of === 'pair' || kind.of === 'cricket' || kind.place === 'quarry') {
      shot.insect = set.prey();
      if (!shot.insect || shot.insect.caught && kind.name !== 'strike') return null;
    }
    if (this.habit && kind.for[this.habit.what]) {
      const works = this.habit.paw; shot.works = works?.clone() ?? null;
      shot.spot = works && kind.of === 'leg' ? v().copy(spine[4]).lerp(spine[2], this.habit.what === 'scratch' ? .55 : .1).lerp(works, this.habit.what === 'scratch' ? .5 : .45) : this.ahead(v().copy(spine[0]).lerp(rig.snout, .34));
    }
    const at = this.subject(shot, v()), from = shot.from;
    if (kind.name === 'paw' && at.distanceTo(spine[2]) > .09) return null;
    const t = this.lens(kind), half = t * Math.min(this.aspect, 1.5);
    // On a tall screen the whole animal may run a little out of the picture rather than be a small thing in it.
    let span = kind.span * (kind.span > .3 && this.aspect < .8 ? kind.name === 'rival' ? .66 : .8 : 1);
    if (shot.spot && this.aspect < .8) span *= kind.of === 'leg' ? .85 : .72;
    if (kind.name === 'duel') span = Math.max(.15, rig.snout.distanceTo(shot.insect!.pos) * 1.45 + .06);
    if (kind.name === 'duel' && span > .75) return null;
    let far = span / 2 / half;
    if (kind.place === 'home') {
      set.home(from, at);
    } else if (kind.place === 'quarry') {
      if (shot.insect!.airborne || this.gap() < .13 || this.gap() > .75) return null;
      this.quarry(shot.insect!, from);
    } else if (kind.place === 'shoulder') {
      const prey = shot.insect!.pos, line = v().subVectors(prey, spine[0]); if (line.length() < .12 || shot.insect!.airborne) return null;
      line.y = 0; line.normalize();
      from.copy(spine[0]).addScaledVector(line, -.070).addScaledVector(v().set(-line.z, 0, line.x), .034 * (shot.paw ? 1 : -1)); from.y = Math.max(spine[0].y + .050 + .010 * r(), surface.groundAt(from.x, from.z) + .02);
      far = from.distanceTo(prey);
    } else if (kind.place === 'hide') {
      const den = kind.name === 'den';
      from.set(HIDE.x + (r() - .5) * .17, 0, HIDE.z - .12 + r() * (den ? .24 : .13)); from.y = surface.groundAt(from.x, from.z) + .022 + r() * .065;
      // Out through the doorway, while it is before it; or close beside the sleeper's head, in there with it.
      far = from.distanceTo(at); if (den ? far < .062 || far > .20 || !surface.roofed(at.x, at.z) : far < .13 || far > .38 || at.z < from.z + .10) return null;
    } else if (kind.place === 'sand') {
      let a: number, d: number;
      if (kind.name === 'coming') {
        // Beside the way it is about to go, so that it comes up and passes by.
        const I = rig.inputs, end = set.way().at(-1); if (!end || Math.hypot(end[0] - I.x, end[1] - I.z) < .30) return null;
        const {x, z, dx, dz, left} = this.onward(.34 + r() * .34); if (left > .05) return null;
        const off = (i % 2 ? 1 : -1) * (.055 + .055 * r()); from.set(x - dz * off, 0, z + dx * off);
      } else {
        // Low down on the sand, wherever that lies from here.
        a = (r() - .5) * Math.PI * 1.2; d = far * (.9 + .5 * r());
        const f = Math.atan2(this.facing.x, this.facing.z) + a; from.set(at.x + Math.sin(f) * d, 0, at.z + Math.cos(f) * d);
      }
      if (Math.abs(from.x) > TANK.w / 2 || Math.abs(from.z) > TANK.d / 2) return null;
      const floor = surface.heightAt(from.x, from.z); if (floor > .125) return null;
      from.y = Math.max(floor, surface.groundAt(from.x, from.z)) + .014 + .020 * r(); far = from.distanceTo(at);
    } else {
      const ref = kind.of === 'pair' || kind.of === 'flank' || kind.of === 'body' || kind.of === 'chest' || kind.of === 'paw' || kind.of === 'leg' ? this.along(shot, v()) : kind.of === 'cricket' ? v().set(Math.cos(shot.insect!.heading), 0, -Math.sin(shot.insect!.heading)) : shot.spot ? v().set(Math.cos(rig.inputs.heading), 0, -Math.sin(rig.inputs.heading)) : this.facing;
      const round = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(...kind.round, r())) * (shot.works ? -this.habit!.side : i % 2 ? 1 : -1), up = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(...kind.up, r()));
      // (Prey lies on the hunter's own line: that is the reference for the two of them.)
      const flat = Math.atan2(ref.x, ref.z) + round;
      from.set(Math.sin(flat) * Math.cos(up), Math.sin(up), Math.cos(flat) * Math.cos(up)).multiplyScalar(far).add(at);
      from.y = Math.max(from.y, surface.groundAt(clamp(from.x, -TANK.w / 2, TANK.w / 2), clamp(from.z, -TANK.d / 2, TANK.d / 2)) + .013);
    }
    shot.far = from.distanceTo(at); shot.dir.subVectors(at, from).normalize(); shot.offset.subVectors(from, this.root(v()));
    // Where it creeps up to.
    shot.to.copy(from); if (kind.push && !this.calm) shot.to.addScaledVector(shot.dir, from.distanceTo(at) * kind.push);
    if (kind.place === 'home') {shot.score = 1; return shot;}
    const room = kind.place === 'quarry' ? .004 : kind.place === 'hide' ? .010 : kind.span < .08 ? .014 : .017;
    if (!kind.place && this.underfoot(from, .045)) return null;
    if (!sight.clear(from, room, this.whole) || kind.push && !this.calm && !sight.way(from, shot.to, room, this.whole)) return null;
    if (!this.visible(shot, from) || kind.push && !this.visible(shot, shot.to)) return null;
    // The hunter is about to be where its prey is now, and a little beyond.
    if (kind.of === 'pair') {const to = Q.copy(shot.insect!.pos).sub(spine[0]).multiplyScalar(1.15).add(spine[0]); if (new THREE.Line3(spine[0], to).closestPointToPoint(from, true, R).distanceTo(from) < .072) return null;}
    if (from.z > TANK.d / 2 && !kind.name.endsWith('aside')) {
      // From before the glass it must not show the case's lower rail and the table under it.
      const down = Math.asin(shot.dir.y) - Math.atan(this.height(kind) * t) - Math.atan(t);
      if (from.y + Math.tan(down) * (from.z - TANK.d / 2) / Math.max(.2, -shot.dir.z) < .06) return null;
    }
    if (!kind.ride && kind.of !== 'cricket' && kind.name !== 'coming' && sceneOf(set.act()) === 'walk') {
      // Nor does it walk behind something at once.
      const {x, z} = this.onward(.22); if (!sight.sees(from, Q.set(x, surface.heightAt(x, z) + .045, z))) return null;
    }
    // Towards the painted desert rather than out into the room; with the animal looking into the picture rather than away.
    shot.score = 1 + .25 * r() - 1.3 * Math.max(0, shot.dir.z + .05) - (from.z > TANK.d / 2 ? .5 : 0);
    if (kind.of === 'head' || kind.of === 'eye') shot.score -= .3 * Math.max(0, this.facing.dot(shot.dir));
    const glass = kind.for.display ? set.glass?.() : null;
    if (glass) {
      // Never from behind: the beard and the eye are what this is about.
      const away = this.facing.dot(v().copy(shot.dir).setY(0).normalize()); if (away > .02) return null;
      shot.score -= .6 * Math.max(0, away + .35);
      const to = v().set(glass.x, at.y, glass.z);
      // A wave is nothing without the hand; else its image is the better half of the picture.
      if (glass.waves) {if (sight.sees(from, this.raisedHand(to), this.whole)) shot.score += 1.6; else if (kind.name === 'wave') return null;}
      {
        const s = Math.sin(glass.yaw), c = Math.cos(glass.yaw), before = (from.x - glass.x) * s + (from.z - glass.z) * c, line = to.sub(from).setY(0).normalize(), flat = v().copy(shot.dir).setY(0).normalize();
        // (Its back is only a dark board.)
        const there = clamp((line.dot(flat) - Math.cos(Math.atan(t * this.aspect))) / .06 + .5, 0, 1); shot.score += there * (before > .06 ? glass.waves ? .3 : .9 : -1.6);
      }
    }
    if (kind.name === 'strike' || kind.name === 'duel') shot.score -= .5 * Math.abs(v().subVectors(shot.insect!.pos, rig.snout).setY(0).normalize().dot(shot.dir));
    return shot;
  }

  /** Where the hand is when it waves the arm next to the mirror: up beside its head. */
  private raisedHand(mirror: THREE.Vector3) {
    const spine = this.set.rig.spinePoints(), ahead = v().subVectors(spine[1], spine[3]).setY(0).normalize(), aside = v().set(-ahead.z, 0, ahead.x);
    if (aside.dot(v().subVectors(mirror, spine[1])) < 0) aside.negate();
    return v().copy(spine[1]).addScaledVector(ahead, HAND[0]).addScaledVector(aside, HAND[1]).addScaledVector(UP, HAND[2]);
  }

  /** Where it will be after so much of its way, which way it goes there, and how much of `left` the way did not have. */
  private onward(left: number) {
    const I = this.set.rig.inputs; let {x, z} = I, dx = Math.cos(I.heading), dz = -Math.sin(I.heading);
    for (const [px, pz] of this.set.way()) {const l = Math.hypot(px - x, pz - z); if (l < 1e-6) continue; dx = (px - x) / l; dz = (pz - z) / l; const go = Math.min(l, left); x += dx * go; z += dz * go; left -= go; if (left <= 0) break;}
    return {x, z, dx, dz, left};
  }

  /** Where this point of its head is once it looks straight ahead. For a yawn or a sneeze it turns that way first: the picture is made for that. */
  private ahead(p: THREE.Vector3) {
    const {inputs: {heading}} = this.set.rig, neck = this.set.rig.spinePoints()[1], far = Math.hypot(p.x - neck.x, p.z - neck.z);
    return p.set(neck.x + Math.cos(heading) * far, p.y, neck.z - Math.sin(heading) * far);
  }

  /** What has to be seen for the shot to be about it. */
  private visible(shot: Shot, from: THREE.Vector3) {
    const {rig, sight} = this.set, spine = rig.spinePoints(), {body} = this, {of, name} = shot.kind, prey = shot.insect;
    const eye = P.copy(spine[0]).lerp(rig.snout, .5).addScaledVector(UP, .006), trunk = body.slice(1);
    // The whole face, not half of it behind the edge of a stone.
    const head = () => sight.sees(from, eye, trunk) && sight.sees(from, Q.copy(rig.snout).addScaledVector(UP, .004));
    // The place where the paw works, not behind the trunk, nor a stone. (The leg itself passes before it in its own time.)
    // Nor does it matter that it looks elsewhere before it begins; its head and neck are on their way too.
    if (shot.works && !sight.sees(from, shot.works, body.slice(of === 'head' ? 2 : 0, 20))) return false;
    if (shot.spot && of === 'head' && this.habit && this.habit.t < .6) return sight.sees(from, shot.spot) && sight.sees(from, spine[1]);
    switch (of) {
      case 'case': return true;
      // (A foot that rakes goes up and down; the edge of a bowl must not hide the lower half of that.)
      case 'leg': return sight.sees(from, shot.spot!) && sight.sees(from, spine[3]) && (!shot.works || sight.sees(from, Q.copy(shot.works).setY(shot.works.y - .008)));
      case 'eye': case 'head': return head() && (of === 'eye' || name === 'quarry' || sight.sees(from, spine[1], []));
      case 'pair': return sight.sees(from, rig.mouth, trunk) && (name !== 'strike' || this.t > 0 && shot === this.shot || head()) && (prey!.caught || sight.sees(from, Q.copy(prey!.pos).setY(prey!.pos.y + .004), body));
      case 'cricket': return sight.sees(from, Q.copy(prey!.pos).setY(prey!.pos.y + .004), name === 'shoulder' ? [] : body);
      case 'flank': return sight.sees(from, spine[2]) && sight.sees(from, spine[3]) && sight.sees(from, spine[4]);
      case 'paw': return sight.sees(from, Q.copy(this.wish).setY(this.wish.y + .003), body.slice(0, 20));
      case 'chest': return sight.sees(from, spine[2]) && sight.sees(from, spine[0]) && (name !== 'digging' || head());
      default: return head() && sight.sees(from, spine[3]) && sight.sees(from, spine[5]);
    }
  }

  /** 0..1: how much is missing from the picture while it runs. An animal may pass behind something, or lift its head out of the picture, but not for long. */
  private missing(shot: Shot) {
    const {rig, sight} = this.set, spine = rig.spinePoints(), {of} = shot.kind, {position} = this.shown;
    if (of === 'case' || of === 'leg' || of === 'cricket' || of === 'paw' || shot.kind.name === 'quarry') return this.visible(shot, position) ? 0 : 1;
    if (shot.spot && this.habit && this.habit.t < .6) return this.visible(shot, position) ? 0 : 1;
    const eye = R.copy(spine[0]).lerp(rig.snout, .5).addScaledVector(UP, .006), t = this.lens(shot.kind), back = N.copy(this.shown.quaternion).invert();
    const inside = (p: THREE.Vector3) => {const q = Q.copy(p).sub(position).applyQuaternion(back); return q.z < -.01 && Math.abs(q.x) < -q.z * t * this.aspect * .96 && Math.abs(q.y) < -q.z * t * .96;};
    // Prey that has leapt out of the picture leaves half of the story in it.
    if (of === 'pair') return !this.visible(shot, position) ? 1 : shot.insect!.caught || inside(shot.insect!.pos) ? 0 : .6;
    if (inside(eye) && sight.sees(position, eye, this.body.slice(1))) return 0;
    // Along its back or flank the head is not what it is about; of the whole animal the head may leave the picture for a while.
    return of === 'eye' || ![spine[1], spine[3]].some(p => inside(p) && sight.sees(position, p)) ? 1 : of === 'head' ? .45 : of === 'body' ? .15 : 0;
  }

  /** Does it follow well on what is shown now? */
  private follows(next: Shot) {
    const line = this.line();
    if (line && next.kind.name !== 'cricket') {const side = this.sideOf(next.from, line); if (side && this.side && side !== this.side) return false;}
    const now = this.shot;
    if (!now) return true;
    if ((['cricket', 'case', 'paw'] as Subject[]).some(of => (now.kind.of === of) !== (next.kind.of === of))) return true;
    // Both measured at the same point, whatever each of them is about.
    const mid = this.set.rig.spinePoints()[1], was = v().subVectors(this.shown.position, mid), will = v().subVectors(next.from, mid);
    const ratio = was.length() * this.lens(now.kind) / (will.length() * this.lens(next.kind));
    return Math.max(ratio, 1 / ratio) >= SIZE || was.angleTo(will) >= ANGLE;
  }

  /** From the hunter to its prey, while there is a hunt. */
  private line() {
    const prey = this.set.prey(); if (!prey || prey.eaten) return null;
    const at = this.set.rig.spinePoints()[1], to = prey.caught ? this.set.rig.snout : prey.pos, dx = to.x - at.x, dz = to.z - at.z, l = Math.hypot(dx, dz);
    return l > .01 ? {x: at.x, z: at.z, dx: dx / l, dz: dz / l} : null;
  }
  private sideOf(p: THREE.Vector3, l: {x: number; z: number; dx: number; dz: number}) {
    const px = p.x - l.x, pz = p.z - l.z, s = (l.dx * pz - l.dz * px) / Math.max(1e-6, Math.hypot(px, pz));
    return Math.abs(s) < Math.sin(ON_LINE) ? 0 : Math.sign(s);
  }

  private begin(next: Shot, dt: number) {
    this.shot = next; this.t = 0; this.cuts++; this.unseen = this.stuck = this.tries = 0; this.speed.set(0, 0, 0); this.aimSpeed.set(0, 0, 0); this.leadSpeed = 0;
    this.recent.push(next.kind.name); if (this.recent.length > 4) this.recent.shift();
    this.shown.position.copy(next.from); this.shown.fov = THREE.MathUtils.radToDeg(2 * Math.atan(this.lens(next.kind)));
    this.iris = next.kind.iris;
    this.subject(next, this.aim); this.lead = this.leading(next); this.focus = 0;
    this.frame(next, dt, true);
  }

  /** Half the picture's height at a metre: on a tall screen the lens is wider, so that the camera need not stand outside. */
  private lens(kind: Kind) {return kind.place === 'home' ? Math.tan(THREE.MathUtils.degToRad(33 / 2)) : Math.min(1.1, Math.tan(THREE.MathUtils.degToRad(kind.lens / 2)) / Math.sqrt(Math.min(this.aspect, 2.2) / 1.6));}

  /** What the shot is about, now. */
  private subject(shot: Shot, out: THREE.Vector3) {
    const {rig} = this.set, spine = rig.spinePoints(), {of} = shot.kind;
    switch (of) {
      case 'eye': return out.copy(spine[0]).lerp(rig.snout, .42).addScaledVector(UP, .004);
      case 'head':
        out.copy(spine[0]).lerp(rig.snout, shot.kind.name === 'quarry' ? .6 : .34);
        if (shot.spot && this.habit && shot.kind.for[this.habit.what]) out.lerpVectors(shot.spot, out, ease((this.habit.t - .3) / .8));
        // The raised forepaw beside it is the other half of the picture.
        return shot.works ? out.lerp(shot.works, .3) : out;
      case 'chest': return out.copy(spine[1]).lerp(spine[2], .5);
      case 'leg': return out.copy(shot.spot!);
      case 'flank': return out.copy(spine[2]).lerp(spine[4], .45);
      case 'body': return out.copy(spine[2]).lerp(spine[4], .5);
      case 'paw': {const paws = rig.pawPlaces, a = spine[2]; const near = [...paws].sort((p, q) => p.distanceTo(a) - q.distanceTo(a)); return this.wish.copy(out.copy(near[shot.paw]).setY(near[shot.paw].y + .006)), out;}
      case 'cricket': return out.copy(shot.insect!.pos).setY(shot.insect!.pos.y + .005);
      case 'pair': return shot.insect!.caught ? out.copy(rig.mouth).lerp(spine[0], .35) : out.copy(rig.mouth).lerp(spine[0], .25).lerp(shot.insect!.pos, .42);
      default: this.set.home(R, out); return out;
    }
  }
  /** The animal's own direction for this shot: along its trunk, or from the hunter to its prey. */
  private along(shot: Shot, out: THREE.Vector3) {
    const spine = this.set.rig.spinePoints();
    if (shot.kind.of === 'pair') out.subVectors(shot.insect!.caught ? this.set.rig.snout : shot.insect!.pos, spine[1]); else out.subVectors(spine[2], spine[5]);
    return out.setY(0).normalize();
  }
  private root(out: THREE.Vector3) {return out.copy(this.set.rig.spinePoints()[3]);}
  private quarry(c: Insect, out: THREE.Vector3) {
    const to = P.subVectors(this.set.rig.snout, c.pos).setY(0).normalize();
    out.copy(c.pos).addScaledVector(to, .012); out.y = Math.max(c.pos.y + .008, this.set.surface.heightAt(out.x, out.z) + .008); return out;
  }

  /** -1..1: how much the subject looks to the left or right of the picture, where it is given room. */
  private leading(shot: Shot) {
    const {of} = shot.kind; if (of === 'case' || of === 'leg' || of === 'pair' || of === 'paw' || of === 'cricket' || shot.kind.name === 'quarry') return 0;
    const right = P.crossVectors(Q.subVectors(this.aim, this.shown.position), UP).normalize(), to = of === 'body' || of === 'chest' ? this.along(shot, Q) : this.facing;
    return clamp(to.dot(right) * 1.4, -1, 1) * (of === 'flank' || shot.spot ? .5 : 1);
  }

  /** How far below the middle of the picture the subject is (-1..1, up is positive). A tall picture shows what is above it: rather the desert than more sand. */
  private height(kind: Kind) {
    return kind.of === 'case' ? 0 : (kind.name === 'coming' ? .05 : kind.of === 'head' || kind.of === 'eye' ? .10 : kind.of === 'body' ? -.06 : 0) - (kind.of === 'paw' ? 0 : (kind.place === 'sand' ? .14 : WORTH[kind.name.split(' ')[0] as Habit] ? .20 : .34) * clamp((1 - this.aspect) / .5, 0, 1));
  }

  private run(shot: Shot, dt: number) {
    const {kind} = shot, {position} = this.shown, {sight} = this.set, room = .008; this.over = this.habit && kind.for[this.habit.what] ? 0 : this.over + dt;
    if (kind.place === 'home') {
      this.set.home(shot.from, P); if (!this.calm) shot.to.copy(shot.from).addScaledVector(Q.subVectors(P, shot.from), kind.push!); else shot.to.copy(shot.from);
      position.lerpVectors(shot.from, shot.to, ease(this.t / (kind.secs + 1)));
    } else if (kind.place === 'quarry') {
      if (shot.insect && !shot.insect.airborne) {const to = this.quarry(shot.insect, R); this.follow(position, to, .22, dt);}
    } else if (kind.ride && this.stuck === 0) {
      const at = this.root(v()), to = R;
      if (kind.place === 'shoulder') {
        // It looks past the animal's head at what it is after, and swings round behind it.
        const line = Q.subVectors(shot.insect!.pos, this.set.rig.spinePoints()[0]).setY(0).normalize(), side = shot.paw ? 1 : -1;
        to.copy(this.set.rig.spinePoints()[0]).addScaledVector(line, -.070).addScaledVector(P.set(-line.z, 0, line.x), .034 * side); to.y = Math.max(shot.from.y, this.set.rig.spinePoints()[0].y + .050);
      } else to.copy(at).add(shot.offset);
      to.y = Math.max(to.y, this.set.surface.groundAt(clamp(to.x, -TANK.w / 2, TANK.w / 2), clamp(to.z, -TANK.d / 2, TANK.d / 2)) + .016);
      const was = P.copy(position).clone(); this.follow(position, to, .55, dt);
      if (!sight.clear(position, room, this.whole)) {position.copy(was); this.speed.set(0, 0, 0); this.stuck = 1e-6;}
    } else if (kind.push && !this.calm) position.lerpVectors(shot.from, shot.to, ease(this.t / (kind.secs + 1)));
    if (this.stuck > 0) this.stuck += dt;
    // The animal comes too near, or walks out of what can be seen from here.
    if (kind.of !== 'case' && (!sight.clear(position, kind.place === 'quarry' ? .003 : kind.place ? .006 : .010, kind.place ? this.body : this.whole) || !kind.place && this.underfoot(position, .034) || !kind.ride && !kind.place && position.distanceTo(this.subject(shot, R)) < .6 * shot.far)) this.stuck += dt * 4 + .1;
    const missing = this.missing(shot); this.unseen = missing ? this.unseen + dt * missing : 0;
    const l = this.line(); if (l && kind.name !== 'cricket') this.side = this.sideOf(position, l) || this.side; else if (!l) this.side = 0;
    this.frame(shot, dt, false);
  }
  /** One of its paws is about to step on the camera. */
  private underfoot(p: THREE.Vector3, near: number) {return this.set.rig.pawPlaces.some(q => q.distanceTo(p) < near);}
  private follow(p: THREE.Vector3, to: THREE.Vector3, time: number, dt: number) {for (const k of ['x', 'y', 'z'] as const) [p[k], this.speed[k]] = glide(p[k], this.speed[k], to[k], time, dt);}

  /** Turns the camera: the subject a little off the middle, with room before it, and no notice taken of small stirrings. */
  private frame(shot: Shot, dt: number, cut: boolean) {
    const {aim, aimSpeed, shown} = this, {kind} = shot, want = this.subject(shot, v()), far = shown.position.distanceTo(want), t = this.lens(kind);
    if (!cut && !this.calm) {
      const seen = far * t * Math.min(1.5, this.aspect), slack = seen * (kind.of === 'pair' ? .10 : kind.of === 'case' ? 0 : .12), off = P.subVectors(want, aim), d = off.length();
      const goal = d > slack ? Q.copy(want).addScaledVector(off, -slack / d) : Q.copy(aim), time = kind.name === 'strike' ? .22 : kind.span < .15 ? .42 : .55;
      for (const k of ['x', 'y', 'z'] as const) [aim[k], aimSpeed[k]] = glide(aim[k], aimSpeed[k], goal[k], time, dt);
      [this.lead, this.leadSpeed] = glide(this.lead, this.leadSpeed, this.leading(shot), 1.6, dt);
    }
    const wide = this.aspect > 1 ? .30 : .16, x = -this.lead * wide, y = this.height(kind);
    P.subVectors(aim, shown.position); const yaw = Math.atan2(-P.x, -P.z) + Math.atan(x * t * this.aspect), pitch = Math.atan2(P.y, Math.hypot(P.x, P.z)) - Math.atan(y * t);
    shown.quaternion.setFromEuler(E.set(pitch, yaw, 0));
    if (this.calm && !cut && kind.of !== 'case') {
      // A still camera loses an animal that walks off.
      Q.copy(want).sub(shown.position).applyQuaternion(N.copy(shown.quaternion).invert());
      if (Q.z > -.001 || Math.abs(Q.x / -Q.z) > t * this.aspect * .72 || Math.abs(Q.y / -Q.z) > t * .72) this.stuck += dt * .8;
    }
    const under = kind.of !== 'case' && this.set.surface.roofed(want.x, want.z) ? 1 : 0; this.shade = cut ? under : this.shade + (under - this.shade) * (1 - Math.exp(-dt / .8));
    // Sharp on the eye, or on what the shot is about.
    const {rig} = this.set, sharp = kind.of === 'head' || kind.of === 'body' || kind.name === 'digging' ? P.copy(rig.spinePoints()[0]).lerp(rig.snout, .45) : kind.of === 'pair' ? P.copy(rig.mouth) : kind.of === 'chest' ? P.copy(rig.spinePoints()[1]) : P.copy(want);
    const depth = Math.max(.02, sharp.sub(shown.position).dot(Q.set(0, 0, -1).applyQuaternion(shown.quaternion)));
    this.focus = cut || !this.focus ? depth : 1 / (1 / this.focus + (1 / depth - 1 / this.focus) * (1 - Math.exp(-dt / .12)));
  }
}
const P = v(), Q = v(), R = v(), N3 = v(), E = new THREE.Euler(0, 0, 0, 'YXZ'), N = new THREE.Quaternion();
