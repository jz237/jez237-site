import * as THREE from 'three';
import type {LizardRig} from './LizardRig';
import type {Nav} from './Nav';
import type {Surface} from './Surface';
import {SurfaceKind} from './Surface';
import type {Insects} from './Insects';
import {NATURE, type Prey} from './Prey';
import type {Dish} from './Dish';
import {POOL, poolDistance, WATER_LEVEL, CAVE} from './Ground';
import {TANK} from './Case';
import {FRONT, SIDE, HIDE, LEDGE, GREENS, GREENS_OPEN, WATER, WATER_OPEN, HOME, MOVED, atHide} from './Layout';
import {touchesPrey} from './PreyContact';
import {DragonNeeds} from './DragonNeeds';
import {RestTransition} from './RestTransition';
import {PreyObservation} from './PreyObservation';
import {Habits} from './Habits';
import type {Attention} from './Attention';
import type {StormFear} from './StormFear';
import type {Rival} from './Rival';

/**
 * Behaviour for the bearded dragon. Lizards move in short bursts and freeze,
 * flick the head in quick saccades, bask with the chest raised (sometimes with
 * the mouth open to shed heat), drink by lapping, stalk and lunge at prey,
 * signal with head bobs and slow arm waves, and sleep flat at night.
 * Timings are illustrative, not measured ethology.
 */
type Mode = 'bask' | 'idle' | 'travel' | 'drink' | 'hunt' | 'sleep' | 'display' | 'startle' | 'petted' | 'soak' | 'shelter' | 'graze' | 'sip' | 'dig' | 'hand' | 'held' | 'water' | 'rub';
/** Facing straight out of the cave mouth (towards the glass). */
/** Half the thickness of the tip of its tongue, pressed on something (m). */
const TIP = .0011;
/** How high the back is of what the tongue brings in (m). */
const backOf = (kind: string) => kind === 'cricket' ? .0054 : .0148;
const FACE_OUT = -Math.PI / 2;
/** Where the chest rests in the hide: nose just short of the back wall, hips
 * inside the mouth and the tail trailing out over the sand. */
export const DEN = {x: HIDE.x + .01, z: HIDE.z + .03};
/** Open sand in front of the hide, where it lines up to go in. */
export const DEN_GATE = {x: DEN.x, z: HIDE.z + .28};
/** Open sand to which it backs out of the corner between the dish, the ledge and the end pane. */
const DISH_OUT = {x: GREENS.x + .34 * GREENS_OPEN, z: GREENS.z + .06};
/** Farther than `by` from the dish of greens on its open side, or from the water on its own. */
const offGreens = (x: number, by: number) => GREENS_OPEN > 0 ? x > GREENS.x + by : x < GREENS.x - by;
const offWater = (x: number, by: number) => WATER_OPEN < 0 ? x < WATER.x - by : x > WATER.x + by;
/** The sand between the two dishes, `greens` and `water` from their middles. */
const between = (greens: number, water: number) => GREENS_OPEN > 0 ? {x0: GREENS.x + greens, x1: WATER.x - water} : {x0: WATER.x + water, x1: GREENS.x - greens};

const rnd = () => Math.random();
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const damp = (cur: number, target: number, rate: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const smoothstep01 = (t: number) => {t = clamp(t, 0, 1); return t * t * (3 - 2 * t);};

interface Pose {clearance: number; chestLift: number; headPitch: number; lid: number; breath: number}

/** Places on the open sand where, whichever way it faces, both forepaws and a hind
 * foot have room to dig (measured on the real tank). x, z. */
const DIGS: readonly (readonly [number, number])[] =
  [-.50, -.35, -.20, -.05, .10, .25, .40, .55].flatMap(x => [.15, .24, .33, .42].map(z => [x, z] as const))
    .filter(([x, z]) => !MOVED || [WATER, GREENS].every(d => Math.hypot(x - d.x, z - d.z) > .30));
/** Places on the sand where a half-turn was measured to keep the tail over 75%
 * straight: the direction it faces before it, the ground, and the way round (0: either). */
const ABOUT = [
  {facing: 1, x0: -.50, x1: .80, z0: .38, z1: .50, side: -1},
  {facing: 1, x0: -.50, x1: .80, z0: .23, z1: .38, side: 0},
  {facing: 1, x0: -.70, x1: .80, z0: .08, z1: .23, side: 1},
  {facing: -1, x0: -.70, x1: .58, z0: .38, z1: .50, side: 1},
  {facing: -1, x0: -.70, x1: .58, z0: .23, z1: .38, side: 0},
  {facing: -1, x0: -.70, x1: .58, z0: .08, z1: .23, side: -1},
];
// A dish that stands farther in takes some of that room away.
if (MOVED) for (const p of ABOUT) {p.x0 += Math.max(0, Math.min(WATER.x, GREENS.x) - HOME.greens.x); p.x1 -= Math.max(0, HOME.water.x - Math.max(WATER.x, GREENS.x));}

/** Scratch point further along a route; the steering aim keeps its own. */
const AHEAD: [number, number] = [0, 0];

export class LizardBrain {
  readonly needs=new DragonNeeds();
  readonly restTransition=new RestTransition();
  readonly observation=new PreyObservation();
  private preyVisible=true;
  private huntDeparture=false;
  private sightT=0;
  mode: Mode = 'bask';
  status = 'Basking under the lamp';
  private t = 0;
  private modeT = 0;
  private path: [number, number][] = [];
  private pathI = 0;
  private burstLeft = 0;
  private pauseT = 0;
  private cruise = 0.1;
  private speed = 0;
  private turn = 0;
  after: Mode = 'idle';
  private lookT = 0;
  readonly lookPoint = new THREE.Vector3();
  looking = false;
  private pose: Pose = {clearance: 0.1, chestLift: 2.3, headPitch: 0.45, lid: 1, breath: 1};
  poseGoal: Pose = {clearance: 0.1, chestLift: 2.3, headPitch: 0.45, lid: 1, breath: 1};
  private faceHeading: number | null = null;
  private prey: Prey | null = null;
  private huntPhase: 'notice' | 'approach' | 'fix' | 'strike' | 'grip' | 'chew' | 'swallow' | 'lick' | 'shove' = 'notice';
  private bites = 0;
  private biteT = 0;
  private preySide = 1;
  /** The side of the mouth its head is shown at: where it lay when it was caught, until it is swallowed. (`preySide` is only drawn when the jaws have shut, and would let it leap across.) */
  private shownSide = 1;
  private phaseT = 0;
  private captureWith: 'mouth' | 'tongue' | null = null;
  /** This time it shoves it with its snout, and how often it has done so. */
  private shoving = false;
  private shoves = 0;
  private watchFor = 0;
  /** Where its jaws met on something big, which is then drawn up to them. */
  private seized = {pos: new THREE.Vector3(), shown: new THREE.Vector3(), turn: new THREE.Quaternion()};
  /** How long ago the tongue handed it to the jaws. */
  private letGo = Infinity;
  /** How far from where it would end by itself the tongue has to be to lie on its prey. */
  private tongueGrip = new THREE.Vector3();
  private strikeScale=1;
  private lapCount = 0;
  private drinkPitch = -0.55;
  private huntGoal: [number, number] | null = null;
  private huntPrey: [number, number] | null = null;
  private huntReplanT=0;
  private huntElapsed=0;
  private huntDistance=0;
  private huntNoProgress=0;
  private huntProgressAt=new THREE.Vector3();
  private lastPreyPosition=new THREE.Vector3();
  private preyHiddenT=0;
  private standTries = 0;
  private misses = 0;
  private gapeT = 0;
  private gape = 0;
  /** Tongue strokes while drinking: progress through one, its length and depth, and a pause to swallow. */
  private lap = {phase: 0, period: .56, reach: 1, left: 7, pause: 0};
  private chew = {rate: 13, time: 3.2};
  private chewNod = 0;
  /** What it is showing off for: a rival in the mirror, or the visitor. */
  displayKind: 'rival' | 'wave' | 'warn' = 'rival';
  /** Its own image in a mirror, taken for another dragon (see Rival). */
  rival: Rival | null = null;
  private boredom = 0;
  private goal: [number, number] | null = null;
  private replans = 0;
  /** The map its route was planned on (see Nav.changes). */
  private mapOf = 0;
  private replanOrigin=new THREE.Vector2();
  private blockedT = 0;
  private stallT = 0;
  private travelNoProgress=0;
  /** Has it gone back a few steps on this trip to get round a stall? */
  private steppedBack=false;
  private travelProgressAt=new THREE.Vector3();
  /** Time spent walking into something the body is pushed back off (the glass, a tall stone). */
  private pushedT = 0;
  private retreatLeft = 0;
  private retreatT = 0;
  private retreatSign = -1;
  private retreatReversed=false;
  private retreatSide=0;
  private pivotRecovery:{direction:number;remaining:number;time:number;depart?:number}|null=null;
  private climbBacking=false;
  /** Sideways pace asked for, to its right (m/s). */
  lateralRequest=0;
  /** How far it still means to turn (rad), and whether the tail is on its way over. */
  private turnAhead=0;
  private tailCrossing=false;
  /** Where on a climb it last lost its footing, and how often there. */
  private snag={x:9,z:9,n:0,down:false};
  /** The side (+1 = right) the tail was laid on in a turn by the glass, until the hips are round. */
  private tailSide=0;
  /** The lift of the tail to its new side: once begun it is seen through, and
   * the tail is laid down there. */
  private flick:{side:number;time:number;across:boolean;down:boolean}|null=null;
  /** The flank it chose to lay the tail on while backing out of the hide, and
   * for how long (s) it has been bound the other way since. */
  private exitSide=0;
  private exitDoubt=0;
  /** Smoothed rate at which the body has really been turning (rad/s). */
  private turned=0;
  private headingWas=0;
  private lateralSpeed=0;
  private turnStallT = 0;
  private caveApproach = false;
  private caveEntering = false;
  private caveExit = 0;
  private bowlExit: {x:number;z:number;heading:number;time:number;side?:number;unload?:boolean}|null=null;
  private foodExit=false;
  /** Open sand it walks on to first, because its tail could not follow it round here. */
  private turnPlace:[number,number]|null=null;
  /** The way round chosen for a half-turn, and the heading it was chosen for. */
  private about:{side:number;heading:number;until:number}|null=null;
  private aboutAgain=0;
  /** This bout is a brisk straight dash, ending in a long, high-headed stop. */
  private dash=0;
  /** How long (s) the tail still needs to swing in behind after a half-turn. */
  private trailT=0;
  /** Scratching out a place to rest: the side at work, bouts left, and what comes next. */
  private dig={phase:'scoop' as 'scoop'|'kick'|'look'|'settle',side:1 as -1|1,bouts:0,wait:0,refused:0,started:false,strokes:0};
  private digFrom=new THREE.Vector2();
  private lastDig=-150;
  /** Each stroke of a digging paw, for the sand it throws. */
  private throwing:{at:THREE.Vector3;spot:THREE.Vector3;dir:THREE.Vector3;strength:number;count:number;left:number;reach:number;share:number}|null=null;
  /** Where plants are rooted: it does not lie down on them. */
  plants:readonly {x:number;z:number;r:number}[]=[];
  onDig?:(at:THREE.Vector3,dir:THREE.Vector3,strength:number,count:number)=>void;
  private lookout=0;
  /** Closest it has come to the end of the current route, and how long since it got closer. */
  private nearPath: [number, number][] | null = null;
  private nearBest = Infinity;
  private nearT = 0;
  private stallRef = new THREE.Vector2();
  private stallHeading = 0;
  private leadT = 0;
  private lickT = 0;
  private tmp2: [number, number] = [0, 0];
  private ignorePrey = new WeakMap<Prey, number>();
  /** How often each has got away. */
  private escapes = new WeakMap<Prey, number>();
  /** When it next compares the crickets it can see, and when it last changed its mind. */
  private preyT = 0;
  private switchedAt = -10;
  /** For a moment only the head turns to another cricket; the feet carry on. */
  private regardT = 0;
  private huntReassessUntil=0;
  /** Where it was when it last got somewhere in this chase, for how long it has
   * been going to and fro there since, and how often it has tried another side. */
  private huntPlace=new THREE.Vector2();
  private huntIdleT=0;
  private huntGap=0;
  private leftPrey: Prey | null = null;
  private huntNearT=0;
  private huntSides=0;
  /** The shortest way to this prey so far (m): if it gets much longer again, the prey has got away. */
  private huntWay=Infinity;
  /** Stepping back from prey that has got in under its chin. */
  private backT=0;
  /** Running for the cave: no stops to look around on the way. */
  private hurry = false;
  private clearT = 0;
  /** The dish of greens, and grazing from it. */
  dish: Dish | null = null;
  private grazePhase: 'face' | 'step' | 'reach' | 'chew' | 'swallow' = 'face';
  private grazeBites = 0;
  private grazeT = 0;
  private grazeMisses = 0;
  private morsel: ReturnType<Dish['choose']> = null;
  /** A piece it could not get hold of just now. */
  private missed: THREE.Vector3 | null = null;
  /** Where the neck is held to bring the mouth to the leaf, and how far it stretches. */
  private grazeAim = {yaw: 0, pitch: 0, stretch: 0};
  /** Bound for the greens until it has eaten, whatever comes between: whether
   * someone just served them, whether it has looked at them, and trips made. */
  private meal: {served: boolean; seen: boolean; trips: number; from?: THREE.Vector2} | null = null;
  /** The current strike is a tongue flick (small prey within reach) rather than a lunge. */
  private tongueStrike = false;
  private onTongue = false;
  /** How long the current cricket has been held in the jaws. */
  private caughtT = 0;
  /** Leaf tips that hold droplets after rain or misting, and how wet the leaves are (0..1). */
  leafTips: THREE.Vector3[] = [];
  leavesWet = 0;
  private sipTip = new THREE.Vector3();
  private sipPitch = 0;
  private lastSip = -60;
  private lastMist = -60;
  private snoutLickT = 0;
  /** What it does with water a visitor has brought, step by step, while its mode is 'water' (see Bathing and Showered). */
  water: {step(dt: number): {speed: number; turn: number}; /** Lying or standing still, not about to move. */ readonly still: boolean; /** Stroked meanwhile. */ stroke?(): void} | null = null;
  /** Each lick at a wet leaf. */
  onSip?: (p: THREE.Vector3) => void;
  /** The visitor's hand in the case (see HandManners): in the modes 'hand' and 'held' it says what to do next, or null when that is over. */
  guide: {act(dt: number): {speed: number; turn: number} | null; stroke?(): void; readonly aboard?: boolean} | null = null;
  /** Rubbing its loosening skin on a stone, step by step, in the mode 'rub' (see Rubbing). */
  rubbing: {act(dt: number): {speed: number; turn: number} | null} | null = null;
  /** What it is doing, in one word; a hunt with its stage: 'bask', 'travel', 'hunt:strike' … */
  get act(): string {return this.mode === 'hunt' ? 'hunt:' + this.huntPhase : this.mode;}
  /** How far it trusts the visitor, 0 wary .. 1 trusting (see Trust); .5 where nobody is about. */
  trust = .5;
  night = false;
  raining = false;
  heat = 1;
  storm = 0;
  /** What the surroundings would warm or cool the body to (0 cold .. 1 hot); set from the lamp, shade and rain. */
  envTemp = 0.5;
  /** 0..1 how strongly the basking lamp falls on it. */
  lampOnIt = 0;
  /** Body temperature, 0 cold .. 1 hot: it follows envTemp over tens of seconds. */
  bodyTemp = 0.55;
  /** 0..1 alarm (storms, lightning, sudden movement); fades over about twenty seconds. */
  stress = 0;
  cameraPos = new THREE.Vector3();
  /** The visitor as it sees them, while somebody is about. */
  guest: Attention | null = null;
  /** What a thunderstorm does to it, while there is one. */
  dread: StormFear | null = null;
  /** How fast it goes in under the arch (m/s). */
  private inward = .06;
  /** What it does while it does nothing. */
  readonly habits = new Habits(this);
  private baskSpot: [number, number, number] = [LEDGE.x + .06, LEDGE.z + .085, 0];
  private sleepSpot: [number, number, number] = [HIDE.x, DEN.z, Math.PI / 2];
  onLap?: (p: THREE.Vector3) => void;
  /** The jaws close on a cricket; `soft` (0..1) is how far it has been chewed already, `wet` that it never had a shell. */
  onCrunch?: (p: THREE.Vector3, strength: number, soft?: number, wet?: boolean) => void;
  /** It has finished a meal of greens somebody had just put out. (Prey: see Insects.onEaten.) */
  onGrazed?: () => void;
  /** A low hiss through the open mouth. */
  onHiss?: (p: THREE.Vector3, strength: number) => void;
  /** Each time its jaws close on leaves. */
  onMunch?: (p: THREE.Vector3, strength: number) => void;

  constructor(readonly rig: LizardRig, readonly nav: Nav, readonly surface: Surface, readonly insects: Insects) {
    // Highest comfortable stretch of the sandstone ledge under the basking lamp: the whole
    // body (head to hips, both flanks) must lie on wood, level and without a
    // crack under it, so it lies along the sandstone ledge rather than hanging off its edge.
    let best = -Infinity;
    for (let x = LEDGE.x - 0.06; x <= LEDGE.x + 0.07; x += 0.005) for (let z = LEDGE.z + 0.02; z <= LEDGE.z + 0.07; z += 0.005) {
      if (surface.kindAt(x, z) !== SurfaceKind.Rock || !nav.reachable(x, z)) continue;
      for (let h = Math.PI - 0.32; h <= Math.PI - 0.12; h += 0.10) {
        const fx = Math.cos(h), fz = -Math.sin(h);
        let lo = Infinity, hi = -Infinity, sum = 0, n = 0, dip = 0, ok = true;
        for (const sd of [-0.01, 0, 0.01]) {
          let y0 = NaN, y1 = NaN;
          for (let a = -0.065; a <= 0.076 && ok; a += 0.01) {
            const sx = x + fx * a - fz * sd, sz = z + fz * a + fx * sd;
            if (surface.kindAt(sx, sz) !== SurfaceKind.Rock) {ok = false; break;}
            const y = surface.heightAt(sx, sz);
            lo = Math.min(lo, y); hi = Math.max(hi, y); sum += y; n++;
            // a crack: a sample well below the line through its neighbours
            if (!Number.isNaN(y0)) dip = Math.max(dip, (y0 + y) / 2 - y1);
            y0 = y1; y1 = y;
          }
          if (!ok) break;
        }
        if (!ok || dip > 0.005 || hi - lo > 0.03) continue;
        const score = sum / n - (hi - lo) * 3 - dip * 4 - Math.abs(x - LEDGE.x + 0.005) * 0.4;
        if (score > best) {best = score; this.baskSpot = [x, z, h];}
      }
    }
    // Sleeps tucked in among the cool hide at the back left, on reachable ground.
    const sleep = nav.nearestWalkable(this.sleepSpot[0], this.sleepSpot[1], nav.mainRegion);
    if (sleep) {this.sleepSpot[0] = sleep[0]; this.sleepSpot[1] = sleep[1];}
    const I = rig.inputs;
    I.x = this.baskSpot[0];
    I.z = this.baskSpot[1];
    I.heading = this.baskSpot[2];
    I.clearance = 0.1;
    I.chestLift = 2.3;
    I.headPitch = 0.45;
    this.lookT = 4;
    rig.onDigStroke=e=>{
      // The sand gives way under the working paw only, never under a standing one.
      const kick=e.kind==='kick';this.dig.strokes++;
      this.throwing={at:e.at.clone(),spot:e.at.clone(),dir:e.dir.clone(),strength:e.strength,count:kick?18:5,left:5,
        reach:kick?.075:.056,share:Math.min(1,e.strength*(kick?1.1:1.3))/5};
    };
    rig.reset();
  }

  private setMode(m: Mode, status: string) {
    if (m !== 'idle' || this.mode !== 'travel') this.lookout = 0;
    this.mode = m;
    this.modeT = 0;
    this.status = status;
    // A bearded dragon is a sit-and-wait lizard: once settled it stays put for
    // tens of seconds to minutes, watching, before it moves on. (Quiet bouts in
    // the wild have a median near one minute; these are about half as long.)
    if (m === 'idle') this.holdFor = clamp(38 * Math.exp((rnd() + rnd() + rnd() - 1.5) * 1.15), 15, 130);
    if (m === 'bask') this.baskFor = 100 + rnd() * 140;
  }
  private holdFor = 20;
  private baskFor = 60;
  private tailUp = 0;
  private tmpTilt = new THREE.Vector3();

  /** At lights-out, finish a mouthful and move to the shaded shelter. */
  restInHide() {
    // (In the visitor's hands it waits until it is let down.)
    if (this.prey?.caught && !this.prey.eaten || this.mode === 'held' || this.mode === 'sleep') return;
    if (!this.goTo(this.sleepSpot[0], this.sleepSpot[1], 'sleep', 0.08)) {
      this.setMode('sleep', 'Falling asleep');
      this.posePreset('sleep');
    }
  }

  /** The lamps are on again before it has got to bed: back to where it is warm, as after any cool night. */
  turnBack() {
    if (this.mode === 'travel' && this.after === 'sleep' && this.goTo(this.baskSpot[0], this.baskSpot[1], 'bask')) this.faceHeading = this.baskSpot[2];
  }

  /**
   * Found there when somebody comes back: at rest, as if it had lain so for a
   * while. The tail lies where `tail` says it was drawn to. (On
   * loading, the constructor has laid it on the warm ledge already.)
   */
  found(at: {x: number; z: number; heading: number}, mode: 'idle' | 'sleep' | 'bask', status: string, tail?: readonly THREE.Vector3[]) {
    const I = this.rig.inputs;
    this.path = []; this.goal = this.faceHeading = this.prey = this.meal = this.flick = this.about = this.turnPlace = this.pivotRecovery = this.bowlExit = this.throwing = null;
    this.pauseT = this.speed = this.turn = this.lateralSpeed = this.retreatT = this.caveExit = this.gape = 0;
    this.hurry = this.caveEntering = this.foodExit = this.climbBacking = this.onTongue = this.looking = false;
    this.setMode(mode, status); this.modeT = 7;
    // (In the narrow den it has lain down flat, and raises itself a little from there: set down any higher, its elbows would be in the stone.)
    const den = mode === 'idle' && Math.hypot(at.x - DEN.x, at.z - DEN.z) < .05;
    this.posePreset(mode === 'idle' ? den ? 'sleep' : 'rest' : mode); this.pose = {...this.poseGoal};
    if (den) {this.posePreset('rest'); this.pose.lid = 1;}
    const {clearance, chestLift, headPitch} = this.pose;
    Object.assign(I, {x: at.x, z: at.z, heading: this.headingWas = at.heading, clearance, chestLift, headPitch, lid: this.pose.lid, speed: 0, lateralSpeed: 0, turnRate: 0, look: null, flatten: 0, jaw: 0});
    this.rig.reset(tail);
  }
  /** Where it goes to be warm, to drink, to eat and to sleep, as it goes there. */
  get haunts() {
    const [x, z, heading] = this.baskSpot, stand = (s: [number, number, number] | null) => s && {x: s[0], z: s[1], heading: s[2]};
    return {bask: {x, z, heading}, dish: stand(this.grazeSpot()), bowl: stand(this.drinkSpot()), hide: {x: DEN.x, z: DEN.z, heading: Math.PI / 2 + .03}, digs: DIGS};
  }
  /** It dug `seconds` ago, and does not want to again for a while. */
  dug(seconds: number) {this.lastDig = this.t - seconds;}

  posePreset(kind: 'bask' | 'alert' | 'lookout' | 'walk' | 'rest' | 'sleep' | 'drink') {
    const p: Record<string, Pose> = {
      bask: {clearance: 0.05, chestLift: 2.3, headPitch: 0.45, lid: 0.85, breath: 1},
      alert: {clearance: 0.35, chestLift: 0.9, headPitch: 0.12, lid: 1, breath: 1},
      // Stopped after a dash: forelegs straight, chest and head held high.
      lookout: {clearance: 0.5, chestLift: 1.7, headPitch: 0.26, lid: 1, breath: 1.1},
      walk: {clearance: 0.95, chestLift: 0.15, headPitch: 0.05, lid: 1, breath: 1.2},
      rest: {clearance: 0.12, chestLift: 0.45, headPitch: 0.02, lid: 1, breath: 1},
      sleep: {clearance: -0.15, chestLift: -0.2, headPitch: -0.22, lid: 0, breath: 0.6},
      // (Up on its forelegs, to bow its head over the rim: with the chest down its throat rests on the stone and the mouth stays high above the water.)
      drink: {clearance: 1, chestLift: 1.2, headPitch: -0.55, lid: 1, breath: 1},
    };
    this.poseGoal = {...p[kind]};
  }

  /** Plans a route; returns false if there is no way there. */
  // A normal walk between pauses; prey pursuit and startles still use bursts.
  goTo(x: number, z: number, then: Mode, cruise = 0.16) {
    const I = this.rig.inputs;
    // Moved to the other side, the hide is come upon slantwise, past its low stone: its doorway is no place to stop then, only the sand in front of it is.
    if (MOVED && !this.inDen && atHide(x, z, .24, .14) && !atHide(x, z, .11) && this.surface.heightAt(x, z) < .12) {x = DEN.x; z = HIDE.z + .32;}
    const path = this.nav.path(I.x, I.z, x, z);
    if (!path || path.length < 2) return false;
    this.path = path;
    this.pathI = 1;
    this.mapOf = this.nav.changes;
    this.goal = path[path.length - 1];
    this.retreatT=0;this.retreatLeft=0;this.retreatSide=0;this.pivotRecovery=null;
    this.turnStallT=0;
    this.caveApproach=atHide(x,z,.11) && this.surface.heightAt(x,z)<.12;
    // Already inside, it settles where it is instead of going out and in again.
    this.caveEntering=this.caveApproach && this.inDen;
    if(this.caveApproach){
      // Wherever in the hide it was headed, this is as deep as the body fits.
      // From any side, it first walks to the open sand in front of the mouth.
      this.goal=[DEN.x,Math.max(z,DEN.z)];
      if(!this.caveEntering)this.path=this.nav.path(I.x,I.z,DEN_GATE.x,DEN_GATE.z)??path;
    }
    this.caveExit=!this.caveApproach && this.inDen ? (Math.sin(I.heading)>0 ? -1 : 1) : 0;
    this.bowlExit=this.noseOverBowl&&offWater(x,.24)
      ? {x:I.x-Math.cos(I.heading)*.075,z:I.z+Math.sin(I.heading)*.075,heading:I.heading,time:0} : this.dishWithdrawal(x,z);
    // Leave the greens dish along the approach corridor before attempting a
    // half-turn between its rim, the steps and the front glass.
    this.foodExit=this.noseInDishCorner() && (offGreens(x,.23)||this.surface.heightAt(x,z)>.15);
    if(this.foodExit)this.path=this.nav.path(I.x,I.z,DISH_OUT.x,DISH_OUT.z)??path;
    this.replans = 0;
    this.replanOrigin.set(I.x,I.z);
    this.blockedT = 0;
    this.stallT = 0;
    this.pushedT = 0;
    this.stallRef.set(I.x, I.z);
    this.travelNoProgress=0;this.travelProgressAt.set(I.x,I.z,I.heading);this.steppedBack=false;
    this.after = then;
    this.hurry = false;
    // Muscles work faster when warm: a cool dragon walks at little over half pace.
    const warmth = 0.55 + 0.45 * smoothstep01((this.bodyTemp - 0.05) / 0.45);
    this.cruise = cruise * (0.85 + rnd() * 0.3) * (then === 'shelter' ? 1 : warmth);
    // Now and then a wary animal carries its tail in an upward curve all the way.
    this.tailUp = rnd() < 0.28 + this.stress * 0.5 ? 0.7 + rnd() * 0.3 : 0;
    this.pauseT = 0;
    this.about=null;this.inward=.06;
    this.startBout();
    // (a frightened animal does not stop to look for room)
    if(cruise<.2)this.makeRoom();
    this.leadT = 0.2;
    this.setMode('travel', then === 'drink' ? 'Heading to the water' : then === 'bask' ? 'Returning to the basking ledge' : then === 'sleep' ? 'Looking for a place to sleep' : then === 'soak' ? 'Wading into the shallows' : then === 'shelter' ? 'Heading for the cave' : then === 'graze' ? 'Off to the greens dish' : then === 'sip' ? 'Off to lick the wet leaves' : 'Exploring');
    this.posePreset('walk');
    return true;
  }

  /** Whether there is clear ground to walk round toward that side. */
  private roomToRound(side: number) {
    const I = this.rig.inputs, c = Math.cos(I.heading), s = Math.sin(I.heading);
    return ([[.05, 0], [.07, .05], [.03, .10]] as const).every(([ahead, aside]) =>
      this.nav.lineClear(I.x, I.z, I.x + c * ahead - s * aside * side, I.z - s * ahead - c * aside * side, Infinity));
  }

  /** Filmed dragons either potter along, tasting and looking, or cross open
   * ground in one brisk go of a second or two and stop dead. */
  private startBout(){
    const warmth=smoothstep01((this.bodyTemp-.2)/.4);
    this.dash=this.hurry||this.night||this.after==='sleep'||rnd()>.5*warmth?0:.29+rnd()*.07;
    this.burstLeft=this.dash?.25+rnd()*.35:.12+rnd()*.3;
  }

  /** On a slope, whether it is climbing foot by foot or walking an even ramp. */
  private get onSlope(){
    const I=this.rig.inputs;
    return this.rig.maneuver==='climb'||this.rig.traversing&&this.surface.normalAt(I.x,I.z).y<.97;
  }
  /** Between the dish, the end glass and the steps, facing in: too tight to
   * swing round, so it has to back out the way it came. */
  private noseInDishCorner(){
    const I=this.rig.inputs;
    return !offGreens(I.x,.11)&&Math.abs(I.z-GREENS.z)<.127&&(GREENS_OPEN>0?Math.cos(I.heading)<-.25:Math.cos(I.heading)>.25)&&this.surface.heightAt(I.x,I.z)<.12;
  }
  /** Standing at the water with its head over the rim. */
  private get noseOverBowl(){
    const I=this.rig.inputs;
    return !offWater(I.x,.21)&&offWater(I.x,.12)&&Math.abs(I.z-WATER.z)<.075&&(WATER_OPEN<0?Math.cos(I.heading)>.25:Math.cos(I.heading)<-.25);
  }

  /** A chase can approach the tray from a side other than the grazing route. */
  private dishWithdrawal(x:number,z:number){
    if(!this.dish)return null;
    const I=this.rig.inputs,c=this.dish.centre,dx=c.x-I.x,dz=c.z-I.z,distance=Math.hypot(dx,dz);
    if(distance>.16||Math.hypot(x-c.x,z-c.z)<distance+.05||dx*Math.cos(I.heading)-dz*Math.sin(I.heading)<.035)return null;
    const back={x:I.x-Math.cos(I.heading)*.075,z:I.z+Math.sin(I.heading)*.075,heading:I.heading,time:0,side:0,cost:this.rig.recoveryCost(-1,0)};
    // An oblique feeding stance can put stone directly behind the hips.
    // Keep the head clear of the rim by stepping sideways on open sand before
    // turning, rather than repeatedly backing into that blocked approach.
    const sides=[-1,1].map(side=>({x:I.x+Math.sin(I.heading)*.075*side,z:I.z+Math.cos(I.heading)*.075*side,heading:I.heading,time:0,side,cost:this.rig.recoveryCost(0,side)}))
      .filter(p=>this.nav.lineClear(I.x,I.z,p.x,p.z,Infinity)&&Math.hypot(p.x-c.x,p.z-c.z)>distance)
      .sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));
    if(!this.nav.lineClear(I.x,I.z,back.x,back.z,Infinity))return sides[0]??back;
    // Only a strongly constrained backing stance needs unloading. Tiny cost
    // differences must not redirect an otherwise clear oblique withdrawal.
    if(back.cost<=.005)return back;
    const clearSide=sides.find(p=>p.cost<.001);if(clearSide)return clearSide;
    const connector=this.nav.path(I.x,I.z,x,z)?.[1]??[x,z];
    const unload=[-1,1].map(side=>({x:I.x+Math.sin(I.heading)*.04*side,z:I.z+Math.cos(I.heading)*.04*side,heading:I.heading,time:0,side,unload:true,cost:this.rig.recoveryCost(0,side)}))
      .filter(p=>p.cost<.001&&this.nav.lineClear(I.x,I.z,p.x,p.z,Infinity))
      .sort((a,b)=>Math.hypot(a.x-connector[0],a.z-connector[1])-Math.hypot(b.x-connector[0],b.z-connector[1]));
    return unload[0]??back;
  }

  /** A body position on the shore from which the head reaches over the water. */
  private drinkSpot(): [number, number, number] | null {
    const I = this.rig.inputs;
    // Approach the low bowl from its open side, leaving room to turn and
    // keeping the shoulder/forefoot sweep out of the stone rim.
    const side:[number,number,number]=WATER_OPEN<0?[POOL.cx-.16,POOL.cz-.035,Math.atan2(-.035,.16)]:[POOL.cx+.16,POOL.cz-.035,Math.atan2(-.035,-.16)];
    if(this.nav.reachable(side[0],side[1]))return side;
    const candidates: [number, number, number, number][] = [];
    for (let x = POOL.cx - POOL.rx * 1.5; x <= POOL.cx + POOL.rx * 1.5; x += 0.012) {
      for (let z = POOL.cz - POOL.rz * 1.6; z <= Math.min(TANK.d / 2 - 0.04, POOL.cz + POOL.rz * 1.6); z += 0.012) {
        if (!this.nav.reachable(x, z) || this.nav.isWet(x, z) || poolDistance(x, z) < 0.01) continue;
        const ground = this.surface.heightAt(x, z);
        if (ground > WATER_LEVEL + 0.035) continue;
        // face the nearest open water
        let best = -1, bestA = 0;
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
          const hx = x + Math.cos(a) * 0.085, hz = z - Math.sin(a) * 0.085;
          const d = -poolDistance(hx, hz);
          if (d > best) {best = d; bestA = a;}
        }
        if (best < 0.02) continue;
        // front feet must stay dry
        const fx = x + Math.cos(bestA) * 0.035, fz = z - Math.sin(bestA) * 0.035;
        if (poolDistance(fx, fz) < 0.01) continue;
        candidates.push([x, z, bestA, Math.hypot(x - I.x, z - I.z)]);
      }
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => a[3] - b[3]);
    return candidates[Math.floor(rnd() * Math.min(6, candidates.length))].slice(0, 3) as [number, number, number];
  }

  /** A reachable spot a step short of the dish, facing it. */
  private grazeSpot(): [number, number, number] | null {
    const d = this.dish;
    if (!d) return null;
    const I = this.rig.inputs, far = this.rig.reach * 1.35;
    let best: [number, number, number] | null = null, least = Infinity;
    for (let k = 0; k < 24; k++) {
      // Rather from the middle of the case than from its end or the front glass.
      const a = (k / 24) * Math.PI * 2 + Math.atan2(-.2, -Math.sign(d.centre.x) || 1);
      const c = Math.cos(a), s = Math.sin(a), x = d.centre.x + c * far, z = d.centre.z + s * far;
      if (!this.nav.reachable(x, z) || this.nav.isWet(x, z)) continue;
      const clear = this.nav.lineClear(x, z, d.centre.x + c * this.rig.reach * .95, d.centre.z + s * this.rig.reach * .95, Infinity);
      const cost = (clear ? 0 : 1) + Math.min(k, 24 - k) * .03 + Math.min(this.nav.costAt(x, z), 10) * .01 + Math.hypot(x - I.x, z - I.z) * .1;
      if (cost < least) {least = cost; best = [x, z, Math.atan2(s, -c)];}
    }
    return best;
  }

  /** Fresh greens were put in the dish: an animal that is awake looks up, and
   * comes over once it has finished what it is doing. Says what to expect. */
  serveGreens(): 'coming' | 'busy' | 'cold' | 'asleep' {
    this.needs.greens = Math.max(this.needs.greens, .9);
    if (this.night || this.mode === 'sleep') {this.needs.greens = 1; return 'asleep';}
    // Already eating, on its way or looking: another handful is no reason to stop and look again.
    this.meal = {served: true, seen: this.mode === 'graze' || this.mode === 'travel' && this.after === 'graze' || this.mode === 'idle' && !!this.meal?.served && this.meal.seen, trips: 0};
    // A cricket still some way off is no match for a fresh salad.
    if (this.mode === 'hunt' && this.prey && !this.prey.caught && (this.huntPhase === 'notice' || this.huntPhase === 'approach')
      && !this.huntDeparture && !this.caveExit && !this.bowlExit && !this.foodExit && this.preyCost(this.prey) > .3) this.leavePrey(this.prey);
    return this.tooColdToEat ? 'cold' : this.mode === 'hunt' || this.mode === 'startle' || this.sheltering ? 'busy' : 'coming';
  }

  /** Without warmth it cannot digest; it soaks up the lamp's heat first, if the lamp gives any. */
  private get tooColdToEat() {return this.heat > .5 && this.bodyTemp < .36;}

  /** The served dish has its attention as soon as it can leave off: it stops, looks, and goes. */
  private noticeGreens() {
    const m = this.meal;
    if (!m) return;
    if (this.night || !this.dish || !this.dish.remaining) {this.meal = null; return;}
    if (!m.served || m.seen || this.tooColdToEat || this.modeT < .4) return;
    const r = this.rig, onRoute = this.caveExit || this.bowlExit || this.foodExit || this.caveEntering || r.traversing || !r.canRedirect;
    if (this.mode === 'travel' ? this.after === 'shelter' || onRoute
      : this.mode === 'dig' ? r.digging || this.dig.phase !== 'look' : !['idle', 'bask', 'soak'].includes(this.mode)) return;
    m.seen = true;
    this.path = []; this.faceHeading = null;
    this.setMode('idle', 'Noticing the fresh greens');
    this.holdFor = 1.3 + rnd() * .6;
  }

  /** Off to the dish; false if there is nothing to eat there or no way to it. */
  private goGraze() {
    const d = this.dish, I = this.rig.inputs;
    if (!d || !d.remaining || this.tooColdToEat) return false;
    const m = this.meal ??= {served: false, seen: true, trips: 0};
    m.seen = true;
    // Setting off again from the spot where it has just got stuck leads nowhere: first it goes somewhere else.
    const here = new THREE.Vector2(I.x, I.z), stuck = !!m.from && m.from.distanceTo(here) < .06;
    m.from = stuck ? undefined : here;
    if (stuck) return false;
    if (++m.trips <= 5) {
      const s = this.grazeSpot(), dx = d.centre.x - I.x, dz = d.centre.z - I.z;
      // (it may be standing there already, called off in the middle of its meal, or
      // only have to come round and step back from the rim)
      const facing = Math.atan2(-dz, dx), far = this.rig.reach * 1.1;
      const there = s && (Math.hypot(s[0] - I.x, s[1] - I.z) < .03
        || Math.hypot(dx, dz) < this.rig.reach * 1.35 && Math.abs(wrap(facing - I.heading)) < 1.8 && Math.abs(wrap(facing - s[2])) < .9
        && this.nav.reachable(d.centre.x - Math.cos(facing) * far, d.centre.z + Math.sin(facing) * far));
      if (there) {this.after = 'graze'; this.arrive(); return true;}
      if (s && this.goTo(s[0], s[1], 'graze', m.served ? .19 : .16)) {this.faceHeading = s[2]; this.hurry = m.served; return true;}
    }
    // No getting there for now: it thinks of something else for a minute or two.
    this.meal = null; this.needs.greens = Math.min(this.needs.greens, .5);
    return false;
  }

  /** At the dish: it steps up until the chest is by the rim, lowers its head into
   * the leaves, closes its jaws on what they touch, and chews with its head up. */
  private graze(dt: number) {
    const I = this.rig.inputs, d = this.dish, still = {speed: 0, turn: 0};
    this.status = 'Eating greens';
    this.grazeT += dt;
    if (!d || (!d.remaining && !d.inJaws)) {this.finishMeal(); return still;}
    d.settle(dt);
    const dx = d.centre.x - I.x, dz = d.centre.z - I.z, away = Math.hypot(dx, dz), err = wrap(Math.atan2(-dz, dx) - I.heading);
    this.lookPoint.copy(d.centre); this.lookPoint.y += d.foodHeight; this.looking = true; I.look = this.lookPoint;
    const next = (phase: 'step' | 'reach' | 'chew' | 'swallow') => {this.grazePhase = phase; this.grazeT = 0;};
    // Close enough for the mouth to come down on the middle of the heap, with the forepaws clear of the rim.
    const stance = Math.max(this.rig.reach * .92, d.rim(-dx, -dz) + this.rig.reach * .33);
    // Chest high, so that the head bends down steeply inside the rim and the throat does not rest on it.
    const stand = () => {this.posePreset('alert'); this.poseGoal.clearance = .95; this.poseGoal.chestLift = 1.35;};
    if (this.grazePhase === 'face') {
      this.posePreset('alert');
      if (Math.abs(err) > .08 && this.grazeT < 6) {
        // Too near the rim for its head to swing round, it moves off a little as it turns.
        const out = clamp((this.rig.reach * 1.05 - away) * 4, 0, .045);
        this.lateralRequest = out * Math.sin(err);
        return {speed: -out * Math.cos(err), turn: this.turnToward(I.heading + err)};
      }
      next('step');
    }
    if (this.grazePhase === 'step') {
      stand();
      const gap = away - stance;
      if (Math.abs(gap) > .004 && this.grazeT < 5) return {speed: Math.abs(err) < .4 ? clamp(gap * 5, -.03, .05) : 0, turn: clamp(err * 2, -.5, .5)};
      if (gap > .03) {this.setMode('idle', 'Watching'); this.holdFor = 1; return still;}
      this.morsel = null; this.grazeAim = {yaw: 0, pitch: 0, stretch: 0}; next('reach');
    }
    if (this.grazePhase === 'reach') {
      if (!this.morsel?.mesh.visible) {
        // Where the mouth comes down of itself, a little to one side or the other.
        const h = I.heading + (rnd() - .5) * .4;
        this.morsel = d.choose(new THREE.Vector3(I.x + Math.cos(h) * this.rig.reach * .86, 0, I.z - Math.sin(h) * this.rig.reach * .86),
          at => at === this.missed || Math.abs(wrap(Math.atan2(-(at.z - I.z), at.x - I.x) - I.heading)) > .4 ? 1 : 0);
        if (!this.morsel) {this.finishMeal(); return still;}
      }
      // The neck brings the mouth down and across to the leaf, a slight shift of the body the rest.
      const m = this.rig.mouth, at = this.morsel.at, aim = this.grazeAim, gap = d.distance(this.morsel, m);
      const c = Math.cos(I.heading), s = Math.sin(I.heading);
      const ahead = (at.x - m.x) * c - (at.z - m.z) * s, across = (at.x - m.x) * s + (at.z - m.z) * c;
      aim.pitch = clamp(aim.pitch + clamp((at.y - m.y) * 30, -1.4, 1.4) * dt, -1.1, .2);
      aim.yaw = clamp(aim.yaw - clamp(across * 30, -1.4, 1.4) * dt, -.8, .8);
      stand(); this.poseGoal.headPitch = aim.pitch;
      this.lookPoint.copy(this.rig.spinePoints()[2]);
      this.lookPoint.x += Math.cos(I.heading + aim.yaw) * .3; this.lookPoint.z -= Math.sin(I.heading + aim.yaw) * .3;
      I.jaw = Math.max(I.jaw, .5 * clamp(1 - (gap - .012) / .03, 0, 1));
      if (gap < .0045) {
        d.bite(this.morsel, this.rig.mouth);
        this.needs.graze(); this.grazeBites++; this.grazeMisses = 0; this.missed = null;
        this.onMunch?.(this.rig.mouth, 1);
        this.chew = {rate: 11 + rnd() * 4, time: 2.2 + rnd() * 1.2};
        next('chew');
      } else if (this.grazeT > 2.5) {
        this.missed = this.morsel.at; this.morsel = null; this.grazeT = 0;
        if (++this.grazeMisses > 3) this.finishMeal();
      }
      const room = ahead > 0 ? away - stance + .016 : stance + .035 - away;
      aim.stretch = clamp(aim.stretch + (room > 0 && ahead > 0 ? 0 : clamp(ahead * 15, -.6, .3)) * dt, 0, .4);
      I.lunge = Math.max(I.lunge, aim.stretch);
      return {speed: room > 0 ? clamp(ahead * 3, -.03, .03) : 0, turn: 0};
    }
    // Head up over the rim again, the leaves hanging from its jaws.
    stand();
    I.look = null;
    if (this.grazePhase === 'chew') {
      this.status = 'Chewing its greens';
      this.chewNod = .04 * Math.sin(this.grazeT * this.chew.rate);
      I.jaw = this.grazeT < .35 ? .1 : .1 + .2 * Math.max(0, Math.sin(this.grazeT * this.chew.rate));
      const chews = (t: number) => Math.floor((t * this.chew.rate / Math.PI + 1) / 2);
      if (this.grazeT > .35 && chews(this.grazeT) > chews(this.grazeT - dt)) this.onMunch?.(this.rig.mouth, 1 - .6 * this.grazeT / this.chew.time);
      if (this.grazeT > this.chew.time) next('swallow');
    } else {
      I.jaw = .02;
      I.swallow = Math.sin(Math.min(1, this.grazeT / .6) * Math.PI) * .7;
      const lick = this.grazeT - .5;
      if (lick > 0) I.tongue = Math.max(I.tongue, Math.sin(Math.min(1, lick / .4) * Math.PI) * .5);
      if (this.grazeT > .9) {
        if (this.needs.greens < .06 || this.grazeBites >= 9 + 6 * this.needs.hungry || !d.remaining) this.finishMeal();
        else {this.morsel = null; this.grazeAim = {yaw: 0, pitch: 0, stretch: 0}; next('reach');}
      }
    }
    return still;
  }

  private finishMeal() {
    if (this.meal?.served && this.grazeBites) this.onGrazed?.();
    if (this.grazeBites) this.wipeT = 0;
    this.meal = null;
    if (!this.grazeBites) this.needs.greens = Math.min(this.needs.greens, .5);
    this.setMode('idle', this.dish?.remaining || !this.grazeBites ? 'Content' : 'The dish is empty');
  }

  /** What hangs from its jaws goes with them, and down, whatever it does next. */
  private carryGreens(dt: number) {
    const d = this.dish;
    if (!d?.inJaws) return;
    const chewing = this.mode === 'graze' && this.grazePhase === 'chew';
    this.eatenGreens = chewing ? smoothstep01((this.grazeT - .5) / (this.chew.time - .5)) * .9 : Math.min(1, this.eatenGreens + dt * 3);
    if (this.eatenGreens >= 1) {d.swallow(); this.eatenGreens = 0; return;}
    d.carry(this.rig.mouth, this.rig.headForward, this.eatenGreens);
  }
  private eatenGreens = 0;

  /**
   * A reachable stance facing a leaf tip at licking height, near `near` when
   * given (where the mist went) or else near the lizard.
   */
  private sipSpot(near?: THREE.Vector3): [number, number, number] | null {
    const I = this.rig.inputs;
    const cx = near?.x ?? I.x, cz = near?.z ?? I.z;
    let best: [number, number, number] | null = null, bs = Infinity;
    for (const p of this.leafTips) {
      const dc = Math.hypot(p.x - cx, p.z - cz);
      if (dc > (near ? 0.16 : 0.45)) continue;
      if (p.y - this.surface.heightAt(p.x, p.z) < 0.02) continue;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        // Its mouth is this far ahead of its middle.
        const x = p.x + Math.cos(a) * 0.125, z = p.z + Math.sin(a) * 0.125;
        // the tip must be at head height from where it stands (not down off a log)
        const h = p.y - this.surface.heightAt(x, z);
        if (h < 0.03 || h > 0.07) continue;
        if (!this.nav.reachable(x, z) || this.nav.isWet(x, z)) continue;
        const score = dc + Math.hypot(x - I.x, z - I.z) * 0.5 + rnd() * 0.05;
        if (score < bs) {bs = score; best = [x, z, Math.atan2(-(p.z - z), p.x - x)]; this.sipTip.copy(p);}
      }
    }
    return best;
  }

  /** The misting bottle sprayed at `p`: a lick of the snout if it caught the face, and a trip to the wet leaves. */
  misted(p: THREE.Vector3) {
    if (this.mode === 'sleep') return;
    const I = this.rig.inputs;
    if (p.distanceTo(this.rig.snout) < 0.07 || Math.hypot(p.x - I.x, p.z - I.z) < 0.06) {
      this.snoutLickT = 2.4;
      this.pose.lid = 0.15;
    }
    if (this.t - this.lastMist < 1.5) return;
    this.lastMist = this.t;
    if (this.mode === 'hunt' || this.sheltering || this.mode === 'startle' || this.mode === 'sip' || this.mode === 'graze' || this.mode === 'petted') return;
    if (this.mode === 'travel' && this.after === 'sip') return;
    if (Math.hypot(p.x - I.x, p.z - I.z) > 0.55 || rnd() > 0.8) return;
    const s = this.sipSpot(p);
    if (s && this.goTo(s[0], s[1], 'sip')) this.faceHeading = s[2];
  }

  private chooseActivity() {
    if (this.night) {
      // Sleeps where it basks if it is already up on the sandstone ledge; otherwise in the cool hide.
      const I = this.rig.inputs;
      if (!this.goTo(this.sleepSpot[0], this.sleepSpot[1], 'sleep', 0.08)) this.setMode('sleep', 'Falling asleep');
      return;
    }
    const prey = this.bestPrey(this.temptation);
    if (prey) {this.startHunt(prey); return;}
    const I = this.rig.inputs;
    const onLog = Math.hypot(I.x - this.baskSpot[0], I.z - this.baskSpot[1]) < 0.03;
    if(this.bodyTemp>.76&&this.lampOnIt>.3&&!this.meal?.served){
      const shade=this.nav.nearestWalkable(HIDE.x-.125,HIDE.z+.29,this.nav.mainRegion);
      if(shade&&rnd()<.4&&this.goTo(shade[0],shade[1],'idle')){this.status='Moving into the shade';return;}
    }
    if(this.meal&&this.goGraze())return;
    const warmUp=()=>{
      if(onLog||this.heat<=.5||!this.goTo(this.baskSpot[0],this.baskSpot[1],'bask'))return false;
      this.faceHeading=this.baskSpot[2];return true;
    };
    if(this.needs.wantsGreens&&this.bodyTemp>.4&&this.goGraze())return;
    // Every few minutes, the likelier the more tired it is, it scratches out a place to lie.
    if(this.t-this.lastDig>360&&this.heat>.5&&this.bodyTemp>.36&&rnd()<.4+this.needs.fatigue*.4&&this.goDigging())return;
    if(this.bodyTemp<.42&&warmUp())return;
    // What it needs comes first, each in one purposeful trip.
    if(this.needs.wantsWater){
      const s=this.drinkSpot();
      if(s&&this.goTo(s[0],s[1],'drink')){this.faceHeading=s[2];return;}
    }
    if(this.needs.wantsGreens&&this.goGraze())return;
    if(this.needs.wantsGreens&&this.dish&&!this.dish.remaining){
      // Hungry for leaves, it goes to see whether there are any yet.
      this.needs.greens=.5;const s=this.grazeSpot();
      if(s&&this.goTo(s[0],s[1],'idle')){this.faceHeading=s[2];this.status='Looking for greens in the empty dish';return;}
    }
    if(this.needs.fatigue>.65){this.setMode('idle','Resting');return;}
    // after rain (or misting) it licks the droplets off the leaves
    if (this.leavesWet > 0.25 && this.t - this.lastSip > 20 && rnd() < 0.6) {
      const s = this.sipSpot();
      if (s && this.goTo(s[0], s[1], 'sip')) {this.faceHeading = s[2]; return;}
    }
    // Otherwise most of its day goes by lying under the lamp, or sitting and watching.
    const r = rnd();
    if (r < 0.3 && this.bodyTemp > 0.4 && this.t > 5) {this.setMode('idle', onLog ? 'Basking under the lamp' : 'Watching'); return;}
    if (r < 0.75 && this.bodyTemp < .7 && warmUp()) return;
    if (r < 0.82) {
      // come to the front glass and look out at the room
      // (far enough back that the snout stays off the glass)
      const p = this.nav.randomPoint(rnd, {...between(.2, .2), z0: FRONT - 0.18, z1: FRONT - 0.135});
      if (p && Math.hypot(p[0] - I.x, p[1] - I.z) > .3 && this.goTo(p[0], p[1], 'idle')) {this.faceHeading = -Math.PI / 2 + (rnd() - 0.5) * 0.6; return;}
    }
    // Head bobs and arm waves are social signals. This solitary animal shows them
    // only to its own image in a mirror (see Rival), never as idle decoration.
    // explore: favour places it has not been lately, so it roams the whole case
    const options: [number, number, number][] = [];
    for (let k = 0; k < 12; k++) {
      const p = this.nav.randomPoint(rnd, undefined, rnd() < 0.75);
      if (!p) continue;
      const d = Math.hypot(p[0] - I.x, p[1] - I.z);
      // (It does not get up for a step or two.)
      if (d < 0.4) continue;
      options.push([p[0], p[1], this.visitedAt(p[0], p[1]) * 4 + Math.abs(d - 0.6) * 0.6 + rnd() * 0.3]);
    }
    // The hide is worth a look now and then too.
    if(!this.inDen&&rnd()<.4)options.push([DEN.x,DEN.z,this.visitedAt(DEN.x,DEN.z)*4+rnd()*.3]);
    options.sort((a, b) => a[2] - b[2]);
    for (const p of options.slice(0, 3)) if (this.goTo(p[0], p[1], 'idle')) {this.faceHeading = null; return;}
    this.setMode('idle', 'Watching');
  }

  /** No plant under its belly, its working paws or its nose. */
  offPlants(x:number,z:number,heading:number){
    const c=Math.cos(heading),s=Math.sin(heading);
    return this.plants.every(p=>{const ahead=(p.x-x)*c-(p.z-z)*s,aside=(p.x-x)*s+(p.z-z)*c;return ahead<-.13||ahead>.19||Math.abs(aside)>.05+p.r;});
  }
  private goDigging(){
    const I=this.rig.inputs;let best:readonly number[]|null=null,least=Infinity;
    for(const [x,z] of DIGS)for(let turn=0;turn<12;turn++){
      // It lies down much the way it came.
      const heading=wrap(turn*Math.PI/6),far=Math.hypot(x-I.x,z-I.z),bend=Math.abs(wrap(heading-(far<.1?I.heading:Math.atan2(-(z-I.z),x-I.x))));
      const cost=far+bend*.25+rnd()*.25;
      if(far<.05||bend>.8||cost>=least||!this.nav.reachable(x,z)||!this.offPlants(x,z,heading))continue;
      least=cost;best=[x,z,heading];
    }
    if(!best||!this.goTo(best[0],best[1],'dig'))return false;
    // (Its way may lead it there from another side than the straight line would.)
    const [x,z]=best,from=[...this.path].reverse().find(([px,pz])=>Math.hypot(px-x,pz-z)>.10)??[I.x,I.z],came=Math.atan2(-(z-from[1]),x-from[0]);
    const facing=Array.from({length:12},(_,k)=>wrap(k*Math.PI/6)).filter(h=>this.offPlants(x,z,h)).sort((a,b)=>Math.abs(wrap(a-came))-Math.abs(wrap(b-came)))[0];
    this.faceHeading=facing??best[2];this.status='Looking for a place to lie';
    return true;
  }

  /** Several scoops with one forepaw, a kick or two from the hind foot behind
   * it, a long look round, then the other side; at last it lies in the hollow. */
  private digging(dt:number){
    const I=this.rig.inputs,D=this.dig;
    I.look=null;
    if(D.phase==='look'){
      this.posePreset('alert');this.poseGoal.chestLift=1.2;
      this.idleLook(dt,.3);
      if((D.wait-=dt)>0)return {speed:0,turn:0};
      if(--D.bouts<=0){D.phase='settle';D.wait=6;this.digFrom.set(I.x,I.z);}
      else{D.side=D.side>0?-1:1;D.phase='scoop';D.wait=.5;}
      return {speed:0,turn:0};
    }
    if(D.phase==='settle'){
      // A step forward puts the belly where the sand was taken out.
      this.posePreset('walk');
      const c=Math.cos(I.heading),s=Math.sin(I.heading),gone=Math.hypot(I.x-this.digFrom.x,I.z-this.digFrom.y);
      if(gone<.04&&(D.wait-=dt)>0&&this.nav.walkable(I.x+c*.03,I.z-s*.03))return {speed:.05,turn:0};
      this.setMode('idle',D.strokes>6?'Resting in the hollow':'Resting');this.modeT=6;
      if(D.strokes>6)this.holdFor=60+rnd()*80;
      return {speed:0,turn:0};
    }
    if(this.faceHeading!==null){
      const e=wrap(this.faceHeading-I.heading);
      if(Math.abs(e)>.1&&this.modeT<3)return {speed:0,turn:this.turnToward(this.faceHeading)};
      this.faceHeading=null;
    }
    // Nose to the ground over the working paw.
    this.posePreset('rest');
    Object.assign(this.poseGoal,D.phase==='scoop'?{clearance:.5,chestLift:1,headPitch:-.5,breath:1.4}:{clearance:.6,chestLift:.8,headPitch:-.35,breath:1.4});
    if(this.rig.digging||(D.wait-=dt)>0)return {speed:0,turn:0};
    if(D.started){
      D.started=false;
      if(D.phase==='scoop'){D.phase='kick';D.wait=.12+rnd()*.2;}
      else{D.phase='look';D.wait=2+rnd()*rnd()*7;}
      return {speed:0,turn:0};
    }
    const other=D.side>0?-1:1;
    if(D.phase==='scoop'&&!this.rig.canDig('scoop',D.side)&&this.rig.canDig('scoop',other))D.side=other;
    D.started=this.rig.beginDig(D.phase,D.side,D.phase==='scoop'?4+Math.floor(rnd()*3):1+Math.floor(rnd()*3));
    if(D.started)D.refused=0;
    else{
      // Not yet settled on its feet; or else there is no room after all.
      D.wait=.15;
      if(++D.refused>(D.phase==='kick'?2:12)){D.refused=0;if(D.phase==='scoop')D.bouts=0;D.phase='look';D.wait=1.5;}
    }
    return {speed:0,turn:0};
  }

  /** Can it get within striking distance of this cricket? (Remembers the ones it cannot.) */
  private canHunt(c: Prey, atMouth = false) {
    if(this.t<this.huntReassessUntil)return false;
    if(this.rig.needsRecovery||!atMouth&&!NATURE[c.kind].toy&&!this.needs.wantsPrey||this.bodyTemp<.2)return false;
    if(NATURE[c.kind].toy&&(this.night||!c.tempting||!this.needs.wantsPlay))return false;
    // One in the middle of a hop is judged again once it is down.
    if(c.airborne&&c.pos.y-this.surface.heightAt(c.pos.x,c.pos.z)>=.05)return false;
    if(!this.surface.visibleFrom(this.rig.snout.clone().add(new THREE.Vector3(0,.009,0)),c.pos.clone().add(new THREE.Vector3(0,.006,0))))return false;
    const until = this.ignorePrey.get(c) ?? -1;
    if (this.t < until) return false;
    const near = this.nav.nearestWalkable(c.pos.x, c.pos.z, this.nav.mainRegion);
    const ok = !!near && Math.hypot(near[0] - c.pos.x, near[1] - c.pos.z) < 0.07 && c.pos.y - this.surface.heightAt(c.pos.x, c.pos.z) < 0.05;
    if (!ok) this.ignorePrey.set(c, this.t + 6);
    return ok;
  }

  /** Every cricket about. (A stand-in may know only the nearest.) */
  private crickets(): Prey[] {
    if (this.insects.available) return this.insects.available();
    const c = this.insects.nearest(this.rig.snout);
    return c ? [c] : [];
  }

  /** What catching a cricket would take, in metres of open, level ground: the way
   * to it, and the turning, detours, climbing and hops that come on top. */
  private preyCost(c: Prey) {
    const I = this.rig.inputs, m = this.rig.mouth, dx = c.pos.x - I.x, dz = c.pos.z - I.z, far = Math.hypot(dx, dz);
    const aside = Math.abs(wrap(Math.atan2(-dz, dx) - I.heading));
    let cost = Math.hypot(c.pos.x - m.x, c.pos.z - m.z) + .1 * Math.max(0, aside - .35) + (aside > 1.9 ? .12 : 0);
    const rise = Math.abs(this.surface.heightAt(c.pos.x, c.pos.z) - this.surface.heightAt(I.x, I.z));
    if (rise > .03) cost += .25 + rise * 3;
    // The body stops short of the prey, so only the way to that point counts.
    const k = Math.max(0, 1 - .1 / Math.max(far, .1));
    if (!this.nav.lineClear(I.x, I.z, I.x + dx * k, I.z + dz * k, Infinity)) cost += .2 + far * .6;
    if (c.airborne) cost += .12;
    // Food comes before a ball.
    if (NATURE[c.kind].toy) cost += .4;
    return cost;
  }

  /** The cricket that is easiest to catch, among those that can be caught at all. */
  private bestPrey(limit = Infinity, reach = Infinity): Prey | null {
    const options = this.crickets().filter(c => c.pos.distanceTo(this.rig.snout) < reach).map(c => ({c, cost: this.preyCost(c)}))
      .filter(p => p.cost < limit).sort((a, b) => a.cost - b.cost);
    return options.find(p => this.canHunt(p.c))?.c ?? null;
  }

  /** On its way to the greens, or with its head in them, only an easy catch tempts it away. */
  private get temptation() {
    const full = this.needs.preySated ? .17 : this.needs.prey > .6 ? 2.4 : 1.1;
    return !this.meal ? full : Math.min(full, this.mode === 'graze' || this.meal.served ? .13 : .17);
  }

  /** How far from the prey the body stands for the mouth to come down on it. */
  private get strikeRange() {return this.rig.reach * 1.13;}

  /** Lets the prey go: it stands and looks after it, and does not go for it again for a while. */
  private leavePrey(c: Prey, status = 'Watching escaped prey') {
    this.ignorePrey.set(c, this.t + 25); this.prey = null; this.path = []; this.faceHeading = null;
    this.setMode('idle', status);
    this.lookPoint.copy(c.pos); this.looking = true; this.lookT = 2 + rnd() * 2;
    this.boredom = Math.max(this.boredom, 4);
    if ((status === 'Watching escaped prey' || status === 'Missed') && !NATURE[c.kind].toy) {
      // It looks after the first that got away and soon tries again; one that keeps escaping
      // is left alone for longer, and it finds itself something else to do.
      const n = (this.escapes.get(c) ?? 0) + 1; this.escapes.set(c, n);
      this.ignorePrey.set(c, this.t + (n === 1 ? 7 : n === 2 ? 14 : 25)); this.holdFor = (n === 1 ? 9 : 5) + rnd() * 3; if (n === 1) this.lookT = 6;
    }
    return {speed: 0, turn: 0};
  }

  /** It has gone where the dragon cannot see it: it stays by the place for a while, looking there. */
  private waitFor(c: Prey) {
    this.leavePrey(c, `Waiting for the ${NATURE[c.kind].noun} to come out`);
    this.ignorePrey.set(c, this.t + 1); this.boredom = 0;
    this.lookPoint.copy(this.observation.position); this.holdFor = this.lookT = 12 + rnd() * 16;
    return {speed: 0, turn: 0};
  }

  /** Right in front of the mouth, for the taking. */
  private atMouth(c: Prey) {
    if (c.airborne || c.caught || NATURE[c.kind].toy) return false;
    const to = c.pos.clone().sub(this.rig.mouth), d = to.length(), f = this.rig.headForward;
    return d < .055 && (d < .015 || Math.abs(wrap(Math.atan2(-to.z, to.x) - Math.atan2(-f.z, f.x))) < .9);
  }
  private preyAtMouth() {
    return this.crickets().filter(c => this.atMouth(c)).sort((a, b) => a.pos.distanceToSquared(this.rig.mouth) - b.pos.distanceToSquared(this.rig.mouth))
      .find(c => this.canHunt(c, true)) ?? null;
  }

  /** Keeps weighing up the crickets in sight during a chase. It changes over when
   * another has become clearly easier, or sits right before its mouth, but never
   * wavers between two that are much alike. */
  private reconsiderPrey(dt: number) {
    const c = this.prey!;
    if ((this.preyT -= dt) > 0 || c.caught || this.huntPhase !== 'notice' && this.huntPhase !== 'approach') return;
    this.preyT = .15;
    if (this.atMouth(c) && this.preyVisible) return;
    const near = this.preyAtMouth();
    if (near && near !== c) {this.switchPrey(near, 'fix'); return;}
    // (one that hops is judged again when it is down)
    if (this.t - this.switchedAt < 1 || c.airborne) return;
    const cost = this.preyCost(c) + (this.observation.age > 1 ? .15 : 0), other = this.bestPrey(cost - Math.max(.07, cost * .25));
    // Having made up its mind it does not go back to the one it has just left.
    if (other && other !== c && !(other === this.leftPrey && this.t - this.switchedAt < 12)) this.switchPrey(other, 'approach');
  }

  /** Takes up another cricket on the run: the gaze goes first, the feet follow. */
  private switchPrey(c: Prey, phase: 'approach' | 'fix') {
    const I = this.rig.inputs, leaving = this.huntDeparture || this.caveExit || this.bowlExit || this.foodExit;
    this.leftPrey = this.prey; this.prey = c; this.switchedAt = this.t;
    this.observation.reset(); this.observation.update(.1, c.pos, true); this.sightT = 0; this.preyVisible = true;
    this.lastPreyPosition.copy(c.pos); this.huntElapsed = this.huntDistance = this.huntNoProgress = this.preyHiddenT = this.huntReplanT = 0;
    this.huntProgressAt.set(I.x, I.z, I.heading);
    this.huntGoal = this.huntPrey = null; this.standTries = this.misses = this.shoves = this.huntSides = 0;
    this.huntPlace.set(I.x, I.z); this.huntIdleT = this.backT = this.huntNearT = 0; this.huntWay = Infinity;
    this.huntGap = Math.hypot(c.pos.x - I.x, c.pos.z - I.z);
    if (leaving) return;
    this.path = []; this.goal = null;
    this.huntPhase = phase; this.phaseT = 0;
    this.regardT = phase === 'approach' ? .15 : 0;
    if (phase === 'fix') {this.retreatT = this.retreatLeft = this.retreatSide = 0; this.pivotRecovery = null;}
  }

  /** A reachable spot from which the head points at the prey, nearest the lizard first. */
  private standPoint(c: Prey, target=c.pos): [number, number] | null {
    const I = this.rig.inputs;
    const start=this.nav.nearestWalkable(I.x,I.z,this.nav.mainRegion);
    const region = start ? this.nav.region[this.nav.idx(...start)] : -1;
    // A fleeing cricket can hide beneath the arch. Approach its opening from
    // the sand; do not turn the sprawling animal sideways inside the doorway.
    if(atHide(target.x,target.z,.15)&&this.surface.heightAt(target.x,target.z)<.12)return [DEN.x,HIDE.z+.32];
    // (A little nearer than it will come, so that it does not slow down for the end of the route.)
    const stand=this.strikeRange-.024;
    let best: [number, number] | null = null, bestScore = Infinity;
    for (let k = -1; k < 16; k++) {
      // Include the exact radial approach. Restricting open-ground pursuit to
      // sixteen angles made the destination jump sideways as prey crossed a
      // sector boundary, triggering unnecessary last-second turns.
      const a = k<0?Math.atan2(I.z-target.z,I.x-target.x):(k / 16) * Math.PI * 2 + this.standTries * 0.7;
      const dx = Math.cos(a), dz = Math.sin(a);
      const sx = target.x + dx * stand, sz = target.z + dz * stand;
      if(atHide(sx,sz,.26,.14)&&this.surface.heightAt(sx,sz)<.12)continue;
      // A hunting stance needs turning room. Do not stop across the front lip
      // of the basking arch; its usable descent follows the stone-step route.
      if(sx<LEDGE.x+.26&&sz>LEDGE.z+.105&&sz<LEDGE.z+.27&&this.surface.heightAt(sx,sz)>.12)continue;
      const ki = this.nav.idx(sx, sz);
      if (ki < 0 || this.nav.region[ki] !== region || this.nav.isWet(sx, sz)) continue;
      // The head can reach over a ledge that cannot support the whole body.
      // Reject a raised obstruction in its approach, not a body-clearance grid
      // cell under the neck. The final articulated head still needs mesh clearance.
      if(this.surface.heightAt(target.x+dx*.035,target.z+dz*.035)>target.y+.045)continue;
      // A strike needs a stable whole-body stance, not merely a walkable root
      // cell on a riser. Prefer a level patch with room for both girdles before
      // turning toward prey; the foot controller still resolves exact contacts.
      let low=Infinity,high=-Infinity;
      for(const along of [-.055,.055])for(const across of [-.05,.05]){
        const h=this.surface.heightAt(sx+dx*along-dz*across,sz+dz*along+dx*across);
        low=Math.min(low,h);high=Math.max(high,h);
      }
      const stanceSpread=high-low;
      if(stanceSpread>.055)continue;
      const velocity=this.observation.velocity;
      const intercept=this.observation.age<.25&&velocity.length()>.025
        ? -(dx*velocity.x+dz*velocity.z)*.18 : 0;
      const score = Math.hypot(sx - I.x, sz - I.z) + this.nav.costAt(sx, sz) * 0.02+intercept+stanceSpread*4
        // A long body is best taken across.
        +(c.kind==='hornworm'?.09*Math.abs(dx*Math.cos(c.heading)-dz*Math.sin(c.heading)):0);
      if (score < bestScore) {bestScore = score; best = [sx, sz];}
    }
    return best;
  }

  /** Recent time spent near a point (decays over a couple of minutes). */
  private static readonly VX = Math.ceil(TANK.w / 0.1);
  private static readonly VZ = Math.ceil(TANK.d / 0.1);
  private visited = new Float32Array(LizardBrain.VX * LizardBrain.VZ);
  private visitedCell(x: number, z: number) {
    const i = clamp(Math.floor((x + TANK.w / 2) / 0.1), 0, LizardBrain.VX - 1), j = clamp(Math.floor((z + TANK.d / 2) / 0.1), 0, LizardBrain.VZ - 1);
    return j * LizardBrain.VX + i;
  }
  private visitedAt(x: number, z: number) {return this.visited[this.visitedCell(x, z)] / 60;}

  startHunt(c: Prey) {
    this.nav.heedPrey(c.pos);
    if (this.prey?.caught && !this.prey.eaten) return; // one mouthful at a time
    const finishClimb=this.mode==='travel'&&this.rig.traversing&&!this.rig.canRedirect&&this.pathI<this.path.length;
    this.huntDeparture=finishClimb;
    this.prey = c;
    // (Called off for this it has not got stuck on its way to the greens.)
    if(this.meal)this.meal.from=undefined;
    this.observation.reset();this.observation.update(.1,c.pos,true);this.sightT=0;this.preyVisible=true;
    if(!finishClimb)this.path = [];
    this.huntGoal = null;
    this.huntPrey = null;
    this.huntReplanT=0;this.preyHiddenT=0;this.huntElapsed=0;this.regardT=0;
    this.huntDistance=0;this.lastPreyPosition.copy(c.pos);
    this.huntNoProgress=0;this.huntProgressAt.set(this.rig.inputs.x,this.rig.inputs.z,this.rig.inputs.heading);
    this.standTries = 0;
    this.huntPlace.set(this.rig.inputs.x,this.rig.inputs.z);this.huntIdleT=this.huntSides=this.backT=this.huntNearT=0;this.huntWay=Infinity;
    this.huntGap=Math.hypot(c.pos.x-this.rig.inputs.x,c.pos.z-this.rig.inputs.z);
    // Pursuit must not inherit an exploration pause, a head-lead delay or a
    // failed approach from the activity that the cricket interrupted.
    this.pauseT=0;this.leadT=0;this.lickT=0;this.hurry=true;
    this.blockedT=0;this.stallT=0;this.pushedT=0;this.turnStallT=0;
    this.retreatT=0;this.retreatLeft=0;this.retreatSide=0;this.pivotRecovery=null;this.foodExit=false;
    this.caveApproach=false;this.caveEntering=false;this.bowlExit=null;
    const I=this.rig.inputs;
    this.faceHeading=null;
    this.caveExit=this.inDen||atHide(I.x,I.z,.24)&&this.surface.heightAt(I.x,I.z)<.12
      ? (Math.sin(I.heading)>0?-1:1):0;
    this.bowlExit=this.noseOverBowl&&offWater(c.pos.x,.24)
      ? {x:I.x-Math.cos(I.heading)*.075,z:I.z+Math.sin(I.heading)*.075,heading:I.heading,time:0}:this.dishWithdrawal(c.pos.x,c.pos.z);
    this.foodExit=this.noseInDishCorner()
      && (offGreens(c.pos.x,.23)||this.surface.heightAt(c.pos.x,c.pos.z)>.15);
    if(this.foodExit){this.path=this.nav.path(I.x,I.z,DISH_OUT.x,DISH_OUT.z)??[];this.pathI=1;this.goal=null;}
    this.stallRef.set(I.x,I.z);this.stallHeading=I.heading;
    this.misses=this.shoves=0;
    this.huntPhase = 'notice';
    this.phaseT = 0;
    this.setMode('hunt', `Spotted ${NATURE[c.kind].a}`);
    this.posePreset('alert');
  }

  /** Inside the hide, or nose first in its doorway, where there is no room to turn. */
  private get inDen() {
    const I = this.rig.inputs;
    const noseIn = Math.sin(I.heading) > .7;
    return atHide(I.x,I.z,noseIn ? Math.abs(I.x-DEN.x)<.06 ? .26 : .20 : .11) && this.surface.heightAt(I.x,I.z)<.12;
  }

  /** The way it settles to rest: as it lies in the hide, otherwise facing the room. */
  private get restHeading() {return this.inDen ? Math.sign(Math.sin(this.rig.inputs.heading))*Math.PI/2 : FACE_OUT;}

  /** On its way to the cave, or in it. */
  get sheltering() {return this.mode === 'shelter' || (this.hurry && this.after === 'shelter' && (this.mode === 'travel' || this.mode === 'startle'));}

  /** Makes for the cave (at a run after a close strike). */
  seekShelter(urgent: boolean) {
    if (this.sheltering) return true;
    if (this.prey?.caught) return false; // finish the mouthful first
    if (!this.goTo(CAVE.den.x, CAVE.den.z, 'shelter', urgent ? 0.36 : 0.15)) return false;
    this.hurry = true; if (urgent) this.inward = .11;
    this.prey = null;
    this.faceHeading = null;
    this.status = urgent ? 'Bolting for the cave' : 'Heading for the cave';
    this.posePreset('walk');
    return true;
  }

  // --- What a storm asks of it (see StormFear) ----------------------------------

  /** Stops where it is, for so long (s) at least. */
  lull(status = 'Watching', seconds = 8) {
    if (this.meal) this.meal.from = undefined;
    this.path = []; this.prey = null; this.faceHeading = null; this.setMode('idle', status); this.posePreset('alert'); this.holdFor = seconds;
  }
  /** It is in its refuge already, and stays there. */
  takeCover() {this.path = []; this.prey = null; this.faceHeading = null; this.setMode('shelter', 'Sheltering in the cave'); this.posePreset('rest');}
  /** Head and chest high, for a good look round (s). */
  lookFor(seconds: number) {this.lookout = seconds;}
  goToBask() {const [x, z, heading] = this.baskSpot; if (!this.goTo(x, z, 'bask')) return false; this.faceHeading = heading; return true;}
  /** Ducks, by so much (0..1), sooner than it would lie down. */
  press(k: number) {
    const p = this.pose, by = (now: number, to: number) => now + Math.min(0, to - now) * Math.min(1, .22 * k);
    p.clearance = by(p.clearance, -.10); p.chestLift = by(p.chestLift, -.15); p.headPitch = by(p.headPitch, -.20);
  }
  squint(k: number) {this.pose.lid = Math.min(this.pose.lid, 1 - .95 * smoothstep01(k * 1.6));}

  /** A hand strokes it. Says how it takes that; a wary one ducks. */
  pet(wary = false): 'calm' | 'ducks' | 'no' {
    if (this.mode === 'held') {this.guide?.stroke?.(); return 'calm';}
    // (In its bath, or on its way into it, it goes on with that.)
    if (this.water?.stroke && (this.mode === 'water' || this.mode === 'travel' && this.after === 'water')) {this.water.stroke(); return 'calm';}
    if (this.mode === 'sleep' || this.mode === 'hunt' || this.mode === 'graze' && !!this.dish?.inJaws || this.rig.traversing) return 'no';
    this.ducking = wary;
    if (!wary) this.stress = Math.max(0, this.stress - 0.3);
    this.setMode('petted', wary ? 'Ducking from your hand' : 'Enjoying the attention');
    return wary ? 'ducks' : 'calm';
  }
  private ducking = false;

  // --- The visitor: what Attention may ask of it --------------------------------

  /** Awake and at rest, with nothing better to do. */
  get calm() {
    return (['idle', 'bask', 'soak', 'shelter'].includes(this.mode) || this.mode === 'display' && this.displayKind === 'wave' && this.modeT > 3.4)
      && !this.night && !this.prey?.caught && !this.dish?.inJaws && !this.rig.needsRecovery && !this.dread?.rules;
  }
  /** Walking on open, level ground, where it may stop at any step. */
  private get mayStop() {
    return this.mode === 'travel' && !this.hurry && !this.caveExit && !this.caveEntering && !this.bowlExit && !this.foodExit && !this.climbBacking && !this.about && !this.tailCrossing
      && !this.pivotRecovery && this.retreatT <= 0 && !this.rig.traversing && this.rig.canRedirect && this.surface.heightAt(this.rig.inputs.x, this.rig.inputs.z) < .12;
  }
  /** Free to turn its head to the visitor. */
  get heeds() {
    if (this.inDen && Math.sin(this.rig.inputs.heading) > 0 || this.rig.needsRecovery) return false;
    return this.calm && !(this.mode === 'idle' && this.meal?.served) || this.mode === 'travel' && this.pauseT > .1 && this.lickT <= 0 && !this.hurry;
  }
  /** Whether something out there is in its view: hardly any of it is out of sight but what lies behind its own back, or behind a stone. */
  sees(p: THREE.Vector3) {
    const {inputs: I, snout} = this.rig, away = Math.hypot(p.x - snout.x, p.z - snout.z);
    if (away > 1.9 || this.inDen && Math.sin(I.heading) > 0) return false;
    if (away > .08 && Math.abs(wrap(Math.atan2(-(p.z - I.z), p.x - I.x) - I.heading)) > 2.75) return false;
    const target = new THREE.Vector3(clamp(p.x, -SIDE + .02, SIDE - .02), Math.max(p.y, this.surface.heightAt(p.x, p.z) + .01), clamp(p.z, -FRONT + .02, FRONT - .02));
    return this.surface.visibleFrom(snout.clone().add(new THREE.Vector3(0, .009, 0)), target);
  }
  /** Stops for a look, if it is walking where it can; stays where it is otherwise. */
  halt(seconds: number) {
    if (this.mayStop) {this.pauseT = Math.max(this.pauseT, seconds); this.lickT = 0;} else this.stay(seconds);
  }
  /** Does not get up for so long yet. */
  stay(seconds: number) {
    if (this.meal || this.night) return;
    if (this.mode === 'idle') this.holdFor = Math.max(this.holdFor, this.modeT + seconds);
    else if (this.mode === 'bask' && this.bodyTemp < .76) this.baskFor = Math.max(this.baskFor, this.modeT + seconds);
  }
  /** Seconds until it gets up of its own accord. */
  get rests() {
    const {needs} = this;
    if (this.mode === 'idle') return (this.meal ? Math.min(this.holdFor, 2) : needs.wantsGreens ? Math.min(this.holdFor, 18) : this.holdFor) - this.modeT;
    if (this.mode === 'bask') return (this.bodyTemp <= .5 ? 150 : needs.wantsGreens || needs.wantsWater ? 30 : this.baskFor) - this.modeT;
    return 0;
  }
  /** Changes how it holds itself, for this step. */
  hold(part: Partial<Pose>) {Object.assign(this.poseGoal, part);}
  blink() {this.pose.lid = .1;}

  /** Darts off a little way. */
  shyAway(from: THREE.Vector3) {
    if (!this.calm || this.rig.motion.transferring || this.surface.heightAt(this.rig.inputs.x, this.rig.inputs.z) > .12) return false;
    this.startle(from); return this.mode === 'startle';
  }
  /** Walks off to where the hand is farther away, and looks back. */
  withdraw(from: THREE.Vector3) {
    const I = this.rig.inputs;
    if (!this.calm || this.surface.heightAt(I.x, I.z) > .12) return false;
    const away = Math.atan2(-(I.z - Math.min(from.z, FRONT)), I.x - from.x);
    for (const turn of [0, .6, -.6, 1.2, -1.2]) {
      const p = this.nav.nearestWalkable(I.x + Math.cos(away + turn) * .30, I.z - Math.sin(away + turn) * .30, this.nav.mainRegion);
      if (!p || Math.hypot(p[0] - I.x, p[1] - I.z) < .16 || atHide(p[0], p[1], .11) || Math.hypot(p[0] - from.x, p[1] - from.z) < Math.hypot(I.x - from.x, I.z - from.z) + .08 || this.surface.heightAt(p[0], p[1]) > .12) continue;
      if (this.goTo(p[0], p[1], 'idle')) {this.faceHeading = null; this.status = 'Keeping its distance'; return true;}
    }
    return false;
  }
  /** Comes to the front glass at `x`, nose out to the room. */
  comeTo(x: number) {
    const I = this.rig.inputs;
    if (!this.calm || this.mode === 'shelter' || this.meal || this.bodyTemp < .4 || this.needs.wantsWater) return false;
    const p = this.nav.nearestWalkable(clamp(x, between(.22, .22).x0, between(.22, .22).x1), FRONT - .155, this.nav.mainRegion);
    if (!p || p[1] < FRONT - .2) return false;
    const face = -Math.PI / 2 + (rnd() - .5) * .5;
    if (Math.hypot(p[0] - I.x, p[1] - I.z) < .10) {this.setMode('idle', 'Watching'); this.faceHeading = face;}
    else {if (!this.goTo(p[0], p[1], 'idle')) return false; this.faceHeading = face; this.status = 'Coming to see you';}
    this.holdFor = Math.max(this.holdFor, 24);
    return true;
  }
  /** Lifts a forepaw and waves it slowly: no threat, no challenge. */
  wave() {
    const I = this.rig.inputs;
    if (!this.calm || this.mode === 'shelter' || this.inDen || this.rig.motion.transferring || Math.abs(this.speed) > .002 || this.surface.heightAt(I.x, I.z) > .12) return false;
    // With the paw on the side the hand is on, where it can be seen.
    const at = this.guest?.at;
    I.waveSide = at && wrap(Math.atan2(-(at.z - I.z), at.x - I.x) - I.heading) < 0 ? 1 : -1;
    this.displayKind = 'wave'; this.setMode('display', 'Waving a forepaw: it means no harm');
    return true;
  }

  /** Pestered, it makes itself big: high on its legs and broadside on, ribs spread,
   * mouth open, the beard pushed out and black. */
  warning: {from: THREE.Vector3; until: number; most: number; hissAt: number; knocks: number; again(): void} | null = null;
  warn(from: THREE.Vector3) {
    if (!(this.calm || this.mode === 'petted' || this.mayStop || this.mode === 'dig' && !this.rig.digging) || this.inDen || this.rig.motion.transferring) return false;
    this.path = []; this.faceHeading = null; this.displayKind = 'warn';
    this.setMode('display', 'Warning you to keep off');
    const w = this.warning = {from: from.clone(), until: 6 + rnd() * 3, most: 24, hissAt: 1 + rnd() * .5, knocks: 0,
      again: () => {w.knocks++; w.until = Math.max(w.until, this.modeT + 4.5 + rnd() * 2); w.hissAt = Math.min(w.hissAt, this.modeT + .25 + rnd() * .5);}};
    this.stress = Math.max(this.stress, .7);
    return true;
  }
  private warnOff(dt: number) {
    const w = this.warning!, I = this.rig.inputs, t = this.modeT, on = smoothstep01((t - .25) / 1.1);
    const at = Math.atan2(-(w.from.z - I.z), w.from.x - I.x), flank = Math.sin(at - I.heading) >= 0 ? 1 : -1; // (+1: it is to its left)
    this.posePreset('alert');
    Object.assign(this.poseGoal, {clearance: .95, chestLift: 1.6, headPitch: .17, breath: 1.5});
    I.display = Math.max(I.display, on); this.guest!.black = Math.min(1, this.guest!.black + dt / 1.9); this.guest!.flat = on;
    I.sideLean = damp(I.sideLean, -flank * .10 * on, 3, dt);
    // The mouth opens after the beard, wider with each hiss.
    const hiss = clamp(1 - Math.abs(t - w.hissAt - .55) / .65, 0, 1);
    I.jaw = Math.max(I.jaw, .40 * smoothstep01((t - .7) / .8) + .10 * hiss);
    if (t >= w.hissAt + 1.2) w.hissAt = t + 2.2 + rnd() * 2.6;
    else if (t >= w.hissAt && t - dt < w.hissAt) this.onHiss?.(this.rig.mouth.clone(), .7 + .3 * rnd());
    this.status = 'Warning you to keep off';
    this.lookPoint.copy(w.from); I.look = this.lookPoint;
    if (t > w.until || t > w.most) {
      this.warning = null;
      // Left alone it calms down where it is; pestered on, or a stranger to its visitor, it goes.
      const go = w.knocks > 2 || rnd() < .55 - .5 * this.trust;
      if (go && !this.night && this.seekShelter(false)) {this.clearT = -18 - rnd() * 16; this.status = 'Withdrawing to the hide'; return 0;}
      this.setMode('idle', 'Calming down'); this.holdFor = 20 + rnd() * 9;
      return 0;
    }
    // Broadside on it looks biggest. It turns on open sand only, and only if it has to.
    const broad = wrap(at - flank * Math.PI / 2);
    return t > .2 && t < 5 && this.surface.heightAt(I.x, I.z) < .12 && Math.abs(wrap(broad - I.heading)) > .3 ? this.turnToward(broad) : 0;
  }

  /** Seconds since a meal of greens or a drink ended. */
  private wipeT = Infinity;
  private wipes = 0;
  /** The tongue goes round the lips: along the upper one to one side, then back along the lower one, and once up over the nose. */
  private wipeLips(t: number) {
    const I = this.rig.inputs, stroke = [{from: 0, long: .85, a: -1, b: 1, up: .75}, {from: .95, long: .7, a: 1, b: -.7, up: 0}, {from: 1.8, long: .5, a: -.2, b: .15, up: 1}].find(s => t >= s.from && t < s.from + s.long);
    if (t < 1 / 90) this.wipes++;
    if (!stroke) return;
    const k = (t - stroke.from) / stroke.long, side = this.wipes % 2 ? 1 : -1;
    I.tongue = Math.min(1, Math.sin(k * Math.PI) * 1.6) * .85; I.tongueSide = side * (stroke.a + (stroke.b - stroke.a) * smoothstep01(clamp((k - .12) / .76, 0, 1))); I.tongueCurl = stroke.up;
    I.jaw = Math.max(I.jaw, .13 * I.tongue);
  }

  /** Lowers its head until the mouth meets water at this level, then laps, stopping now and then to swallow. */
  private lapAt(level: number, drinking: boolean, dt: number) {
    const I = this.rig.inputs, lap = this.lap;
    if (lap.pause <= 0) this.drinkPitch = clamp(this.drinkPitch - (this.rig.mouth.y - (level + 0.002)) * 22 * dt, -1.1, 0.2);
    this.poseGoal.headPitch = this.drinkPitch;
    this.rig.model.tongueWater = level - .002;
    if (drinking) {
      if (lap.pause > 0) {
        // tongue in, the throat works the water down
        lap.pause -= dt;
        I.swallow = Math.max(I.swallow, 0.22);
      } else {
        const before = lap.phase;
        lap.phase += dt / lap.period;
        I.tongue = lap.phase < 0.35 ? Math.sin((lap.phase / 0.35) * Math.PI) * lap.reach : 0;
        I.jaw = Math.max(I.jaw, I.tongue * 0.18);
        if (before <= 0.15 && lap.phase > 0.15) {
          this.needs.drink(.03);
          this.onLap?.(this.rig.mouth.clone());
        }
        if (lap.phase >= 1) {
          // No two strokes are alike, and after several it stops to swallow.
          lap.phase = 0; lap.period = 0.5 * (0.8 + 0.4 * rnd()); lap.reach = 0.75 + 0.25 * rnd();
          if (--lap.left <= 0) {lap.left = 5 + Math.floor(rnd() * 5); lap.pause = 0.6 + rnd() * 0.8;}
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  update(dt: number) {
    this.nav.heedPrey(this.mode === 'hunt' && this.prey ? this.prey.pos : null);
    this.t += dt;
    this.modeT += dt;
    const I = this.rig.inputs;
    this.captureWith=null;this.rig.model.tongueWater=-Infinity;
    {
      const decay = Math.exp(-dt / 150);
      for (let k = 0; k < this.visited.length; k++) this.visited[k] *= decay;
      this.visited[this.visitedCell(I.x, I.z)] += dt;
    }
    I.jaw = damp(I.jaw, 0, 6, dt);
    I.tongue = damp(I.tongue, 0, 12, dt);
    if (I.tongueSide || I.tongueCurl) {I.tongueSide = I.tongue < .02 ? 0 : damp(I.tongueSide, 0, 8, dt); I.tongueCurl = I.tongue < .02 ? 0 : damp(I.tongueCurl, 0, 8, dt);}
    I.lunge = damp(I.lunge, 0, 10, dt);
    I.shake = damp(I.shake, 0, 8, dt);
    if (this.mode !== 'hunt' || this.huntPhase !== 'strike') I.tongueReach = damp(I.tongueReach, 0, 20, dt);
    I.swallow = damp(I.swallow, 0, 3, dt);
    I.bob = damp(I.bob, 0, 20, dt);
    I.wave = 0;
    if (I.paddle) I.paddle = I.paddle < .012 ? 0 : damp(I.paddle, 0, 3, dt);
    this.chewNod = 0;
    if (this.mode !== 'bask') {
      // Leaving the lamp ends a gape; the mouth closes as slowly as it opened.
      this.gape = damp(this.gape, 0, 2.2, dt); this.gapeT = Math.min(this.gapeT, 0);
      if (this.mode === 'travel' || this.mode === 'idle') I.jaw = Math.max(I.jaw, this.gape);
    }
    I.display = damp(I.display, 0, 1.5, dt);
    // No evidence for a continuous cat-like predatory tail flick in Pogona.
    const twitch = 0;
    I.tailTwitch = damp(I.tailTwitch, twitch, 6, dt);
    let targetSpeed = 0, targetTurn = 0;
    this.lateralRequest=0;
    this.turnAhead=0;I.tailSteer=I.tailAside=I.tailLift=0;
    this.turned=damp(this.turned,wrap(I.heading-this.headingWas)/Math.max(dt,1e-4),8,dt);this.headingWas=I.heading;
    // Thermoregulation: the body follows its surroundings slowly; colour and
    // posture follow the body. A storm keeps it on edge.
    this.bodyTemp += (this.envTemp - this.bodyTemp) * (1 - Math.exp(-dt / 32));
    this.stress = Math.max(this.storm > 0.4 ? 0.45 * this.storm : 0, this.stress - dt / 18);
    I.tone = damp(I.tone, clamp((0.5 - this.bodyTemp) * 2.4, -1, 1), 0.4, dt);
    I.beardDark = damp(I.beardDark, Math.max(smoothstep01((this.stress - 0.25) / 0.5), this.guest?.black ?? 0), 1.5, dt);
    const flatGoal = this.mode === 'bask' ? clamp((0.9 - this.bodyTemp) * 2.2, 0.25, 1) * Math.min(1, 0.3 + this.lampOnIt) : this.mode === 'soak' || this.mode === 'sleep' ? 0.25 : 0;
    I.flatten = damp(I.flatten, Math.max(flatGoal, this.guest?.flat ?? 0), 1.2, dt);

    if (this.wipeT < 2.4) {if (this.mode === 'idle' || this.mode === 'bask' || this.mode === 'travel') this.wipeLips(this.wipeT); else this.wipeT = Infinity; this.wipeT += dt;}
    this.guest?.before(dt);
    if (this.mode !== 'display') {this.warning = null; I.sideLean = damp(I.sideLean, 0, 3, dt);}
    // A cricket in the jaws is always finished off, whatever interrupted the meal
    // (and after a long while it is simply swallowed, so one is never carried for ever).
    if (this.prey?.caught && !this.prey.eaten) {
      this.caughtT += dt;
      if (this.caughtT > 25) {this.prey.eaten = true; this.prey.group.visible = false; this.prey = null; this.onTongue = false;}
      else if (this.mode !== 'hunt' && this.mode !== 'startle' && this.mode !== 'travel') {
        this.onTongue = false;
        if (this.huntPhase !== 'grip' && this.huntPhase !== 'chew' && this.huntPhase !== 'swallow' && this.huntPhase !== 'lick') this.huntPhase = 'grip';
        this.phaseT = 0;
        this.setMode('hunt', 'Eating');
      }
    } else this.caughtT = 0;
    // Prey appearing interrupts calm activities.
    this.boredom = Math.max(0, this.boredom - dt);
    this.dread?.before(dt);
    if (!this.dread?.rules && !this.night && !this.sheltering && this.mode !== 'hunt' && this.mode !== 'startle' && (this.mode !== 'display' || this.displayKind === 'rival' && !!this.rival?.pauses) && this.mode !== 'held' && !this.dish?.inJaws && (this.preyT -= dt) <= 0) {
      this.preyT = .15;
      const near = this.mode !== 'sleep' ? this.preyAtMouth() : null;
      if (near) {
        this.startHunt(near);
        // One that needs no approach is taken at once.
        if (!this.huntDeparture && !this.caveExit && !this.bowlExit && !this.foodExit) this.huntPhase = 'fix';
      } else if (this.modeT > 0.8 && this.boredom <= 0) {
        // (In the middle of a climb it can only look; it sees to that first.)
        const climbing = this.mode === 'travel' && this.rig.traversing && !this.rig.canRedirect;
        const prey = climbing ? null : this.bestPrey(this.temptation, .6);
        const seen = prey ?? this.insects.nearest(this.rig.snout);
        if (prey && !prey.airborne) this.startHunt(prey);
        else if (seen && this.mode !== 'travel' && this.mode !== 'graze') {
          this.lookPoint.copy(seen.pos); this.looking = true; this.lookT = 0.8;
        }
        // (Only for as long as it rolls.)
        if (seen?.moving && this.mode === 'idle' && this.modeT > 1) this.status = 'Watching the ball';
        else if (this.mode === 'idle' && this.status === 'Watching the ball') this.status = 'Watching';
      }
    }
    this.noticeGreens();
    this.rival?.heed(this, dt);

    // Lights out: wind down promptly.
    if (this.night && (this.mode === 'bask' || this.mode === 'idle' || this.mode === 'display' || this.mode === 'dig') && this.modeT > 2.5) this.chooseActivity();

    // Its eyes are on the sides of its head: to watch something above it (a
    // finger, the camera, the lamp) it tilts its head to turn one eye up.
    I.headTilt = 0;
    if ((this.mode === 'idle' || this.mode === 'bask') && I.look && this.modeT > 1) {
      const d = this.tmpTilt.copy(I.look).sub(this.rig.snout);
      const len = Math.max(0.01, d.length());
      const upK = d.y / len;
      if (upK > 0.3 && len < 0.9) {
        const side = d.x * Math.sin(I.heading) + d.z * Math.cos(I.heading); // + = to its right
        I.headTilt = -Math.sign(side || 1) * clamp((upK - 0.3) * 1.3, 0, 0.42);
      }
    }
    switch (this.mode) {
      case 'bask': {
        // settles along the sandstone ledge first (it arrives facing however the path came in)
        if (this.faceHeading !== null && Math.abs(wrap(this.faceHeading - I.heading)) > 0.12 && this.modeT < 3) {
          targetTurn = this.turnToward(this.faceHeading);
          this.posePreset('alert');
          break;
        }
        this.posePreset('bask');
        this.status = this.bodyTemp < 0.42 ? 'Warming up under the lamp' : this.bodyTemp > 0.78 ? 'Hot: gaping to cool off' : 'Basking under the lamp';
        // Gaping (mouth held open) is how agamids shed excess heat.
        this.gapeT -= dt;
        // Half of them gape by 36.9 C, wider as the body warms; it opens slowly.
        const hot = smoothstep01((this.bodyTemp - 0.64) / 0.16);
        if (hot <= 0) this.gapeT = Math.min(this.gapeT, 0);
        if (this.gapeT < -12 && rnd() < dt * 0.35 * hot) this.gapeT = 8 + rnd() * 18;
        if (this.gapeT > 0) this.gape = damp(this.gape, 0.16 + 0.34 * hot, 0.9, dt); else this.gape = damp(this.gape, 0, 2.2, dt);
        I.jaw = Math.max(I.jaw, this.gape);
        this.poseGoal.lid = this.gapeT > 0 ? 0.7 : 0.85;
        this.idleLook(dt, 0.35);
        // a cold dragon stays put until it has warmed; a hot one soon moves off to cool
        const wants = this.needs.wantsGreens || this.needs.wantsWater;
        const done = this.bodyTemp > 0.5 ? this.modeT > (wants ? 30 : this.baskFor) : this.modeT > 150;
        if (done) this.chooseActivity();
        break;
      }
      case 'idle': {
        if (this.faceHeading !== null) targetTurn = this.turnToward(this.faceHeading);
        if (this.modeT > 0.3) this.posePreset(this.modeT < this.lookout && !this.inDen ? 'lookout' : this.modeT > 6 ? 'rest' : 'alert');
        this.idleLook(dt, 0.55);
        if (this.meal?.served && this.dish) {
          this.lookPoint.copy(this.dish.centre); this.lookPoint.y += this.dish.foodHeight; I.look = this.lookPoint;
        }
        if (this.modeT > (this.meal ? Math.min(this.holdFor, 2) : this.needs.wantsGreens ? Math.min(this.holdFor, 18) : this.holdFor)) {this.faceHeading = null; this.chooseActivity();}
        break;
      }
      case 'display': {
        if (this.displayKind === 'warn' && this.warning) {targetTurn = this.warnOff(dt); break;}
        if (this.displayKind === 'wave') {
          this.posePreset('alert'); this.poseGoal.headPitch = -.05;
          I.wave = this.modeT > .4 && this.modeT < 3.6 ? 1 : 0;
          if (this.modeT > 4 && !this.rig.digging || this.modeT > 9) this.setMode('idle', 'Watching');
          break;
        }
        if (!this.rival) {this.setMode('idle', 'Watching'); break;}
        const r = this.rival.act(this, dt);
        targetSpeed = r.speed; targetTurn = r.turn;
        break;
      }
      case 'travel': {
        const r = this.travel(dt);
        targetSpeed = r.speed; targetTurn = r.turn;
        break;
      }
      case 'drink': {
        if (this.faceHeading !== null && Math.abs(wrap(this.faceHeading - I.heading)) > 0.12 && this.modeT < 2) {
          targetTurn = this.turnToward(this.faceHeading);
          this.posePreset('alert');
          break;
        }
        this.posePreset('drink');
        this.status = 'Drinking';
        this.rig.inputs.look = null;
        this.lapAt(WATER_LEVEL, this.modeT > 0.8, dt);
        // A visit is about twenty laps with the head held still.
        if (this.modeT > 13 + rnd() * 90 * dt) {this.drinkPitch = -0.55; this.wipeT = 0; this.setMode('idle', 'Watching');}
        break;
      }
      case 'soak': {
        // Bearded dragons like a soak: belly down in the shallows, eyes half shut.
        this.posePreset('rest');
        this.poseGoal.clearance = -0.05;
        this.poseGoal.lid = 0.55;
        this.idleLook(dt, 0.2);
        if (this.modeT > 9 + rnd() * 500 * dt) this.chooseActivity();
        break;
      }
      case 'hunt': {
        const r = this.hunt(dt);
        targetSpeed = r.speed; targetTurn = r.turn;
        break;
      }
      case 'sleep': {
        if (this.modeT < 5 && Math.abs(wrap(this.restHeading - I.heading)) > 0.12) {
          targetTurn = this.turnToward(this.restHeading);
          this.posePreset('rest');
          I.look = null;
          break;
        }
        this.posePreset('sleep');
        I.look = null;
        this.status = this.modeT < 4 ? 'Falling asleep' : 'Asleep';
        if (!this.night && this.modeT > 3) {this.posePreset('alert'); this.setMode('idle', 'Waking up');}
        break;
      }
      case 'startle': {
        // Fright passes, even where it cannot get as far as it meant to.
        if(this.modeT>8&&!this.caveExit&&!this.rig.motion.transferring){this.arrive();break;}
        const r = this.travel(dt);
        targetSpeed = r.speed; targetTurn = r.turn;
        break;
      }
      case 'shelter': {
        // straighten up in the shelter, then settle low until the storm passes
        if (this.modeT < 3 && Math.abs(wrap(this.restHeading - I.heading)) > 0.15) {
          targetTurn = this.turnToward(this.restHeading);
          this.posePreset('alert');
          break;
        }
        if (this.night && this.modeT > 6 && !this.dread) {
          this.posePreset('sleep');
          I.look = null;
          this.status = 'Asleep in the cave';
        } else {
          this.posePreset('rest');
          this.poseGoal.headPitch = 0.1;
          this.poseGoal.lid = 0.8;
          this.status = this.storm > 0.2 || this.raining ? 'Sheltering in the cave' : 'Resting in the cave';
          this.idleLook(dt, 0.45);
        }
        // out again once the weather has been clear for a little while (in daylight)
        this.clearT = this.storm < 0.15 && !this.raining && !this.dread?.rules ? this.clearT + dt : 0;
        if (this.clearT > 6 && !this.night) {this.clearT = 0; this.hurry = false; this.posePreset('alert'); this.chooseActivity();}
        break;
      }
      case 'graze': {
        const r = this.graze(dt);
        targetSpeed = r.speed; targetTurn = r.turn;
        break;
      }
      case 'sip': {
        if (this.faceHeading !== null && Math.abs(wrap(this.faceHeading - I.heading)) > 0.12 && this.modeT < 2) {
          targetTurn = this.turnToward(this.faceHeading);
          this.posePreset('alert');
          break;
        }
        this.posePreset('alert');
        this.status = 'Lapping droplets off the leaves';
        this.lookPoint.copy(this.sipTip); this.looking = true; I.look = this.lookPoint;
        // keep the snout on the leaf: small turns of the body and a stretch of the neck
        {
          const want = Math.atan2(-(this.sipTip.z - I.z), this.sipTip.x - I.x);
          if (Math.abs(wrap(want - I.heading)) > 0.04) targetTurn = this.turnToward(want) * 0.5;
          const reach = Math.hypot(this.sipTip.x - I.x, this.sipTip.z - I.z) - Math.hypot(this.rig.mouth.x - I.x, this.rig.mouth.z - I.z);
          I.lunge = Math.max(I.lunge, clamp(reach / 0.03, 0, 0.3));
        }
        // stretch up (or dip) until the mouth meets the leaf tip, then lap at it
        this.poseGoal.chestLift = 1.15;
        this.sipPitch = clamp(this.sipPitch - (this.rig.mouth.y - this.sipTip.y) * 18 * dt, -0.5, 0.35);
        this.poseGoal.headPitch = this.sipPitch;
        const lapT = this.modeT - 0.9;
        if (lapT > 0) {
          const ph = (lapT * 1.6) % 1;
          I.tongue = Math.max(I.tongue, ph < 0.4 ? Math.sin((ph / 0.4) * Math.PI) * 0.85 : 0);
          I.jaw = Math.max(I.jaw, I.tongue * 0.15);
          const lap = Math.floor(lapT * 1.6);
          if (lap > this.lapCount && ph > 0.2) {this.lapCount = lap; this.onSip?.(this.sipTip);}
        }
        if (this.modeT > 5 + rnd() * 60 * dt) {this.lapCount = 0; this.lastSip = this.t; this.setMode('idle', 'Watching');}
        break;
      }
      case 'hand':
      case 'held': {
        const r = this.guide?.act(dt);
        if (!r) {this.setMode('idle', 'Watching'); break;}
        targetSpeed = r.speed; targetTurn = r.turn;
        break;
      }
      case 'rub': {
        const r = this.rubbing?.act(dt);
        if (!r) {this.setMode('idle', 'Watching'); break;}
        targetSpeed = r.speed; targetTurn = r.turn;
        break;
      }
      case 'water': {
        const r = this.water?.step(dt);
        if (r) {targetSpeed = r.speed; targetTurn = r.turn;} else this.setMode('idle', 'Watching');
        break;
      }
      case 'dig': {
        this.status = 'Digging a hollow in the sand';
        const r = this.digging(dt);
        targetSpeed = r.speed; targetTurn = r.turn;
        break;
      }
      case 'petted': {
        this.posePreset('rest');
        this.poseGoal.lid = 0.15;
        this.poseGoal.headPitch = -0.1;
        I.look = null;
        if (this.ducking) {
          // Flat to the ground, head drawn away, eyes open: it lets it pass, and does not like it.
          Object.assign(this.poseGoal, {clearance: -.08, chestLift: -.15, headPitch: -.30, lid: .7});
          if (this.modeT > 1.8) {this.ducking = false; this.setMode('idle', 'Watching you');}
        } else if (this.modeT > 3) this.setMode('idle', 'Watching');
        break;
      }
    }
    this.guest?.after(dt);
    this.habits.after(dt);
    this.dread?.after(dt);
    const sand=this.throwing;
    if(sand){
      // Moved and thrown over the same few ticks, so that no hollow or heap pops up at once.
      this.surface.sand.scoop(sand.spot,sand.dir,sand.share,this.rig.standing(),sand.reach);
      this.onDig?.(sand.at,sand.dir,sand.strength,sand.count);sand.at.addScaledVector(sand.dir,sand.strength*.007);if(--sand.left<=0)this.throwing=null;
    }
    // Whatever calls it away, the working paw goes down first.
    if(this.mode!=='dig'&&this.mode!=='display'&&this.rig.digging&&!this.habits.busy)this.rig.endDig();
    // Losing interest in prey does not cancel an unfinished physical recovery.
    // Keep the supported withdrawal active through a resting activity, and
    // defer new prey until the paw has landed. Otherwise idle froze the root
    // while a returning hind foot still needed a weight shift to touch down.
    if(this.rig.needsRecovery&&!['travel','startle','hunt'].includes(this.mode)){
      const mode=this.mode;
      this.posePreset('walk');I.look=null;
      const recovery=this.travel(dt);
      this.mode=mode;this.status='Settling a foot';
      targetSpeed=recovery.speed;targetTurn=recovery.turn;
    }
    if (this.raining && this.mode !== 'sleep' && rnd() < dt * 0.15) I.tongue = Math.max(I.tongue, 0.6);
    // mist on the face: blink, and lick it off the lips
    if (this.snoutLickT > 0) {
      this.snoutLickT -= dt;
      const ph = (this.snoutLickT * 2.2) % 1;
      if (this.mode !== 'hunt') I.tongue = Math.max(I.tongue, ph > 0.6 ? Math.sin(((ph - 0.6) / 0.4) * Math.PI) * 0.7 : 0);
    }

    const resting=(['idle','bask','sleep','shelter','petted','held'].includes(this.mode)||this.mode==='water'&&!!this.water?.still)&&Math.abs(targetSpeed)<.005&&Math.abs(targetTurn)<.1&&!this.lateralRequest;
    const transition=this.restTransition.update(dt,resting,this.rig.motion.transferring,this.rig.motion.speed,this.rig.motion.turnRate);
    targetSpeed*=transition.advance;
    I.restAdjustment=transition.adjust;
    // Snappy acceleration and braking: bursts, not glides.
    const push=damp(this.speed, targetSpeed, targetSpeed > this.speed ? 9 : 14, dt)-this.speed;
    this.speed += I.lunge>.05 ? push : clamp(push,-1.35*dt,1.35*dt);
    this.turn = damp(this.turn, targetTurn, 5, dt);
    this.lateralSpeed=damp(this.lateralSpeed,this.lateralRequest,12,dt);
    if(!this.lateralRequest&&Math.abs(this.lateralSpeed)<.0001)this.lateralSpeed=0;
    I.lateralSpeed=this.lateralSpeed;
    I.speed = this.speed;
    I.turnRate = this.turn;
    if(!this.caveExit)this.exitSide=this.exitDoubt=0;
    this.trailT=this.about?1.2:Math.max(0,this.trailT-dt);I.wheeling=!!this.about;
    if(I.tailSteer||this.surface.heightAt(I.x,I.z)>.12){this.tailCrossing=false;this.flick=null;}
    else this.swingTail(dt);
    const oldHeading=I.heading;
    I.heading = wrap(I.heading + this.turn * dt);
    const oldX = I.x, oldZ = I.z;
    const nx = I.x + (Math.cos(I.heading)*this.speed+Math.sin(I.heading)*this.lateralSpeed)*dt;
    const nz = I.z + (-Math.sin(I.heading)*this.speed+Math.cos(I.heading)*this.lateralSpeed)*dt;
    // The hide's straight entry is narrower than the grid's turning margin.
    // Its aligned forward/backward motion is still checked by actual body and
    // foot contacts; an inflated navigation cell must not stop it in the doorway.
    // Permit the small lateral correction from the staging stance. A 25 mm
    // navigation strip could reject the first step before the body
    // converged to the centreline, causing endless forward/backward retries.
    // Actual mesh, limb and toe clearance still approve every accepted pose.
    const enteringForPrey=this.mode==='hunt'&&this.huntPhase==='approach'&&this.preyVisible
      &&atHide(this.observation.position.x,this.observation.position.z,.15)
      &&Math.abs(wrap(I.heading-Math.PI/2))<.15&&nz>HIDE.z+.215;
    const alignedHide=(this.caveEntering||this.caveExit!==0||enteringForPrey)&&Math.abs(nx-DEN.x)<.06&&nz>HIDE.z-.10&&nz<HIDE.z+.31&&this.surface.heightAt(nx,nz)<.12;
    const huntDoorway=this.mode==='hunt'&&!this.caveExit&&!alignedHide&&atHide(nx,nz,.26,.14)
      &&nz<I.z&&this.surface.heightAt(nx,nz)<.12;
    // A 25 mm recovery can cross the grid's inflated turning margin while
    // remaining on level sand. The actual torso, limb and sole constraints
    // still accept every tick; the grid must not veto its only clear side.
    const supportedRecoveryStep=this.retreatT>0&&this.retreatLeft>0&&this.rig.maneuver!=='climb'
      &&this.surface.heightAt(nx,nz)<.12&&Math.abs(this.surface.heightAt(nx,nz)-this.surface.heightAt(I.x,I.z))<.008;
    if (!huntDoorway&&(Math.hypot(this.speed,this.lateralSpeed) < 1e-4 || ((this.nav.walkable(nx, nz)||alignedHide||supportedRecoveryStep) && this.nav.canTraverse(I.x, I.z, nx, nz)) || !this.nav.walkable(I.x, I.z))) {I.x = nx; I.z = nz; this.blockedT = 0;}
    else {this.speed *= 0.5; this.blockedT += dt;}
    // The gait follows actual progress; an obstacle cannot make it paddle in place.
    I.speed = Math.sign(this.speed) * Math.hypot(I.x - oldX, I.z - oldZ) / Math.max(dt, 1e-6);
    if(this.lateralSpeed){
      I.speed=((I.x-oldX)*Math.cos(I.heading)-(I.z-oldZ)*Math.sin(I.heading))/dt;
      I.lateralSpeed=((I.x-oldX)*Math.sin(I.heading)+(I.z-oldZ)*Math.cos(I.heading))/dt;
    }
    const movedX = I.x, movedZ = I.z;
    // Pose eases toward its goal.
    const p = this.pose, g = this.poseGoal;
    p.clearance = damp(p.clearance, g.clearance, transition.bodyRate, dt);
    p.chestLift = damp(p.chestLift, g.chestLift, transition.bodyRate, dt);
    p.headPitch = damp(p.headPitch, g.headPitch, transition.headRate, dt);
    p.lid = damp(p.lid, g.lid, this.mode === 'sleep' ? 0.6 : 5, dt);
    p.breath = damp(p.breath, g.breath, transition.breathRate, dt);
    I.clearance = p.clearance + (Math.abs(this.speed) > 0.02 ? 0.2 : 0);
    I.chestLift = p.chestLift + I.bob;
    I.headPitch = p.headPitch + this.chewNod;
    I.lid = p.lid;
    I.breath = p.breath;
    // 0..1 body temperature spans 20 to 44 degrees; it gapes near 37 and seeks shade above.
    I.temperature = 20 + this.bodyTemp * 24;
    I.alarm = this.stress;
    I.tailRaise = this.mode === 'travel' ? this.tailUp : this.mode === 'startle' ? 1
      // A dragon that has spotted prey stalks it with the tail curved up.
      : this.mode === 'hunt' && (this.huntPhase === 'notice' || this.huntPhase === 'approach' || this.huntPhase === 'fix') ? .7 : 0;
    I.tracking=this.mode==='hunt'||this.mode==='rub'||this.mode==='graze'&&this.grazePhase==='reach';
    const previousMouth=this.rig.mouth.clone(),previousTongue=this.rig.model.tongueTip.clone();
    this.rig.update(dt);
    // (A chest the supports kept down goes on from there, and does not spring up when let go.)
    p.chestLift = I.chestLift - I.bob;
    // A valid planted-foot pivot can temporarily block translation at a grid
    // corner. Count only an actually blocked stance toward route retries,
    // rather than exhausting them while the accepted heading is advancing.
    if(Math.abs(wrap(I.heading-oldHeading))>.0005)this.blockedT=0;
    this.needs.update(dt,Math.hypot(I.x-oldX,I.z-oldZ),Math.abs(this.rig.motion.speed)<.003);
    this.carryGreens(dt);
    // Resolve feeding only after the contact solver has accepted the body/head
    // pose. An intended lunge which terrain prevents cannot catch anything.
    this.aimTongue(dt);
    if(this.captureWith&&this.prey&&!this.prey.caught){
      const tongue=this.captureWith==='tongue',c=this.prey;
      const n=NATURE[c.kind],preyCentre=c.pos.clone();preyCentre.y+=n.middle;
      if((!tongue||this.rig.model.tongueReaches(preyCentre))&&(touchesPrey(preyCentre,tongue?previousTongue:previousMouth,
        tongue?this.rig.model.tongueTip:this.rig.mouth,tongue?.011:.018,this.surface.tailContacts)
        // What the tongue is seen to come down on, it has.
        ||tongue&&this.phaseT<.27&&touchesPrey(preyCentre,this.rig.model.tongueTip,this.rig.model.tongueShown,backOf(c.kind)+TIP-n.middle+.0025,this.surface.tailContacts)
        // The jaws, as wide as they are, shut on whatever part of a long body lies between them.
        ||!tongue&&c.line?.some(p=>touchesPrey(p,this.rig.mouth,this.rig.snout,.014,this.surface.tailContacts)))){
        if(n.toy||this.shoving)c.startle(this.rig.mouth);
        else{c.caught=true;c.airborne=false;this.onTongue=tongue;this.seized.pos.copy(c.pos);this.seized.turn.copy(c.group.quaternion);
          const {line}=c,lies=line?line[0].clone().sub(line[line.length-1]):new THREE.Vector3(1,0,0).applyQuaternion(c.group.quaternion);
          this.shownSide=lies.dot(new THREE.Vector3().crossVectors(this.rig.headForward,new THREE.Vector3(0,1,0)))<0?-1:1;}
      }
    }
    // Measure accepted motion, including turns. A stuck airborne foot must
    // not disable recovery indefinitely, and a healthy pivot is progress.
    const travelling=this.mode==='travel'||this.mode==='startle'||(this.mode==='hunt'&&(this.huntPhase==='approach'||this.huntDeparture));
    // Direct cave/bowl approaches run before the route's pause/head-lead
    // timers. Those dormant timers must not suppress their stall detection.
    const directApproach=this.caveExit!==0||this.caveEntering||this.bowlExit!==null;
    if(travelling && (directApproach||(this.pauseT<=0&&this.leadT<=0)) && this.retreatT<=0){
      this.stallT+=dt;
      if(Math.hypot(I.x-this.stallRef.x,I.z-this.stallRef.y)>.004 || Math.abs(wrap(I.heading-this.stallHeading))>.06){
        this.stallT=0;this.stallRef.set(I.x,I.z);this.stallHeading=I.heading;
      }
    }else{this.stallT=0;this.stallRef.set(I.x,I.z);this.stallHeading=I.heading;}
    // Retrying and withdrawing must not reset the lifetime of a genuinely
    // blocked journey. After several seconds without accepted body progress,
    // stop on real supports and reassess instead of stepping in place forever.
    const routeActive=this.mode==='travel';
    if(!routeActive||Math.hypot(I.x-this.travelProgressAt.x,I.z-this.travelProgressAt.y)>.003
      ||Math.abs(wrap(I.heading-this.travelProgressAt.z))>.06){
      this.travelNoProgress=0;this.travelProgressAt.set(I.x,I.z,I.heading);
    }else if(directApproach||this.pauseT<=0||this.retreatT>0)this.travelNoProgress+=dt; // (a pause to look about is no obstacle)
    if(this.travelNoProgress>4.5&&!this.steppedBack&&!directApproach&&!this.rig.motion.transferring){
      // Most stalls clear by themselves within a few seconds. Before it gives up it
      // goes back, once a trip, a few steps the way it came, which is known to be
      // clear, so that the feet come down differently at the next try.
      this.steppedBack=true;this.pivotRecovery=null;this.about=null;
      this.retreatSign=this.foodExit||this.climbBacking?1:-1;this.retreatLeft=.05;this.retreatT=4;this.retreatReversed=true;this.retreatSide=0;
    }
    if(this.travelNoProgress>6&&!this.rig.motion.transferring){
      this.nav.avoidApproach(I.x,I.z,I.heading);
      this.path=[];this.faceHeading=null;this.retreatT=0;this.retreatLeft=0;this.retreatSide=0;
      this.speed=0;this.turn=0;I.speed=0;I.turnRate=0;
      this.posePreset('alert');this.setMode('idle','Pausing to reassess the route');
      this.boredom=Math.max(this.boredom,3);this.travelNoProgress=0;
    }
    const turningBlocked=Math.abs(this.turn)>.3 && !this.rig.placingFoot && Math.abs(wrap(I.heading-oldHeading))<.0001;
    this.turnStallT=turningBlocked ? this.turnStallT+dt : Math.max(0,this.turnStallT-dt);
    if(this.retreatLeft>0 && (this.speed*this.retreatSign>0||this.lateralSpeed*this.retreatSide>0))this.retreatLeft=Math.max(0,this.retreatLeft-Math.hypot(I.x-oldX,I.z-oldZ));
    // Walking on the spot: the rig shoved the body back off the glass or a stone
    // it was walking into (see travel)
    const back = -((I.x - movedX) * Math.cos(I.heading) - (I.z - movedZ) * Math.sin(I.heading));
    this.pushedT = !this.rig.placingFoot && this.speed > 0.01 && back > 0.5 * this.speed * dt ? this.pushedT + dt : Math.max(0, this.pushedT - dt);
    // A caught cricket is held crosswise in the jaws, sticking out of one side
    // and drawn further in with every bite.
    if (this.prey && this.prey.caught && this.onTongue) {
      // stuck to the tongue as it reels in
      this.prey.pos.copy(this.rig.model.tongueTip);
      // (It is seen to hang by its back from the underside of the tip.)
      if (this.phaseT < .27) this.prey.group.position.copy(this.seized.pos);
      else {this.prey.group.position.copy(this.rig.model.tongueShown); this.prey.group.position.y -= (this.prey.kind === 'blueberry' ? .0108 : backOf(this.prey.kind)) + TIP;}
      this.seized.shown.copy(this.prey.group.position); this.seized.turn.copy(this.prey.group.quaternion); this.letGo = 0;
    } else if (this.prey && this.prey.caught) {
      const c = this.prey;
      const fwd = this.rig.headForward;
      const lat = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(this.preySide);
      const upH = new THREE.Vector3().crossVectors(lat, fwd).normalize().multiplyScalar(this.preySide);
      const out = (0.006 + 0.004 * (1 - c.consumed)) * (1 - c.consumed * 0.7) * NATURE[c.kind].side;
      c.jaws = out;
      c.pos.copy(this.rig.mouth).addScaledVector(lat, out).addScaledVector(upH, -0.0022);
      if (this.shownSide !== this.preySide) {lat.negate(); upH.crossVectors(lat, fwd).normalize().multiplyScalar(this.shownSide);}
      c.group.position.copy(this.rig.mouth).addScaledVector(lat, out).addScaledVector(upH, -0.0022);
      // the cricket's head points out of the side of the mouth, its back up
      const m = new THREE.Matrix4().makeBasis(lat, upH, new THREE.Vector3().crossVectors(lat, upH));
      c.group.quaternion.setFromRotationMatrix(m);
      c.group.rotation.order = 'XYZ';
      if (NATURE[c.kind].big && this.caughtT < .12) {
        // What is this long or broad is seen to be drawn to the lips.
        const k = smoothstep01(this.caughtT / .12); c.pos.lerpVectors(this.seized.pos, c.pos, k); c.group.position.lerpVectors(this.seized.pos, c.group.position, k);
        c.group.quaternion.copy(this.seized.turn.clone().slerp(c.group.quaternion, k));
      } else if (this.letGo < .1) {
        // The jaws take it over from the tongue and turn it across.
        const k = smoothstep01((this.letGo += dt) / .1); c.group.position.lerpVectors(this.seized.shown, c.group.position, k);
        c.group.quaternion.copy(this.seized.turn.clone().slerp(c.group.quaternion, k));
      }
    }
  }

  /** The tongue is seen to come down on the back of its prey, to stick there, and to bring it in. */
  private aimTongue(dt: number) {
    const {model} = this.rig, reach = this.rig.inputs.tongueReach, c = this.prey, aim = model.tongueAim;
    if (this.mode !== 'hunt' || this.huntPhase !== 'strike' || !this.tongueStrike || !c || reach <= 0) {if (aim.lengthSq() > 0) aim.multiplyScalar(Math.exp(-dt * 30)); if (aim.lengthSq() < 1e-10) aim.set(0, 0, 0); return;}
    const n = NATURE[c.kind];
    if (this.phaseT < .27) {
      const goal = (this.onTongue ? this.seized.pos : c.pos).clone();
      if (!n.toy) goal.y += backOf(c.kind) + TIP;
      this.tongueGrip.copy(goal).sub(model.tongueTip); if (!this.onTongue) this.tongueGrip.clampLength(0, model.tongueReaches(goal) ? .014 : 0);
      aim.copy(this.tongueGrip).multiplyScalar(smoothstep01(clamp(reach / .45, 0, 1)));
    } else aim.copy(this.tongueGrip).multiplyScalar(smoothstep01(reach / .6));
    model.syncAttachments();
  }

  turnToward(h: number) {
    const e = this.turnAhead = this.clearTurnError(h);
    const pace = Math.max(1.25, this.turnPace(e));
    return Math.abs(e) < 0.06 ? 0 : clamp(e * 3.2, -pace, pace);
  }

  /** With open sand all round, it comes about in a second or two, the trunk
   * bent into the turn; anywhere tighter it takes its time. */
  private turnPace(e:number){return this.about&&Math.abs(e)>.4&&this.surface.heightAt(this.rig.inputs.x,this.rig.inputs.z)<.12?2:1.15;}

  /** Where, facing along the case, the whole animal comes about cleanly, and
   * which way round (+1 = left, 0 = either). By the front pane that is with the head to the
   * glass, so that the tail swings over the open sand, not along the pane. */
  private cleanAbout(x:number,z:number,heading:number){
    return ABOUT.find(p=>p.facing*Math.cos(heading)>.5&&x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1);
  }

  /** Where the tail could not follow it round, a dragon does not wheel on the
   * spot: it walks on a few steps to open sand and comes about there. */
  private makeRoom(){
    this.turnPlace=null;
    const I=this.rig.inputs;
    if(this.mode==='hunt'||this.path.length<2||this.caveApproach&&this.caveEntering||this.caveExit||this.bowlExit||this.foodExit
      ||this.surface.heightAt(I.x,I.z)>.12||this.rig.traversing||Math.abs(Math.cos(I.heading))<.5)return;
    const next=this.pathPoint(Math.min(.15,this.remaining()),AHEAD);
    if(Math.abs(wrap(Math.atan2(-(next[1]-I.z),next[0]-I.x)-I.heading))<1.9||this.cleanAbout(I.x,I.z,I.heading))return;
    // Only a few steps: a longer way round costs more time than it spares the tail.
    let best:[number,number]|null=null,least=.15;
    for(const p of ABOUT){
      // (Hard against the pane, walking away from it is already half the turn.)
      if(p.facing*Math.cos(I.heading)<.5||I.z>p.z1)continue;
      const z=clamp(I.z,p.z0+.01,p.z1-.01),x=clamp(I.x+p.facing*Math.abs(z-I.z)*1.5,p.x0+.015,p.x1-.015),far=Math.hypot(x-I.x,z-I.z);
      const aside=Math.abs(wrap(Math.atan2(-(z-I.z),x-I.x)-I.heading));
      // (it does not back up for this, nor turn half round to get there)
      if(far+aside*.08>least||aside>1.1||!this.nav.reachable(x,z)||!this.nav.lineClear(I.x,I.z,x,z,Infinity))continue;
      least=far+aside*.08;best=[x,z];
    }
    if(!best)return;
    this.turnPlace=best;this.path=[[I.x,I.z],best];this.pathI=1;
  }

  /** Room for the tail between the hips and the front pane. */
  private get roomBehind(){return TANK.d/2-.009-this.rig.spinePoints()[5].z;}

  /** Whether turning by e swings the tail past the point where it would aim
   * straight at the pane, with less room there than it is long. */
  private tailMeetsGlass(e:number){
    if(this.roomBehind>.26)return false;
    const to=wrap(Math.PI/2-this.rig.inputs.heading);
    return e>0?to>0&&to<e:to<0&&to>e;
  }

  /** How far past straight at the pane the hips already aim the tail, toward a
   * flank (+1 = right), in rad. */
  private hipsPastPane(side:number){const h=this.rig.inputs.heading;return Math.atan2(-Math.cos(h)*side,Math.sin(h));}

  /** Draws the tail toward one flank, just far enough to lie clear of the glass,
   * so that the turn cannot double it up. */
  private steerTail(side:number,effort:number){
    const I=this.rig.inputs,length=this.rig.tailLength,room=this.roomBehind-.03;
    if(room>length||Math.sin(I.heading)<=0)return;
    // Clear of the front pane, but not on into the side one.
    const beside=TANK.w/2-.029-side*this.rig.spinePoints()[5].x;
    const clear=Math.min(Math.acos(clamp(room/length,-1,1)),beside<length?Math.asin(Math.max(0,beside/length)):Math.PI);
    // Once the hips alone keep it clear, it goes slack and trails.
    const bend=clear-this.hipsPastPane(side);
    I.tailAside=side*clamp(bend,0,1.5);I.tailSteer=effort*clamp(bend/.2,0,1);
  }

  /** Coming about beside the pane, the tail lies along the glass until the hips
   * are about to square up to it, then is flicked over to the other side and
   * laid down there, instead of being dragged round doubled up. */
  private swingTail(dt:number){
    const I=this.rig.inputs,length=this.rig.tailLength,room=this.roomBehind-.015;
    const turning=Math.abs(this.turnAhead)>=(this.tailCrossing?.2:.5)&&this.turn*this.turnAhead>0;
    const flick=this.flick,side=flick?.side??(Math.sign(this.turnAhead)||this.tailSide);
    const over=(this.rig.tailPoint(10).x-this.rig.spinePoints()[5].x)*side;
    if(flick){
      flick.time+=dt;
      if(!flick.down&&over>.07){flick.down=true;flick.time=0;this.tailCrossing=false;this.tailSide=side;}
      // Only turning back the other way before the hips are round calls it off.
      const back=this.turnAhead*side<-.2;
      if(room>length||flick.time>(flick.down?.5:1.2)||(flick.down?back:flick.across?back&&this.hipsPastPane(side)<0:!turning)){
        this.flick=null;this.tailCrossing=false;return;
      }
      if(flick.down){this.steerTail(side,1);return;}
    }else{
      // Once over, it stays on that side however slowly the feet bring the hips
      // round, even while they shuffle for a place to stand.
      const past=this.hipsPastPane(side),held=side===this.tailSide&&over>.05&&past<.15&&past>-.6;
      if(!held)this.tailSide=0;
      if(room>length||!turning&&!held){this.tailCrossing=false;return;}
      if(over>(this.tailCrossing?.07:0)){this.tailCrossing=false;this.steerTail(side,1);return;}
      if(this.tailMeetsGlass(this.turnAhead))this.tailCrossing=true;
      if(!this.tailCrossing)return;
    }
    // Near enough, and soon at the rate the body really comes round: up first,
    // then across. It turns in jerks, step by step, so neither is taken back.
    const left=-this.hipsPastPane(side),due=left/Math.max(.05,this.turned*side);
    if(left<.35&&due<.6)this.flick??={side,time:0,across:false,down:false};
    if(this.flick&&(left<.3&&due<.2||this.flick.time>.4))this.flick.across=true;
    this.steerTail(this.flick?.across?side:-side,this.flick?.across?1:.8);
    if(this.flick)I.tailLift=.75*clamp((length/Math.max(room,.02)-1)/.3,0,1);
  }

  /** A short turn through the front pane is not a usable turn. Compare the
   * head's swept outline in both directions before committing the feet. */
  private clearTurnError(heading:number){
    const I=this.rig.inputs,e=wrap(heading-I.heading);
    if(Math.abs(e)<.25){this.about=null;return e;}
    // Once it has begun a wide turn one way, it sees it through that way.
    if(this.mode!=='hunt'&&this.mode!=='startle'&&!this.inDen&&this.surface.heightAt(I.x,I.z)<.12){
      if(this.about&&(this.t>this.about.until||Math.abs(wrap(heading-this.about.heading))>.6))this.about=null;
      if(!this.about&&this.t>this.aboutAgain&&Math.abs(e)>1.9){
        const clean=this.cleanAbout(I.x,I.z,I.heading);
        // (A paw without room can hold it up; after a while it takes whichever way goes.)
        if(clean){this.about={side:clean.side||Math.sign(e),heading,until:this.t+4.5};this.aboutAgain=this.t+12;}
      }
      if(this.about)return this.about.side*e>0||Math.abs(e)<1.2?e:e+this.about.side*Math.PI*2;
    }
    if(I.z<FRONT-.16)return e;
    const extent=(turn:number)=>{
      let z=I.z;for(let i=0;i<=16;i++)z=Math.max(z,I.z-Math.sin(I.heading+turn*i/16)*.13+.025);
      return z;
    };
    const alternate=e-Math.sign(e)*Math.PI*2;
    return extent(e)>FRONT-.015&&extent(alternate)<extent(e)-.012?alternate:e;
  }

  private idleLook(dt: number, cameraBias: number) {
    this.lookT -= dt;
    const I = this.rig.inputs;
    // Nose to the back wall there is nothing to turn to; only the eyes move.
    if (this.inDen && Math.sin(I.heading) > 0) {this.looking = false; I.look = null; return;}
    if (this.lookT < 0) {
      this.lookT = this.restTransition.settled>2?2.5+rnd()*5:0.8 + rnd() * 3;
      const r = rnd();
      if (r < cameraBias && this.cameraPos.distanceTo(this.rig.snout) < 3.3) {this.lookPoint.copy(this.cameraPos); this.looking = true;}
      else if (r < cameraBias + 0.35) {
        this.lookPoint.set(I.x + (rnd() - 0.5) * 0.6, this.rig.snout.y + (rnd() - 0.3) * 0.15, I.z + (rnd() - 0.5) * 0.4);
        this.looking = true;
      } else this.looking = false;
    }
    I.look = this.looking ? this.lookPoint : null;
  }

  private lookAtCamera() {
    this.lookPoint.copy(this.cameraPos);
    this.rig.inputs.look = this.lookPoint;
  }

  /** Free to turn to something new: awake, on open footing, and with nothing more pressing in hand. */
  get attentive() {
    const r = this.rig;
    if (this.night || this.sheltering || this.inDen || this.meal?.served || this.prey?.caught || this.dish?.inJaws || this.bodyTemp < .33 || this.modeT < .8) return false;
    if (this.caveExit || this.bowlExit || this.foodExit || this.caveEntering || r.traversing || !r.canRedirect || r.needsRecovery || r.digging) return false;
    return this.mode === 'idle' || this.mode === 'bask' || this.mode === 'dig' && this.dig.phase === 'look'
      || this.mode === 'travel' && (this.after === 'idle' || this.after === 'bask' || this.after === 'dig');
  }
  /** Something large and new in the case has its attention sooner: on its way anywhere, and between two mouthfuls of greens. */
  get stirrable() {
    const r = this.rig;
    if (this.night || this.sheltering || this.inDen || this.prey?.caught || this.dish?.inJaws || this.bodyTemp < .33 || this.modeT < .4) return false;
    // (At rest it may well stand on uneven stone: it can walk off from there all the same.)
    const rests = (this.mode === 'idle' || this.mode === 'bask') && Math.abs(r.motion.speed) < .001 && !r.motion.transferring;
    if (this.caveExit || this.bowlExit || this.foodExit || this.caveEntering || r.traversing || !(r.canRedirect || rests) || r.needsRecovery || r.digging) return false;
    return this.mode === 'idle' || this.mode === 'bask' || this.mode === 'graze' || this.mode === 'dig' && this.dig.phase === 'look'
      || this.mode === 'travel' && this.after !== 'shelter' && this.after !== 'display';
  }
  /** In its hide by day, from where there is little to be seen. */
  get hidden() {return this.inDen && !this.night;}
  /** After the ball, not after food. */
  get playing() {return !!this.prey && !!NATURE[this.prey.kind].toy;}
  /** Lying in its hide by day, it has heard something: it does not lie there much longer. */
  rouse(within: number) {if (this.inDen && this.mode === 'idle' && !this.night && !this.sheltering) this.holdFor = Math.min(this.holdFor, this.modeT + within);}
  /** Stops whatever it was about, for the other dragon; and turns from it again. */
  attend(status: string) {if (this.meal) this.meal.from = undefined; this.path = []; this.displayKind = 'rival'; this.faceHeading = null; this.setMode('display', status);}
  dismiss(status: string) {this.path = []; this.faceHeading = null; this.setMode('idle', status); this.holdFor = 4 + rnd() * 8;}
  /** Walks off to somewhere else on the sand. */
  stroll() {
    const I = this.rig.inputs;
    for (let k = 0; k < 14; k++) {
      const p = this.nav.randomPoint(rnd);
      if (p && Math.hypot(p[0] - I.x, p[1] - I.z) > .45 && this.surface.heightAt(p[0], p[1]) < .12 && this.goTo(p[0], p[1], 'idle')) return true;
    }
    return false;
  }

  startle(from: THREE.Vector3) {
    const I = this.rig.inputs;
    this.stress = Math.min(1, this.stress + 0.35);
    // Already in its refuge, it flinches and stays put.
    if (this.inDen && Math.sin(I.heading) > 0) {this.pose.lid = 0.1; this.pose.headPitch -= 0.15; return;}
    const away = Math.atan2(-(I.z - from.z), I.x - from.x);
    const dist = 0.1 + rnd() * 0.08;
    const tx = I.x + Math.cos(away) * dist, tz = I.z - Math.sin(away) * dist;
    if (this.goTo(tx, tz, 'idle', 0.38)) {
      this.mode = 'startle';
      this.status = 'Startled';
      this.burstLeft = dist;
      this.faceHeading = Math.atan2(-(from.z - tz), from.x - tx);
    }
  }

  /** Arrived (or gave up): settle into whatever the trip was for. */
  /** Its nose is all but touching the glass it faces. */
  private get nearPane() {
    const {snout, inputs: I} = this.rig;
    return Math.cos(I.heading) * Math.sign(snout.x) > .5 && TANK.w / 2 - Math.abs(snout.x) < .03 || -Math.sin(I.heading) * Math.sign(snout.z) > .5 && TANK.d / 2 - Math.abs(snout.z) < .03;
  }

  private arrive() {
    if (this.mode === 'hunt') {this.pathI = this.path.length; return;}
    // At the open place it came to for the turn: now on to where it was going.
    if (this.turnPlace && this.mode === 'travel' && this.replan()) return;
    this.path = [];
    this.lookout = this.dash && !this.night ? 3 + rnd() * 5 : 0;
    if (this.mode === 'startle') {this.setMode('idle', 'Watching'); return;}
    this.setMode(this.after, this.after === 'bask' ? 'Basking under the lamp' : this.after === 'drink' ? 'Drinking' : this.after === 'sleep' ? 'Asleep' : this.after === 'soak' ? 'Soaking in the shallows' : this.after === 'shelter' ? 'Sheltering in the cave' : this.after === 'graze' ? 'Eating greens' : this.after === 'dig' ? 'Digging a hollow in the sand' : this.after === 'sip' ? 'Lapping droplets off the leaves' : 'Watching');
    if (this.after === 'dig') {
      this.lastDig = this.t;
      this.dig = {phase: 'scoop', side: rnd() < .5 ? -1 : 1, bouts: 5 + Math.floor(rnd() * 4), wait: .8, refused: 0, started: false, strokes: 0};
    }
    if (this.after === 'graze') {this.grazePhase = 'face'; this.grazeBites = 0; this.grazeT = 0; this.grazeMisses = 0;}
    if (this.after === 'bask') this.posePreset('bask');
    if (this.after === 'sip') {this.sipPitch = 0; this.lapCount = 0;}
    if (this.after === 'drink') {this.drinkPitch = -0.55; this.lap = {phase: 0, period: .56, reach: 1, left: 6 + Math.floor(rnd() * 4), pause: 0};}
  }

  /** The route ahead: a point `ahead` metres further along the path from the lizard. */
  private pathPoint(ahead: number, out: [number, number]) {
    const I = this.rig.inputs;
    let px = I.x, pz = I.z, left = ahead;
    for (let i = this.pathI; i < this.path.length; i++) {
      const [wx, wz] = this.path[i];
      const seg = Math.hypot(wx - px, wz - pz);
      if (seg >= left) {const t = left / Math.max(seg, 1e-6); out[0] = px + (wx - px) * t; out[1] = pz + (wz - pz) * t; return out;}
      left -= seg;
      px = wx; pz = wz;
    }
    out[0] = px; out[1] = pz;
    return out;
  }

  private remaining() {
    const I = this.rig.inputs;
    let s = 0, px = I.x, pz = I.z;
    for (let i = this.pathI; i < this.path.length; i++) {
      s += Math.hypot(this.path[i][0] - px, this.path[i][1] - pz);
      px = this.path[i][0]; pz = this.path[i][1];
    }
    return s;
  }

  /** Re-plans to the end of the current route; false once it keeps failing. */
  private replan() {
    const I = this.rig.inputs;
    this.turnPlace=null;
    const end = this.foodExit ? [DISH_OUT.x,DISH_OUT.z] : this.caveApproach && !this.caveEntering ? [DEN_GATE.x,DEN_GATE.z] : this.goal ?? this.path[this.path.length - 1];
    if (!end) return false;
    // Count repeated attempts at the same obstruction, not successful route
    // corrections accumulated over a long withdrawal and climb.
    if(Math.hypot(I.x-this.replanOrigin.x,I.z-this.replanOrigin.y)>.035){
      this.replans=0;this.replanOrigin.set(I.x,I.z);
    }
    this.replans++;
    if (this.replans > 4) return false;
    const p = this.nav.path(I.x, I.z, end[0], end[1]);
    if (!p || p.length < 2) return false;
    this.path = p;
    this.pathI = 1;
    this.mapOf = this.nav.changes;
    this.blockedT = 0;
    return true;
  }

  private recoveryDestinationClear(x:number,z:number){
    const I=this.rig.inputs,floor=this.surface.heightAt(I.x,I.z);
    if(floor>=.12||![.25,.5,.75,1].every(t=>Math.abs(this.surface.heightAt(I.x+(x-I.x)*t,I.z+(z-I.z)*t)-floor)<.008))return false;
    if(this.nav.walkable(x,z))return true;
    if(this.nav.walkable(I.x,I.z))return false;
    // A contact fit can leave the root inside the grid's turning margin.
    // Recover the actual stance before reconnecting its route. The first
    // support shift may temporarily move away from the nearest clear cell;
    // requiring immediate grid progress can veto every physically valid exit.
    return true;
  }
  private recoverySides(){
    const I=this.rig.inputs;
    return [-1,1].map(side=>{
      const x=I.x+Math.sin(I.heading)*.03*side,z=I.z+Math.cos(I.heading)*.03*side;
      const clear=this.recoveryDestinationClear(x,z);
      return {side,clear,room:Math.min(TANK.w/2-Math.abs(x),TANK.d/2-Math.abs(z)),cost:this.rig.recoveryCost(0,side)};
    }).filter(p=>p.clear).sort((a,b)=>a.cost-b.cost||b.room-a.room);
  }
  /** Follows a route in short bouts, steering ahead to round its corners. */
  private travel(dt: number) {
    const I = this.rig.inputs;
    // The doorway needs single-foot placement, but its floor is level.
    // Keep sight and recovery aligned with the passage while crossing it.
    const inDoorway = (this.caveExit !== 0 || this.caveEntering) && I.z < HIDE.z+.23
      && Math.abs(I.x-DEN.x) < .08 && this.surface.heightAt(I.x,I.z) < .12;
    const onRiser = this.onSlope && !inDoorway;
    if (inDoorway) { I.look = null; this.poseGoal.headPitch = .1; }
    if(this.pivotRecovery){
      const p=this.pivotRecovery;p.time-=dt;
      p.remaining-=Math.max(0,this.rig.motion.turnRate*p.direction)*dt;
      I.look=null;this.poseGoal.headPitch=.1;
      if(p.time>0&&p.remaining>.04)return {speed:0,turn:.6*p.direction};
      this.pivotRecovery=null;this.stallT=0;this.turnStallT=0;
      if(p.depart){
        // Keep the supported alignment long enough to leave the diagonal
        // stance, including a partially completed turn at the time limit.
        // Immediately steering back to the route would undo that real progress.
        this.retreatSign=p.depart;this.retreatSide=0;this.retreatLeft=.05;this.retreatT=4;this.retreatReversed=true;
        this.climbBacking=p.depart<0;
        this.speed=0;this.turn=0;
      }else this.replan();
    }
    if(this.bowlExit){
      // Retract on the approach axis before looking toward a new destination.
      // A lingering feeding/prey gaze can otherwise hold the jaw at the rim
      // while the torso is trying to reverse out of that same narrow stance.
      I.look=null;this.poseGoal.headPitch=.15;this.poseGoal.chestLift=.4;
    }
    // A half-turn does not fit between the food tray, rock face and glass.
    // Keep backing through that corridor until the open sand provides room
    // for the head's swept arc, then reconnect the route from the real pose.
    if(this.foodExit&&I.x>DISH_OUT.x-.025){
      this.foodExit=false;
      if(this.mode==='hunt'){this.path=[];this.goal=null;this.huntPrey=null;return {speed:0,turn:0};}
      this.replan();
    }
    if((this.stallT>1.5||this.rig.needsRecovery) && this.retreatT<=0){
      // A foot settling on a riser does not make the supported climb route
      // impassable. Marking it blocked diverted pursuit around the step's tall
      // side, repeatedly abandoning a usable path during contact recovery.
      if(this.mode==='hunt'&&!this.onSlope&&!this.caveExit&&!this.bowlExit){this.nav.avoidApproach(I.x,I.z,I.heading);this.replan();}
      this.retreatSign=-Math.sign(this.speed||1);this.retreatLeft=.025;this.retreatT=2;this.retreatReversed=false;this.retreatSide=0;
      if(onRiser){
        if(Math.hypot(I.x-this.snag.x,I.z-this.snag.z)>.07)this.snag={x:I.x,z:I.z,n:0,down:false};
        this.snag.n++;
      }
      if(onRiser&&this.snag.n>3){
        // Small shifts keep bringing the same feet to the same bad holds. It
        // backs well down and comes up again, so that they fall elsewhere.
        this.snag.n=0;this.snag.down=true;this.retreatSign=-1;this.retreatLeft=.10;this.retreatT=7;this.retreatReversed=true;
      }else if(onRiser&&!this.rig.motion.transferring){
        // A diagonal stance across two stair heights may block both forward
        // and backward motion. With all feet down, permit a bounded supported
        // pivot so the next transfer can realign with the slope. The rig owns
        // each contact and stops turning whenever a climbing paw is airborne.
        const axial=Math.min(this.rig.recoveryCost(-1,0),this.rig.recoveryCost(1,0));
        const destination=this.goal??this.path.at(-1);
        const slope=new THREE.Vector3();this.surface.normalAt(I.x,I.z,slope);
        let heading=destination?Math.atan2(-(destination[1]-I.z),destination[0]-I.x):I.heading;
        if(Math.hypot(slope.x,slope.z)>.12){
          heading=Math.atan2(-slope.z,slope.x);
          if(destination&&(destination[0]-I.x)*slope.x+(destination[1]-I.z)*slope.z<0)heading+=Math.PI;
        }
        const toward=Math.sign(wrap(heading-I.heading))||1;
        const score=(cost:number)=>cost<=.0001?0:cost;
        const pivots=[toward,-toward].map(direction=>({direction,cost:this.rig.recoveryCost(0,0,direction)})).sort((a,b)=>score(a.cost)-score(b.cost));
        // (A small correction the other way round would be nearly half a circle: then it eases back instead.)
        const small=wrap(heading-I.heading);
        if(pivots[0].cost<axial-1e-5&&(Math.sign(small)===pivots[0].direction||Math.abs(small)>Math.PI/2)){
          this.retreatT=0;this.retreatLeft=0;this.speed=0;this.turn=0;
          // Align along the slope toward the retained destination. Always
          // choosing downhill can repeatedly undo an ascent or cricket chase.
          // Equally supported pivots prefer this route-facing turn.
          let angle=wrap(heading-I.heading);
          let depart=1;
          // Either end of the body can lead out. Align the trunk with the
          // exit axis in the supported direction, then walk or back along it.
          if(Math.sign(angle)!==pivots[0].direction){angle+=pivots[0].direction*Math.PI;depart=-1;}
          const remaining=Math.max(.2,Math.abs(angle));
          this.pivotRecovery={direction:pivots[0].direction,remaining,time:Math.min(18,2+remaining/.2),depart};I.look=null;this.poseGoal.headPitch=.1;
          return {speed:0,turn:.6*pivots[0].direction};
        }
      }
      // Choose a clear local destination and a direction that does not worsen
      // the current support constraints. A stretched foot alone is not enough
      // information: the other limbs and the ramp edge also constrain a shift.
      if(!onRiser){
        const axial=[-1,1].map(forward=>{
          const x=I.x+Math.cos(I.heading)*.03*forward,z=I.z-Math.sin(I.heading)*.03*forward;
          const clear=this.recoveryDestinationClear(x,z);
          return {forward,side:0,turn:0,clear,cost:this.rig.recoveryCost(forward,0)};
        });
        const back=axial.find(p=>p.forward===this.retreatSign)!;
        const destination=this.goal??this.path.at(-1);
        const toward=destination?Math.sign(wrap(Math.atan2(-(destination[1]-I.z),destination[0]-I.x)-I.heading))||1:1;
        const pivots=(inDoorway ? [] : [toward,-toward]).map(turn=>({forward:0,side:0,turn,cost:this.rig.recoveryCost(0,0,turn)}));
        // All shifts within the solver's contact tolerance are equally
        // supported. For a pivot tie, face the route instead of repeatedly
        // turning away because of a tiny floating-point cost difference.
        const score=(cost:number)=>cost<=.0001?0:cost;
        const options=[...axial.filter(p=>p.clear),...this.recoverySides().map(p=>({...p,forward:0,turn:0})),...pivots].sort((a,b)=>score(a.cost)-score(b.cost));
        const best=options[0];
        if(best&&(!back.clear||best.cost<back.cost-1e-5)){
          if(best.turn){
            this.retreatT=0;this.retreatLeft=0;this.speed=0;this.turn=0;
            this.pivotRecovery={direction:best.turn,remaining:.75,time:3};I.look=null;this.poseGoal.headPitch=.1;
            return {speed:0,turn:.6*best.turn};
          }
          this.retreatSide=best.side;this.retreatSign=best.forward||this.retreatSign;
          this.retreatReversed=best.side!==0||best.forward!==back.forward;this.speed=0;this.turn=0;
        }
      }
      this.stallT=0;this.pushedT=0;this.turnStallT=0;
    }
    if(this.retreatT>0){
      // Balance recovery takes priority over a prey/route gaze on every
      // surface. A sideways neck can pin the jaw beside a bowl or log just
      // as it can on a climbing riser, preventing either withdrawal direction.
      I.look=null;this.poseGoal.headPitch=.1;
      this.retreatT-=dt;
      if(this.retreatLeft>.003 && this.retreatT>0){
        this.lateralRequest=.025*this.retreatSide;
        return {speed:this.retreatSide?0:.025*this.retreatSign,turn:0};
      }
      if(this.retreatT<=0&&this.retreatLeft>.020&&(!this.retreatReversed||this.retreatSide!==0)){
        // When neither an axial step nor a pivot fits, shift sideways into
        // open sand. The rig transfers one foot at a time and still rejects
        // every body/limb pose that would cross stone, glass or a fixed sole.
        if(!onRiser&&!this.retreatSide){
          const choices=this.recoverySides();
          if(choices.length){
            this.retreatSide=choices[0].side;this.retreatLeft=.025;this.retreatT=2;this.retreatReversed=true;
            this.speed=0;this.turn=0;this.lateralRequest=.025*this.retreatSide;
            return {speed:0,turn:0};
          }
        }
        // A stretched forefoot may prevent both backing and the chosen side
        // step. Moving toward that support can shorten its reach and release
        // it. Try this remaining axial direction once, retaining the journey's
        // existing no-progress clock throughout all three attempts.
        this.retreatSide=0;
        this.retreatSign*=-1;this.retreatLeft=.025;this.retreatT=2;this.retreatReversed=true;
        return {speed:.025*this.retreatSign,turn:0};
      }
      this.retreatT=0;this.retreatLeft=0;this.retreatSide=0;this.stallT=0;this.pushedT=0;this.turnStallT=0;
      // A contact recovery preserves the destination and allows the other
      // supports to take their next step before trying the approach again.
      this.blockedT=0;
      if(this.snag.down){this.snag.down=false;if(this.goal&&this.replan())return {speed:0,turn:0};}
    }
    if(this.bowlExit){
      const exit=this.bowlExit;exit.time+=dt;
      // Withdraw into open sand before turning away from the water. Pivoting
      // beside the rim can trap a hind foot between the bowl and front glass.
      if(Math.hypot(I.x-exit.x,I.z-exit.z)>.012 && exit.time<12){
        const err=wrap(exit.heading-I.heading);
        this.posePreset('walk');
        if(exit.side)this.lateralRequest=Math.abs(err)<.3?.025*exit.side:0;
        return {speed:!exit.side&&Math.abs(err)<.3 ? -.05 : 0,turn:clamp(err*3,-.6,.6)};
      }
      const target:[number,number]|null=this.mode==='hunt'&&this.prey?[this.prey.pos.x,this.prey.pos.z]:this.goal;
      if((exit.unload||exit.side)&&this.noseInDishCorner()
        &&(!target||offGreens(target[0],.23)||this.surface.heightAt(target[0],target[1])>.15))this.foodExit=true;
      this.bowlExit=null;this.posePreset('walk');this.replan();this.makeRoom();
    }
    // The hide is wide enough to rest in, but not to turn the full animal
    // sideways. It walks in head first, as a lizard does, so the tail simply
    // follows; backed in, the tail was dragged round the doorpost in a hairpin.
    if(this.caveApproach && (this.caveEntering || Math.hypot(I.x-DEN_GATE.x,I.z-DEN_GATE.z)<.045)){
      this.caveEntering=true;
      // Held against a planted foot while lining up: ease back and step again.
      if(this.pushedT>1.5&&this.retreatT<=0&&I.z>HIDE.z+.24){
        this.retreatSide=0;this.retreatSign=-1;this.retreatLeft=.025;this.retreatT=2;this.pushedT=0;this.stallT=0;
        return {speed:-.025,turn:0};
      }
      const ahead=I.z-this.goal![1];
      if(ahead<.010||(I.z<HIDE.z+.11&&Math.sin(I.heading)<0)){
        this.caveApproach=this.caveEntering=false;
        this.faceHeading=this.restHeading;this.arrive();return {speed:0,turn:0};
      }
      const err=wrap(Math.atan2(.09,DEN.x-I.x)-I.heading);
      this.posePreset('walk');
      // Line up on the open approach before committing the shoulders to it.
      I.look=null;this.poseGoal.headPitch=0;
      return {speed:this.inward*clamp(1-Math.abs(err)/.6,0,1),turn:clamp(err*3,-.8,.8)};
    }
    if(this.caveExit){
      // Once the trailing girdle is past the mouth, the legs can resume the
      // ordinary sand gait. Marching the root to a fixed staging point can
      // carry a foreleg into the bowl before the dragon starts its turn.
      const trailing = this.rig.spinePoints()[this.caveExit > 0 ? 5 : 2];
      // Backing out, it needs the open sand before the head can swing past the
      // driftwood; the tail bends aside along the glass meanwhile.
      const next = this.mode==='hunt'&&this.prey ? this.prey.pos : this.goal ? {x:this.goal[0],z:this.goal[1]} : null;
      // Bound for the sand right behind it (the drinking spot), it must come
      // almost completely about, so it backs out farther and angled for that.
      const behind = this.caveExit < 0 && !!next && Math.abs(next.x-DEN.x)<.06 && next.z>DEN_GATE.z;
      const clearOfMouth = I.z > HIDE.z + (this.caveExit < 0 ? behind ? .285 : .255 : .19) && trailing.z > CAVE.mouth.z + CAVE.mouth.rz
        && this.nav.walkable(I.x,I.z) && !this.rig.motion.transferring;
      if(I.z<HIDE.z+(behind?.305:.28) && !clearOfMouth){
        // Backing out, the hips lead a little to the far side of where it will
        // go next and the tail is drawn that way too, already lying behind it
        // when it turns, not folded between the hips and the glass.
        const lead=this.caveExit<0&&next?behind?.11:-clamp((next.x-DEN.x)*.5,-.08,.08):0;
        // Carried just high enough to pass over the rim of the dish.
        // Prey running to and fro must not swing it about: only a lasting change
        // of direction makes it choose the other side.
        if(this.caveExit<0&&next){
          const side=lead>=0?1:-1;
          this.exitDoubt=side===-this.exitSide&&Math.abs(lead)>.015?this.exitDoubt+dt:0;
          if(this.exitDoubt>.6)this.exitSide=this.exitDoubt=0;
          this.steerTail(this.exitSide||side,1);I.tailLift=.15;
          if(I.tailSteer)this.exitSide=Math.sign(I.tailAside??0);
        }
        const want=Math.atan2(-(HIDE.z+(behind?.36:.32)-I.z),DEN.x+lead-I.x)+(this.caveExit<0?Math.PI:0),err=wrap(want-I.heading);
        return {speed:Math.abs(err)<.35 ? (this.caveExit<0?-.045:.035) : 0,turn:clamp(err*3,-.6,.6)};
      }
      this.caveExit=0;
      if(this.mode==='hunt'){this.path=[];this.huntGoal=null;this.huntPrey=null;this.goal=null;return {speed:0,turn:0};}
      this.replan();
    }
    if (!this.path.length || this.pathI >= this.path.length) {this.arrive(); return {speed: 0, turn: 0};}
    // Blocked or stalled: plan again from here, and give up if that keeps failing.
    // (walking on the spot against the glass or a stone counts too; close to the
    // end of the route that is simply as far as it can go, see below)
    if (this.blockedT > 0.8 || this.stallT > 8 || this.turnStallT>2 || (this.pushedT > 3 && this.remaining() > 0.06)) {
      if (this.pushedT > 3 || this.stallT > 8 || this.turnStallT>2) {
        this.nav.avoidApproach(I.x, I.z, I.heading);
        this.retreatSide=0;this.retreatSign=-1;this.retreatLeft=.025;this.retreatT=2;this.stallT=0;this.pushedT=0;this.turnStallT=0;
        this.status='Finding a firmer foothold';
        return {speed:-.025,turn:0};
      }
      this.stallT = 0;
      this.pushedT = 0;
      if (!this.replan()) {
        this.path = [];
        if (this.mode === 'hunt') return {speed: 0, turn: 0};
        this.faceHeading = null;
        this.setMode('idle', 'Watching');
        return {speed: 0, turn: 0};
      }
    }
    if (this.pauseT > 0) {
      this.pauseT -= dt;
      this.idleLook(dt, 0.25);
      // exploring lizards stop to taste the ground with a quick tongue-tap
      if (this.lickT > 0) {
        this.lickT -= dt;
        I.look = null;
        this.poseGoal.headPitch = -0.45;
        const ph = 1 - this.lickT / 0.5;
        if (ph > 0.35 && ph < 0.6) I.tongue = Math.max(I.tongue, Math.sin((ph - 0.35) / 0.25 * Math.PI) * 0.55);
      } else if (this.mode === 'travel' && !this.hurry && !this.dash && rnd() < dt * 0.25) this.lickT = 0.5;
      if (this.mode !== 'startle') this.posePreset(this.dash && !onRiser ? 'lookout' : this.pauseT > 1.2 ? 'rest' : 'alert');
      if (this.pauseT <= 0) {
        this.startBout();
        this.posePreset('walk');
        this.leadT = 0.25; // turn the head toward the route before setting off
      }
      return {speed: 0, turn: 0};
    }
    // Something has been put in the case meanwhile, or taken out. If it stands in the way it takes another one, before
    // it turns back for a corner it has passed already. (On a riser it first brings its feet to where it can turn.)
    if (this.mapOf !== this.nav.changes && (!this.rig.traversing || this.rig.canRedirect)) {
      this.mapOf = this.nav.changes;
      const way = [[I.x, I.z], ...this.path.slice(this.pathI)];
      if (way.some(([x, z], i) => i && !this.nav.lineClear(way[i - 1][0], way[i - 1][1], x, z, Infinity))) this.replan();
    }
    // advance past waypoints we have reached or overtaken
    while (this.pathI < this.path.length - 1) {
      const [wx, wz] = this.path[this.pathI];
      const [nx, nz] = this.path[this.pathI + 1];
      const nextVisible = this.nav.lineClear(I.x, I.z, nx, nz, Infinity);
      if (Math.hypot(wx - I.x, wz - I.z) < 0.018 && nextVisible) {this.pathI++; continue;}
      // past the waypoint along the next segment?
      const sx = nx - wx, sz = nz - wz;
      // (On a straight stretch a little beside the line it has still passed it, and
      // never turns round to pick one up again. A corner has to be rounded.)
      const [fx, fz] = this.path[this.pathI - 1] ?? [wx, wz], straight = (wx - fx) * sx + (wz - fz) * sz > .8 * Math.hypot(wx - fx, wz - fz) * Math.hypot(sx, sz);
      const beside = this.foodExit || this.climbBacking ? .035 : straight && !this.rig.traversing ? .018 : 0;
      const passed = Math.abs((I.x - wx) * sz - (I.z - wz) * sx) < beside * Math.hypot(sx, sz);
      if ((I.x - wx) * sx + (I.z - wz) * sz > 0 && (nextVisible || passed)) {this.pathI++; continue;}
      break;
    }
    const remaining = this.remaining();
    const [ex, ez] = this.path[this.path.length - 1];
    if (remaining < 0.014 || (this.pathI === this.path.length - 1 && Math.hypot(ex - I.x, ez - I.z) < 0.014)) {this.arrive(); return {speed: 0, turn: 0};}
    // It watches the way ahead, low and a hand's length out: near the end of the
    // path the gaze runs on past it rather than dropping to a spot under its chin
    // (which would rear its head up like a periscope).
    const look = this.pathPoint(Math.min(0.11, remaining), this.tmp2);
    const over = Math.max(0, 0.11 - remaining);
    const lx = look[0] + Math.cos(I.heading) * over, lz = look[1] - Math.sin(I.heading) * over;
    // (and over a dip, a hollow or the pool, at about the level it walks on)
    this.lookPoint.set(lx, Math.max(this.surface.heightAt(lx, lz), this.surface.heightAt(I.x, I.z) - 0.01) + 0.02, lz);
    I.look = this.lookPoint;
    let aim = this.pathPoint(Math.min(0.062, remaining), this.tmp2);
    for (const ahead of [.04, .025, .012, .005]) {
      if (this.nav.lineClear(I.x, I.z, aim[0], aim[1], Infinity)) break;
      aim = this.pathPoint(Math.min(ahead, remaining), this.tmp2);
    }
    // All four paws can reach the sand while the head still overhangs a riser.
    // Keep backing until the head also has floor below it; otherwise turning
    // immediately pins the neck against the edge the animal just left.
    if(this.climbBacking&&this.rig.canRedirect&&this.surface.heightAt(I.x,I.z)<.12
      &&this.surface.heightAt(this.rig.snout.x,this.rig.snout.z)<.12)this.climbBacking=false;
    const backing=this.foodExit||this.climbBacking;
    if(this.climbBacking){I.look=null;this.poseGoal.headPitch=.1;}
    // (it backs along the line of the route, not at its nearest kink)
    if(backing)aim=this.pathPoint(Math.min(.11,remaining),this.tmp2);
    const want = Math.atan2(-(aim[1] - I.z), aim[0] - I.x)+(backing?Math.PI:0);
    let err = this.clearTurnError(want);
    // A route often opens with a short sidestep onto a clearer line. Rather than
    // wheeling round for it, set off on a slant toward a point further along.
    const level = !backing && this.surface.heightAt(I.x, I.z) < .12;
    if (level && Math.abs(err) > .5) for (const ahead of [.26, .20, .15, .10]) {
      if (ahead > remaining) continue;
      const far = this.pathPoint(ahead, AHEAD);
      if (!this.nav.lineClear(I.x, I.z, far[0], far[1], Infinity)) continue;
      const slant = this.clearTurnError(Math.atan2(-(far[1] - I.z), far[0] - I.x));
      if (Math.abs(slant) < Math.abs(err) - .15) {err = slant; break;}
    }
    // Between stone and glass the line may shift by less than a body's width while
    // still running the way the animal already faces. It steps across, sidling
    // and slanting, instead of turning its nose to the pane for so short a way.
    if (level && remaining > .10) {
      const far = this.pathPoint(Math.min(.20, remaining), AHEAD), along = Math.atan2(-(far[1] - I.z), far[0] - I.x);
      const off = wrap(want - along);
      if (Math.abs(off) > .6 && Math.abs(wrap(along - I.heading)) < 1.9) {
        const near = this.pathPoint(Math.min(.045, remaining), AHEAD);
        const across = (near[0] - I.x) * Math.sin(along) + (near[1] - I.z) * Math.cos(along);
        const slant = wrap(along + clamp(off, -.4, .4) - I.heading);
        const c = Math.cos(I.heading), s = Math.sin(I.heading), aslant = wrap(along - I.heading);
        const open = this.nav.lineClear(I.x, I.z, I.x + c * .03, I.z - s * .03, Infinity);
        this.leadT = Math.max(0, this.leadT - dt);
        // The two motions add up along the line, not along the body: with its
        // nose toward the pane a side step would otherwise cancel the walk.
        const step = Math.abs(across) > (open ? .006 : .001) && Math.abs(aslant) < 1.1 ? clamp(across * 6, -.045, .045) : 0;
        const walk = open && this.leadT <= 0 ? this.cruise * .5 * Math.max(0, Math.cos(aslant)) : 0;
        this.lateralRequest = clamp(step * Math.cos(aslant) - walk * Math.sin(aslant), -.05, .05);
        return {speed: Math.max(0, walk * Math.cos(aslant) + step * Math.sin(aslant)), turn: clamp(slant * 3, -.7, .7)};
      }
    }
    this.turnAhead = err;
    if (this.leadT > 0) {
      this.leadT -= dt;
      return {speed: 0, turn: Math.abs(err) > 1.2 ? Math.sign(err) * 1.1 : 0};
    }
    // Nearly there: a lizard does not wheel round for the last step or two, nor
    // keep circling or pushing at a spot it cannot quite reach (tucked against
    // the sandstone ledge, up at the glass). That is as far as it goes: it has arrived.
    if (this.path !== this.nearPath) {this.nearPath = this.path; this.nearBest = Infinity; this.nearT = 0;}
    if (remaining < this.nearBest - 0.005) {this.nearBest = remaining; this.nearT = 0;}
    else this.nearT += dt;
    // (With its nose to the pane it can stand no nearer than its own head's length.)
    const paned = this.nearT > .8 && this.nearPane && this.mode === 'travel' && (this.after === 'idle' || this.after === 'bask');
    if (remaining < (paned ? .035 : .025) && (paned || Math.abs(err) > 1.0 || this.nearT > 1.5 || this.pushedT > 0.25)) {
      this.pushedT = 0;
      this.arrive();
      return {speed: 0, turn: 0};
    }
    // It dashes only with a straight, level run ahead of it.
    let pace = this.cruise;
    if (this.dash && !this.hurry && !this.trailT && level && remaining > .10 && Math.abs(err) < .5) {
      const far = this.pathPoint(Math.min(.16, remaining), AHEAD);
      if (Math.abs(wrap(Math.atan2(-(far[1] - I.z), far[0] - I.x) - I.heading)) < .45 && this.nav.lineClear(I.x, I.z, far[0], far[1], Infinity)) pace = this.dash;
    }
    let speed = (backing?Math.min(this.cruise,.05):pace) * Math.max(0, Math.cos(err)) ** 2;
    // Too far off course: pivot on the spot with short steps, as lizards do.
    if (Math.abs(err) > 1.25) speed = 0;
    // With open sand to that side it walks round in a small circle instead.
    if (level && this.rig.openFooting && Math.abs(err) < 2.4 && speed < pace * .3 && this.roomToRound(Math.sign(err))) speed = pace * .3;
    // ease off on the final approach and through the water
    speed *= clamp(remaining / (pace > .2 ? .09 : .05), 0.4, 1);
    if (this.nav.isWet(I.x, I.z)) speed *= 0.6;
    const rise = this.surface.heightAt(I.x + Math.cos(I.heading) * .04, I.z - Math.sin(I.heading) * .04) - this.surface.heightAt(I.x, I.z);
    speed *= clamp(1 / (1 + Math.abs(rise) / .03), .35, 1);
    const maxTurn = this.mode === 'startle' ? 2.0 : this.mode==='hunt' ? 1.8 : level ? this.turnPace(err) : 1.15;
    const turn = backing ? clamp(err * 1.6, -.6, .6) : clamp(err * 3.3, -maxTurn, maxTurn);
    this.burstLeft -= this.speed * dt;
    // It crosses the stone in one go, and looks about when it is there, or down
    // again with all four paws.
    if (this.burstLeft <= 0 && (this.rig.traversing || this.surface.heightAt(I.x, I.z) > .12 ||
      Math.hypot(I.x - LEDGE.x, I.z - LEDGE.z) < .75 && this.rig.pawPlaces.some(p => this.surface.kindAt(p.x, p.z) === SurfaceKind.Rock))) this.burstLeft = .05;
    if (this.burstLeft <= 0 && !this.tailCrossing && this.mode !== 'startle' && !this.hurry && remaining > 0.08) {
      this.pauseT = this.dash ? 1.5 + rnd() * 3.5 : rnd() < 0.25 ? 1.2 + rnd() * 2.5 : 0.25 + rnd() * 0.7;
    }
    return {speed:backing?-speed:speed, turn};
  }

  private hunt(dt: number) {
    const I = this.rig.inputs;
    if (this.prey) this.reconsiderPrey(dt);
    const c = this.prey;
    if (!c || (c.eaten && this.huntPhase !== 'lick')) {this.prey = null; this.setMode('idle', 'Watching'); return {speed: 0, turn: 0};}
    this.sightT-=dt;
    if(!c.caught&&this.sightT<=0){
      this.sightT=.075;
      this.preyVisible=!c.hidden&&this.surface.visibleFrom(this.rig.snout.clone().add(new THREE.Vector3(0,.009,0)),c.pos.clone().add(new THREE.Vector3(0,.006,0)));
    }
    this.observation.update(dt,c.pos,this.preyVisible&&!c.caught);
    const n=NATURE[c.kind];
    if(c.hidden&&!c.caught&&!this.huntDeparture&&!this.rig.needsRecovery&&(this.observation.age>7||this.observation.age>.7&&(this.huntNoProgress>1.2||this.rig.snout.distanceTo(this.observation.position)<.075)))return this.waitFor(c);
    if(Math.hypot(I.x-this.huntProgressAt.x,I.z-this.huntProgressAt.y)>.004
      ||Math.abs(wrap(I.heading-this.huntProgressAt.z))>.06||this.huntPhase!=='approach'&&!this.huntDeparture){
      this.huntNoProgress=0;this.huntProgressAt.set(I.x,I.z,I.heading);
    }else this.huntNoProgress+=dt;
    const searchBudget=this.huntDistance>.35?32:90;
    const exhaustedSearch=this.observation.age>8
      &&(this.rig.snout.distanceTo(this.observation.position)<.03||this.huntElapsed>searchBudget);
    // When both sight and supported progress are lost, stop the search rather
    // than repeatedly pushing at the same edge until the whole chase expires.
    // Brief glimpses through an obstacle must not keep renewing an approach
    // that cannot advance. Remember the escape and resume another activity.
    const blockedSearch=this.huntNoProgress>4;
    if(!c.caught&&(exhaustedSearch||blockedSearch)){
      this.leavePrey(c);
      if(blockedSearch){
        // Several insects around one obstructed stance must not take turns
        // cancelling its exit. Briefly reassess, then allow another activity
        // to reposition the animal before automatic prey selection resumes.
        this.huntReassessUntil=this.t+12;this.holdFor=.8;I.look=null;
      }
      return {speed:0,turn:0};
    }
    // Going to and fro, or round and round, on one spot brings it no nearer. It
    // tries from one other side; if that is no better the prey is out of reach.
    if(!c.caught&&!this.huntDeparture&&(this.huntPhase==='approach'||this.huntPhase==='fix')){
      if(Math.hypot(I.x-this.huntPlace.x,I.z-this.huntPlace.y)>.07){this.huntPlace.set(I.x,I.z);this.huntIdleT=0;this.huntGap=Math.hypot(c.pos.x-I.x,c.pos.z-I.z);}
      else {
        // It climbs paw by paw and gets more time there, but not for prey that walks away.
        const away=Math.hypot(c.pos.x-I.x,c.pos.z-I.z)>this.huntGap+.06;
        // (Backing out for a firmer foothold is not going to and fro either.)
        this.huntIdleT+=(this.onSlope||this.retreatT>0)&&!away?dt*.35:dt;
        if(away&&this.onSlope&&this.huntIdleT>3)return this.leavePrey(c);
      }
      // Right beside it for so long without a chance to strike, it has had enough.
      // Prey that sits still up on the rock is worth another try or two.
      const patient=this.huntDistance<.06&&(this.onSlope||this.surface.heightAt(I.x,I.z)>.12);
      if(Math.hypot(c.pos.x-I.x,c.pos.z-I.z)<.2)this.huntNearT+=dt;
      // (Already aiming at it, it does not turn away.)
      if(this.huntPhase==='fix'){}
      else if(this.huntNearT>(patient?24:14))return this.leavePrey(c);
      else if(this.huntIdleT>4){
        if(++this.huntSides>(patient?3:1))return this.leavePrey(c);
        this.huntIdleT=1;this.standTries++;this.huntPrey=null;this.path=[];this.huntReplanT=0;
      }
    }
    const seen=this.preyVisible?c.pos:this.observation.position;
    if(!c.caught){
      this.huntElapsed+=dt;
      if(this.preyVisible){this.huntDistance+=seen.distanceTo(this.lastPreyPosition);this.lastPreyPosition.copy(seen);}
      if(this.huntElapsed>32&&this.huntDistance>.35){
        // An insect escaping repeatedly across ledges is allowed to get away.
        // Keep the current supported stance and remember it for a while instead
        // of restarting the chase every time an approach phase changes.
        return this.leavePrey(c);
      }
    }
    this.phaseT += dt;
    const head = this.rig.snout;
    const toPrey = new THREE.Vector3().subVectors(seen, head);
    const flat = Math.hypot(toPrey.x, toPrey.z);
    const want = Math.atan2(-(seen.z - I.z), seen.x - I.x);
    const err = wrap(want - I.heading);
    if (!c.caught) {this.lookPoint.copy(seen);this.lookPoint.y+=.006; I.look = this.lookPoint;}
    if(this.regardT>0){
      this.regardT-=dt;
      return {speed:Math.max(0,this.speed),turn:0};
    }
    if(this.huntDeparture){
      // Keep the existing climb route until the four supports can accommodate
      // a new heading. A new insect cannot demand a pivot across a steep edge.
      this.posePreset('walk');const movement=this.travel(dt);this.mode='hunt';
      this.status='Finishing a supported climb';
      if(this.rig.canRedirect||this.pathI>=this.path.length){
        this.huntDeparture=false;this.path=[];this.goal=null;this.huntPhase='notice';this.phaseT=0;
      }
      return movement;
    }
    switch (this.huntPhase) {
      case 'notice':
        this.status = `Spotted ${n.a}`;
        // Finish a transfer already in progress before pursuit takes ownership
        // of the root and starts steering toward a new target.
        if(this.rig.motion.transferring&&this.phaseT<1.2){
          // A feed can interrupt a descent while a hind shin is still beside
          // the log. Let the existing contact recovery shift weight; freezing
          // the root until touchdown can make touchdown impossible.
          if(this.rig.needsRecovery||this.retreatT>0)return this.travel(dt);
          return {speed:0,turn:0};
        }
        if (this.phaseT > (flat < .13 ? .22 : .5) + rnd() * 0.02) {this.huntPhase = 'approach'; this.phaseT = 0;}
        return {speed: 0, turn: this.rig.canRedirect&&!this.caveExit&&!this.bowlExit&&Math.abs(err) > 0.6 ? this.turnToward(want) : 0};
      case 'approach': {
        this.status = !this.preyVisible?`Checking where the ${n.noun} disappeared`:n.toy&&this.shoves?'Following the ball':n.going;
        this.posePreset('walk');
        // Finish leaving a confined stance before fixation, steering or a
        // strike can take control. The tail and hind feet must clear it too.
        if(this.caveExit||this.bowlExit||this.foodExit)return this.travel(dt);
        // The last few centimetres still need contact recovery. Previously the
        // end-of-route creep bypassed travel(), so a blocked ledge approach
        // could keep pushing forever without withdrawing or choosing a new side.
        if(this.retreatT>0||this.stallT>1.5||this.rig.needsRecovery){
          if(this.retreatT<=0&&!this.onSlope){this.standTries++;this.huntPrey=null;this.huntReplanT=0;}
          return this.travel(dt);
        }
        // Keep closing during a hop, aiming at the reachable landing area.
        // Contact checks still govern every step; only a grounded cricket can
        // trigger the final fixation and strike.
        const target=this.observation.predict(flat,this.preyVisible&&c.airborne,this.surface.heightAt(seen.x,seen.z));
        const terrain=this.surface.heightAt(target.x,target.z);
        if(this.observation.age>.25||!this.nav.dry(target.x,target.z)||!this.nav.lineClear(seen.x,seen.z,target.x,target.z,Infinity)
          ||Math.abs(terrain-this.surface.heightAt(seen.x,seen.z))>.025)target.copy(seen);
        else target.y=terrain;
        const mouthD = seen.distanceTo(this.rig.mouth);
        const aheadOfMouth=(seen.x-this.rig.mouth.x)*Math.cos(I.heading)
          -(seen.z-this.rig.mouth.z)*Math.sin(I.heading);
        const gap=Math.hypot(seen.x-I.x,seen.z-I.z);
        if(this.backT>0){
          this.backT-=dt;
          const back=[I.x-Math.cos(I.heading)*.02,I.z+Math.sin(I.heading)*.02] as const;
          if(!c.airborne&&gap<this.strikeRange-.004&&this.pushedT<.3&&this.nav.walkable(...back))
            return {speed:-.075,turn:clamp(err*3,-1.2,1.2)};
          this.backT=0;this.path=[];this.huntPrey=null;this.huntReplanT=0;
        }
        const inFront=aheadOfMouth>.004&&Math.abs(err)<.6||mouthD<.018&&Math.abs(err)<.5;
        if(this.preyVisible&&!c.airborne&&mouthD<.044-Math.min(this.misses,3)*.004&&inFront){this.huntPhase='fix';this.phaseT=0;this.path=[];return {speed:0,turn:0};}
        if(this.preyVisible&&!c.airborne&&gap<this.strikeRange-.018&&!inFront&&!this.onSlope
          &&(this.surface.heightAt(I.x,I.z)<.12||this.pathI>=this.path.length&&Math.abs(err)<1.2)){
          // It has got in under the chin or beside the neck, where no turn of the
          // head can reach it: back a step or two, coming round to it on the way.
          this.backT=1.1;return {speed:-.075,turn:clamp(err*3,-1.2,1.2)};
        }
        // A stationary insect beyond a supported climb can take longer to
        // reach than fleeing prey. Keep making progress; the separate 4 s
        // stall and 45 s moving-prey limits still end futile pursuits early.
        if (this.huntElapsed > 90) return this.leavePrey(c, 'Lost interest');
        // Rush across open ground, then close the last stretch at a careful walk.
        this.cruise=(flat>.30?.30:flat>.20?.24:flat>.07?.17:.12)*n.haste;
        this.huntReplanT=Math.max(0,this.huntReplanT-dt);
        // Plan a route to a stand-off spot near the prey; replan if it moves.
        const moved = !this.huntPrey || Math.hypot(this.huntPrey[0] - target.x, this.huntPrey[1] - target.z) > 0.03;
        const committedClimb=this.pathI<this.path.length&&this.rig.traversing&&!this.rig.canRedirect;
        if ((moved || !this.path.length) && this.huntReplanT<=0&&!committedClimb) {
          this.huntReplanT=.20;
          const stand = this.standPoint(c,target);
          const path = stand && this.nav.path(I.x, I.z, stand[0], stand[1]);
          if (!path) {
            // A hop can briefly hide the prey behind an edge. Keep the last
            // supported approach instead of abandoning a long chase on the
            // first temporarily unavailable landing point.
            this.preyHiddenT+=.20;
            if(this.preyHiddenT>3)return this.leavePrey(c);
          }else{
            this.preyHiddenT=0;this.huntPrey=[target.x,target.z];
            this.huntGoal = stand;
            this.path = path;
            this.pathI = 1;
            this.goal = path[path.length - 1];
            this.replans = 0;
            // Off by another way, up or down a level, it is as good as gone.
            const way=this.remaining();
            if(this.huntElapsed>5&&this.huntDistance>.15&&way>.55&&way>this.huntWay*2+.25)return this.leavePrey(c);
            this.huntWay=Math.min(this.huntWay,way);
          }
        }
        if(!this.path.length)return {speed:0,turn:this.turnToward(want)};
        if (this.pathI >= this.path.length) {
          // At the stand-off point: face the prey, creep in, or strike from a little
          // further (the lunge and tongue add reach). If it cannot get close from
          // this side, try another side.
          if(atHide(seen.x,seen.z,.15)&&this.surface.heightAt(seen.x,seen.z)<.12){
            this.status='Watching the cave entrance';
            const angle=this.clearTurnError(Math.atan2(I.z-HIDE.z-.225,DEN.x+clamp((seen.x-DEN.x)*.5,-.02,.02)-I.x));
            // The route ends outside the arch to leave turning room. Once
            // aligned, take the last supported step toward the opening instead
            // of waiting forever just beyond tongue range.
            // (It goes in a little toward the prey's side, not past it down the middle.)
            // Centre the torso in the opening before tracking sideways. The
            // route's arrival tolerance can leave a hip beside the water rim,
            // while a lateral prey gaze pins the jaw against the arch.
            if(mouthD>.06){I.look=null;this.poseGoal.headPitch=.1;}
            return {speed:I.z>HIDE.z+.225&&Math.abs(angle)<.15?.025:0,turn:clamp(angle*3,-.8,.8)};
          }
          if (Math.abs(err) > 0.3) {this.turnAhead = err; return {speed: 0, turn: clamp(err * 5, -2.5, 2.5)};}
          const ax=I.x+Math.cos(I.heading)*.02,az=I.z-Math.sin(I.heading)*.02;
          const doorway=atHide(ax,az,.26,.14)&&this.surface.heightAt(ax,az)<.12;
          const perchLip=ax<LEDGE.x+.26&&az>LEDGE.z+.105&&az<LEDGE.z+.27&&this.surface.heightAt(ax,az)>.12;
          const ahead = !doorway && !perchLip && this.nav.walkable(ax,az) && this.pushedT < 0.3;
          if (ahead) return {speed: c.airborne&&flat<.06?0:.10, turn: clamp(err * 5, -2.5, 2.5)};
          this.standTries++;
          this.huntPrey = null; // forces a new stand-off spot on another side
          this.path = [];
          return {speed: 0, turn: 0};
        }
        const r = this.travel(dt);
        // Across a riser the neck follows the next supported step. Holding
        // the head sideways toward prey behind the rock can pin the jaw on
        // the edge and prevent the shoulders from completing the climb.
        if(!this.onSlope||mouthD<.05){
          this.lookPoint.copy(seen);this.lookPoint.y+=.006;
          I.look = this.lookPoint;
        }
        if (this.mode !== 'hunt') this.mode = 'hunt';
        return r;
      }
      case 'fix': {
        this.status = n.toy ? 'Looking at the ball' : 'Fixating';
        // The gaze target already pitches the head down to the insect. Adding
        // another downward angle buried the jaw and aimed the tongue into sand.
        this.posePreset('walk');this.poseGoal.headPitch=0;
        if (!this.preyVisible || seen.distanceTo(this.rig.mouth) > 0.055 || c.airborne) {this.huntPhase = 'approach'; this.phaseT = 0; return {speed: 0, turn: 0};}
        const aim=Math.atan2(-(seen.z-this.rig.mouth.z),seen.x-this.rig.mouth.x);
        const headAim=Math.atan2(-this.rig.headForward.z,this.rig.headForward.x);
        const strikeDirection=seen.clone().sub(this.rig.mouth);
        const aligned=strikeDirection.length()<.018||Math.abs(wrap(aim-headAim))<.25&&strikeDirection.angleTo(this.rig.headForward)<.55;
        if(this.phaseT>2&&(!aligned||!this.rig.canPickUpPrey)){
          // Fixation cannot keep pivoting on a ledge with a suspended paw.
          // Withdraw on the existing supports, then choose another approach.
          this.huntPhase='approach';this.phaseT=0;this.huntPrey=null;this.standTries++;
          this.retreatSide=0;this.retreatSign=-1;this.retreatLeft=.025;this.retreatT=2;
          return {speed:-.025,turn:0};
        }
        // Both forefeet and at least one hind foot support the short pickup.
        // A finishing hind step need not cancel an already aimed tongue strike;
        // the torso still passes the same support and collision constraints.
        if (this.phaseT > .18 && aligned && this.rig.canPickUpPrey) {
          this.huntPhase = 'strike'; this.phaseT = 0;
          // close prey is often picked up with a flick of the sticky tongue
          const reach=seen.distanceTo(this.rig.mouth);
          this.tongueStrike = reach < .045 && !n.big || n.toy;
          // A ball is licked first, as everything new is, and then pushed about; a berry only slips away now and then.
          this.shoving = n.toy ? this.shoves > 0 && rnd() < .8 : n.shove > 0 && this.shoves < 2 && rnd() < n.shove;
          this.watchFor = n.toy ? 1.2 + rnd() * 2.4 : .8;
          if (this.shoving) {this.huntPhase = 'shove'; return {speed: 0, turn: 0};}
          c.yielding = true;
          this.strikeScale=clamp(reach/.055,.25,1);
          this.onTongue = false;
          // and a cricket that sees it coming may hop clear
          if (rnd() < 0.15) c.startle(this.rig.snout);
        }
        // The head aims the strike. Demanding perfect trunk alignment caused
        // an unnecessary last-second pivot after a supported approach.
        return {speed: 0, turn: aligned?0:Math.abs(err)>.3?clamp(err * 6, -2, 2)
          :!aligned&&this.phaseT>.6?clamp(wrap(aim-headAim)*2,-.7,.7):0};
      }
      case 'strike': {
        this.status = n.toy ? 'Licking the ball' : c.kind === 'blueberry' ? 'Picking it up' : 'Strike!';
        const k = this.phaseT;
        if (this.tongueStrike) {
          // Short muscular prehension: extend deliberately, retract faster.
          // Zghikh et al. 2014 measured ~.05 m/s protrusion and .40 m/s
          // retraction; our ~2 cm excursion and timing are model-scale estimates.
          I.lunge = k < .20 ? smoothstep01(k/.20)*.35 : Math.max(0,.35*(1-(k-.24)/.16));
          I.jaw = k < .38 ? n.toy ? .2 : .42 : I.jaw;
          I.tongueReach = .6*(k<.24?smoothstep01(k/.24):1-smoothstep01((k-.27)/.11));
          if(k>.08&&k<.32)this.captureWith='tongue';
          if (k > .38) this.onTongue = false;
          if (k > .43) {
            I.tongueReach = 0;
            this.phaseT = 0;
            c.yielding = false;
            if (n.toy) {this.huntPhase = 'shove'; return {speed: 0, turn: 0};}
            if (c.caught) {this.huntPhase = 'grip'; this.preySide = Math.random() < 0.5 ? -1 : 1; c.consumed = 0;} else {this.misses++; this.huntPhase='approach';this.path=[];this.huntPrey=null;this.status='Missed';}
            if (this.misses > 5) {this.misses = 0; this.boredom = 8; this.leavePrey(c, 'Missed');}
          }
          // The head already aligned during fixation. Preserve that supported
          // stance through prehension instead of pivoting the trunk underneath
          // the strike and starting another foot transfer.
          return {speed: 0, turn: 0};
        }
        I.lunge = this.strikeScale*(k < 0.09 ? k / 0.09 : Math.max(0, 1 - (k - 0.09) / 0.25));
        I.jaw = k < 0.12 ? 0.85 : I.jaw;
        I.tongue = k < 0.14 ? 0.7 : I.tongue;
        // the sticky tongue extends the reach of the snap
        if (k > 0.06 && k < 0.20) this.captureWith='mouth';
        if (k > 0.3) {
          this.phaseT = 0;
          c.yielding = false;
          if (c.caught) {this.huntPhase = 'grip'; this.preySide = Math.random() < 0.5 ? -1 : 1; c.consumed = 0;} else {this.misses++;this.huntPhase='approach';this.path=[];this.huntPrey=null;}
          if (this.misses > 5) {this.misses = 0; this.boredom = 8; this.leavePrey(c, 'Missed');}
        }
        return {speed: k < 0.1 ? 0.32*this.strikeScale : 0, turn: 0};
      }
      case 'shove': {
        // Mouth shut, its snout goes against it and pushes on; then it watches where it goes.
        const k = this.phaseT;
        this.status = k > .55 ? n.toy ? 'Watching the ball' : 'It rolled away' : n.toy ? 'Pushing the ball' : `Nudging ${n.a}`;
        this.posePreset('walk'); this.poseGoal.headPitch = 0;
        I.lunge = Math.max(I.lunge, k < .18 ? smoothstep01(k / .18) * .8 : Math.max(0, .8 * (1 - (k - .18) / .3)));
        if (k > this.watchFor) {
          this.shoving = false; this.shoves++; this.phaseT = 0; this.path = []; this.huntPrey = null; this.huntPhase = 'approach';
          this.huntElapsed = this.huntDistance = this.huntNearT = this.huntIdleT = this.huntSides = 0; this.huntWay = Infinity;
          if (n.toy) {this.needs.played(); if (this.needs.play < .15 || rnd() < .15) return this.leavePrey(c, 'Had enough of the ball');}
        }
        return {speed: k < .4 ? .09 : 0, turn: 0};
      }
      case 'grip': {
        // clamp down; a cricket is too small to need thrashing
        this.status = n.got;
        I.look = null;
        I.jaw = Math.max(0.12, n.girth);
        c.struggle = 1;
        // Heard when the jaws meet on it, not once they are at rest.
        if (this.phaseT > 0.04 && this.phaseT - dt <= 0.04) this.onCrunch?.(this.rig.mouth, 0.8, n.crisp ? 0 : 1, !n.crisp);
        if (this.phaseT > n.grip) {this.huntPhase = 'chew'; this.phaseT = 0; this.bites = 0; this.biteT = 0;}
        return {speed: 0, turn: 0};
      }
      case 'chew': {
        // bite after bite: open, snap shut with a crunch, work it further in
        this.status = 'Eating';
        I.look = null;
        this.biteT += dt;
        // Quick, even chews, three or four a second, with a slight nod to each.
        const dur = n.beat + 0.05 * Math.sin(this.bites * 1.7);
        this.poseGoal.headPitch = 0.12;
        this.chewNod = 0.05 * Math.sin(this.biteT / dur * Math.PI * 2);
        const k = this.biteT / dur;
        I.jaw = k < 0.45 ? 0.12 + 0.3 * Math.sin((k / 0.45) * Math.PI * 0.5) : 0.42 * Math.max(0, 1 - (k - 0.45) / 0.12) + 0.08;
        // What is thick keeps the jaws apart until it has been worked down.
        if (n.girth) I.jaw = Math.max(I.jaw, n.girth * (1 - c.consumed) * (k > .5 && k < .8 ? .55 : 1));
        // The visible jaw follows a moment behind, and meets the cricket here.
        if (this.biteT > dur * 0.5 + 0.03 && this.biteT - dt <= dur * 0.5 + 0.03) this.onCrunch?.(this.rig.mouth, 1 - this.bites * 0.025, n.crisp ? Math.min(1, this.bites / n.crisp) : 1, !n.crisp);
        c.struggle = Math.max(0.05, 1 - this.bites * 0.12);
        if (k >= 1) {
          this.biteT = 0;
          this.bites++;
          c.consumed = Math.min(0.85, c.consumed + n.gain);
        }
        if (this.bites >= n.bites) {this.huntPhase = 'swallow'; this.phaseT = 0;}
        return {speed: 0, turn: 0};
      }
      case 'swallow': {
        // head up, eyes half shut, the throat working it down
        this.status = 'Swallowing';
        I.look = null;
        I.jaw = this.phaseT < 0.25 ? 0.16 : 0.02;
        I.swallow = Math.sin(Math.min(1, this.phaseT / 0.9) * Math.PI);
        this.poseGoal.lid = 0.35;
        c.consumed = Math.min(1, c.consumed + dt * 0.9);
        c.struggle = 0;
        if (this.phaseT > 0.35) c.group.visible = false;
        if (this.phaseT > 1.0) {c.eaten = true; this.needs.catch(n.food, n.appetite); this.misses = 0; this.huntPhase = 'lick'; this.phaseT = 0; this.poseGoal.lid = 1;}
        return {speed: 0, turn: 0};
      }
      case 'lick': {
        this.status = 'Licking its lips';
        this.wipeLips(this.phaseT);
        if (this.phaseT > 2.4) {this.prey = null; this.setMode('idle', 'Content');}
        return {speed: 0, turn: 0};
      }
    }
    return {speed: 0, turn: 0};
  }
}

export {WATER_LEVEL};
