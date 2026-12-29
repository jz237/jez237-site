import * as THREE from 'three';
import {LizardModel, LIZARD_SCALE, LizardLimbData} from './LizardModel';
import {TANK} from './Case';
import {FOOD_DISH} from './FoodTray';
import {atHide} from './Layout';
import {Breathing} from './Breathing';
import {TailDynamics} from './TailDynamics';
import {Footholds, type Foothold} from './Footholds';
import {footTransfer,transferTiming} from './FootTransfer';
import {Glide,bearableShare,timeToLimit} from './Gait';
import type {TailCollision} from './TailContacts';

/** Keeps a point (with a radius) inside the glass. */
function insideGlass(p: THREE.Vector3, r: number) {
  const mx = TANK.w / 2 - 0.004 - r, mz = TANK.d / 2 - 0.004 - r;
  p.x = Math.max(-mx, Math.min(mx, p.x));
  p.z = Math.max(-mz, Math.min(mz, p.z));
  return p;
}

/**
 * Procedural skeleton for the agamid. The brain sets intentions (where the
 * body is, which way it faces, how fast it goes, where it looks); the rig turns
 * them into bone matrices every frame:
 *  - anchored soles, diagonal walking steps and deliberate contact transfers on climbs
 *  - two-bone IK for each sprawling limb with an outward elbow/knee
 *  - a standing wave in the trunk synchronised with the steps, head stabilised
 *  - a simulated tail that drags on the ground and follows the body's path
 *  - breathing, gular pumping, beard display, jaw, tongue, blinking eyes
 * Units: the sculpt is in centimetres; the scene is in metres.
 */

export interface GroundQuery {
  heightAt(x: number, z: number): number;
  normalAt(x: number, z: number, out?: THREE.Vector3): THREE.Vector3;
  /** What is there (SurfaceKind: 1 rock, 2 wood); optional. */
  kindAt?(x: number, z: number): number;
  heightBelow?(x: number, z: number, ceiling: number): number;
  supportAt?(x: number, z: number, ceiling: number, out: {y: number; normal: THREE.Vector3}): {y: number; normal: THREE.Vector3};
  tailContacts?: TailCollision;
  /** Stays the same number as long as nothing of it changes; without it nothing is remembered. */
  readonly version?: number;
}

// Skin probes have a 1.5 mm radius. Let their centres meet a support rather
// than requiring an invisible air gap that can wedge a folded arm at a rim.
const LIMB_CONTACT_MARGIN = .0015;
const limbPoint = new THREE.Vector3(), limbOut = new THREE.Vector3(), limbNormal = new THREE.Vector3();
const K = LIZARD_SCALE; // metres per sculpt centimetre
const UP = new THREE.Vector3(0, 1, 0);
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpV3 = new THREE.Vector3();
const tmpM = new THREE.Matrix4(), tmpM2 = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const damp = (cur: number, target: number, rate: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (t: number) => t * t * (3 - 2 * t);

function frameMatrix(x: THREE.Vector3, upHint: THREE.Vector3, out: THREE.Matrix4) {
  const X = tmpV.copy(x).normalize();
  const Z = tmpV2.crossVectors(X, upHint);
  if (Z.lengthSq() < 1e-8) Z.crossVectors(X, new THREE.Vector3(0, 0, 1));
  Z.normalize();
  const Y = tmpV3.crossVectors(Z, X).normalize();
  return out.makeBasis(X, Y, Z);
}

function limbFrame(from: THREE.Vector3, to: THREE.Vector3, planeNormal: THREE.Vector3) {
  const x = to.clone().sub(from).normalize();
  const z = planeNormal.clone().addScaledVector(x, -planeNormal.dot(x)).normalize();
  return new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(z, x), z);
}

/** The outermost skin round an elbow or knee, every way from the joint. */
function jointSkin(model: LizardModel, {bones}: LizardLimbData) {
  const {position: p, skinIndex: ids, skinWeight: w} = model.mesh.geometry.attributes, inverse = [bones.upper, bones.lower].map(b => model.bind[b].clone().invert());
  const joint = new THREE.Vector3().setFromMatrixPosition(model.bind[bones.lower]), points: {at: THREE.Vector3; share: number}[] = [];
  for (let i = 0; i < p.count; i++) {
    let upper = 0, lower = 0;
    for (let j = 0; j < 4; j++) {const b = ids.getComponent(i, j); if (b === bones.upper) upper += w.getComponent(i, j); else if (b === bones.lower) lower += w.getComponent(i, j);}
    // (Skin that hardly blends is covered with its own segment.)
    if (upper + lower > .98 && upper <= .7 && lower <= .7) points.push({at: new THREE.Vector3().fromBufferAttribute(p, i), share: upper / (upper + lower)});
  }
  const chosen = new Set<{at: THREE.Vector3; share: number}>(), way = new THREE.Vector3();
  for (let k = 0; points.length && k < 26; k++) {
    const y = 1 - 2 * (k + .5) / 26, a = k * 2.39996, r = Math.sqrt(1 - y * y);
    way.set(Math.cos(a) * r, y, Math.sin(a) * r);
    chosen.add(points.reduce((best, q) => tmpV.subVectors(q.at, joint).dot(way) > tmpV2.subVectors(best.at, joint).dot(way) ? q : best));
  }
  const local = (at: THREE.Vector3, k: number) => at.clone().applyMatrix4(inverse[k]).multiplyScalar(K);
  return [...chosen].map(q => ({upper: local(q.at, 0), lower: local(q.at, 1), share: q.share}));
}

/** Place among the sway channels and greatest rate (m/s, rad/s) of each way the trunk moves. */
const TRUNK = {y: [0, .085], pitch: [1, .9], roll: [2, .65]} as const;

interface Leg {
  data: LizardLimbData;
  front: boolean;
  side: number;
  offset: number;
  planted: THREE.Vector3; // hand-bone origin on the ground (world)
  plantedYaw: number;
  normal: THREE.Vector3;
  swing: boolean;
  swingT: number;
  swingDur: number;
  swingStall: number;
  swingElapsed?: number;
  supportArc?:THREE.Vector3[]|null;
  swingPitch?: number;
  swingArc?: number;
  /** This swing follows even ground, level or sloping, without a raised arc. */
  even?: boolean;
  /** A stride with nothing in its way, which keeps up with the cadence. */
  free?: boolean;
  /** Seconds it has stood nearly straight without finding a new hold. */
  taut?: number;
  /** Lifted clear over an edge because nothing else would free it. */
  wrested?: boolean;
  /** Swung round beside the body rather than straight past beneath it. */
  bowed?: boolean;
  /** Do not try that again before (s). */
  wrestAt?: number;
  /** How far stone may brush it while it is lifted over (m). */
  brush?: number;
  /** Expected shoulder travel during this stride (m). */
  lead?: number;
  planLead?: number;
  /** Found no way forward while stretched: keeps looking until then as the weight rocks back. */
  seekUntil?: number;
  /** height the shoulder gains while this paw crosses onto a shelf */
  shoulderRise?: number;
  /** shoulder rise assumed by the foothold search in progress */
  planRise?: {lift:number; rising:number};
  /** until when the splayed toes are turned forward to fit beside a face */
  toesForwardUntil?: number;
  avoiding: boolean;
  returning: boolean;
  /** a rejected step with no landing below it: the paw is drawing back the way it came */
  withdrawing?: boolean;
  settling: boolean;
  failedStep: THREE.Vector3 | null;
  failedUntil: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  fromYaw: number;
  toYaw: number;
  toNormal: THREE.Vector3;
  fromNormal: THREE.Vector3;
  heel: number; // 0 flat .. 1 heel raised (late stance)
  homeLocal: THREE.Vector3; // hand origin in the body frame (sculpt cm)
  lastPhase: number;
  lastDuty: number;
  liftScale: number;
  wristAbove: number; // wrist height above the hand origin (cm)
  digitRel: THREE.Matrix4[];
  handBindInv: THREE.Matrix4;
  bindUpper: THREE.Matrix4;
  bindLower: THREE.Matrix4;
  reach: number;
  stepDue: boolean;
  stepTop: number;
  bendDirection: THREE.Vector3;
  wristDirection: THREE.Vector3;
  handForward: THREE.Vector3;
  handNormal: THREE.Vector3;
  nextPlanTime: number;
  footprint: THREE.Vector3[];
  /** How far the toes reach out from the wrist (m). */
  toeReach: number;
  limbSkin: THREE.Vector3[][];
  /** Skin over the elbow or knee, which goes with both segments: its place beside each, and the upper one's share. */
  jointSkin: {upper: THREE.Vector3; lower: THREE.Vector3; share: number}[];
  digitHand: THREE.Matrix4 | null;
}

/** Channels of a digging pose, in the frame the animal stands in: the wrist ahead
 * of the body centre and out from the midline, the claws over the sand (m), the
 * hand's pitch (negative: claws down) and inward yaw, the toe curl, and the
 * trunk's give: ahead, toward the working side, up (m) and nose-up (rad). */
const enum D {Along, Out, Height, Pitch, Yaw, Curl, Ahead, Lean, Rise, Tip, Count}
interface DigKey {t:number; p:number[]; m:number[]}
/** Work for one paw while three stand: digging with it, or waving it; or a habit: a
 * hind leg stretched out behind, a hind foot scratching the side, a forepaw rubbing the face. */
export type HabitKind='stretch'|'scratch'|'wipe';
type DigKind='scoop'|'kick'|'wave'|HabitKind;
const HIND:Partial<Record<DigKind,true>>={kick:true,stretch:true,scratch:true},HABIT:Partial<Record<DigKind,true>>={stretch:true,scratch:true,wipe:true};
export interface DigStroke {kind:DigKind; at:THREE.Vector3; dir:THREE.Vector3; side:number; strength:number}
interface Dig {
  leg:Leg; kind:DigKind; side:number; strokes:number; stroke:number;
  /** Where the animal stood when it began: the strokes keep to this frame. */
  x:number; z:number; heading:number;
  keys:DigKey[]; t:number; length:number; fireAt:number; strength:number; age:number; ending:boolean;
  /** Putting the paw down: the hop on the way and the sole's tilt as it set off. */
  landing:{hop:number; normal:THREE.Vector3}|null;
  now:number[]; rate:number[];
  foot:THREE.Vector3; normal:THREE.Vector3;
  /** Sand dug from under the working paw lets it down softly, not in one tick. */
  last:THREE.Vector3; sag:number;
  /** How high the paw stood: what a habit does up in the air keeps to this, whatever lies beneath. */
  base:number;
}

type AirKey=(t:number,u:number,o:number,h:number,pitch:number,yaw:number,curl:number,lean?:number,rise?:number,tip?:number)=>DigKey;
/** One stroke of a habit: its keys and how long it takes. */
function habitStroke(kind:HabitKind,stroke:number,strokes:number,start:DigKey,air:AirKey,[a,b,c]:number[]):[DigKey[],number]{
  const first=stroke===1,last=stroke>=strokes;
  if(kind==='stretch'){
    // The foot is drawn up with its toes folded under, then slowly pushed out straight
    // behind, the sole turning up and the toes spreading; it strains there, trembling
    // a little, and lets go.
    const hold=1.6+1.2*a,out=.019+.004*b,keys=[start,
      air(.30,-.004,.031,.0005,-.30,.05,-.35,-.0024,0,0),
      air(.55,-.010,.030,.0045,-.45,.04,-1.25,-.0028,0,.002),
      air(.90,-.030,.026,.0035,-1.20,.02,-1.15,-.0034,0,.004),
      air(1.60,-.052,out,-.0020,-2.35,-.05,-.50,-.0036,0,.008)];
    let t=1.6;
    for(let k=0;t<1.6+hold;k++){t+=.11+.03*((k*7)%3);keys.push(air(t,-.0555-.0006*(k%2),out,-.0012+.0006*(k%2),-2.5+.05*(k%2),-.05,-.62+.08*(k%2),-.0036,0,.010));}
    keys.push(air(t+.50,-.030,.026,.0035,-1.20,.02,-1.15,-.0030,0,.004),air(t+.80,-.008,.030,.0045,-.42,.04,-1.20,-.0024,0,.002),air(t+1.05,.000,.029,-.0010,-.25,.05,-.25,-.0020));
    return [keys,t+1.05];
  }
  if(kind==='scratch'){
    // The foot comes forward and up, claws to the skin, and rakes back and down, five or six times a second.
    const high=[.040+.004*b,.028+.002*c,.005+.003*a],low=[.027+.003*b,.031,-.003];
    if(first)return [[start,air(.22,.004,.034,-.006,-.2,.2,-.2,-.0028),air(.52,high[0],high[1]+.006,high[2],.75,.75,-.2,-.0036)],.52];
    if(last)return [[start,air(.26,.016,.042,-.002,.2,.3,-.2,-.0030),air(.60,.003,.034,-.0085,-.25,.08,-.15,-.0020)],.60];
    const T=.165+.03*a;
    return [[start,air(T*.42,high[0],high[1],high[2],.80,.80,-.1,-.0036),air(T,low[0],low[1],low[2],.35,.70,-.5,-.0036)],T];
  }
  // A forepaw laid against the cheek and drawn forward over eye and snout, again and again.
  const back=[.022,.012,.017],fore=[.044,.005,.006];
  if(first)return [[start,air(.25,.010,.026,.000,-.1,.2,-.2,-.0016,-.0016),air(.55,back[0],back[1]+.004,back[2],.55,.6,-.2,-.0030,-.0026)],.55];
  if(last)return [[start,air(.3,.018,.022,-.006,.1,.3,-.2,-.0024,-.0016),air(.62,.004,.022,-.024,-.25,.08,-.15,-.0010,0)],.62];
  const T=.50+.12*a;
  return [[start,air(T*.45,back[0]+.003*b,back[1],back[2]+.003*c,.70,.70,-.15,-.0030,-.0026),air(T,fore[0],fore[1],fore[2],-.10,.75,-.5,-.0030,-.0026)],T];
}

/** Cubic between keys, C1 and without overshoot past either key. */
function digTrack(keys:DigKey[],t:number,out:number[],rate:number[]){
  let i=0;while(i<keys.length-2&&t>=keys[i+1].t)i++;
  const a=keys[i],b=keys[i+1],T=b.t-a.t,s=clamp((t-a.t)/T,0,1),s2=s*s,s3=s2*s;
  for(let c=0;c<D.Count;c++){
    const p=a.p[c],q=b.p[c],m=a.m[c]*T,n=b.m[c]*T;
    out[c]=p+(q-p)*(3*s2-2*s3)+m*(s3-2*s2+s)+n*(s3-s2);
    rate[c]=((q-p)*(6*s-6*s2)+m*(3*s2-4*s+1)+n*(3*s2-2*s))/T;
  }
}

/** Slopes of the inner keys: level at a reversal, a weighted harmonic mean elsewhere. */
function digSlopes(keys:DigKey[]){
  for(let i=1;i<keys.length-1;i++)for(let c=0;c<D.Count;c++){
    const h0=keys[i].t-keys[i-1].t,h1=keys[i+1].t-keys[i].t;
    const d0=(keys[i].p[c]-keys[i-1].p[c])/h0,d1=(keys[i+1].p[c]-keys[i].p[c])/h1;
    keys[i].m[c]=d0*d1<=0?0:3*(h0+h1)/((2*h1+h0)/d0+(h1+2*h0)/d1);
  }
  return keys;
}

/** The small way one girdle is drawn from where the contacts have put it (m). */
class Shown {
  readonly ease = new THREE.Vector3(); readonly lean = new THREE.Vector3();
  private easeRate = new THREE.Vector3(); private leanRate = new THREE.Vector3();
  private was = new THREE.Vector3(); private rate = new THREE.Vector3(); private known = 0;
  get size() {return this.ease.length() + this.lean.length();}
  reset() {this.known = 0; for (const v of [this.ease, this.lean, this.easeRate, this.leanRate, this.rate]) v.set(0, 0, 0);}
  scale(by: number) {for (const v of [this.ease, this.lean, this.easeRate, this.leanRate]) v.multiplyScalar(by);}
  /** `at` is the solved place, `lean` where the weight should be carried to. */
  follow(at: THREE.Vector3, lean: THREE.Vector3, dt: number, calm: boolean) {
    if (dt <= 0) {this.reset(); this.was.copy(at); this.known = 1; return;}
    const rate = at.clone().sub(this.was).divideScalar(dt), jolt = rate.clone().sub(this.rate);
    // Two springs without overshoot: one is pushed by whatever the solved body
    // does all at once, so that the sum goes on evenly, the other drawn by the lean.
    this.easeRate.addScaledVector(this.ease, -EASE * EASE * dt).multiplyScalar(1 / (1 + 2 * EASE * dt));
    if (calm && this.known > 1) this.easeRate.sub(jolt);
    this.leanRate.addScaledVector(this.lean.clone().sub(lean), -LEAN * LEAN * dt).multiplyScalar(1 / (1 + 2 * LEAN * dt));
    this.ease.addScaledVector(this.easeRate, dt).clampLength(0, .006); this.lean.addScaledVector(this.leanRate, dt);
    this.was.copy(at); this.rate.copy(rate); this.known++;
  }
}
/** How quickly the shown trunk catches up and leans (1/s). */
const EASE = 14, LEAN = 11;

export interface RigInputs {
  /** body centre on the ground (x, z); y is solved from the surface */
  x: number; z: number;
  heading: number; // radians, 0 = +X, positive turns toward -Z (left)
  speed: number; // m/s along the heading
  lateralSpeed?: number; // m/s toward the right flank during a confined recovery
  turnRate: number; // rad/s
  clearance: number; // belly clearance in sculpt cm (0 = lying flat)
  chestLift: number; // extra chest height (cm) from straightened front legs
  headPitch: number; // radians, positive = head up (added to look)
  look: THREE.Vector3 | null; // world point to look at
  gaze?: THREE.Vector3 | null; // where an eye rests, if that is not where the head points
  tracking: boolean; // sustained attention; no idle gaze hold during a hunt
  restAdjustment: boolean; // one supported comfort step after arrival
  jaw: number; // 0..1
  tongue: number; // 0..1
  display: number; // 0..1 beard puff
  lid: number; // 1 open .. 0 closed (combined with blinks)
  breath: number; // breathing depth multiplier
  temperature?: number; // body temperature, degrees Celsius: sets the breathing rate
  alarm?: number; // 0..1 fright, which quickens the breath
  tailRaise?: number; // 0..1 the tail carried in an upward curve while alert on the move
  lunge: number; // 0..1 forward thrust of head and chest
  bob: number; // height (cm) the forelegs have just pushed the chest up in a head bob; chestLift holds it already
  wave: number; // above 0 a forelimb goes on waving slowly, the others planted (see beginDig)
  waveSide?: -1 | 1; // which one: -1 left (as without it), 1 right
  paddle?: number; // 0..1 stirring the water with one forepaw while the belly carries it
  paddleSide?: -1 | 1; // which one (1 = right)
  sideLean: number; // body roll, radians
  headTilt: number; // head roll, radians (positive: the left eye turns up)
  wheeling?: boolean; // coming about on open sand, with room to bend deeply
  tailSteer?: number; // 0..1 effort holding the tail as the next two ask, during a tight turn
  tailAside?: number; // rad, drawn toward the right flank (negative: left)
  tailLift?: number; // rad, pitched up clear of the ground
  tailTwitch: number; // 0..1 predatory flicking of the tail tip
  shake: number; // 0..1 thrashing the head side to side (subduing prey)
  swallow: number; // 0..1 a gulp: the throat bulges and the head lifts
  flatten: number; // 0..1 basking: ribs spread, the body widens and flattens to the lamp
  tone: number; // -1 pale (hot) .. 1 dark (cold)
  beardDark: number; // 0..1 a stressed dragon's beard blackens
  /** Put out to one side (-1..1), and curled up over the upper lip (0..1). */
  tongueSide: number; tongueCurl: number;
  tongueReach: number; // 0..1 shooting the tongue out to pick up prey
}

export class LizardRig {
  readonly inputs: RigInputs = {
    tracking:false,restAdjustment:false,
    x: 0, z: 0, heading: 0, speed: 0, turnRate: 0, clearance: 0.7, chestLift: 0, headPitch: 0,
    look: null, jaw: 0, tongue: 0, display: 0, lid: 1, breath: 1, lunge: 0, bob: 0, wave: 0, sideLean: 0, tailTwitch: 0, shake: 0, swallow: 0, headTilt: 0, flatten: 0, tone: 0, beardDark: 0, tongueReach: 0, tongueSide: 0, tongueCurl: 0,
  };
  /** Gait phase 0..1 and the derived standing wave in the trunk. */
  phase = 0;
  private bend = 0;
  private bodyY = 0;
  private bodyPitch = 0;
  private bodyRoll = 0;
  private legs: Leg[] = [];
  private spineNames = ['head', 'neck', 'chest', 'spine2', 'spine1', 'pelvis'];
  private spineIdx: number[];
  private flankSkin: {parts:{k:number;local:THREE.Vector3;weight:number}[]}[]=[];
  private flankPatches:number[][]=[];
  private flankPoints:THREE.Vector3[]=[];
  private flankMatrices=Array.from({length:6},()=>new THREE.Matrix4());
  private flankScratch={v:new THREE.Vector3(),q:new THREE.Vector3(),n:new THREE.Vector3(),center:new THREE.Vector3(),scale:new THREE.Vector3()};
  private spineBindX: number[];
  private spineBindY: number[];
  private tailIdx: number[];
  private tailBind: THREE.Vector3[];
  private tailPts: THREE.Vector3[] = [];
  private tailDynamics: TailDynamics;
  private tailLen: number[] = [];
  private tailRadius: number[] = [];
  private bindTilt: THREE.Matrix4[] = [];
  private boneWorld: THREE.Matrix4[];
  private headLift = [0, 0];
  private headYaw = 0;
  private headPitchCur = 0;
  private headRollCur = 0;
  private headGoalYaw = 0;
  private headGoalPitch = 0;
  private headHold = 0;
  private blinkT = 2;
  private blink = 0;
  private time = 0;
  readonly breathing = new Breathing();
  private eyeDirection = new THREE.Vector3();
  private eyeToHead = new THREE.Matrix4();
  /** Each eye wanders on its own; only some saccades move both together. */
  private eyeGoals = [new THREE.Vector2(), new THREE.Vector2()];
  private eyeHold = 0;
  private blinkSide = 0;
  private lidStir = 0;
  private asleep = 0;
  readonly rootX = 4.1; // sculpt x of the body centre
  /** How far ahead of the body centre the mouth is, with the head held level. */
  readonly reach = (12.15 - this.rootX) * K;
  /** World position of the snout tip, updated each frame. */
  readonly snout = new THREE.Vector3();
  readonly headForward = new THREE.Vector3(1, 0, 0);
  readonly mouth = new THREE.Vector3();
  moving = false;
  /** 0 walking .. 1 full sprint: the body rises, the nose lifts and the tail comes off the ground. */
  private sprint = 0;
  private walkExtension = 0;
  private strideHz = 0.85;
  private walkingOnRock = false;
  private initialised = false;
  private hasPose = false;
  private poseDt = 1 / 60;
  private footholds: Footholds;
  private stepSearch:{leg:Leg;search:Generator<void,Foothold|null,unknown>;x:number;z:number;heading:number}|null=null;
  private stepWorkRemaining=48;
  private collision?: TailCollision;
  private accepted: ReturnType<LizardRig['poseState']> | null = null;
  /** Motion rejected by support/clearance constraints; the brain can replan. */
  blocked = false;
  /** Seconds it has been trying to move without getting anywhere. */
  private wedged = 0;
  /** Seconds the body has been held still while it means to move. */
  private held = 0;
  private climbing = false;
  private carefulTurn=false;
  /** Room underfoot for an ordinary overlapping gait, including while turning. */
  openFooting=false;
  /** Even footing and no steep slope: the feet are timed to keep the body gliding. */
  private clearGround=false;
  /** Nor any stone within reach of a paw. */
  private roomy=false;
  private slope=0;
  private hemmedUntil=0;
  /** Until when, after coming to a halt beside a drop, it places its feet one by one there. */
  private shelfClosed=0;
  private shelfStall=0;
  /** The attitude the ground under it calls for. */
  private trunkWish={y:0,pitch:0,roll:0};
  /** Height the body still has to gain over a crest (m). */
  private riseWanted=0;
  /** Seconds between lift-off and the middle of the following stance. */
  private stepLead=.3;
  private frontDuty=.7;
  private hindDuty=.8;
  private girdleWave=0;
  private startedMoving=-1;
  /** Sideways travel of the girdles per radian of trunk bend (sculpt cm). */
  private girdleOffset=0;
  private steerBend=0;
  private rebalancePoint:THREE.Vector2|null=null;
  private nextComfortStep=0;
  private nextTransferTime=0;
  maneuver:'walk'|'climb'|'turn'='walk';
  private motionSpeed = 0;
  private jawOpen=0;

  private previousHead={yaw:0,pitch:0};
  private headPitchFloor=-1.15;
  /** How deep the head's margin was in glass or stone before the neck gave way (m). */
  private headTouch=0;
  /** How far the head would be inside a solid, had it not given way (m): it touches one while this is above 0. */
  get headContact(){return this.headTouch;}
  /** While it leans its head on something on purpose, the head moves slowly and gives way by as little as it needs to, not with a start. */
  gentle=false;
  private headSkin:{bone:number;patches:{center:THREE.Vector3;radius:number;points:THREE.Vector3[]}[]}[]=[];
  get placingFoot() {return this.climbing && this.legs.some(l => l.swing);}
  /** On a riser or a ramp: finish it before answering a new goal. */
  /** The places where its four paws stand, or last stood. */
  get pawPlaces():readonly THREE.Vector3[]{return this.legs.map(l=>l.planted);}
  get traversing(){return this.maneuver==='climb'||this.slope>.25;}
  get canRedirect(){return !this.legs.some(l=>l.swing)&&Math.abs(this.bodyPitch)<.20
    &&Math.max(...this.legs.map(l=>l.planted.y))-Math.min(...this.legs.map(l=>l.planted.y))<.012;}
  // (On open ground a walk goes on over the other three while one paw finds its place.)
  /** (A paw that has found its landing and is coming down needs no help, unless that drags on.) */
  get needsRecovery(){const late=this.clearGround&&Math.abs(this.motion.speed)>.02?2:.8;return this.legs.some(l=>l.swing&&l.returning&&(l.swingElapsed??0)>(l.settling?late+.6:late));}
  get canPickUpPrey(){return this.legs.filter(l=>!l.swing).length>=3
    &&this.legs.every(l=>!l.front||!l.swing)&&!this.needsRecovery&&Math.abs(this.motionSpeed)<.035;}
  /** Compare millimetre-scale shifts of the current stance. This is a query:
   * no foot, bone, accepted pose or simulation clock advances. The ordinary
   * contact solver must still accept every tick of the chosen recovery. */
  recoveryCost(forward:number,lateral:number,turn=0){
    const I=this.inputs,x=I.x,z=I.z,heading=I.heading;
    try{
      I.x+=.001*(Math.cos(I.heading)*forward+Math.sin(I.heading)*lateral);
      I.z+=.001*(-Math.sin(I.heading)*forward+Math.cos(I.heading)*lateral);
      I.heading+=turn*.01;
      this.composeBody();this.solveSpine(0);
      return this.supportError();
    }finally{I.x=x;I.z=z;I.heading=heading;this.composeBody();this.solveSpine(0);}
  }
  private supportedTransferShoulder(leg:Leg,advance:number){
    const I=this.inputs,x=I.x,z=I.z;
    try{
      I.x+=this.bodyFwd.x*advance;I.z+=this.bodyFwd.z*advance;
      this.composeBody();this.solveSpine(0);
      return this.supportError(.0001,undefined,undefined,leg)<=.0001?this.shoulder(leg):null;
    }finally{I.x=x;I.z=z;this.composeBody();this.solveSpine(0);}
  }
  /** Weight still to be rocked back off a paw that found no way forward (m). */
  private easeBack = 0;
  private eased = 0;
  private easedAt = new THREE.Vector3();
  private easeToward = new THREE.Vector2();
  /** How the root is travelling: along x and z (m/s) and round (rad/s). */
  private glide = new Glide(2);
  private swivel = new Glide(1);
  /** Heave, pitch and roll, each as a share of its greatest rate. */
  private sway = new Glide(3);
  /** The velocity it is asked for at this moment. */
  private going = {x: 0, z: 0, turn: 0};
  /** The legs are holding the body back: one of them ought to be stepping. */
  private pressed = false;
  /** Seconds this leg can still carry the body at such a velocity from its print (or its landing). */
  private legTime(leg: Leg, vx: number, vz: number, turn: number, at = leg.planted, normal = leg.normal) {
    const old = this.accepted!, S = this.shoulder(leg), rx = S.x - old.x, rz = S.z - old.z;
    S.sub(tmpV.copy(at).addScaledVector(normal, (.12 + leg.wristAbove) * K));
    // (a positive heading change turns toward -Z)
    return timeToLimit(S.x, S.y, S.z, vx + turn * rz, vz - turn * rx, leg.reach * .952, leg.reach * (leg.front ? .42 : .32));
  }
  /** How long until each planted leg may step, going by which will need to first. */
  private legWaits(times: {leg: Leg; time: number}[]) {
    const serial = this.climbing || this.carefulTurn || !!this.dig;
    const air = this.legs.filter(l => l.swing).map(leg => ({leg, end: this.dig?.leg === leg ? .25 : Math.max(0, 1 - leg.swingT) * leg.swingDur}));
    return [...times].sort((a, b) => a.time - b.time).map(({leg, time}) => {
      let wait = 0;
      for (const other of air) if (serial || other.leg.front === leg.front || other.leg.side === leg.side) wait = Math.max(wait, other.end + (serial ? .06 : 0));
      air.push({leg, end: wait + (serial ? .36 : this.swingTime(leg))});
      return {time, wait};
    });
  }
  /** Where this paw should come down for its next stance to be centred under the
   * body as it is travelling, `remaining` seconds before it lands. */
  private aimStride(leg: Leg, remaining: number, out: THREE.Vector3) {
    const I = this.inputs, h = leg.homeLocal, [vx, vz] = this.glide.rate;
    const c = Math.cos(I.heading), s = Math.sin(I.heading), lateral = I.lateralSpeed ?? 0;
    // Half way from how fast it goes to how fast it means to go.
    const ahead = (vx * c - vz * s + I.speed) / 2, across = (vx * s + vz * c + lateral) / 2, turn = (this.swivel.rate[0] + I.turnRate) / 2;
    const at = (t: number, along: number, side: number, p: THREE.Vector3) => {
      const mid = I.heading + turn * t / 2, end = I.heading + turn * t;
      return p.set(I.x + (Math.cos(mid) * ahead + Math.sin(mid) * across) * t + Math.cos(end) * along + Math.sin(end) * side, 0,
        I.z + (Math.cos(mid) * across - Math.sin(mid) * ahead) * t - Math.sin(end) * along + Math.cos(end) * side);
    };
    const width = (1 - .15 * this.walkExtension) * (1 - .045 * this.walkExtension);
    at(remaining + .5 * (leg.front ? this.frontDuty : this.hindDuty) / this.strideHz, (h.x - this.rootX) * K, h.z * K * width, out);
    // Never farther than the shoulder will be able to reach at touchdown.
    const S = this.shoulder(leg), dx = S.x - I.x, dz = S.z - I.z, y = S.y;
    at(remaining, dx * c - dz * s, dx * s + dz * c, S);
    // A paw set down under its own shoulder folds the elbow into the sand.
    const end = I.heading + turn * remaining, apart = ((out.x - S.x) * Math.sin(end) + (out.z - S.z) * Math.cos(end)) * leg.side;
    const along = (out.x - S.x) * Math.cos(end) - (out.z - S.z) * Math.sin(end), drop = y - this.footSupport(out.x, out.z).y - (.12 + leg.wristAbove) * K;
    const least = Math.max(leg.reach * .32, Math.sqrt(Math.max(0, (leg.reach * (leg.front ? .60 : .52)) ** 2 - along * along - drop * drop)));
    const wide = Math.max(0, least - apart) * leg.side;
    out.x += Math.sin(end) * wide; out.z += Math.cos(end) * wide;
    out.y = this.footSupport(out.x, out.z).y;
    const most = Math.sqrt(Math.max(1e-6, (leg.reach * .90) ** 2 - (y - out.y - (.12 + leg.wristAbove) * K) ** 2));
    const far = Math.hypot(out.x - S.x, out.z - S.z);
    if (far > most) {
      out.x = S.x + (out.x - S.x) * most / far; out.z = S.z + (out.z - S.z) * most / far;
    }
    out.x = clamp(out.x, .045 - TANK.w / 2, TANK.w / 2 - .045); out.z = clamp(out.z, .045 - TANK.d / 2, TANK.d / 2 - .045);
    // Squeezed in between the body and the glass it comes down farther on instead.
    const ox = out.x - S.x, oz = out.z - S.z, beside = ox * Math.sin(end) + oz * Math.cos(end), on = ox * Math.cos(end) - oz * Math.sin(end);
    const short = Math.sqrt(Math.max(0, (leg.reach * (leg.front ? .60 : .52)) ** 2 - beside * beside - drop * drop)) - Math.abs(on);
    if (short > 0) {
      const way = Math.abs(on) > .004 ? Math.sign(on) : leg.front ? 1 : -1;
      out.x = clamp(out.x + Math.cos(end) * short * way, .045 - TANK.w / 2, TANK.w / 2 - .045); out.z = clamp(out.z - Math.sin(end) * short * way, .045 - TANK.d / 2, TANK.d / 2 - .045);
    }
    out.y = this.footSupport(out.x, out.z).y;
    return out;
  }
  /** Whether the leg has room to swing there and to stand there when it lands. */
  private landsClear(leg: Leg, to: THREE.Vector3, remaining: number) {
    const S = this.shoulder(leg), axis = new THREE.Vector3(), from = leg.swing ? leg.from : leg.planted, foot = new THREE.Vector3(), way = leg.swing ? leg.swingT : 0;
    const c = Math.cos(this.inputs.heading), s = Math.sin(this.inputs.heading), [vx, vz] = this.glide.rate, turn = this.swivel.rate[0], rx = S.x - this.inputs.x, rz = S.z - this.inputs.z;
    const at = (t: number) => tmpV.set(S.x + (vx + turn * rz) * t, S.y, S.z + (vz - turn * rx) * t);
    // Between the body and the glass a paw can only pass underneath: too near.
    for (const phase of [.45, .75]) if (phase > way) {
      const shoulder = at(remaining * (phase - way) / (1 - way)); foot.copy(from).lerp(to, smooth(phase));
      const x = foot.x - shoulder.x, z = foot.z - shoulder.z, out = Math.max((x * s + z * c) * leg.side, this.roomy ? leg.reach * .34 : -Infinity), on = x * c - z * s;
      const px = shoulder.x + c * on + s * out * leg.side, pz = shoulder.z - s * on + c * out * leg.side;
      const qx = clamp(px, .03 - TANK.w / 2, TANK.w / 2 - .03), qz = clamp(pz, .03 - TANK.d / 2, TANK.d / 2 - .03);
      if (Math.hypot(qx - shoulder.x, qz - shoulder.z, shoulder.y - foot.y - (.12 + leg.wristAbove + leg.liftScale) * K) < leg.reach * .38) return false;
    }
    S.copy(at(remaining));
    const p = this.transferPoseFor(leg, to, this.solePatch(to.x, to.z, new THREE.Vector3()), S);
    return p.distance > leg.reach * .46 && p.distance < leg.reach * .96 && (this.roomy
      || [0, .3, -.3].some(swivel => this.limbObstruction(leg, S, p.W, tmpV3.copy(p.plane).applyAxisAngle(axis.subVectors(p.W, S).normalize(), swivel), LIMB_CONTACT_MARGIN) <= LIMB_CONTACT_MARGIN));
  }
  /** Whether a low swing to there passes over nothing but sand or an even top. */
  private freeStride(leg: Leg, from: THREE.Vector3, to: THREE.Vector3) {
    const length = from.distanceTo(to);
    if (Math.abs(to.x) > TANK.w / 2 - .044 || Math.abs(to.z) > TANK.d / 2 - .044 || Math.abs(to.y - from.y) > .004 + .35 * length) return false;
    if (!this.collision?.overlapsSolid?.(tmpV.copy(from).lerp(to, .5), length / 2 + Math.max(.026, leg.toeReach + .004))) return true;
    const yaw = this.footYaw(leg), c = Math.cos(yaw), s = Math.sin(yaw);
    for (const t of [.25, .5, .75, 1]) {
      const p = tmpV.copy(from).lerp(to, t);
      // (The toes reach out past the middle of the paw, and must not come down in a rim.)
      if (t > .5 && leg.footprint.some(q => this.ground.heightAt(p.x + c * q.x + s * q.z, p.z - s * q.x + c * q.z) > p.y + (t < 1 ? .010 : .004))) return false;
      if (Math.abs(this.ground.heightAt(p.x, p.z) - p.y) > .006 || this.collision.overlapsSolid(p.setY(p.y + .045), .032)) return false;
    }
    return [[.014, 0], [-.014, 0], [0, .014], [0, -.014]].every(([x, z]) => Math.abs(this.ground.heightAt(to.x + x, to.z + z) - to.y) < .005);
  }
  /** Beside a stone the paw comes down a little short of it, or to one side. */
  private stepAside(leg: Leg, home: THREE.Vector3) {
    const x = home.x, z = home.z, S = this.shoulder(leg), dx = x - leg.planted.x, dz = z - leg.planted.z;
    const now = Math.hypot(S.x - leg.planted.x, S.z - leg.planted.z), {bodyFwd: f, bodyRight: r} = this;
    for (const [share, side] of [[1, -.010], [.75, 0], [1, .010], [.75, -.014], [.5, 0], [.75, .014], [.5, -.016], [1, -.022], [.5, .016]]) {
      const out = side * leg.side;
      home.set(leg.planted.x + dx * share + r.x * out, 0, leg.planted.z + dz * share + r.z * out);
      home.y = this.footSupport(home.x, home.z).y;
      if (Math.hypot(home.x - leg.planted.x, home.z - leg.planted.z) < .008) continue;
      // (only to a spot from which the leg has farther to go than now)
      if (Math.hypot(home.x - S.x, home.z - S.z) > Math.max(now, leg.reach * .80)) continue;
      if (this.freeStride(leg,leg.planted, home) && this.landsClear(leg, home, this.swingTime(leg))) return true;
    }
    home.set(x, this.footSupport(x, z).y, z);
    return false;
  }
  /** Room for the whole stride: clear sand, or the middle of an even top. */
  private roomAround() {
    const I = this.inputs, y = this.ground.heightAt(I.x, I.z);
    if ((this.ground.kindAt?.(I.x, I.z) ?? 0) === 0 && !this.collision?.overlapsSolid?.(tmpV.set(I.x, y + .02, I.z), .115)) return true;
    const c = Math.cos(I.heading), s = Math.sin(I.heading);
    for (const along of [-.10, -.05, 0, .06, .115]) for (const side of [-.075, 0, .075]) {
      const x = I.x + c * along + s * side, z = I.z - s * along + c * side, h = this.ground.heightAt(x, z);
      if (Math.abs(h - y) > .006 + .1 * Math.hypot(along, side) || this.collision?.overlapsSolid?.(tmpV.set(x, h + .048, z), .034)) return false;
    }
    return true;
  }
  /** A leg held out straight, with every careful step refused, pins the whole
   * animal. It is then simply picked up high and put down nearer the body. */
  private wrest(leg: Leg, yaw: number) {
    const S = this.shoulder(leg), ideal = this.homeWorld(leg, new THREE.Vector3()), at = new THREE.Vector3(), normal = new THREE.Vector3(), choices: {at: THREE.Vector3; cost: number}[] = [];
    for (let k = 0; k < 33; k++) {
      const r = Math.ceil(k / 8) * .011, a = k * Math.PI / 4 + (Math.ceil(k / 8) % 2) * Math.PI / 8;
      at.set(ideal.x + Math.cos(a) * r, 0, ideal.z + Math.sin(a) * r); at.y = this.footSupport(at.x, at.z).y;
      if (Math.abs(at.y - leg.planted.y) > .035 || Math.abs(at.x) > TANK.w / 2 - .03 || Math.abs(at.z) > TANK.d / 2 - .03 || at.distanceTo(leg.planted) < .012) continue;
      if ([[.012, 0], [0, .012]].some(([x, z]) => {
        const a = this.ground.heightAt(at.x + x, at.z + z) - at.y, b = this.ground.heightAt(at.x - x, at.z - z) - at.y;
        return Math.abs(a + b) > .010 || Math.abs(a - b) > .023; // even, though it may slope
      })) continue;
      if (this.collision?.overlapsSolid?.(tmpV.copy(at).setY(at.y + .03), .012)) continue;
      const p = this.transferPoseFor(leg, at, this.solePatch(at.x, at.z, normal), S);
      if (p.distance > leg.reach * .90 || p.distance < leg.reach * .42) continue;
      const cost = r + 20 * Math.max(0, this.limbObstruction(leg, S, p.W, p.plane) - LIMB_CONTACT_MARGIN);
      choices.push({at: at.clone(), cost});
    }
    choices.sort((a, b) => a.cost - b.cost).splice(12);
    let raise = 0, best: THREE.Vector3 | undefined;
    for (raise of [0, .012, .024]) if (best = choices.find(choice => this.wrestClears(leg, choice.at, yaw, S, raise))?.at) break;
    // (The search is not cheap: at rest there is no hurry.)
    if (!best) {leg.wrestAt = this.time + (this.moving ? .15 : 2); return false;}
    this.stride(leg, best, yaw);
    leg.stepTop = this.highestBetween(leg.from, best) + raise;
    leg.wrested = true; leg.even = false; leg.swingDur = .28; leg.taut = 0;
    return true;
  }
  /** From where it hangs a paw is put down wherever the leg does reach. */
  private letDown(leg: Leg, current: THREE.Vector3) {
    const {planted, normal, plantedYaw, swingElapsed = 0} = leg, at = planted.clone(), was = normal.clone();
    planted.copy(current); normal.copy(leg.fromNormal).lerp(leg.toNormal, smooth(leg.swingT)).normalize();
    leg.plantedYaw = leg.fromYaw + wrapAngle(leg.toYaw - leg.fromYaw) * smooth(leg.swingT); leg.taut = .6 + swingElapsed;
    const down = this.wrest(leg, this.footYaw(leg));
    // (The last print stays on record: the place in the air it set out from is none.)
    planted.copy(at); normal.copy(was); leg.plantedYaw = plantedYaw;
    leg.swingElapsed = swingElapsed;
    return down;
  }
  /** Whether a paw put down here stands on something. */
  private grounded(p: THREE.Vector3) {return Math.abs(this.footholds.support(p.x, p.z, p.y + .012).y - p.y) < .002;}
  private highestBetween(from: THREE.Vector3, to: THREE.Vector3) {
    let top = Math.max(from.y, to.y);
    for (let t = .1; t < 1; t += .1) top = Math.max(top, this.ground.heightAt(from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t));
    return top;
  }
  /** Neither the toes nor the limb may pass through stone on the way over. */
  private wrestClears(leg: Leg, to: THREE.Vector3, yaw: number, S: THREE.Vector3, extra: number) {
    // (The longer it is held fast, the more of a brush it puts up with.)
    const held = clamp(((leg.taut ?? 0) - .6) / .8, 0, 1), now = this.transferPoseFor(leg, leg.planted, leg.normal, S);
    const brush = Math.max(LIMB_CONTACT_MARGIN, held < 1 ? 0 : this.limbObstruction(leg, S, now.W, now.plane)) + .0014 + .0010 * held + .0012 * clamp((leg.taut ?? 0) - 1.6, 0, 1)
      + Math.min(.003, Math.max(0, (leg.taut ?? 0) - 2.2) * .002); // (in the end it always comes out)
    const toe = .004 - .003 * held;
    leg.brush = brush;
    const top = this.highestBetween(leg.planted, to) + extra, normal = this.solePatch(to.x, to.z, new THREE.Vector3()), axis = new THREE.Vector3();
    for (const t of [.25, .4, .55, .7, .85, 1]) {
      const foot = footTransfer(leg.planted, to, top, t, leg.liftScale * K, false, undefined, false), turned = leg.plantedYaw + wrapAngle(yaw - leg.plantedYaw) * smooth(t);
      const c = Math.cos(turned), s = Math.sin(turned), n = tmpV2.copy(leg.normal).lerp(normal, t).normalize();
      const p = this.transferPoseFor(leg, foot, n, S);
      if (p.distance < leg.reach * .36 || [0, .35, -.35, .7, -.7].every(swivel => this.limbObstruction(leg, S, p.W, tmpV3.copy(p.plane).applyAxisAngle(axis.subVectors(p.W, S).normalize(), swivel), brush) > brush)) return false;
      if (this.collision?.overlapsSolid && leg.footprint.some(q => this.collision!.overlapsSolid!(tmpV.set(foot.x + c * q.x + s * q.z, foot.y + .006, foot.z - s * q.x + c * q.z), toe))) return false;
    }
    return true;
  }
  private freeSwing(leg: Leg) {return leg.swing && !!leg.wrested && !leg.returning && !leg.settling || this.clearGround && this.moving && leg.swing && !!leg.free && !leg.returning && !leg.settling && !leg.supportArc;}
  /** At a walk or a turn no paw darts to its next place faster than an eye can
   * follow, however late it is; at a run it may. */
  private swingTime(leg: Leg) {return Math.max(THREE.MathUtils.lerp(.10, .07, clamp((Math.abs(this.inputs.speed) - .15) / .10, 0, 1)), (1 - (leg.front ? this.frontDuty : this.hindDuty)) / this.strideHz);}
  /** The body changes its speed as a walking animal does: gradually, and early
   * enough that no planted leg ever stops it. */
  private steerRoot(dt: number) {
    const I = this.inputs, old = this.accepted;
    if (!old || !this.hasPose) return;
    // Straddling an edge, a straight leg cannot be lifted over it. Lizards rock
    // a centimetre or two toward that paw, replace it, then press on.
    if (Math.hypot(I.x - this.easedAt.x, I.z - this.easedAt.z) > .035) this.eased = 0;
    if (!this.moving || this.confined()) this.easeBack = 0;
    if (this.easeBack > 0) {
      const step = Math.min(this.easeBack, .045 * dt);
      I.heading = old.heading; I.x = old.x + this.easeToward.x * step; I.z = old.z + this.easeToward.y * step;
      this.easeBack -= step;
    }
    let vx = (I.x - old.x) / dt, vz = (I.z - old.z) / dt, turn = wrapAngle(I.heading - old.heading) / dt;
    this.going = {x: vx, z: vz, turn};
    if (Math.hypot(vx, vz) > 1e-5 || Math.abs(turn) > 1e-5) {
      const times = this.legs.filter(l => !l.swing).map(leg => ({leg, time: this.legTime(leg, vx, vz, turn)}));
      // The nose needs a moment to turn aside from the glass.
      // (Among stones a leg may find no new hold; a small shift of the body is
      // then what frees it, so there the contacts have the last word.)
      const waits = this.legWaits(times);
      // Nor does it outrun a paw that is already coming down.
      if (this.clearGround) for (const leg of this.legs) if (leg.swing && !leg.returning && !leg.settling && !leg.wrested && (!leg.free || leg.swingT > .7)) {
        // (It eases off for that, but does not stop.)
        const wait = (1 - leg.swingT) * leg.swingDur + .05;
        waits.push({time: Math.max(this.legTime(leg, vx, vz, turn, leg.to, leg.toNormal), .35 * (wait + .025)), wait});
      }
      // The arc a paw is crossing an edge by has to stay within its reach to the end.
      for (const leg of this.legs) if (leg.swing && leg.supportArc && !leg.shoulderRise) {
        const S = this.shoulder(leg), rx = S.x - old.x, rz = S.z - old.z;
        for (const [k, point] of leg.supportArc.entries()) if (leg.returning || k / 16 >= leg.swingT - .12)
          waits.push({time: timeToLimit(S.x - point.x, S.y - point.y, S.z - point.z, vx + turn * rz, vz - turn * rx, leg.reach * .972, this.minimumTransferReach(leg) * 1.01),
            wait: Math.max(0, k / 16 - leg.swingT + .12) * leg.swingDur});
      }
      const share = Math.min(Math.max(bearableShare(waits), this.clearGround ? 0 : Math.min(.25, .012 / Math.hypot(vx, vz))), Math.hypot(vx, vz) > .03 ? clamp(1.25 - this.headTouch / .002, .2, 1) : 1);
      vx *= share; vz *= share; turn *= share;
      this.pressed = share < .97;
    } else this.pressed = false;
    if (this.openFooting && !this.dig) {
      // Walking or turning toward the glass, the body gives way before the nose
      // meets it: it backs off or sidles along instead of stopping against it.
      const rx = this.snout.x - old.x, rz = this.snout.z - old.z;
      const yieldTo = (at: number, half: number, v: number) => {
        const over = v * Math.sign(at) - Math.max(0, half - .019 - Math.abs(at)) / .12;
        return over > 0 ? -Math.sign(at) * Math.min(over, .12) : 0;
      };
      vx += yieldTo(this.snout.x, TANK.w / 2, vx + turn * rz); vz += yieldTo(this.snout.z, TANK.d / 2, vz - turn * rx);
    }
    const strike = I.lunge > .05;
    // It picks up speed gently wherever its feet have to be placed with care.
    const careful = this.climbing || !this.clearGround;
    [vx, vz] = this.glide.follow([vx, vz], strike ? 6 : careful ? .8 : 1.35, careful ? .10 : .05, dt);
    [turn] = this.swivel.follow([turn], this.climbing ? 5 : 11, this.climbing ? .10 : .06, dt);
    I.x = old.x + vx * dt; I.z = old.z + vz * dt; I.heading = old.heading + turn * dt;
  }
  /** The contact solver owns the final root pose; behavior consumes this feedback. */
  readonly motion = {speed:0,turnRate:0,blocked:false,transferring:false};
  readonly ground: GroundQuery;
  /** Called whenever a foot is put down (world position). */
  onFootDown?: (p: THREE.Vector3, front: boolean) => void;
  /** Called once a digging stroke, while the paw is pushing the sand. */
  onDigStroke?: (e: DigStroke) => void;

  /** Sand that must not move: under every planted or landing foot, and beneath the shins lying low over it. */
  standing(){
    return this.legs.filter(l=>l!==this.dig?.leg).flatMap(l=>{
      const p=l.swing?l.to:l.planted,knee=new THREE.Vector3().setFromMatrixPosition(this.model.bones[l.data.bones.lower].matrix);
      return [{x:p.x,z:p.z,r:.016},{x:(p.x+knee.x)/2,z:(p.z+knee.z)/2,r:.012}];
    });
  }

  constructor(readonly model: LizardModel, source: GroundQuery) {
    const ceiling=()=>this.initialised ? this.bodyY+.055 : source.heightAt(this.inputs.x,this.inputs.z)+.055;
    const height=(x:number,z:number)=>source.heightBelow
      ? source.heightBelow(x,z,ceiling()) : source.heightAt(x,z);
    this.ground={
      heightAt:height,
      tailContacts:source.tailContacts,
      get version(){return source.version;},
      kindAt:source.kindAt?.bind(source),
      supportAt:source.supportAt?.bind(source),
      normalAt:(x,z,out=new THREE.Vector3())=>{
        if(source.heightBelow && source.heightAt(x,z)>ceiling()){
          const e=.002;return out.set(height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)).normalize();
        }
        return source.normalAt(x,z,out);
      },
    };
    this.footholds = new Footholds(this.ground);
    this.collision = source.tailContacts;
    const d = model.data;
    for(const name of ['head','neck','jaw']){
      const bone=model.bone(name),g=model.mesh.geometry,p=g.attributes.position,ids=g.attributes.skinIndex,w=g.attributes.skinWeight;
      const inverse=model.bind[bone].clone().invert(),points:THREE.Vector3[]=[];
      for(let i=0;i<p.count;i++)for(let j=0;j<4;j++)if(ids.getComponent(i,j)===bone&&w.getComponent(i,j)>.7){points.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(inverse));break;}
      // Convex extremes miss contacts inside the jaw's outline, especially a
      // curved bowl rim. Spatial patches cover the whole visible surface.
      // A conservative sphere rejects distant patches before vertex checks.
      const cells=new Map<string,THREE.Vector3[]>(),unique=new Set<string>();
      for(const p of points){
        // Sub-millimetre sculpt detail does not need separate collision casts.
        // A 2.56 mm spatial cell plus the 3 mm probe margin covers that detail
        // while bounding the expensive checks beside a curved stone face.
        const id=p.toArray().map(v=>Math.floor(v/.16)).join(',');if(unique.has(id))continue;unique.add(id);
        const key=p.toArray().map(v=>Math.floor(v/.6)).join(',');
        const cell=cells.get(key)??[];cell.push(p);cells.set(key,cell);
      }
      const patches=[...cells.values()].map(points=>{
        const center=new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
        return {center,radius:Math.max(...points.map(p=>p.distanceTo(center)))*K,points};
      });
      this.headSkin.push({bone,patches});
    }
    this.spineIdx = this.spineNames.map((n) => model.bone(n));
    {
      const g=model.mesh.geometry,p=g.attributes.position,ids=g.attributes.skinIndex,w=g.attributes.skinWeight;
      const cells=new Map<string,number>(),inverse=this.spineIdx.map(b=>model.bind[b].clone().invert());
      for(let i=0;i<p.count;i++){
        if(Math.abs(p.getZ(i))<1.6)continue;
        // (Beside a shoulder or hip the leg has a share in it too, up to a third; there it counts as trunk.)
        let trunk=0,front=false;
        for(let j=0;j<4;j++){const k=this.spineIdx.indexOf(ids.getComponent(i,j)),share=w.getComponent(i,j);if(k>=2)trunk+=share;else if(k>=0&&share>.001)front=true;}
        if(front||trunk<.67)continue;
        // Retain the outer skin in each 6.4 mm longitudinal/vertical cell.
        // The narrow belly capsules do not cover the spreading flank spines.
        const key=[Math.floor(p.getX(i)/.4),Math.floor(p.getY(i)/.4),Math.sign(p.getZ(i))].join(',');
        const old=cells.get(key);if(old===undefined||Math.abs(p.getZ(i))>Math.abs(p.getZ(old)))cells.set(key,i);
      }
      const patches=new Map<string,number[]>();
      for(const i of cells.values()){
        const parts:{k:number;local:THREE.Vector3;weight:number}[]=[];
        for(let j=0;j<4;j++)if(w.getComponent(i,j)>.001){
          const k=this.spineIdx.indexOf(ids.getComponent(i,j));
          if(k>=0)parts.push({k,local:new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(inverse[k]),weight:w.getComponent(i,j)});
        }
        const whole=parts.reduce((sum,part)=>sum+part.weight,0);for(const part of parts)part.weight/=whole;
        const key=[Math.floor(p.getX(i)/1.2),Math.floor(p.getY(i)/1.2),Math.sign(p.getZ(i))].join(',');
        const patch=patches.get(key)??[];patch.push(this.flankSkin.length);patches.set(key,patch);
        this.flankSkin.push({parts});
      }
      this.flankPatches=[...patches.values()];
      this.flankPoints=this.flankSkin.map(()=>new THREE.Vector3());
    }
    this.spineBindX = this.spineIdx.map((i) => d.bones[i].origin[0]);
    this.spineBindY = this.spineIdx.map((i) => d.bones[i].origin[1]);
    const X = this.spineBindX;
    this.girdleOffset = ((Math.abs(X[3] - this.rootX) * .26 + Math.abs(X[2] - X[3]) * .60)
      + (Math.abs(X[4] - this.rootX) * .42 + Math.abs(X[5] - X[4]) * 1.02)) / 2;
    this.tailIdx = Array.from({length: 10}, (_, i) => model.bone(`tail${i + 1}`));
    this.tailBind = this.tailIdx.map((i) => new THREE.Vector3(...(d.bones[i].origin as [number, number, number])));
    // tail tip beyond the last bone
    this.tailBind.push(new THREE.Vector3(-16.3, 0.23, 0));
    this.boneWorld = d.bones.map(() => new THREE.Matrix4());
    // Bind tilt of every spine/tail bone: its frame if it followed the bind curve.
    const chainX = [...this.spineBindX, ...this.tailBind.map((p) => p.x)];
    const chainY = [...this.spineBindY, ...this.tailBind.map((p) => p.y)];
    const chainIdx = [...this.spineIdx, ...this.tailIdx];
    chainIdx.forEach((bi, k) => {
      const a = Math.max(0, k - 1), b = k === 5 ? 5 : Math.min(chainX.length - 1, k + 1);
      const tan = new THREE.Vector3(chainX[a] - chainX[b], chainY[a] - chainY[b], 0).normalize();
      this.bindTilt[bi] = frameMatrix(tan, UP, new THREE.Matrix4()).clone();
    });
    const pelvisX = d.bones[model.bone('pelvis')].origin[0];
    let prev = new THREE.Vector3(pelvisX, d.bones[model.bone('pelvis')].origin[1], 0);
    for (const p of this.tailBind) {
      this.tailLen.push(prev.distanceTo(p) * K);
      prev = p;
    }
    const prof = d.profile;
    const radiusAt = (x: number) => {
      const i = clamp(Math.round((x + 17.2) / 0.5), 0, prof.length - 1);
      return Math.max(prof[i][1], prof[i][3]);
    };
    // Include the visible scale/spine thickness, rather than testing just the
    // thinner centre line that could leave the rendered skin inside a branch.
    this.tailRadius = this.tailBind.map((p) => radiusAt(p.x) * K * 1.06 + .0004);
    const collision = source.tailContacts ?? {
      projectPoint: (_previous: THREE.Vector3, point: THREE.Vector3, radius: number, normal: THREE.Vector3) => {
        insideGlass(point, radius + .010);
        const floor = (source.heightBelow ? source.heightBelow(point.x, point.z, point.y + radius) : source.heightAt(point.x, point.z)) + radius;
        if (point.y >= floor) return false;
        point.y = floor; normal.y += 1; return true;
      },
    };
    this.tailDynamics = new TailDynamics(this.tailLen, this.tailRadius, collision);

    // A walking P. vitticeps sets each forefoot down 48% of a stride after the
    // hind foot on its own side: almost a trot (PMC5599235, table 1,
    // one animal). Touchdown is at phase zero of each limb.
    const offsets: Record<string, number> = {'front-1': 0, 'hind1': .98, 'front1': .5, 'hind-1': .48};
    for (const limb of d.limbs) {
      const handBind = model.bind[limb.bones.hand];
      const front = limb.kind === 'front';
      const leg: Leg = {
        data: limb, front, side: limb.side, offset: offsets[`${limb.kind}${limb.side}`] ?? 0,
        planted: new THREE.Vector3(), plantedYaw: 0, normal: new THREE.Vector3(0, 1, 0),
        swing: false, swingT: 0, swingDur: 0.2, swingStall:0, avoiding:false, returning:false, settling:false, failedStep:null, failedUntil:0, from: new THREE.Vector3(), to: new THREE.Vector3(), fromYaw: 0, toYaw: 0, toNormal: new THREE.Vector3(0, 1, 0), fromNormal:new THREE.Vector3(0,1,0),
        heel: 0,
        homeLocal: new THREE.Vector3(limb.wrist[0] + limb.forward[0] * 0.05, 0, limb.wrist[2] * 1.02),
        lastPhase: 0, lastDuty: 1, liftScale: front ? 0.55 : 0.75, wristAbove: limb.wrist[1] - 0.13,
        digitRel: limb.bones.digits.map((b) => handBind.clone().invert().multiply(model.bind[b])),
        handBindInv: handBind.clone().invert(),
        bindUpper: model.bind[limb.bones.upper].clone(),
        bindLower: model.bind[limb.bones.lower].clone(),
        reach: (limb.upperLength + limb.lowerLength) * K,
        stepDue: false,
        stepTop: 0,
        bendDirection: new THREE.Vector3(), wristDirection: new THREE.Vector3(),
        handForward: new THREE.Vector3(), handNormal: new THREE.Vector3(),
        nextPlanTime: 0,
        toeReach: 0,
        footprint: limb.digits.flatMap(d=>[d.base,d.tip]).map(p=>new THREE.Vector3((p[0]-limb.wrist[0]) * K,0,(p[2]-limb.wrist[2]) * K)),
        digitHand:null,
        limbSkin:[limb.bones.upper,limb.bones.lower].map(bone=>{
          const g=model.mesh.geometry,p=g.attributes.position,ids=g.attributes.skinIndex,weights=g.attributes.skinWeight;
          const inverse=model.bind[bone].clone().invert(),points:THREE.Vector3[]=[];
          for(let i=0;i<p.count;i++)for(let j=0;j<4;j++)if(ids.getComponent(i,j)===bone&&weights.getComponent(i,j)>.7){points.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(inverse).multiplyScalar(K));break;}
          const envelope=new Set<THREE.Vector3>();
          for(let latitude=0;latitude<=8;latitude++)for(let longitude=0;longitude<16;longitude++){
            const theta=latitude*Math.PI/8,phi=longitude*Math.PI/8,direction=new THREE.Vector3(Math.cos(theta),Math.sin(theta)*Math.cos(phi),Math.sin(theta)*Math.sin(phi));
            let best=points[0],score=-Infinity;for(const p of points){const s=p.dot(direction);if(s>score){score=s;best=p;}}envelope.add(best);
          }
          const min=Math.min(...points.map(p=>p.x)),max=Math.max(...points.map(p=>p.x));
          for(let slice=0;slice<6;slice++)for(let angle=0;angle<8;angle++){
            const cy=Math.cos(angle*Math.PI/4),cz=Math.sin(angle*Math.PI/4);let best:THREE.Vector3|undefined,score=-Infinity;
            for(const p of points)if(Math.min(5,Math.floor((p.x-min)/(max-min)*6))===slice){const s=p.y*cy+p.z*cz;if(s>score){score=s;best=p;}}
            if(best)envelope.add(best);
          }
          return [...envelope];
        }),
        jointSkin: jointSkin(model, limb),
      };
      // Toe endpoints leave the centre and heel of the palm unsampled. Keep
      // the lowest original hand vertex in each 4 mm patch, so a rough riser
      // cannot protrude through the palm between otherwise clear toes.
      const geometry=model.mesh.geometry,positions=geometry.attributes.position,skinIds=geometry.attributes.skinIndex,skinWeights=geometry.attributes.skinWeight;
      const palmCells=new Map<string,number>();
      for(let i=0;i<positions.count;i++)for(let j=0;j<4;j++)if(skinIds.getComponent(i,j)===limb.bones.hand&&skinWeights.getComponent(i,j)>.7){
        const key=`${Math.floor((positions.getX(i)-limb.wrist[0])/.25)},${Math.floor((positions.getZ(i)-limb.wrist[2])/.25)}`,old=palmCells.get(key);
        if(old===undefined||positions.getY(i)<positions.getY(old))palmCells.set(key,i);
        break;
      }
      for(const id of palmCells.values())leg.footprint.push(new THREE.Vector3((positions.getX(id)-limb.wrist[0])*K,0,(positions.getZ(id)-limb.wrist[2])*K));
      leg.toeReach=Math.max(...leg.footprint.map(p=>p.length()));
      this.legs.push(leg);
    }
  }

  // ---------------------------------------------------------------------------
  /** Body frame (world) at the current pose: origin at the sculpt root point. */
  private body = new THREE.Matrix4();
  private bodyFwd = new THREE.Vector3();
  private bodyUp = new THREE.Vector3();
  private bodyRight = new THREE.Vector3();

  /** Converts a sculpt-space point (cm, body frame) into world space. */
  bodyToWorld(p: THREE.Vector3, out: THREE.Vector3) {
    return out.set((p.x - this.rootX) * K, p.y * K, p.z * K).applyMatrix4(this.body);
  }

  /** How much nearer the shoulder will be to its landing by touchdown. */
  private landingAllowance(leg:Leg){
    return leg.swing&&!leg.returning&&!leg.settling&&!leg.supportArc&&leg.lead ? leg.lead*(1-leg.swingT) : 0;
  }

  private footSupport(x: number, z: number, out = {y: 0, normal: new THREE.Vector3()}) {
    const hit = this.footholds.support(x, z, this.bodyY + .055);
    out.y = hit.y; out.normal.copy(hit.normal); return out;
  }

  private shoulder(leg: Leg) {
    const k = leg.front ? 2 : 5;
    const origin = this.model.data.bones[this.spineIdx[k]].origin;
    const flank=1+.035*this.breathing.air*this.inputs.breath;
    const flat=this.inputs.flatten*(k===5?.5:1);
    const sy=(k===2?1+(flank-1)*.6:1)*(1-.14*flat),sz=(k===2?flank:1)*(1+.17*flat);
    return new THREE.Vector3(leg.data.root[0] - origin[0], leg.data.root[1] - origin[1], leg.data.root[2] - origin[2])
      .multiply(new THREE.Vector3(K,K*sy,K*sz)).applyMatrix4(this.spineFrame[k]).add(this.spinePos[k]);
  }

  private homeWorld(leg: Leg, out: THREE.Vector3, ahead = 0) {
    const h = leg.homeLocal;
    const I=this.inputs, floor=this.ground.heightAt(I.x,I.z);
    const sideX=I.x+this.bodyRight.x*h.z*K,sideZ=I.z+this.bodyRight.z*h.z*K;
    const sideHeight=this.ground.heightAt(sideX,sideZ),kind=this.ground.kindAt?.(I.x,I.z);
    const besideFace=floor<.12 && sideHeight>floor+.03;
    const narrowPerch=(kind===1||kind===2)&&sideHeight<floor-.025;
    // Only the flank facing the pane tucks its paws in, not the whole stance.
    const nearGlass=Math.min(TANK.w/2-Math.abs(I.x),TANK.d/2-Math.abs(I.z))<.12
      &&Math.min(TANK.w/2-Math.abs(sideX),TANK.d/2-Math.abs(sideZ))<.045;
    const inHide=!!this.ground.kindAt&&atHide(I.x,I.z,.18)&&floor<.12;
    let width=nearGlass||inHide||narrowPerch ? .55 : besideFace ? .70 : 1-.15*this.walkExtension;
    // Walking past the foot of a rock, the paws on that flank are drawn in just
    // far enough to keep to the level ground instead of reaching for its edge.
    if(this.moving&&!this.climbing&&floor<.12){
      const along=(h.x-this.rootX)*K+ahead,fx=I.x+this.bodyFwd.x*along,fz=I.z+this.bodyFwd.z*along;
      const raised=(w:number)=>{const s=h.z*K*w+Math.sign(h.z)*.012;return this.ground.heightAt(fx+this.bodyRight.x*s,fz+this.bodyRight.z*s)>floor+.0055;};
      if(raised(width))for(const w of [.8,.68,.55])if(w<width&&!raised(w)){width=w;break;}
    }
    out.copy(this.bodyFwd).multiplyScalar((h.x - this.rootX) * K + ahead)
      .addScaledVector(this.bodyRight, h.z * K * width * (1 - this.walkExtension * .045));
    if(this.moving&&this.openFooting){
      // In a turn the paws of the outer flank sweep outward through stance, and
      // those of the inner flank fold. Centre both sweeps inside their reach.
      const curve=clamp(I.turnRate,-1.5,1.5)*(leg.front?.0062:-.0045);
      out.addScaledVector(this.bodyRight,-curve);
    }
    out.applyAxisAngle(UP,this.turnLead());
    out.x += this.inputs.x; out.z += this.inputs.z;
    insideGlass(out, .028);
    out.y = this.footSupport(out.x, out.z).y;
    return out;
  }

  private turnLead(){
    // Prepare a short support step for the requested turn before asking the
    // constrained torso to rotate. Targets based only on the accepted heading
    // can stay unchanged precisely when the planted feet prevent that turn.
    if(this.carefulTurn||this.climbing)return clamp(this.inputs.turnRate*.18,-.18,.18);
    // Walking round a bend, each paw lands where the turning body will be at
    // the middle of its next stance, so all four share the arc.
    return this.moving?clamp(this.inputs.turnRate*this.stepLead,-.42,.42):0;
  }

  /** Pressed against the glass or inside the hide: no room for the full sprawl. */
  private confined(){
    const I=this.inputs;
    return Math.min(TANK.w/2-Math.abs(I.x),TANK.d/2-Math.abs(I.z))<.075
      ||(!!this.ground.kindAt&&atHide(I.x,I.z,.18)&&this.ground.heightAt(I.x,I.z)<.12);
  }

  private footYaw(leg:Leg){
    const I=this.inputs;
    const sideX=I.x+this.bodyRight.x*leg.homeLocal.z*K,sideZ=I.z+this.bodyRight.z*leg.homeLocal.z*K;
    const paneRoom=(x:number,z:number)=>Math.min(TANK.w/2-Math.abs(x),TANK.d/2-Math.abs(z));
    const narrow=this.confined()||this.time<(leg.toesForwardUntil??0)||paneRoom(leg.planted.x,leg.planted.z)<.045||paneRoom(sideX,sideZ)<.05
      ||this.ground.kindAt?.(I.x,I.z)===1||this.ground.kindAt?.(I.x,I.z)===2;
    // Turn the toe fan forward in a tight passage instead of spreading it
    // sideways into the wall. This orientation is chosen before lift-off.
    const bindSplay=Math.atan2(-leg.data.forward[2],leg.data.forward[0]);
    return I.heading+this.turnLead()-(narrow ? bindSplay*.9 : 0);
  }

  private poseState() {
    const I = this.inputs;
    return {x:I.x, z:I.z, heading:I.heading, y:this.bodyY, pitch:this.bodyPitch, roll:this.bodyRoll,
      bend:this.bend, lift:I.chestLift, lunge:I.lunge};
  }

  private composeBody() {
    const I = this.inputs;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.bodyRoll, I.heading, this.bodyPitch + this.digShift[3], 'YZX'));
    const thrust = I.lunge * 1.6 * K;
    // The bending trunk has its nodes at the girdles: its middle swings aside
    // while the shoulders and hips stay over their own line of travel.
    const sway = this.bend * this.girdleOffset * K;
    const [ahead, aside, rise] = this.digShift;
    this.body.compose(new THREE.Vector3(I.x + Math.cos(I.heading) * (thrust + ahead) + Math.sin(I.heading) * (sway + aside), this.bodyY - this.spineBindYAt(this.rootX) * K + rise,
      I.z - Math.sin(I.heading) * (thrust + ahead) + Math.cos(I.heading) * (sway + aside)), q, new THREE.Vector3(1, 1, 1));
    this.bodyFwd.set(1, 0, 0).applyQuaternion(q); this.bodyUp.set(0, 1, 0).applyQuaternion(q);
    this.bodyRight.set(0, 0, 1).applyQuaternion(q);
  }

  /** Test the proposed torso against planted contacts and solid geometry BEFORE committing it. */
  private supportError(limit=Infinity, allowances?:number[], measured?:number[], transferring?:Leg) {
    let error = 0;
    const measure=(key:number,value:number)=>{
      value=Math.max(0,value);if(measured)measured[key]=value;
      return value-(allowances?.[key]??0);
    };
    for (const [index,leg] of this.legs.entries()) {
      if(leg===transferring)continue;
      if (this.collision) {
        const p=this.shoulder(leg), q=p.clone();
        this.collision.projectPoint(p,q,leg.front?.012:.016,new THREE.Vector3());
        error=Math.max(error,measure(index*3,p.distanceTo(q)-.0015));
      }
      if (this.paddling(leg)) continue;
      // A digging paw carries no weight and must not steer the trunk. Only the
      // place it is about to be put down on has to stay within reach.
      if(this.dig?.leg===leg){
        if(this.dig.landing)error=Math.max(error,measure(index*3+1,100*(this.shoulder(leg)
          .distanceTo(leg.to.clone().addScaledVector(leg.toNormal,(.12+leg.wristAbove)*K))-leg.reach*.94)));
        if(error>limit)return error;
        continue;
      }
      // The landing remains reachable throughout swing. Releasing its support
      // constraint until late swing can strand a paw above the sand indefinitely.
      // Once a transfer is rejected, its old landing may be folded beneath
      // the shoulder or out of reach. Constrain the visible airborne limb,
      // not that abandoned target, while three planted feet support recovery.
      const recovering=leg.swing&&leg.returning&&!leg.settling;
      const wrist = recovering?this.transferPose(leg,leg.swingT).W
        :(leg.swing ? leg.to.clone() : leg.planted.clone()).addScaledVector(leg.swing ? leg.toNormal : leg.normal, (.12 + leg.wristAbove) * K);
      const S=this.shoulder(leg),distance=S.distanceTo(wrist);
      // Reach is a hard constraint. A pre-existing soft skin contact must never
      // give the optimizer permission to stretch a different planted limb.
      // The shoulder is still travelling toward a stride's landing. Allow the
      // distance it will cover before touchdown, shrinking to none by contact.
      const maximum=recovering?(leg.data.upperLength+leg.data.lowerLength)*K*.999:leg.reach*(leg.swing?.94:.96)+(leg.swing?this.landingAllowance(leg):0);
      const minimum=recovering&&!leg.front?this.minimumTransferReach(leg):leg.reach*(leg.front?.40:.30);
      let reachError=Math.max(100*(distance-maximum),100*(minimum-distance));
      // Keep a committed climbing arc reachable, including its withdrawal
      // path. Moving the shoulder over a lifted paw can make the return arc
      // fold through the elbow even while the final landing remains reachable.
      if(leg.swing&&leg.supportArc)for(const [k,point] of leg.supportArc.entries()){
        // The chest is rising with this paw: only what lies ahead must stay in
        // reach, and it unfolds as the shoulder comes up.
        if(leg.shoulderRise&&!leg.returning){
          if(k/16>=leg.swingT)reachError=Math.max(reachError,100*(S.distanceTo(point)-leg.reach*.98));
          continue;
        }
        if(!leg.returning&&k/16<leg.swingT-.12)continue; // passed already
        const d=S.distanceTo(point);
        reachError=Math.max(reachError,100*(d-leg.reach*.98),100*(this.minimumTransferReach(leg)-d));
      }
      if(leg.swing&&!leg.returning){
        const airborne=this.transferPose(leg,leg.swingT);
        reachError=Math.max(reachError,100*(leg.reach*.40-airborne.distance));
      }
      error = Math.max(error, measure(index*3+1,reachError));
      if(error>limit)return error;
      if(this.collision && leg.bendDirection.lengthSq()>.5){
        const contact=leg.swing ? this.transferPose(leg,leg.swingT)
          : this.transferPoseFor(leg,leg.planted,leg.normal,S);
        error=Math.max(error,measure(index*3+2,this.limbObstruction(leg,S,contact.W,contact.plane,limit+LIMB_CONTACT_MARGIN+(allowances?.[index*3+2]??0))-LIMB_CONTACT_MARGIN));
      }
      if(error>limit)return error;
    }
    for (const k of [2, 3, 4, 5]) for (const side of [-1, 0, 1]) {
      const key=12+(k-2)*6+(side+1)*2;
      const p = this.spinePos[k].clone().addScaledVector(this.bodyRight, side * (k === 3 || k === 4 ? .016 : .010));
      const radius = k === 2 || k === 3 || k === 4 ? .016 : .012;
      if (this.collision) {
        const q = p.clone(); this.collision.projectPoint(p, q, radius, new THREE.Vector3());
        error = Math.max(error, measure(key,p.distanceTo(q) - .0015));
      } else error = Math.max(error, measure(key,this.ground.heightAt(p.x, p.z) + radius - p.y - .0015));
      const inside = insideGlass(p.clone(), radius + .004);
      error = Math.max(error, measure(key+1,inside.distanceTo(p)));
      if(error>limit)return error;
    }
    // Skin blends continuously between the spinal joints. Separate spheres
    // at the joints leave an uncovered belly strip across a sharp rock edge.
    for(const k of [2,3,4])for(const side of [-1,0,1]){
      const key=37+(k-2)*3+side+1;
      const width=k===2?.013:k===3?.016:.013;
      const p=this.spinePos[k].clone().lerp(this.spinePos[k+1],.5).addScaledVector(this.bodyRight,side*width);
      if(this.collision){
        const q=p.clone();this.collision.projectPoint(p,q,.016,new THREE.Vector3());
        error=Math.max(error,measure(key,p.distanceTo(q)-.0015));
      }else error=Math.max(error,measure(key,this.ground.heightAt(p.x,p.z)+.016-p.y-.0015));
      if(error>limit)return error;
    }
    if(this.collision){
      // Use the actual blended skin and the same breathing/flattening scale
      // as rendering. Inflating a trunk sphere would also fill empty space
      // beneath a flank and unnecessarily block supported climbs.
      const matrices=this.flankMatrices,points=this.flankPoints,{v,q,n,center,scale}=this.flankScratch;
      for(let k=0;k<6;k++)matrices[k].copy(this.spineFrame[k]).scale(this.spineScale(k,scale)).setPosition(this.spinePos[k]);
      for(let i=0;i<points.length;i++){
        const p=points[i].set(0,0,0);for(const part of this.flankSkin[i].parts)p.addScaledVector(v.copy(part.local).applyMatrix4(matrices[part.k]),part.weight);
      }
      for(const patch of this.flankPatches){
        center.set(0,0,0);for(const i of patch)center.add(points[i]);center.divideScalar(patch.length);
        let radius=.002;for(const i of patch)radius=Math.max(radius,points[i].distanceTo(center)+.002);
        q.copy(center);this.collision.projectPoint(center,q,radius,n.set(0,0,0));
        if(center.distanceToSquared(q)<1e-16)continue;
        for(const i of patch){
          const p=points[i];q.copy(p);this.collision.projectPoint(p,q,.002,n.set(0,0,0));
          error=Math.max(error,measure(46+i,p.distanceTo(q)-.0015));
          if(error>limit)return error;
        }
      }
    }
    // The neck first chooses a clear, bounded gaze. Its resulting envelope
    // then constrains root movement too: steering cannot carry the jaw through
    // a rock while waiting for an independent neck correction to catch up.
    return Math.max(error, measure(36,this.headContactDepth(limit + .001+(allowances?.[36]??0)) - .001));
  }

  /** How far the trunk can rise, pitch or roll this tick. While it moves on, it
   * changes its rate over a few ticks instead of jerking from support to support;
   * caught fast, it may use all the strength it has to work free. */
  private trunkRange(key:'y'|'pitch'|'roll',rate:number):[number,number]{
    const old=this.accepted![key],dt=this.poseDt,[index,most]=TRUNK[key],now=this.sway.rate[index]*most,gain=(key==='y'?1.5:18)*dt;
    if(!this.moving||this.wedged>.2)return [old-rate*dt,old+rate*dt];
    return [old+clamp(now-gain,-rate,rate)*dt,old+clamp(now+gain,-rate,rate)*dt];
  }
  /** Where it comes to rest from the rate it has. */
  private trunkRest(key:'y'|'pitch'|'roll'){
    const [lo,hi]=this.trunkRange(key,Infinity);
    return clamp(this.accepted![key],lo,hi);
  }

  private supportPose() {
    let wanted = this.poseState(); const old = this.accepted;
    this.blocked = false;
    if (!old) {this.accepted = wanted; return;}
    // Skin and joints give a little. A hair's breadth of contact is no reason
    // for a walking animal to stop dead, or for its trunk to be shaken free.
    // Held fast among stones, it squeezes by.
    const squeeze = clamp((this.held - .3) / .7, 0, 1);
    const give = !this.moving || this.dig ? undefined : Array.from({length: 46 + this.flankSkin.length}, (_, k) => {
      const leg = this.legs[Math.floor(k / 3)];
      if (!leg) return this.clearGround && !this.roomy ? k === 36 ? .0015 * squeeze : 0 : k === 36 ? .0015 : .0004;
      // On clear ground the feet are timed so that none runs out of reach.
      if (this.clearGround) return [0, leg.swing ? 3 : 2.2 * leg.reach, !this.roomy ? .002 * squeeze : leg.swing ? .003 : .002][k % 3];
      return [.0005 + .0005 * squeeze, leg.swing ? .5 * leg.reach : (.8 + .7 * squeeze) * leg.reach, .001 + .0013 * squeeze][k % 3];
    });
    if (this.clearGround && give && this.supportError(.0001, give) <= .0001) {this.accepted = this.poseState(); return;}
    // The fitter revisits endpoints while refining a contact. Reuse exact
    // results within this tick; feet, breathing and terrain are unchanged here.
    // A knee resting on a stone edge can close every way out by a hair. After
    // some seconds of trying, a limb may brush past, by a millimetre at most.
    const brush=clamp((this.wedged-3)*.0006,0,.001);
    const brushing=brush?Array.from({length:12},(_,k)=>k%3===2?brush:0):undefined;
    const errors=new Map<string,number>();
    const errorAt=(limit=Infinity)=>{
      const p=this.poseState(),key=Object.values(p).join(',');
      const cached=errors.get(key);if(cached!==undefined)return cached;
      const value=this.supportError(limit,brushing);
      if(value<=limit)errors.set(key,value);
      return value;
    };
    const waiting=this.legs.filter(l=>l.swing&&(l.avoiding||l.swingStall>.05));
    const scoreAt=()=>{
      const current=errorAt();
      // Real contacts take priority over a future swing pose. Combining both
      // in one max-error allowed the hips to sink while clearing a raised paw.
      if(current>.0001)return 1+current*100;
      let future=0;
      for(const leg of waiting){
        const p=this.transferPose(leg,Math.min(1,leg.swingT+this.poseDt/leg.swingDur));
        const minimum=this.minimumTransferReach(leg);
        future=Math.max(future,this.limbObstruction(leg,p.S,p.W,p.plane)-LIMB_CONTACT_MARGIN,100*(minimum-p.distance));
      }
      return future;
    };
    const set = (p: typeof wanted) => {
      Object.assign(this.inputs, {x:p.x,z:p.z,heading:p.heading,chestLift:p.lift,lunge:p.lunge});
      this.bodyY=p.y; this.bodyPitch=p.pitch; this.bodyRoll=p.roll; this.bend=p.bend;
      this.composeBody(); this.solveSpine(0);
    };
    // Elevated transfers are planned as complete clear arcs. The body keeps
    // flowing over its three planted feet while the paw crosses the edge, but
    // only as far as the rest of that arc stays clear and reachable from the
    // moved hip. It waits only when no part of the shift can be supported. The
    // ordinary fitter handles a blocked recovery or a changed contact.
    if(this.legs.some(l=>l.swing&&l.supportArc)&&!this.legs.some(l=>l.swing&&(l.returning||l.swingStall>.05))){
      const arcs=this.legs.filter(l=>l.swing&&l.supportArc);
      const obstruction=(l:Leg,phase:number,limit=Infinity)=>{const p=this.transferPose(l,phase);
        return p.distance>l.reach*.985||p.distance<this.minimumTransferReach(l)?Infinity:this.limbObstruction(l,p.S,p.W,p.plane,limit);};
      const phases=(l:Leg)=>[.2,.45,.7,1].map(k=>l.swingT+(1-l.swingT)*k);
      set(old);
      const allowed=arcs.map(l=>phases(l).map(phase=>Math.max(LIMB_CONTACT_MARGIN,obstruction(l,phase))+.0001));
      const between=(k:number)=>({x:old.x+(wanted.x-old.x)*k,z:old.z+(wanted.z-old.z)*k,heading:old.heading+wrapAngle(wanted.heading-old.heading)*k,
        y:old.y+(wanted.y-old.y)*k,pitch:old.pitch+(wanted.pitch-old.pitch)*k,roll:old.roll+(wanted.roll-old.roll)*k,
        bend:old.bend+(wanted.bend-old.bend)*k,lift:old.lift+(wanted.lift-old.lift)*k,lunge:old.lunge});
      for(const share of [1,.6,.3,0]){
        set(between(share));
        if(errorAt(.0001)>.0001)continue;
        if(share&&arcs.some((l,i)=>phases(l).some((phase,j)=>obstruction(l,phase,allowed[i][j])>allowed[i][j])))continue;
        this.accepted=this.poseState();return;
      }
      set(wanted);
    }
    // A snap may wait for a foot to lift. When that support releases, advance
    // from the accepted pose rather than jumping to the brain's elapsed lunge.
    const lunge=clamp(wanted.lunge,old.lunge-8*this.poseDt,old.lunge+12*this.poseDt);
    if(lunge!==wanted.lunge){wanted.lunge=lunge;set(wanted);}
    // Once resting, retain a supported posture instead of requesting the same
    // slightly lower crouch and refitting all four limbs every single tick.
    // Breathing still changes the shoulders, so validate the held posture and
    // fall back to the full fitter whenever its contacts actually change.
    if (!this.moving && !this.legs.some(l=>l.swing&&l!==this.dig?.leg)
      && Math.hypot(wanted.x-old.x,wanted.z-old.z)<.00001
      && Math.abs(wrapAngle(wanted.heading-old.heading))<.0001
      && Math.abs(wanted.lift-old.lift)<.0001 && Math.abs(wanted.lunge-old.lunge)<.0001
      && Math.abs(wanted.y-old.y)<.0015 && Math.abs(wanted.pitch-old.pitch)<.015 && Math.abs(wanted.roll-old.roll)<.015) {
      set({...wanted,y:old.y,pitch:old.pitch,roll:old.roll});
      if(errorAt(.0001)<=.0001){this.accepted=this.poseState();return;}
      set(wanted);
    }
    // Fit the whole torso to its supports. Lowering alone cannot resolve a
    // descent with front feet on the next step and hind feet on the upper step.
    const fit = () => {
      let best=this.poseState(), error=scoreAt();
      const start={...best};
      // A brisk stride already carries the trunk several millimetres a tick:
      // heave and tilt less then, and let the advance wait for the support.
      const share=1-.45*THREE.MathUtils.smoothstep(Math.abs(this.motion.speed),.08,.14);
      const ranges = [['y', .085*share], ['pitch', .9*share], ['roll', .65*share]] as const;
      // On level ground it does not rear up or roll away from a wall it is pressing
      // its nose against: held up like that no leg can take it back out again.
      const flat=this.moving&&this.slope<.15&&this.legs.every(l=>l.planted.y<.12);
      const upright=(key:'y'|'pitch'|'roll',value:number)=>{
        if(!flat)return value;
        const wish=this.trunkWish[key],room=key==='y'?.008:.15;
        return clamp(value,Math.min(old[key],wish-room),Math.max(old[key],wish+room));
      };
      const within=(key:'x'|'z'|'y'|'pitch'|'roll',value:number,rate:number,anchor=old[key])=>key==='x'||key==='z'
        ?clamp(value,anchor-rate*this.poseDt,anchor+rate*this.poseDt):upright(key,clamp(value,...this.trunkRange(key,rate)));
      // A knee beside a rim may need a lateral weight shift before lowering.
      // Height and pitch alone cannot provide that clearance. These small
      // shifts retain every planted anchor and pass the same whole-body checks.
      const levelSupports=!this.climbing||(Math.abs(old.pitch)<.20&&Math.max(...this.legs.map(l=>l.planted.y))-Math.min(...this.legs.map(l=>l.planted.y))<.025);
      if(this.moving&&levelSupports&&Math.abs(old.roll)>.3&&Math.abs(this.motion.speed)<.01&&!this.rebalancePoint)
        this.rebalancePoint=new THREE.Vector2(old.x,old.z);
      if(this.rebalancePoint&&Math.hypot(this.inputs.x-this.rebalancePoint.x,this.inputs.z-this.rebalancePoint.y)>.10)this.rebalancePoint=null;
      const groundShift=this.moving&&levelSupports&&this.rebalancePoint!==null;
      const shifts=waiting.length||groundShift?[['x',.03*share],['z',.03*share]] as const:[];
      // On level supports, a small weight shift can release a folded limb
      // without rolling the trunk farther onto its side. These bounded shifts
      // preserve all anchors and pass the same mesh and reach constraints.
      const axes=groundShift?[...shifts,...ranges]:[...ranges,...shifts];
      for(let pass=0;pass<3 && error>.0001;pass++) for(const [key,rate] of axes) {
        if(error<=.0001)break;
        for(const sign of [-1,1]) {
          const anchor=groundShift&&(key==='x'||key==='z')?start[key]:old[key];
          const candidate={...best,[key]:within(key,best[key]+sign*rate*this.poseDt,rate,anchor)};
          set(candidate); const e=scoreAt();
          if(e<error-1e-7){error=e;best=candidate;}
        }
        set(best);
      }
      if(error>.0001 && this.moving){
        // At a ledge, raising the hips and changing pitch must happen
        // together: either adjustment alone can worsen another planted leg.
        // Search coupled weight shifts only after the cheap axial fit fails.
        const base={...best};
        const heave=.085*this.poseDt*share,tip=.9*this.poseDt*share,lean=.65*this.poseDt*share;
        for(const dy of [-1,0,1])for(const dp of [-1,0,1])for(const dr of [-1,0,1]){
          if(Number(dy!==0)+Number(dp!==0)+Number(dr!==0)<2)continue;
          const candidate={...base,
            y:within('y',base.y+dy*heave,.085*share),
            pitch:within('pitch',base.pitch+dp*tip,.9*share),
            roll:within('roll',base.roll+dr*lean,.65*share)};
          set(candidate);const e=scoreAt();
          if(e<error-1e-7){error=e;best=candidate;}
        }
        set(best);
      }
      const elevatedSupports=this.ground.heightAt(this.inputs.x,this.inputs.z)>.12||this.legs.some(l=>l.planted.y>.12);
      if(error>.0001&&this.moving&&elevatedSupports&&(waiting.some(l=>(l.swingElapsed??0)>.3)||(Math.abs(this.motion.speed)<.001&&Math.abs(this.motion.turnRate)<.03))){
        // A constrained stance can require simultaneous translation, pitch
        // and roll. Coordinate descent cannot cross that corner of the
        // feasible region. Linearize each contact separately, project a small
        // coupled correction, then verify it against the actual meshes.
        // The same per-tick movement bounds still apply; this never releases
        // an anchor or accepts a linear approximation without a full check.
        const axes=[['x',.03],['z',.03],['y',.085*share],['pitch',.9*share],['roll',.65*share]] as const;
        const base={...best};
        const sample=()=>{
          const values:number[]=[];this.supportError(Infinity,undefined,values);
          for(const leg of waiting){
            const p=this.transferPose(leg,Math.min(1,leg.swingT+this.poseDt/leg.swingDur));
            values.push(Math.max(0,this.limbObstruction(leg,p.S,p.W,p.plane)-LIMB_CONTACT_MARGIN));
            values.push(Math.max(0,100*(this.minimumTransferReach(leg)-p.distance)));
          }
          return Array.from({length:values.length},(_,i)=>values[i]??0);
        };
        const values=sample(),gradients=values.map(()=>Array(axes.length).fill(0));
        for(const [axis,[key,rate]] of axes.entries()){
          const span=rate*this.poseDt;
          set({...base,[key]:base[key]+span});const plus=sample();
          set({...base,[key]:base[key]-span});const minus=sample();
          for(let i=0;i<values.length;i++)gradients[i][axis]=((plus[i]??0)-(minus[i]??0))*.5;
        }
        const correction=Array(axes.length).fill(0);
        for(let pass=0;pass<16;pass++)for(let i=0;i<values.length;i++){
          const g=gradients[i],norm=g.reduce((sum,v)=>sum+v*v,0);
          if(norm<1e-16)continue;
          const excess=values[i]+g.reduce((sum,v,j)=>sum+v*correction[j],0)-.00005;
          if(excess<=0)continue;
          for(let j=0;j<axes.length;j++)correction[j]=clamp(correction[j]-g[j]*excess/norm,-1,1);
        }
        for(const fraction of [1,.5,.25]){
          const candidate={...base};
          for(const [j,[key,rate]] of axes.entries())candidate[key]=within(key,base[key]+correction[j]*rate*this.poseDt*fraction,rate);
          set(candidate);const e=scoreAt();
          if(e<error-1e-7){error=e;best=candidate;}
        }
        set(best);
      }
      // Stop at the first supported pose, rather than taking a full correction
      // step past it at rest. Otherwise the requested crouch lowers the torso
      // next tick and the fitter kicks it up again, producing a 30 Hz quiver.
      // During a step, retain the weight shift that clears the next obstacle.
      if(error<=.0001 && !this.moving){
        let lo=0,hi=1;
        for(let i=0;i<6;i++){
          const t=(lo+hi)/2;
          set({...best,y:THREE.MathUtils.lerp(start.y,best.y,t),pitch:THREE.MathUtils.lerp(start.pitch,best.pitch,t),roll:THREE.MathUtils.lerp(start.roll,best.roll,t)});
          if(errorAt(.0001)<=.0001)hi=t;else lo=t;
        }
        set({...best,y:THREE.MathUtils.lerp(start.y,best.y,hi),pitch:THREE.MathUtils.lerp(start.pitch,best.pitch,hi),roll:THREE.MathUtils.lerp(start.roll,best.roll,hi)});
        error=errorAt();
      }
      return errorAt();
    };
    if(this.moving&&errorAt(.0001)>.0001){
      // A requested trunk sway or crouch must not veto a safe translation.
      // Preserve the supported trunk first; at a ramp edge its steering bend
      // can otherwise trap the hind foot even while backing away is feasible.
      const requested=this.poseState(),requestedError=errorAt();
      // A crouch must not pin an extended forefoot beside a shallow dish.
      // Retain its supported chest while all contacts are at floor level.
      // During a descent, the last high rear support still requires climbing
      // posture changes even after the root itself has reached the sand.
      const floorSupports=this.ground.heightAt(this.inputs.x,this.inputs.z)<.12
        &&this.legs.every(l=>l.planted.y<.12&&(!l.swing||l.to.y<.12));
      set({...requested,y:this.trunkRest('y'),pitch:this.trunkRest('pitch'),roll:this.trunkRest('roll'),bend:old.bend,
        lift:floorSupports?old.lift:requested.lift,lunge:floorSupports?old.lunge:requested.lunge});
      if(errorAt()>requestedError)set(requested);
    }
    if(errorAt(.0001)>.0001||waiting.length)fit();
    wanted=this.poseState();
    const apply = (t: number, advance = t) => {
      const I = this.inputs;
      I.x = THREE.MathUtils.lerp(old.x, wanted.x, advance); I.z = THREE.MathUtils.lerp(old.z, wanted.z, advance);
      I.heading = old.heading + wrapAngle(wanted.heading - old.heading) * advance;
      this.bodyY = THREE.MathUtils.lerp(old.y, wanted.y, t);
      this.bodyPitch = THREE.MathUtils.lerp(old.pitch, wanted.pitch, t); this.bodyRoll = THREE.MathUtils.lerp(old.roll, wanted.roll, t);
      this.bend = THREE.MathUtils.lerp(old.bend, wanted.bend, t);
      I.chestLift = THREE.MathUtils.lerp(old.lift, wanted.lift, t); I.lunge = THREE.MathUtils.lerp(old.lunge, wanted.lunge, t);
      this.composeBody(); this.solveSpine(0);
    };
    if (errorAt(.0001) > .0001) {
      apply(0);
      const allowance:number[]=[];this.supportError(Infinity,undefined,allowance);
      for(let k=0;k<allowance.length;k++)allowance[k]=Math.max(0,(allowance[k]??0)-.00011);
      for(const spare of [brushing,give])spare?.forEach((v,k)=>{allowance[k]=Math.max(allowance[k]??0,v);});
      // An existing contact at one joint must never authorize penetration at
      // another. Compare each limb/body contact with its own previous bound.
      const acceptable=()=>this.supportError(.0001,allowance)<=.0001;
      // Shift weight vertically before advancing over a riser, if the supports permit it.
      // (Held fast, it goes on at once where that makes no contact any worse.)
      const stuck = this.wedged > .4;
      if (stuck) apply(1);
      if (!stuck || !acceptable()) {apply(1, 0); fit();}
      const lifted = this.poseState(), ready = acceptable();
      if (!ready) {
        let low = 0, high = 1;
        for (let i = 0; i < 8; i++) {const t = (low + high) / 2; apply(t); if (acceptable()) low = t; else high = t;}
        apply(low);
      }
      // Held fast, the trunk goes along as it is wherever it already may: waiting
      // for every last brush to clear first, it could stand there for good.
      if (this.held > 1) {
        // (Legs and head may meanwhile brush along the stone they touch, up to 2 mm.)
        allowance.forEach((v, k) => {if (k < 12 ? k % 3 !== 1 : k === 36) allowance[k] = Math.max(v, Math.min(v + .0002, k < 12 ? .002 : .0015));});
        const settled = this.poseState(), turn = wrapAngle(wanted.heading - old.heading);
        const free = [ready ? lifted : settled, old].some(from => [1, .5, .25].some(share => {
          set({...from, x: old.x + (wanted.x - old.x) * share, z: old.z + (wanted.z - old.z) * share, heading: old.heading + turn * share});
          return acceptable();
        }));
        if (!free) set(settled);
      }
      this.blocked = Math.hypot(this.inputs.x - wanted.x, this.inputs.z - wanted.z) > .00005
        || Math.abs(wrapAngle(this.inputs.heading - wanted.heading)) > .001
        // (Held, it starts again from nothing each tick and hardly misses its mark.)
        || this.moving && this.held > 1;
    }
    this.accepted = this.poseState();
    // Keep the accepted posture through every subsequent spine solve. The
    // brain owns the desired pose and will request it again next tick; restoring
    // a rejected lift here silently invalidated the planted shoulder supports.
  }

  /** Teleports the lizard: feet planted at their homes, tail laid out behind, or where `tail` says its joints lie. */
  reset(tail?: readonly THREE.Vector3[]) {
    for (const girdle of this.shown) girdle.reset();
    this.rebalancePoint=null;
    const I = this.inputs;
    this.initialised = false;
    this.walkingOnRock = this.ground.kindAt?.(I.x,I.z) === 1 && this.hasLevelFooting(I.x,I.z,I.heading);
    this.hasPose = false; this.accepted = null;
    this.motionSpeed=0;
    this.glide.stop();this.swivel.stop();this.sway.stop();
    this.headPitchFloor=-1.15;
    this.stepSearch=null;this.wedged=this.held=0;
    this.dig=null;this.digShift.fill(0);this.setOff=false;
    this.nextTransferTime=0;
    this.computeBodyFrame(1, true);
    this.solveSpine(0);
    for (const leg of this.legs) {
      this.homeWorld(leg, leg.planted);
      const foothold = this.footholds.find(leg.planted, this.shoulder(leg), leg.reach, I.heading, leg.side, undefined, leg.footprint);
      if (foothold) {leg.planted.copy(foothold.point); leg.normal.copy(foothold.normal);}
      leg.from.copy(leg.planted); leg.to.copy(leg.planted); leg.toNormal.copy(leg.normal);leg.fromNormal.copy(leg.normal);
      leg.plantedYaw = I.heading;
      leg.swing = false;
      leg.swingStall=0;leg.swingElapsed=0;leg.avoiding=false;leg.returning=false;leg.supportArc=null;
      leg.failedStep=null;leg.failedUntil=0;leg.settling=false;leg.even=leg.free=leg.wrested=leg.bowed=false;
      leg.stepDue = false;
      leg.nextPlanTime = 0;
      leg.bendDirection.set(0, 0, 0); leg.wristDirection.set(0, 0, 0);
      leg.handForward.set(0, 0, 0); leg.handNormal.set(0, 0, 0);
      leg.lastPhase = (this.phase + leg.offset) % 1;
      leg.digitHand=null;
      leg.normal.copy(this.footSupport(leg.planted.x, leg.planted.z).normal);
    }
    const pelvis = this.bodyToWorld(new THREE.Vector3(0.9, this.spineBindY[5], 0), new THREE.Vector3());
    this.tailDynamics.reset(pelvis, this.bodyFwd.clone().negate(), tail);
    this.tailPts = this.tailDynamics.points;
    this.initialised = true;
    this.accepted = this.poseState();
  }

  private computeBodyFrame(dt: number, snap = false) {
    const I = this.inputs, f = new THREE.Vector3(Math.cos(I.heading), 0, -Math.sin(I.heading));
    const right = new THREE.Vector3(-f.z, 0, f.x);
    const level = this.ground.heightAt(I.x, I.z);
    // (A face too high to step onto is a wall: it stands before it, and does not rear up against it.)
    const H = (along: number, side = 0) => {
      const d = this.ground.heightAt(I.x + f.x * along + right.x * side, I.z + f.z * along + right.z * side) - level;
      return level + d * (1 - smooth(clamp((d - .040) / .015, 0, 1)));
    };
    const front = (H(.045) + H(.065)) / 2, rear = (H(-.035) + H(-.055)) / 2;
    const pitch = clamp(Math.atan2(front - rear, .10), -.65, .65);
    // A wall or a drop right beside it is not ground to lean along.
    const beside = (side: number) => {const d = H(0, side) - level; return d * (1 - smooth(clamp((Math.abs(d) - .015) / .015, 0, 1)));};
    const roll = clamp(Math.atan2(beside(-.025) - beside(.025), .05), -.22, .22) + I.sideLean;
    const motionWeight=smooth(clamp(this.motionSpeed/.04,0,1));
    const bob = this.moving ? Math.abs(Math.sin(this.phase * Math.PI * 2)) * .10 * motionWeight : 0;
    let y = H(0) + (I.clearance + 1.05 + bob + this.sprint * .6) * K;
    // Anticipate the belly's approach to a rise without instantly lifting the skeleton.
    for (const along of [-.055, -.035, -.015, .015, .035, .055]) {
      y = Math.max(y, H(along) + .018 - along * Math.sin(pitch));
    }
    // Coming over a crest, carry both shoulders above the shelf they will reach
    // across. A chest skimming the rim leaves no room to place a forepaw on it.
    if (this.moving && this.slope > .15) for (const side of [-.03, .03])
      y = Math.max(y, H(.07, side) + .030 - .07 * Math.sin(pitch) - side * Math.sin(roll));
    this.trunkWish = {y, pitch, roll};
    this.riseWanted = this.moving && (this.slope > .15 || this.climbing) ? clamp(y - this.bodyY, 0, .03) : 0;
    if (snap) {this.bodyY = y; this.bodyPitch = pitch; this.bodyRoll = roll;}
    else {
      const old = this.accepted;
      if (old) this.swayTo((y - old.y) * 8, (pitch - old.pitch) * 7, (roll - old.roll) * 6, dt);
      else {
        this.bodyY = damp(this.bodyY, y, 8, dt);
        this.bodyPitch = damp(this.bodyPitch, pitch, 7, dt); this.bodyRoll = damp(this.bodyRoll, roll, 6, dt);
      }
    }
    this.composeBody();
  }

  /** Moves the trunk from the last accepted pose at the wanted rates, which build up and die away. */
  private swayTo(rise: number, pitch: number, roll: number, dt: number) {
    const old = this.accepted!, share = (rate: number, most: number) => clamp(rate / most, -1, 1);
    this.sway.follow([share(rise, .085), share(pitch, .9), share(roll, .65)], 14, .04, dt);
    this.bodyY = old.y + this.sway.rate[0] * .085 * dt;
    this.bodyPitch = old.pitch + this.sway.rate[1] * .9 * dt; this.bodyRoll = old.roll + this.sway.rate[2] * .65 * dt;
  }

  private fitBodyHeight(dt: number) {
    let lo = -Infinity, hi = Infinity;
    for (const leg of this.legs) {
      if(this.dig?.leg===leg&&!this.dig.landing)continue;
      if(leg.swing&&leg.returning&&!leg.settling)continue; // a new, verified recovery landing does own the torso
      if(leg.swing&&this.clearGround)continue; // the shoulder will have come nearer by the time it lands
      const s = this.shoulder(leg), w = (leg.swing ? leg.to.clone() : leg.planted.clone()).addScaledVector(leg.swing ? leg.toNormal : leg.normal, (.12 + leg.wristAbove) * K);
      const horizontal = (s.x - w.x) ** 2 + (s.z - w.z) ** 2;
      const reach = leg.reach * .94;
      if (horizontal >= reach * reach) continue;
      const dy = Math.sqrt(reach * reach - horizontal), offset = s.y - this.bodyY;
      lo = Math.max(lo, w.y - dy - offset); hi = Math.min(hi, w.y + dy - offset);
    }
    if (lo <= hi) {
      const y = clamp(this.bodyY, lo, hi), old = this.accepted;
      this.bodyY = old ? clamp(y, ...this.trunkRange('y', .085)) : y;
      this.composeBody(); this.solveSpine(0);
    }
  }

  private spineBindYAt(x: number) {
    const prof = this.model.data.profile;
    const i = clamp(Math.round((x + 17.2) / 0.5), 0, prof.length - 1);
    return prof[i][4];
  }

  /** How far the ground under the sprawling stance departs from one plane, and
   * how steep that plane is. Pebbles, ripples and an even slope are walked over;
   * a ledge needs deliberate placements. */
  private footingShape(x: number, z: number, heading: number) {
    const c = Math.cos(heading), s = Math.sin(heading), along = [-.07, 0, .075], across = [-.055, 0, .055];
    const h = along.map(a => across.map(b => this.ground.heightAt(x + c * a + s * b, z - s * a + c * b)));
    const pitch = along.map((_, i) => (h[i][0] + h[i][1] + h[i][2]) / 3), roll = across.map((_, j) => (h[0][j] + h[1][j] + h[2][j]) / 3);
    const gradA = (pitch[2] - pitch[0]) / .145, gradB = (roll[2] - roll[0]) / .11;
    const mean = (pitch[0] + pitch[1] + pitch[2]) / 3 - gradA * (.005 / 3);
    let relief = 0;
    along.forEach((a, i) => across.forEach((b, j) => {relief = Math.max(relief, Math.abs(h[i][j] - mean - gradA * a - gradB * b));}));
    if (relief > .009 && this.time >= this.shelfClosed) {
      const slope = this.shelfSlope(along.flatMap((a, i) => across.map((b, j) => [a, b, h[i][j]])));
      if (slope !== null) return {relief: 0, slope, shelf: true};
    }
    return {relief, slope: Math.hypot(gradA, gradB), shelf: false};
  }

  /** Beside a drop the ground still carries an ordinary walk. Leaves out up to
   * three places that fall away, and gives the slope if the rest is even. */
  private shelfSlope(points: number[][]) {
    for (let dropped = 0; dropped < 4; dropped++) {
      const n = points.length, m = [0, 1, 2].map(k => points.reduce((t, p) => t + p[k], 0) / n);
      let aa = 0, ab = 0, bb = 0, ah = 0, bh = 0;
      for (const p of points) {const a = p[0] - m[0], b = p[1] - m[1], h = p[2] - m[2]; aa += a * a; ab += a * b; bb += b * b; ah += a * h; bh += b * h;}
      const det = aa * bb - ab * ab, gradA = (ah * bb - bh * ab) / det, gradB = (bh * aa - ah * ab) / det;
      if (points.every(p => Math.abs(p[2] - m[2] - gradA * (p[0] - m[0]) - gradB * (p[1] - m[1])) < .009)) return Math.hypot(gradA, gradB);
      // The lowest goes first; what rises above the walk has to be climbed.
      const mid = points.map(p => p[2]).sort((a, b) => a - b)[n >> 1], far = (p: number[]) => p[2] > mid ? -1 : mid - p[2];
      points = points.filter((_, k) => k !== points.reduce((low, p, q) => far(p) > far(points[low]) ? q : low, 0));
    }
    return null;
  }

  /** A broad, level rock can carry a walking stride. Probe the space swept
   * by the next pair of feet so the slow edge gait starts before a drop. */
  private hasLevelFooting(x: number, z: number, heading: number) {
    const floor = this.ground.heightAt(x,z), c = Math.cos(heading), s = Math.sin(heading);
    for (const along of [-.065, 0, .085]) {
      for (const across of [-.055, 0, .055]) {
        const px = x + c * along + s * across, pz = z - s * along + c * across;
        if (Math.abs(this.ground.heightAt(px,pz) - floor) > .007) return false;
      }
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  update(dt: number) {
    if (!this.initialised) this.reset();
    // (While this runs nothing in the case moves but the animal.)
    this.limbUpdate = ++this.limbUpdates; this.advance(dt); this.limbUpdate = 0;
  }
  private advance(dt: number) {
    dt = Math.min(dt, 1 / 20);
    this.poseDt = dt;
    this.previousHead={yaw:this.headYaw,pitch:this.headPitchCur};
    this.stepWorkRemaining=48;
    this.time += dt;
    const I = this.inputs;
    this.jawOpen=damp(this.jawOpen,I.jaw,25,dt);
    const speedCm = Math.hypot(I.speed,I.lateralSpeed??0) / K;
    const heights = this.legs.map(l => l.planted.y);
    const kindHere = this.ground.kindAt?.(I.x, I.z);
    // On arrival from below, finish the supported ascent. A flat patch under
    // the root alone cannot release the last hind foot from its climbing arc.
    const levelRock = kindHere === 1 && this.hasLevelFooting(I.x,I.z,I.heading);
    if (!levelRock) this.walkingOnRock = false;
    else if (!this.moving && !this.legs.some(leg => leg.swing) && Math.abs(this.bodyPitch) < .12
      && Math.max(...heights) - Math.min(...heights) < .007) this.walkingOnRock = true;
    const rockEdge = kindHere === 1 && !this.walkingOnRock;
    this.climbing = rockEdge || kindHere === 2 || (!!this.ground.kindAt&&atHide(I.x,I.z,.18)&&this.ground.heightAt(I.x,I.z)<.12) || Math.max(...heights) - Math.min(...heights) > .009
      || Math.abs(this.ground.heightAt(I.x + Math.cos(I.heading) * .06, I.z - Math.sin(I.heading) * .06) - this.ground.heightAt(I.x, I.z)) > .008;
    // An even ramp is walked, body tilted to it, not climbed one paw at a time.
    const shape=this.footingShape(I.x,I.z,I.heading);
    this.slope=shape.slope;
    if(this.climbing&&kindHere!==2&&!this.confined()&&shape.relief<.009&&shape.slope<.75)this.climbing=false;
    // Interrupted at digging, it sets off once the paw is down.
    const wasMoving=this.moving&&!this.setOff;this.setOff=false;
    this.moving = speedCm > 0.45 || Math.abs(I.turnRate) > 0.12;
    if(this.moving&&!wasMoving){
      // A standing lizard sets off with the forefoot that has least reach left;
      // the stride clock starts at that foot's lift-off.
      const reachLeft=(leg:Leg)=>this.shoulder(leg).addScaledVector(this.bodyFwd,.02*Math.sign(I.speed||1)).distanceTo(leg.planted);
      const [first]=this.legs.filter(leg=>leg.front).sort((a,b)=>reachLeft(b)-reachLeft(a));
      this.phase=(1.74-first.offset)%1;this.startedMoving=this.time;
      for(const leg of this.legs)leg.lastPhase=(this.phase+leg.offset)%1;
    }
    if(this.moving&&!wasMoving)for(const leg of this.legs){
      // A failed cosmetic adjustment waits at rest, but that long cooldown
      // must not pin a planted limb when a deliberate walk begins.
      if(!leg.swing)leg.nextPlanTime=Math.min(leg.nextPlanTime,this.time);
      leg.failedUntil=Math.min(leg.failedUntil,this.time+1);
    }
    // Beside a tray or stone that has just refused a paw, go back to short,
    // one-at-a-time steps until clear of it.
    const hemmed=this.slope<.15&&this.time<this.hemmedUntil;
    this.openFooting=!this.climbing&&!this.confined()&&!hemmed&&shape.relief<.009;
    this.clearGround=this.openFooting&&shape.slope<.2&&!shape.shelf;
    this.shelfStall=shape.shelf&&this.moving&&Math.hypot(this.glide.rate[0],this.glide.rate[1])<.012&&Math.abs(this.swivel.rate[0])<.1?this.shelfStall+dt:0;
    if(this.shelfStall>.2){this.shelfStall=0;this.shelfClosed=this.time+3;}
    this.roomy=this.clearGround&&this.roomAround();
    this.carefulTurn=(Math.abs(I.turnRate)>.55&&Math.abs(I.speed)<.04&&!this.openFooting)||Math.abs(I.lateralSpeed??0)>.002&&!this.clearGround;
    this.maneuver=this.climbing?'climb':this.carefulTurn?'turn':'walk';
    this.sprint = damp(this.sprint, smooth(clamp((speedCm - 12) / 14, 0, 1)), 6, dt);
    this.walkExtension = damp(this.walkExtension, this.moving ? 1 : 0, 5, dt);
    // Cadence follows speed and the adult model's reachable stride. Loose ground
    // and uneven stone use slightly shorter steps, with smoothly changing timing.
    const kind = this.ground.kindAt?.(I.x, I.z);
    const shortSteps = kind === 0 ? 1.03 : kind === 1 ? 1.07 : 1;
    // Turning carries the outer paws along an arc even when the trunk stays put.
    // Cadence and support follow how fast the paws must travel, not the root alone.
    const pawCm = speedCm + (this.openFooting ? Math.min(3, Math.abs(I.turnRate)) * .11 / K : 0);
    // Stride length grows with speed as well as cadence (Dipsosaurus,
    // doi:10.1242/jeb.201.4.609), from about 0.4 to 0.6 of snout-vent length at a walk.
    const walkHz = pawCm * K / (.058 + .17 * pawCm * K);
    const carefulHz = 0.60 + pawCm / 6.6 + Math.max(0, pawCm - 7.5) * 0.04 + (speedCm < 2 ? Math.abs(I.turnRate) * 0.55 : 0);
    const targetHz = clamp((this.openFooting ? walkHz : carefulHz) * shortSteps * (1 + this.slope * .35), 0.65, 5);
    // The first paws swing as quickly as those of the walk they begin.
    this.strideHz = this.openFooting && this.moving && this.time - this.startedMoving < .3
      ? Math.max(this.strideHz, targetHz * 1.12) : damp(this.strideHz, targetHz, 8, dt);
    let freq = this.strideHz;
    // P. vitticeps walking measurements average 63% forefoot and 74% hindfoot
    // stance at 0.30 m/s (Bonnan et al., doi:10.1002/ar.25588). Slower creeping
    // keeps more support; sand adds stance time. These are separate limb timings.
    const pace = clamp(pawCm / 18.75, 0, 1);
    const extraSupport = kind === 0 ? 0.02 : 0;
    const frontDuty = 0.77 - 0.14 * pace + extraSupport;
    const hindDuty = 0.83 - 0.09 * pace + extraSupport;
    this.frontDuty = frontDuty; this.hindDuty = hindDuty;
    if (this.openFooting && this.moving && this.accepted) {
      // A leg that will be stretched before its turn comes hurries the whole
      // stride along, so that the feet stay in step with one another.
      const vx = Math.cos(I.heading) * I.speed, vz = -Math.sin(I.heading) * I.speed;
      let brisk = freq;
      for (const leg of this.legs) {
        const due = (leg.front ? frontDuty : hindDuty) - (this.phase + leg.offset) % 1;
        if (!leg.swing && due > 0) brisk = Math.max(brisk, due / Math.max(.02, this.legTime(leg, vx, vz, I.turnRate) - .03));
      }
      freq = this.strideHz = damp(freq, Math.min(brisk, targetHz * 1.7, 5), 14, dt);
    }
    this.stepLead = (frontDuty * .5 + 1 - frontDuty) / freq;
    if (this.moving) this.phase = (this.phase + dt * freq) % 1;
    if (this.accepted) {
      const dx = I.x - this.accepted.x, dz = I.z - this.accepted.z, distance = Math.hypot(dx, dz);
      const placingFoot = this.climbing && this.legs.some(l => l.swing);
      // Three planted feet can support a small weight shift while the fourth
      // clears a riser. Freezing the torso here can trap a descending hind shin
      // against the edge even though a few millimetres forward would clear it.
      // Rear up to a ledge before pressing on across it.
      // (Until a digging paw is down the body only gathers itself: leaning far
      // out over three feet would leave all of them stretched for the start.)
      const maximum = (this.dig ? .2 : 1) * (1 - .75 * smooth(clamp((this.riseWanted - .006) / .012, 0, 1))) * (placingFoot ? .06 : this.climbing ? .08 : .36 / (1 + this.slope * 2.2)) * dt;
      if (distance > maximum) {I.x = this.accepted.x + dx * maximum / distance; I.z = this.accepted.z + dz * maximum / distance;}
      // Keep the support frame aligned during a committed climbing transfer.
      // Re-aiming the torso midway through that arc can trap the shin even
      // though both the original lift and landing were clear.
      const turn = placingFoot ? .5 : this.dig ? .5 : this.climbing ? .8 : 2.2;
      I.heading = this.accepted.heading + clamp(wrapAngle(I.heading - this.accepted.heading), -turn * dt, turn * dt);
      this.steerRoot(dt);
      // Up at the glass there is no room for a full strike: it reaches out gently.
      if (Math.max(Math.abs(this.snout.x) - TANK.w / 2, Math.abs(this.snout.z) - TANK.d / 2) > -.035) {
        I.lunge = Math.min(I.lunge, this.accepted.lunge + 6 * dt); I.chestLift = Math.min(I.chestLift, this.accepted.lift + 15 * dt);
      }
    }
    if(I.wave>.01&&!this.dig)this.beginDig('wave',I.waveSide??-1,12);
    else if(I.wave<=.01&&this.dig?.kind==='wave')this.dig.ending=true;
    if(this.dig||this.digShift.some(v=>v!==0))this.updateDig(dt);
    this.computeBodyFrame(dt);

    // Lateral standing wave in the trunk, synchronised with the diagonal pairs:
    // a sprawling lizard swings its shoulders and hips to lengthen each stride.
    // The body wave follows accepted travel, not the brain's requested speed.
    // A waiting foot must not make the torso paddle and bob against its supports.
    // Pelvic yaw totals about 36 degrees per stride in a similar-sized iguanian
    // and hardly changes with speed (Dipsosaurus, doi:10.1242/jeb.201.4.609), so the
    // wave belongs to walking itself and is not scaled up only for running.
    const undulation = this.moving && !this.climbing && !this.carefulTurn ? .31 : .10;
    this.girdleWave = damp(this.girdleWave, this.moving ? undulation * smooth(clamp(this.motionSpeed/.04,0,1)) : 0, 6, dt);
    // The trunk curves into a bend ahead of the hips, up to a clear C on the spot.
    // The deep C is for wheeling round on open sand; a hunter shuffling round by
    // the rocks bends less, so its hips do not swing the tail into them.
    const most = this.openFooting ? (I.wheeling ? .52 : .36) : .18;
    const steer = clamp(I.turnRate * (this.openFooting ? .30 : .09), -most, most);
    this.steerBend = damp(this.steerBend, steer, 9, dt);
    // (A change of stride can shift the wave's phase; the trunk still swings through.
    // The rate limit also trims the wave by about a quarter at chasing speed.)
    const bend = damp(this.bend, -this.girdleWave * Math.cos(this.phase * Math.PI * 2) + this.steerBend, 30, dt);
    this.bend = clamp(bend, this.bend - 3 * dt, this.bend + 3 * dt);

    this.updateHead(dt);
    this.solveSpine(dt);
    this.resolveHeadContact();
    this.fitBodyHeight(dt);
    const before=this.accepted;
    this.supportPose();
    if(before){
      this.glide.settle([(I.x-before.x)/dt,(I.z-before.z)/dt]);this.swivel.settle([wrapAngle(I.heading-before.heading)/dt]);
      this.sway.settle([(this.bodyY-before.y)/.085/dt,(this.bodyPitch-before.pitch)/.9/dt,(this.bodyRoll-before.roll)/.65/dt]);
      this.motion.speed=Math.sign(I.speed||(I.lateralSpeed??0))*Math.hypot(I.x-before.x,I.z-before.z)/dt;
      this.motion.turnRate=wrapAngle(I.heading-before.heading)/dt;
      this.motionSpeed=damp(this.motionSpeed,Math.abs(this.motion.speed),10,dt);
      const trying=Math.abs(I.speed)>.01||Math.abs(I.lateralSpeed??0)>.005||Math.abs(I.turnRate)>.15;
      const {going}=this,wanted=Math.hypot(going.x,going.z)+.05*Math.abs(going.turn);
      if(this.moving&&wanted>.008&&Math.abs(this.motion.speed)+.05*Math.abs(this.motion.turnRate)<wanted*.12)this.held=Math.min(2,this.held+dt);
      else this.held=Math.max(0,this.held-dt);
      if(this.blocked&&trying&&Math.abs(this.motion.speed)<.002&&Math.abs(this.motion.turnRate)<.02)this.wedged=Math.min(6,this.wedged+dt);
      else if(!this.blocked)this.wedged=Math.max(0,this.wedged-dt*(trying?.5:0));
    }
    this.updateLegs(dt, freq, frontDuty, hindDuty);
    this.resolveHeadContact();
    this.motion.blocked=this.blocked;this.motion.transferring=this.legs.some(l=>l.swing);
    this.updateTail(dt, speedCm);
    this.updateFace(dt);
    this.breathing.update(dt, I.temperature ?? 33, Math.abs(this.motionSpeed), I.alarm ?? 0);
    this.commit();
  }

  private updateHead(dt: number) {
    const I = this.inputs;
    // Lizards move the head in quick saccades, then hold it still.
    let goalYaw = 0, goalPitch = 0;
    if (I.look) {
      // The girdles keep to the line of travel while the trunk's middle swings, and
      // the neck undoes the shoulders' yaw: the gaze does not follow the wave.
      const chestWorld = this.bodyToWorld(new THREE.Vector3(9.4, 2.6, 0), new THREE.Vector3())
        .addScaledVector(this.bodyRight, -this.bend * this.girdleOffset * K);
      const d = I.look.clone().sub(chestWorld);
      const local = new THREE.Vector3(d.dot(this.bodyFwd), d.dot(this.bodyUp), d.dot(this.bodyRight));
      // A target passing behind the short neck must not flip atan2 from one
      // extreme to the other. The body turns toward it; the head keeps a bounded
      // forward gaze, including when a path target crosses a ramp edge.
      goalYaw = clamp(-Math.atan2(local.z, Math.max(.025,local.x)), -1.1, 1.1);
      goalPitch = clamp(Math.atan2(local.y, Math.max(.03,Math.hypot(local.x, local.z))), -0.6, 0.6);
      if(I.tracking&&this.hasPose){
        const near=I.look.clone().sub(this.mouth),distance=near.length();
        if(distance>.012&&distance<.08){
          // At pickup distance, aiming from the chest creates large parallax:
          // the mouth can pass beside the insect while the torso keeps turning.
          // Close the remaining yaw error from the actual committed mouth.
          const error=wrapAngle(Math.atan2(-near.z,near.x)-Math.atan2(-this.headForward.z,this.headForward.x));
          goalYaw=clamp(this.headYaw+clamp(error*.25,-.18,.18),-1.1,1.1);
          const pitchError=Math.atan2(near.y,Math.hypot(near.x,near.z))
            -Math.atan2(this.headForward.y,Math.hypot(this.headForward.x,this.headForward.z));
          goalPitch=clamp(this.headPitchCur+clamp(pitchError*.2,-.12,.12)-I.headPitch,-.8,.6);
        }
      }
      // on the move the head is carried low and level, glancing only a little up or down
      if (this.moving) goalPitch = clamp(goalPitch, -0.35, 0.18);
    }
    // a bearded dragon's neck is short and thick: the head tips up by about 35°
    // at most (more comes only from raising the chest), and down far enough to drink
    this.headPitchFloor=Math.max(-1.15,this.headPitchFloor-.35*dt);
    goalPitch = clamp(goalPitch + I.headPitch, this.headPitchFloor, 0.6);
    this.headHold -= dt;
    const err = Math.abs(goalYaw - this.headGoalYaw) + Math.abs(goalPitch - this.headGoalPitch);
    if (I.tracking || err > 0.14 || (this.headHold < 0 && err > 0.03)) {
      this.headGoalYaw = goalYaw;
      this.headGoalPitch = goalPitch;
      this.headHold = I.tracking ? 0 : 0.4 + Math.random() * 1.2;
    }
    // fast, critically damped approach = a crisp, bird-like head flick
    const yawRate=this.gentle?1:this.moving?4:8,pitchRate=this.gentle?.8:this.moving?3:6;
    const nextYaw = clamp(damp(this.headYaw, this.headGoalYaw, 16, dt),this.headYaw-yawRate*dt,this.headYaw+yawRate*dt);
    const nextPitch = clamp(damp(this.headPitchCur, this.headGoalPitch + I.swallow * 0.35, 14, dt),this.headPitchCur-pitchRate*dt,this.headPitchCur+pitchRate*dt);
    // turning and nodding at once is still one flick, no faster than turning alone
    const flick = Math.hypot(nextYaw - this.headYaw, nextPitch - this.headPitchCur);
    const share = Math.min(1, yawRate * .9 * dt / Math.max(1e-6, flick));
    this.headYaw += (nextYaw - this.headYaw) * share;
    this.headPitchCur += (nextPitch - this.headPitchCur) * share;
    // a slow, deliberate tilt, held, as it turns one eye up to watch something
    this.headRollCur = damp(this.headRollCur, I.headTilt, 4, dt);
    // thrashing prey: quick, wide side-to-side snaps of the head
    if (I.shake > 0.01) this.headYaw += Math.sin(this.time * 23) * 0.32 * I.shake * Math.min(1, dt * 60);
  }

  /** The neck/head can rear independently of the shoulder supports. Check the
   * visible jaw and snout, not just a sphere at the centre of the skull. */
  private headContactDepth(limit=Infinity){
    if(!this.collision)return 0;
    const model=this.model,head=model.bone('head'),neck=model.bone('neck'),jaw=model.bone('jaw');
    const hb=model.data.bones[head].origin,jb=model.data.bones[jaw].origin;
      const headM=this.spineFrame[0].clone().scale(new THREE.Vector3(K,K,K)).setPosition(this.spinePos[0]);
      const neckM=this.spineFrame[1].clone().scale(new THREE.Vector3(K,K,K)).setPosition(this.spinePos[1]);
      const jawM=headM.clone().multiply(new THREE.Matrix4().makeTranslation(jb[0]-hb[0],jb[1]-hb[1],jb[2]-hb[2]))
        .multiply(new THREE.Matrix4().makeRotationZ(-this.jawOpen*.55));
      let maximum=0;
      const center=new THREE.Vector3(),broad=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Vector3(),normal=new THREE.Vector3();
      for(const group of this.headSkin){const M=group.bone===head?headM:group.bone===neck?neckM:jawM;
        for(const patch of group.patches){
          center.copy(patch.center).applyMatrix4(M);broad.copy(center);
          this.collision.projectPoint(center,broad,patch.radius+.003,normal.set(0,0,0));
          if(center.distanceToSquared(broad)<1e-16)continue;
          for(const local of patch.points){
            p.copy(local).applyMatrix4(M);q.copy(p);
            this.collision.projectPoint(p,q,.003,normal.set(0,0,0));
            maximum=Math.max(maximum,p.distanceTo(q));if(maximum>limit)return maximum;
          }
        }
      }
      return maximum;
  }

  private resolveHeadContact(){
    let penetration=this.headContactDepth();this.headTouch=penetration;if(penetration<.001)return;
    const original=this.headPitchCur,originalYaw=this.headYaw;let bestPitch=original,bestYaw=originalYaw,bestDepth=penetration;
    // Solve pitch and yaw together. Rearing through a large angle before trying
    // a small sideways motion caused a five-centimetre head pop at the glass.
    // Every contact correction shares the normal angular-speed limits.
    const share=this.gentle?clamp((penetration-.0008)/.004,.08,.3):1,yawStep=3.6*this.poseDt*share,pitchStep=2.7*this.poseDt*share;
    this.headYaw=this.previousHead.yaw;this.headPitchCur=this.previousHead.pitch;this.solveSpine(0);
    const retained=this.headContactDepth();
    if(retained<bestDepth){bestDepth=retained;bestYaw=this.headYaw;bestPitch=this.headPitchCur;}
    for(const dp of [0,pitchStep,-pitchStep])for(const dy of [0,-yawStep,yawStep]){
      this.headYaw=clamp(clamp(originalYaw+dy,-1.1,1.1),this.previousHead.yaw-yawStep,this.previousHead.yaw+yawStep);
      this.headPitchCur=clamp(clamp(original+dp,-1.15,.6),this.previousHead.pitch-pitchStep,this.previousHead.pitch+pitchStep);
      this.solveSpine(0);penetration=this.headContactDepth();
      if(penetration<bestDepth-1e-7){bestDepth=penetration;bestPitch=this.headPitchCur;bestYaw=this.headYaw;}
    }
    this.headYaw=bestYaw;this.headPitchCur=bestPitch;this.solveSpine(0);
    if(bestPitch>original)this.headPitchFloor=Math.max(this.headPitchFloor,bestPitch);
  }

  /** From the hips to the tip of the outstretched tail. */
  /** Its tail as a chain, from the hips to the tip. */
  get tail() {return this.tailDynamics;}
  get tailLength() {return this.tailLen.reduce((sum, length) => sum + length, 0);}
  /** A point along the tail (0 = base). */
  tailPoint(i: number) {return this.tailPts[Math.min(i, this.tailPts.length - 1)] ?? this.spinePos[5];}

  /** World positions of head..pelvis (for picking). */
  spinePoints() {return this.spinePos;}

  // Positions/orientations of head..pelvis (world), computed each frame.
  private spinePos: THREE.Vector3[] = Array.from({length: 6}, () => new THREE.Vector3());
  private spineFrame: THREE.Matrix4[] = Array.from({length: 6}, () => new THREE.Matrix4());

  private solveSpine(dt: number) {
    void dt;
    const I = this.inputs;
    const b = this.bend;
    // Joint yaw (lateral) and pitch (vertical) angles from the root outward.
    // Order matches spineNames: head, neck, chest, spine2, spine1, pelvis.
    const lift = I.chestLift;
    const chestPitch = Math.atan2(lift * 0.9, 4.5) + I.lunge * 0.05;
    const neckYaw = this.headYaw * 0.45 - b * 0.44;
    const headYaw = this.headYaw * 0.55 - b * 0.14;
    // (In a bob the neck throws the head up with the chest, the snout staying nearly level.)
    const neckPitch = this.headPitchCur * 0.45 - chestPitch * 0.7 + I.bob * .17;
    const headPitch = this.headPitchCur * 0.55 - chestPitch * 0.25 - I.bob * .10;
    const fwdYaw = [b * 0.26, b * 0.34, neckYaw, headYaw];
    const fwdPitch = [chestPitch * 0.5, chestPitch * 0.5, neckPitch, headPitch];
    const backYaw = [b * 0.42, b * 0.60];
    const backPitch = [0, 0];
    // forward chain: root -> spine2 -> chest -> neck -> head
    const root = this.bodyToWorld(new THREE.Vector3(this.rootX, this.spineBindYAt(this.rootX), 0), new THREE.Vector3());
    const chainF = [3, 2, 1, 0];
    const chainB = [4, 5];
    const walk = (order: number[], yaws: number[], pitches: number[], dir: 1 | -1): THREE.Quaternion => {
      let pos = root.clone();
      let px = this.rootX, py = this.spineBindYAt(this.rootX);
      const q = new THREE.Quaternion().setFromRotationMatrix(tmpM.extractRotation(this.body));
      for (let k = 0; k < order.length; k++) {
        const idx = order[k];
        // rotate at this joint (before the segment leading to the next bone)
        const yaw = yaws[k] * dir, pitch = pitches[k];
        // (the head and, a little, the neck roll when it tilts its head)
        const roll = dir > 0 ? (idx === 0 ? this.headRollCur * 0.7 : idx === 1 ? this.headRollCur * 0.3 : 0) : 0;
        const jq = new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, yaw, pitch * dir, 'YZX'));
        q.multiply(jq);
        const nx = this.spineBindX[idx], ny = this.spineBindY[idx];
        const seg = new THREE.Vector3((nx - px) * K, (ny - py) * K, 0);
        // a lunge throws the head forward and the short neck gives a little,
        // never a snake-like stretch (and none with the head tipped up)
        const level = 1 - clamp(this.headPitchCur / 0.6, 0, 1) * 0.85;
        if (idx === 0) seg.x += I.lunge * 0.4 * K * level; // head thrust
        if (idx === 1) seg.x += I.lunge * 0.2 * K * level; // neck
        seg.applyQuaternion(q);
        pos = pos.clone().add(seg);
        this.spinePos[idx].copy(pos);
        px = nx; py = ny;
      }
      return q;
    };
    const headQ = walk(chainF, fwdYaw, fwdPitch, 1);
    walk(chainB, backYaw, backPitch, -1);
    // Keep the head and neck above whatever lies under them (stones, roots, the log).
    const len12 = this.spinePos[1].distanceTo(this.spinePos[2]), len01 = this.spinePos[0].distanceTo(this.spinePos[1]);
    for (const k of [1, 0]) {
      const p = this.spinePos[k];
      const need = this.ground.heightAt(p.x, p.z) + (k === 0 ? 0.75 : 0.95) * K;
      const lift = need - p.y;
      if (lift > 0 && dt > 0) {
        this.headLift[k] = Math.max(this.headLift[k],Math.min(lift,this.headLift[k]+.04*dt));
      }
      this.headLift[k] = Math.max(0, this.headLift[k] - 1.2 * K * dt);
      p.y += this.headLift[k];
      if (k === 1) this.spinePos[0].y += this.headLift[1];
    }
    // ...by rearing the neck and head up, never by stretching them: each joint
    // keeps its distance from the one behind it, trading reach for height
    if (this.headLift[0] > 0 || this.headLift[1] > 0) {
      const keepLen = (p: THREE.Vector3, base: THREE.Vector3, len: number) => {
        const dx = p.x - base.x, dz = p.z - base.z;
        const dy = clamp(p.y - base.y, -0.9 * len, 0.9 * len);
        const h = Math.sqrt(Math.max(0, len * len - dy * dy)), hl = Math.hypot(dx, dz);
        const before = p.clone();
        p.set(base.x + (hl > 1e-6 ? dx / hl * h : 0), base.y + dy, base.z + (hl > 1e-6 ? dz / hl * h : 0));
        return p.clone().sub(before);
      };
      this.spinePos[0].add(keepLen(this.spinePos[1], this.spinePos[2], len12));
      keepLen(this.spinePos[0], this.spinePos[1], len01);
    }
    // Frames from neighbouring joints (tangent toward the head).
    const snoutLocal = new THREE.Vector3(12.68 - this.spineBindX[0], 2.44 - this.spineBindY[0], 0);
    for (let k = 0; k < 6; k++) {
      let ahead: THREE.Vector3, behind: THREE.Vector3;
      if (k === 0) {
        // head direction from the accumulated chain: neck -> head extended
        ahead = this.spinePos[0].clone().add(snoutLocal.clone().multiplyScalar(K).applyQuaternion(headQ));
        behind = this.spinePos[1];
        const t = ahead.clone().sub(behind);
        frameMatrix(t, this.bodyUp, tmpM);
        this.spineFrame[0].copy(tmpM).multiply(tmpM2.copy(this.bindTilt[this.spineIdx[0]]).transpose());
        this.snout.copy(ahead);
        this.headForward.copy(t.normalize());
        continue;
      }
      // Looking up or lifting the head over a rim cannot rotate the shoulder
      // girdle and pull the forefeet out of their accepted support pose.
      ahead = k === 2 ? this.spinePos[2] : k > 0 ? this.spinePos[k - 1] : this.spinePos[k];
      // The pelvis belongs to the trunk. Tail contact must not rotate the hips
      // and feed an alternating correction back through the hind-leg IK.
      behind = k < 5 ? this.spinePos[k + 1] : this.spinePos[k];
      const up = this.bodyUp.clone();
      frameMatrix(ahead.clone().sub(behind), up, tmpM);
      this.spineFrame[k].copy(tmpM).multiply(tmpM2.copy(this.bindTilt[this.spineIdx[k]]).transpose());
    }
  }

  private tailCarry = 0;
  private tailRaised = 0;
  private tailSteer = 0;
  private tailAside = 0;
  private tailLift = 0;
  private updateTail(dt: number, _speedCm: number) {
    const pelvis = this.spinePos[5];
    const back = new THREE.Vector3().subVectors(pelvis, this.spinePos[4]).normalize();
    // Walking muscles hold the base up and pass the hips' swing down the tail;
    // the end still drags. A run lifts it clear. At rest it lies where it fell.
    const travel = Math.abs(this.motionSpeed) * smooth(clamp(this.strideHz, 0, 1));
    this.tailCarry = damp(this.tailCarry, this.moving && !this.climbing
      ? Math.max(smooth(clamp(travel / .07, 0, 1)) * .55 + smooth(clamp((travel - .15) / .13, 0, 1)) * .45) : 0, this.moving ? 3 : 1.6, dt);
    // An alert tail stays up through the short pauses of a trip.
    this.tailRaised = damp(this.tailRaised, this.climbing ? 0 : this.inputs.tailRaise ?? 0, 1.8, dt);
    this.tailSteer = damp(this.tailSteer, this.inputs.tailSteer ?? 0, 5, dt);
    this.tailAside = damp(this.tailAside, this.inputs.tailAside ?? 0, 5, dt);
    // Up in a flick, laid down again more gently.
    const lift = this.inputs.tailLift ?? 0;
    this.tailLift = damp(this.tailLift, lift, lift > this.tailLift ? 7 : 3, dt);
    this.tailDynamics.update(dt, pelvis, back, this.inputs.tailTwitch, this.tailCarry, this.tailRaised, this.tailAside, this.tailSteer, this.tailLift);
  }
  private minimumTransferReach(leg:Leg){
    // A withdrawing hind knee can flex farther than a load-bearing stance.
    // Use the two-bone geometric limit during recovery; its final planted
    // landing still needs the ordinary support reach and full skin clearance.
    return leg.returning&&!leg.front?Math.abs(leg.data.upperLength-leg.data.lowerLength)*K+.0001:leg.reach*.40;
  }
  private updateLegs(dt: number, freq: number, frontDuty: number, hindDuty: number) {
    const I = this.inputs, home = new THREE.Vector3();
    const need=(leg:Leg)=>{
      const wrist=leg.planted.clone().addScaledVector(leg.normal,(.12+leg.wristAbove)*K);
      const ratio=this.shoulder(leg).distanceTo(wrist)/leg.reach;
      return Math.max(ratio,1.25-ratio)+Math.abs(wrapAngle(this.footYaw(leg)-leg.plantedYaw))*.3;
    };
    // Transfer the support that most limits the next body motion. A fixed
    // front-to-back order can repeatedly move the front feet and starve a hind step.
    const serial=this.climbing||this.carefulTurn||this.legs.some(l=>l.swing&&l.supportArc);
    const order=serial ? [...this.legs].sort((a,b)=>Number(b.swing)-Number(a.swing)||need(b)-need(a)) : this.legs;
    // A leg close to its limit steps before any other: starting a different
    // foot first would leave the body waiting against the one straight limb.
    let urgent:Leg|null=null,most=.925;
    if(this.moving&&!serial)for(const leg of this.legs){
      if(leg.swing||this.time<leg.nextPlanTime&&this.stepSearch?.leg!==leg&&!this.clearGround)continue;
      const ratio=this.openFooting?1-this.legTime(leg,this.glide.rate[0],this.glide.rate[1],this.swivel.rate[0])
        :this.shoulder(leg).addScaledVector(UP,this.riseWanted*.7).distanceTo(leg.planted.clone().addScaledVector(leg.normal,(.12+leg.wristAbove)*K))/leg.reach;
      if(ratio>most){most=ratio;urgent=leg;}
    }
    if(urgent&&this.stepSearch&&this.stepSearch.leg!==urgent)this.stepSearch=null;
    for (const leg of order) {
      const duty = leg.front ? frontDuty : hindDuty, ph = (this.phase + leg.offset) % 1;
      leg.avoiding=false;
      if(this.dig){
        // One paw works, three stand: nobody else steps until it is down again.
        if(leg===this.dig.leg)this.landDiggingPaw();
        leg.lastPhase=ph;leg.lastDuty=duty;continue;
      }
      if (leg.swing) {
        leg.swingElapsed=(leg.swingElapsed??0)+dt;
        const previous=leg.swingT,stuck=leg.returning&&!leg.settling;
        // Every ordinary recovery is over within some two and a half seconds. A foot
        // still up after three is caught by the elbow, with neither way out quite
        // free: rather than hang there for good, it squeezes past by a few mm. Over
        // the low lip of the food dish that is a slight matter, and it may do so sooner.
        const overDish=Math.hypot(leg.to.x-FOOD_DISH.x,leg.to.z-FOOD_DISH.z)<.11;
        const caught=stuck?clamp((leg.swingElapsed-(overDish?1.6:3))*(overDish?.002:.004),0,.006)
          // One held just above ground already found good brushes the last bit down.
          :leg.settling?clamp((leg.swingStall-.7)*.008,0,.004):0;
        if(!stuck||caught)leg.withdrawing=false;
        // In a free stride the paw keeps up with the cadence, and its landing with
        // the way the body is really going.
        let free=this.freeSwing(leg);
        if(free&&!leg.wrested){
          leg.swingDur=Math.min(leg.swingDur,this.swingTime(leg));
          const remaining=(1-previous)*leg.swingDur;
          this.aimStride(leg,remaining,home);
          // (It is the spot moved to that has to be good, not only the one aimed at.)
          home.lerpVectors(leg.to,home,1-Math.exp(-16*dt));home.y=this.footSupport(home.x,home.z).y;
          if(previous<.75&&this.freeStride(leg,leg.from,home)&&this.landsClear(leg,home,remaining)){
            leg.to.copy(home);this.solePatch(leg.to.x,leg.to.z,leg.toNormal);leg.lead=Math.abs(I.speed)*leg.swingDur;
          }
        }
        const next=clamp(previous+(leg.withdrawing?-.6:1)*dt/leg.swingDur,0,1);
        leg.swingT=next;
        if(free&&this.collision&&leg.bendDirection.lengthSq()>.5){
          // It does not wait for stone, so the elbow or knee must swing clear.
          const now=this.transferPose(leg,next),depth=this.limbObstruction(leg,now.S,now.W,now.plane);
          if(depth>LIMB_CONTACT_MARGIN){
            const clear=this.clearLimbPlane(leg,now.S,now.W,now.plane,6*dt);
            if(this.limbObstruction(leg,now.S,now.W,clear)<depth){leg.bendDirection.copy(clear);leg.wristDirection.copy(now.direction);}
          }
          // If it cannot, or the leg folds up too far, the paw has to feel its way after all.
          const brush=leg.wrested?leg.brush!+.0004:LIMB_CONTACT_MARGIN+.0008;
          if(now.distance<leg.reach*.36&&now.distance<this.transferPose(leg,previous).distance
            ||depth>brush&&this.limbObstruction(leg,now.S,now.W,leg.bendDirection)>brush){leg.free=leg.wrested=false;free=false;}
        }
        if(!free&&this.collision && leg.bendDirection.lengthSq()>.5){
          const before=this.transferPose(leg,previous);
          const minimum=Math.min(before.distance,this.minimumTransferReach(leg))-1e-7;
          const allowed=Math.max(LIMB_CONTACT_MARGIN,this.limbObstruction(leg,before.S,before.W,before.plane)+.00002)+caught;
          // Fold and solid-contact allowances are independent. A pre-existing
          // folded joint must not buy permission to move its knee through stone.
          const valid=(t:number)=>{const p=this.transferPose(leg,t);return p.distance>=minimum&&this.limbObstruction(leg,p.S,p.W,p.plane)<=allowed;};
          if(!valid(next)){
            let lo=previous,hi=next;
            for(let pass=0;pass<6;pass++){const mid=(lo+hi)/2;if(valid(mid))lo=mid;else hi=mid;}
            leg.swingT=lo;leg.avoiding=true;
            const ahead=this.transferPose(leg,next),now=this.transferPose(leg,lo);
            const prepared=this.clearLimbPlane(leg,ahead.S,ahead.W,ahead.plane)
              .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(ahead.direction,now.direction));
            if(this.limbObstruction(leg,now.S,now.W,prepared)<=allowed){leg.bendDirection.copy(prepared);leg.wristDirection.copy(now.direction);}
          }
          leg.swingStall=Math.abs(leg.swingT-previous)<dt/leg.swingDur*.1 ? leg.swingStall+dt : 0;
          if((leg.swingStall>.25||leg.swingElapsed>.65)&&!leg.returning){
            // Retrace the same clear arc to the old support. Starting a fresh
            // raised arc from mid-air made a blocked hind foot pump up and down.
            leg.failedStep=leg.to.clone();leg.failedUntil=this.time+(this.moving?3:12);
            const oldWrist=leg.from.clone().addScaledVector(leg.fromNormal,(.12+leg.wristAbove)*K);
            leg.returning=true;
            // Prefer a verified support below the current paw before retracing
            // a raised arc. The torso may already have descended far enough
            // that the old arc folds the knee against the ledge.
            this.settleBlockedFoot(leg);
            if(!leg.settling&&this.grounded(leg.from)&&this.shoulder(leg).distanceTo(oldWrist)<leg.reach*.92){
              const from=leg.from.clone(),normal=leg.fromNormal.clone(),yaw=leg.fromYaw;
              leg.from.copy(leg.to);leg.to.copy(from);
              leg.fromNormal.copy(leg.toNormal);leg.toNormal.copy(normal);
              leg.fromYaw=leg.toYaw;leg.toYaw=yaw;
              leg.swingT=1-leg.swingT;
            }
            leg.swingStall=0;
          }
          // Neither forward nor back, and the walk goes on without it.
          if(leg.returning&&!leg.settling&&this.moving&&!this.climbing&&leg.swingElapsed>.5&&this.time>=(leg.wrestAt??0)
            &&this.letDown(leg,this.footPosition(leg,leg.swingT))){leg.lastPhase=ph;leg.lastDuty=duty;continue;}
          // A verified lowering keeps its clock while it makes progress. The total
          // airborne age includes the rejected arc; using it here restarted a
          // healthy recovery every 300 ms and could keep the paw up forever.
          if(leg.returning&&(leg.swingStall>.25||leg.withdrawing)&&this.time>=leg.nextPlanTime){
            this.settleBlockedFoot(leg);leg.nextPlanTime=this.time+(leg.withdrawing?.1:.3);
            // Nothing below can take the paw, and pressing on only folds the
            // knee harder against the stone. Draw it back along the arc it
            // came by, looking for a place to put it down on the way.
            if(!leg.settling&&!caught&&leg.swingStall>.25){leg.withdrawing=!leg.withdrawing;leg.swingStall=0;}
          }
          // Drawn all the way back, it stands on the print it left.
          if(leg.withdrawing&&!leg.settling&&leg.swingT<=0&&leg.from.distanceToSquared(leg.planted)<1e-12
            &&this.shoulder(leg).distanceTo(leg.planted.clone().addScaledVector(leg.normal,(.12+leg.wristAbove)*K))<=leg.reach*.955){
            leg.swing=false;leg.returning=false;leg.withdrawing=false;leg.supportArc=null;leg.swingStall=0;leg.heel=0;
            leg.nextPlanTime=this.time+(this.moving?1:12);
            if(serial)this.nextTransferTime=this.time+.06;
            leg.lastPhase=ph;leg.lastDuty=duty;continue;
          }
        }
        if (leg.swingT >= 1) {
          const wrist = leg.to.clone().addScaledVector(leg.toNormal, (.12 + leg.wristAbove) * K);
          if (this.shoulder(leg).distanceTo(wrist) > leg.reach * .955 || !this.grounded(leg.to)) {
            // Reaching ahead of a fast body, the paw is there a moment before the shoulder.
            const [vx, vz] = this.glide.rate;
            if (free && leg.swingElapsed < leg.swingDur + .10 && (wrist.x - I.x) * vx + (wrist.z - I.z) * vz > 0
              && wrist.distanceTo(this.shoulder(leg).add(tmpV.set(vx, 0, vz).multiplyScalar(.04))) < leg.reach * .955) {leg.swingT = .98; continue;}
            // A turn or a blocked advance can invalidate a predicted landing.
            // Retarget from the current foot pose; never declare an airborne foot planted.
            const current = this.footPosition(leg, .98);
            if(this.time < leg.nextPlanTime){leg.swingT=.98;continue;}
            leg.nextPlanTime=this.time+.12;
            // The shoulder goes on turning away while the paw follows it.
            const S = this.shoulder(leg), away = new THREE.Vector3();
            if (this.moving && !this.climbing) {
              const turn = this.swivel.rate[0], [vx, vz] = this.glide.rate;
              away.set(vx + turn * (S.z - I.z), 0, vz - turn * (S.x - I.x)).multiplyScalar(.22).clampLength(0, .03);
            }
            const hold = this.footholds.find(leg.to.clone().add(away), S.add(away), leg.reach, I.heading, leg.side, undefined, leg.footprint,leg.toYaw,Infinity,leg.toYaw);
            if (hold) {
              leg.fromNormal.lerp(leg.toNormal,smooth(leg.swingT)).normalize();
              leg.from.copy(current); leg.to.copy(hold.point); leg.toNormal.copy(hold.normal);
              leg.stepTop = hold.top; leg.even = leg.free = leg.wrested = leg.bowed = false; leg.swingT = 0; leg.swingDur = this.clearGround && this.moving ? clamp(this.swingTime(leg) * 1.2, .10, .24) : .24; leg.fromYaw = leg.toYaw;
              if(leg.supportArc)this.cacheTransferReach(leg);
            } else {
              // Nowhere under it, and the body may be waiting for just this paw.
              if((leg.swingElapsed??0)<=1||!this.letDown(leg,current)){
                leg.swingT=.98;
                // Still nowhere: it counts as a step taken back, for which another
                // paw may shift and the walk makes way, instead of all four waiting.
                if((leg.swingElapsed??0)>1&&!leg.returning){leg.returning=true;this.settleBlockedFoot(leg);}
              }
            }
            leg.lastPhase = ph; leg.lastDuty = duty; continue;
          }
          leg.swing = false;leg.supportArc=null; leg.planted.copy(leg.to); leg.plantedYaw = leg.toYaw;
          if(leg.returning){leg.nextPlanTime=this.time+(this.moving?1:12);leg.returning=false;}
          // At rest one adjustment is enough, even if the ideal spot is taken.
          else if(!this.moving)leg.nextPlanTime=this.time+5;
          leg.normal.copy(leg.toNormal); leg.heel = 0;
          if(serial)this.nextTransferTime=this.time+.06;
          this.onFootDown?.(leg.planted, leg.front);
        }
      } else {
        this.homeWorld(leg, home);
        const footYaw=this.footYaw(leg);
        const drift = home.distanceTo(leg.planted), yawErr = Math.abs(wrapAngle(footYaw - leg.plantedYaw));
        const wrist = leg.planted.clone().addScaledVector(leg.normal, (.12 + leg.wristAbove) * K);
        const extension=this.shoulder(leg).addScaledVector(UP,this.riseWanted*.7).distanceTo(wrist)/leg.reach;
        // Reposition before a limb reaches the hard support limit. Waiting
        // until it is nearly straight can leave no room to lift over an edge
        // or to reverse direction when backing out of the hide.
        const folded=leg.front?(this.moving?.50:.40):(this.moving?.40:.31);
        // In a walk a paw goes when it has only a moment's travel left in it.
        const spent=this.openFooting&&this.moving&&this.legTime(leg,this.glide.rate[0],this.glide.rate[1],this.swivel.rate[0])<.05;
        // (Feet that go one at a time cannot wait for the last moment: whichever has
        // least left goes next, so that the body can keep creeping forward.)
        const next=serial&&this.moving&&this.pressed&&drift>.010&&!this.legs.some(l=>l.swing||l!==leg&&this.legTime(l,this.going.x,this.going.z,this.going.turn)<this.legTime(leg,this.going.x,this.going.z,this.going.turn));
        const strained = this.time < (leg.seekUntil ?? 0) && extension > .74 || spent || next || extension > (this.climbing ? (this.moving ? .86 : .90) : this.moving && !this.clearGround ? .90 : .945) || extension<folded || yawErr > (this.climbing ? .32 : .65);
        if (!this.moving || this.climbing) leg.stepDue = false;
        // The duty shrinks while speed builds: compare each phase with its own tick's.
        else if (ph >= duty && leg.lastPhase < leg.lastDuty) leg.stepDue = true;
        // Attention to nearby prey is a deliberate supported hold. Starting
        // cosmetic resting steps here delayed a well-aimed pickup until the
        // cricket escaped. Required reach corrections still take priority.
        const settle = !I.tracking && !this.moving && (drift > .019 || yawErr > .35) && !this.legs.some(l => l.swing);
        const comfort=I.restAdjustment&&!this.moving&&this.time>=this.nextComfortStep&&drift>.006;
        const free = this.legs.filter(l => !l.swing).length;
        // A rejected transfer can need another support to shift before it
        // can land. Prefer its diagonal partner, but a different limb at its
        // reach/fold limit must also be allowed to adjust. Requiring that
        // limiting support to wait for recovery makes recovery impossible.
        // Only one extra paw can lift; two world-space anchors remain fixed.
        const recoveryPartner=this.legs.some(other=>other.swing&&other.returning&&(other.swingElapsed??0)>.8
          &&other!==leg&&(strained||other.front!==leg.front&&other.side!==leg.side));
        const supports=comfort?4:serial&&!recoveryPartner?4:3;
        // Only a diagonal pair may share the air; two paws of one girdle or one
        // flank would leave the trunk unsupported on that side.
        const paired=!this.openFooting||!this.moving||this.legs.every(l=>!l.swing||l===leg||l.returning||l.front!==leg.front&&l.side!==leg.side);
        leg.taut=!this.moving?leg.taut??0:extension>.93?Math.min(10,(leg.taut??0)+dt):Math.max(0,(leg.taut??0)-dt);
        if(leg.taut>.6&&this.time>=(leg.wrestAt??0)&&this.legs.every(l=>!l.swing||l.front!==leg.front&&l.side!==leg.side)&&this.wrest(leg,footYaw)){leg.lastPhase=ph;leg.lastDuty=duty;continue;}
        if (paired && !this.legs.some(l=>l!==leg&&!l.swing&&(l.taut??0)>.6&&l.taut!<1) && (leg.stepDue || strained || settle || comfort || recoveryPartner || (this.blocked && this.moving && this.climbing) || this.stepSearch?.leg===leg) && free >= supports && (!urgent||urgent===leg) && (!serial||this.time>=this.nextTransferTime) && (this.stepSearch?.leg===leg || this.time >= leg.nextPlanTime || spent&&this.clearGround)) {
          if(this.clearGround&&this.moving&&!serial){
            // On clear sand every patch is as good as the next: straight to the
            // middle of the stance to come, without a search.
            this.aimStride(leg,this.swingTime(leg),home);
            if(this.freeStride(leg,leg.planted,home)&&this.landsClear(leg,home,this.swingTime(leg))||this.stepAside(leg,home)){
              if(home.distanceTo(leg.planted)>.004||yawErr>.2){this.stride(leg,home,footYaw);}
              leg.lastPhase=ph;leg.lastDuty=duty;continue;
            }
          }
          const swingDur = (1 - duty) / freq;
          const ahead = this.moving ? this.climbing ? Math.sign(I.speed || 1) * .022 : clamp(I.speed * (duty / freq * .5 + swingDur),-.10,.10) : 0;
          this.homeWorld(leg, home, ahead);
          if(I.lateralSpeed){
            const lead=clamp(I.lateralSpeed*(duty/freq*.5+swingDur),-.025,.025);
            home.x+=Math.sin(I.heading)*lead;home.z+=Math.cos(I.heading)*lead;
            home.y=this.footSupport(home.x,home.z).y;
          }
          // A paw at the foot of a lip can hold its own shoulder too low to reach
          // over it. Lifting that paw is what frees the chest, so plan the reach
          // and the push-up as one movement instead of waiting for either.
          const rising=leg.front&&this.moving&&this.slope>.25&&this.time<(leg.seekUntil??0)&&this.riseWanted>.008?Math.min(.018,this.riseWanted*.95):0;
          const predicted = this.shoulder(leg).addScaledVector(UP,rising||Math.min(.010,this.riseWanted*.7));
          const during=(phase:number)=>rising?predicted.clone().addScaledVector(UP,-rising*(1-smooth(clamp(phase/.55,0,1)))):predicted;
          // A stride is planned for the shoulder's position at touchdown: carried
          // forward by the body and swung ahead by its own girdle.
          const lead=this.openFooting&&this.moving?clamp(Math.min(Math.abs(I.speed),this.motionSpeed)*swingDur*.95,0,.05):0;
          leg.planLead=lead;
          if(lead)predicted.addScaledVector(this.bodyFwd,lead*Math.sign(I.speed));
          if(!this.climbing){
            // Size a level stride to this limb's actual lateral/vertical reach.
            // Asking for an unreachable lead forced a broad search every step,
            // then left the torso waiting while the planted limb straightened.
            const wrist=home.clone().addScaledVector(UP,(.12+leg.wristAbove)*K);
            const delta=wrist.sub(predicted),along=delta.dot(this.bodyFwd);
            const lateralSq=Math.max(0,delta.lengthSq()-along*along);
            const extent=Math.sqrt(Math.max(0,(leg.reach*(this.openFooting?.91:.88))**2-lateralSq));
            home.addScaledVector(this.bodyFwd,clamp(along,-extent,extent)-along);
            home.y=this.footSupport(home.x,home.z).y;
          }
          // Walking beside a ledge is different from climbing toward it. Keep
          // the lateral feet on the sand when the trunk's route remains level.
          const floor=this.ground.heightAt(I.x,I.z),forward=this.ground.heightAt(I.x+Math.cos(I.heading)*.09,I.z-Math.sin(I.heading)*.09);
          // (A stretched leg with nowhere else to go may still use a low rim.)
          const maximumHeight=this.time>=(leg.seekUntil??0) && this.slope<.15 && floor<.12 && forward<floor+.025 ? floor+.012 : Infinity;
          // Boxed in, a paw may also be set down close under its own shoulder.
          const tight=this.time<(leg.seekUntil??0)&&!this.openFooting;
          const hold = this.planStep(leg,()=>{
            leg.planRise={lift:rising||Math.min(.010,this.riseWanted*.7),rising};
            // A future shoulder is useful only if the rest of the stance can
            // support that torso shift. Checking an isolated translated hip
            // otherwise approves an arc that the other planted feet prevent.
            const forecast=[.25,.5,.75].map(phase=>this.supportedTransferShoulder(leg,clamp(I.speed,-.045,.045)*.32*phase));
            return this.footholds.search(home.clone(), predicted, leg.reach, I.heading, leg.side, leg.planted.clone(), leg.footprint,leg.plantedYaw,maximumHeight,footYaw,h=>{
            // Reject a negligible reposition inside the search, so a nearby
            // useful alternative can win. Rejecting only the winning result
            // repeatedly selected the old support and starved the other feet.
            if(h.point.distanceTo(leg.planted)<=(this.climbing?.009:.004)&&yawErr<=.2)return false;
            // A landing already stretched out behind its shoulder buys no travel
            // and pins the body down where it most needs to rise, at a crest.
            if(this.moving&&Math.abs(I.speed)>.02){
              const away=h.point.clone().addScaledVector(h.normal,(.12+leg.wristAbove)*K).sub(predicted);
              if(away.dot(this.bodyFwd)*Math.sign(I.speed)<0&&away.length()>leg.reach*.80)return false;
            }
            if(leg.failedStep&&this.time<leg.failedUntil&&h.point.distanceTo(leg.failedStep)<.016)return false;
            if(!this.collision||leg.bendDirection.lengthSq()<.5)return true;
            const W=h.point.clone().addScaledVector(h.normal,(.12+leg.wristAbove)*K),direction=W.clone().sub(predicted).normalize(),plane=leg.bendDirection.clone();
            // Leave room for the torso's supported shift during the transfer.
            // A forepaw tucked almost under its shoulder forces the elbow
            // through a folded singularity when backing out of the hide.
            if(leg.front&&W.distanceTo(predicted)<leg.reach*(tight?.42:.50))return false;
            if(leg.wristDirection.lengthSq()>.5)plane.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(leg.wristDirection,direction));
            plane.addScaledVector(direction,-plane.dot(direction)).normalize();
            this.boundLimbPlane(leg,direction,plane);
            // A clear sole is insufficient when the shin or elbow would be
            // buried at touchdown. Leave this support planted and try another
            // patch (or another leg) before beginning that impossible transfer.
            const clearance=this.moving?LIMB_CONTACT_MARGIN:.0015;
            if(this.limbObstruction(leg,predicted,W,plane,clearance)>=clearance)return false;
            // Check the lifted shin/elbow too, before giving up a sound support.
            // Endpoint-only planning started arcs that immediately hit a riser.
            const initial=this.transferPoseFor(leg,leg.planted,leg.normal,during(0));
            const allowed=Math.max(clearance,this.limbObstruction(leg,during(0),initial.W,initial.plane)+.0001);
            const elevated=this.ground.heightAt(I.x,I.z)>.12||this.legs.some(l=>l.planted.y>.12)||h.point.y>.12;
            const even=this.openFooting&&!!h.even;
            const raised=transferTiming(leg.planted.y,h.point.y,h.top,even).raised;
            const completeArc=this.climbing?elevated:raised;
            if(completeArc&&this.legs.some(l=>l!==leg&&l.swing))return false;
            if(completeArc){
              // One continuously transported elbow/knee must clear the entire
              // transfer. Independent clear orientations at a few samples do
              // not establish a connected path for the actual limb.
              const preview={...leg,bendDirection:initial.plane.clone(),wristDirection:initial.direction.clone()};
              const duration=Math.max(swingDur,transferTiming(leg.planted.y,h.point.y,h.top).duration);
              for(let sample=1;sample<=16;sample++){
                const phase=sample/16,p=footTransfer(leg.planted,h.point,h.top,phase,leg.liftScale*K,false,undefined,even);
                const normal=leg.normal.clone().lerp(h.normal,smooth(phase)).normalize();
                const S=during(phase),path=this.transferPoseFor(preview,p,normal,S);
                if(path.distance>=leg.reach*.98||path.distance<=leg.reach*.40)return false;
                const plane=this.clearLimbPlane(preview,S,path.W,path.plane,3*duration/16);
                if(this.limbObstruction(leg,S,path.W,plane,allowed)>allowed)return false;
                preview.bendDirection.copy(plane);preview.wristDirection.copy(path.direction);
              }
              return true;
            }
            for(const [index,phase] of [.25,.5,.75].entries()){
              const p=footTransfer(leg.planted,h.point,h.top,phase,leg.liftScale*K,false,undefined,even);
              const normal=leg.normal.clone().lerp(h.normal,smooth(phase)).normalize();
              // A supported torso advances during the transfer. Check both the
              // current shoulder and that small forecast weight shift; requiring
              // the frozen shoulder to clear the entire arc caused hesitation.
              const shifted=forecast[index];
              const feasible=(shifted?[predicted,shifted]:[predicted]).some(S=>{
                const path=this.transferPoseFor(leg,p,normal,S);
                if(path.distance>=leg.reach*.98||path.distance<=leg.reach*.40)return false;
                return [0,.3,-.3,.6,-.6].some(turn=>{
                  const plane=this.boundLimbPlane(leg,path.direction,path.plane.clone().applyAxisAngle(path.direction,turn));
                  return this.limbObstruction(leg,S,path.W,plane,allowed)<=allowed;
                });
              });
              if(!feasible)return false;
            }
            return true;
          },.025,.055,leg.liftScale*K,tight?-.006:.009);
          });
          if (hold && (hold.point.distanceTo(leg.planted) > (this.climbing ? .009 : .004) || yawErr > .2)) {
            const even=this.openFooting&&!!hold.even;
            const climbing = !even && (Math.abs(hold.point.y - leg.planted.y) > .008 || hold.top > Math.min(hold.point.y, leg.planted.y) + .008);
            if (!climbing || free >= 3) {
              // The phase oscillator requests a step; it never owns its progress.
              // A delayed lift starts at the planted sole, not partway along an
              // airborne arc. Skipping even 15% produced a visible foot pop.
              leg.swing = true; leg.swingT = 0; leg.stepDue = false; leg.seekUntil = 0; leg.shoulderRise = leg.planRise?.rising??0; leg.lead = lead; leg.even = even; leg.free = leg.wrested = leg.bowed = false;
              leg.swingStall=0;leg.swingElapsed=0;
              leg.returning=false;leg.settling=false;
              // Lift-off is rendered at phase zero for one physics tick. Include
              // that tick in the transfer duration so short running swings do
              // not steal another 6% of the stride from hind-foot support.
              leg.swingDur = climbing ? Math.max(transferTiming(leg.planted.y,hold.point.y,hold.top).duration, swingDur) : this.carefulTurn ? .24 : this.moving ? Math.max(.10,swingDur-dt) : .28;
              if(comfort)this.nextComfortStep=this.time+12;
              leg.from.copy(leg.planted); leg.to.copy(hold.point); leg.fromYaw = leg.plantedYaw;
              leg.fromNormal.copy(leg.normal);
              leg.toYaw = footYaw; leg.toNormal.copy(hold.normal); leg.stepTop = hold.top;
              // The serial gait also serves narrow floor-level passages.
              // Their dynamic walking strides need the ordinary shoulder
              // forecast; elevated climbs and raised ground strides reserve
              // their complete arc before lifting off.
              const elevated=this.ground.heightAt(I.x,I.z)>.12||this.legs.some(l=>l.planted.y>.12)||hold.point.y>.12;
              if(this.climbing?elevated:transferTiming(leg.from.y,leg.to.y,leg.stepTop,even).raised)this.cacheTransferReach(leg);else leg.supportArc=null;
              leg.swingPitch = this.freeSwingPitch(leg);
              leg.swingArc = leg.swingPitch
                ? Math.min(leg.front ? .007 : .009, leg.from.distanceTo(leg.to) * .14) : 0;
              leg.heel = 0;
            }
          }
        }
      }
      leg.lastPhase = ph; leg.lastDuty = duty;
      // A fixed sole in stance; toes articulate only after lift-off.
      leg.heel = 0;
    }
  }

  /** Lifts a paw for an ordinary low stride to a patch of open sand. */
  private stride(leg:Leg,to:THREE.Vector3,yaw:number){
    leg.swing=true;leg.swingT=0;leg.swingElapsed=0;leg.swingStall=0;leg.stepDue=false;leg.seekUntil=0;leg.shoulderRise=0;
    leg.returning=false;leg.settling=false;leg.withdrawing=false;leg.supportArc=null;leg.even=leg.free=true;leg.wrested=false;leg.bowed=this.roomy;leg.heel=0;
    leg.swingDur=this.swingTime(leg);leg.lead=Math.abs(this.inputs.speed)*leg.swingDur;
    leg.from.copy(leg.planted);leg.fromYaw=leg.plantedYaw;leg.fromNormal.copy(leg.normal);
    leg.to.copy(to);leg.toYaw=yaw;this.solePatch(to.x,to.z,leg.toNormal);leg.stepTop=Math.max(leg.from.y,to.y);
    if(this.stepSearch?.leg===leg)this.stepSearch=null;
    leg.swingPitch=this.freeSwingPitch(leg);
    leg.swingArc=leg.swingPitch?Math.min(leg.front?.007:.009,leg.from.distanceTo(leg.to)*.14):0;
    leg.nextPlanTime=this.time+.05;
  }

  /** The body may have shifted while the search ran: test its result once more,
   * with the shoulder rise that the step was planned for. */
  private landingFits(leg:Leg,hold:Foothold){
    const S=this.shoulder(leg).addScaledVector(UP,leg.planRise?.lift??0),p=this.transferPoseFor(leg,hold.point,hold.normal,S);
    if(p.distance>leg.reach*.94+(leg.planLead??0)||p.distance<leg.reach*.30)return false;
    return !this.collision||this.limbObstruction(leg,S,p.W,p.plane,.0015)<=.0015;
  }

  private planStep(leg:Leg,create:()=>Generator<void,Foothold|null,unknown>){
    const I=this.inputs;
    if(this.stepSearch&&(Math.hypot(I.x-this.stepSearch.x,I.z-this.stepSearch.z)>.015
      ||Math.abs(wrapAngle(I.heading-this.stepSearch.heading))>.15))this.stepSearch=null;
    if(this.stepSearch&&this.stepSearch.leg!==leg)return null;
    const job=this.stepSearch??={leg,search:create(),x:I.x,z:I.z,heading:I.heading};
    // Deterministic work cap: behavior is identical on fast and slow machines.
    while(this.stepWorkRemaining-->0){
      const result=job.search.next();
      if(!result.done)continue;
      this.stepSearch=null;leg.nextPlanTime=this.time+.12;
      const hold=result.value;
      if(!hold){
        const reach=this.shoulder(leg).distanceTo(leg.planted.clone().addScaledVector(leg.normal,(.12+leg.wristAbove)*K))/leg.reach;
        if(this.moving&&reach>.925){
          // The long outer toes of a sprawled foot may be all that does not
          // fit beside a rock. If a first search failed, turn them forward.
          if(this.time<(leg.seekUntil??0)&&this.slope<.15&&this.ground.heightAt(this.inputs.x,this.inputs.z)<.12)leg.toesForwardUntil=this.time+6;
          leg.seekUntil=this.time+2.5;this.hemmedUntil=this.time+4;}
        if(this.moving&&reach>.925&&this.easeBack<=0&&this.eased<.028){
          // Back off the way it came; turning or sidling, lean toward the paw.
          const S=this.shoulder(leg),along=-Math.sign(I.speed);
          if(Math.abs(I.speed)>.02)this.easeToward.set(this.bodyFwd.x*along,this.bodyFwd.z*along).normalize();
          else this.easeToward.set(leg.planted.x-S.x,leg.planted.z-S.z).normalize();
          if(!this.eased)this.easedAt.set(I.x,0,I.z);
          this.easeBack=.012;this.eased+=.012;leg.nextPlanTime=this.time+.2;
        }
        return null;
      }
      return this.landingFits(leg,hold)?hold:null;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  private dig: Dig|null=null;
  /** The trunk's give while digging: ahead, to the right, up (m), nose up (rad). */
  private digShift=[0,0,0,0];
  private setOff=false;
  private digSeed=0x2f6e2b1;
  /** Small differences between strokes; drawn only while digging, so that no
   * other motion depends on it. */
  private digVary(){
    this.digSeed=(Math.imul(this.digSeed,1664525)+1013904223)>>>0;
    return this.digSeed/4294967296;
  }
  /** Wrist to the pads the claws work on, along the hand (m). */
  private digPad(leg:Leg){const d=leg.data.digits[1];return Math.hypot(d.tip[0]-leg.data.wrist[0],d.tip[2]-leg.data.wrist[2])*K*.6;}
  /** Anything that needs all four feet, or this paw, ends a run. */
  private digDisturbed(kind=this.dig?.kind){
    const I=this.inputs;
    return this.moving||Math.abs(I.speed)>.002||Math.abs(I.lateralSpeed??0)>.002||Math.abs(I.turnRate)>.02||I.lunge>.05||I.wave>.01&&kind!=='wave'||(I.paddle??0)>.01;
  }
  /** The run under way: the stroke counts from 1; while the paw is put down again its phase stays 1. */
  get digging():{kind:DigKind;side:-1|1;stroke:number;phase:number}|null{
    const d=this.dig;
    return d&&{kind:d.kind,side:d.side as -1|1,stroke:d.stroke,phase:d.landing?1:clamp(d.t/d.length,0,1)};
  }

  /** Whether this paw could dig or wave here and now: the animal stands still
   * (as still as it must to go on with it: the last of a turn has died away), on all
   * fours, on level open sand with room for the stroke. */
  canDig(kind:DigKind,side:-1|1):boolean{
    const leg=this.legs.find(l=>l.front===!HIND[kind]&&l.side===side),wave=kind==='wave';
    if(!leg||this.dig||!this.hasPose||!this.accepted||this.digDisturbed(kind)||this.moving||this.motionSpeed>.01)return false;
    if(this.legs.some(l=>l.swing)||this.climbing||!this.openFooting||this.slope>.12)return false;
    const heights=this.legs.map(l=>l.planted.y);
    if(Math.max(...heights)-Math.min(...heights)>.013)return false;
    const c=Math.cos(leg.plantedYaw),s=Math.sin(leg.plantedYaw),at=new THREE.Vector3();
    if(HABIT[kind]){
      // Off the ground it may be on stone as well; it needs room in the air.
      for(const [ahead,up] of kind==='stretch'?[[-.03,.016],[-.06,.014],[-.075,.014]]:kind==='scratch'?[[.02,.022],[.04,.03]]:[[.02,.03],[.045,.045]]){
        at.copy(leg.planted).addScaledVector(this.bodyFwd,ahead);at.y+=up;
        if(this.collision?.overlapsSolid?.(at,.012)||Math.abs(at.x)>TANK.w/2-.03||Math.abs(at.z)>TANK.d/2-.03)return false;
      }
      return true;
    }
    // Room for the whole stroke, toes included: only sand, and clear of the glass.
    for(const ahead of wave?[0,.028]:[-.050,-.010,.032]){
      at.copy(leg.planted).addScaledVector(this.bodyFwd,ahead);at.y+=.014;
      if(this.collision?.overlapsSolid?.(at,.022))return false;
      for(const toe of leg.footprint){
        const x=at.x+c*toe.x+s*toe.z,z=at.z-s*toe.x+c*toe.z;
        if(Math.abs(x)>TANK.w/2-.014||Math.abs(z)>TANK.d/2-.014||(this.ground.kindAt?.(x,z)??0)!==0)return false;
      }
    }
    return true;
  }

  /** Starts a run of digging strokes with one forepaw ('scoop') or hind foot ('kick'),
   * or lifts a forepaw and leads it round in slow circles ('wave'); or begins a habit. */
  beginDig(kind:DigKind,side:-1|1,strokes:number):boolean{
    if(!(strokes>=1)||!this.canDig(kind,side))return false;
    const I=this.inputs,leg=this.legs.find(l=>l.front===!HIND[kind]&&l.side===side)!;
    this.stepSearch=null;
    const dig:Dig={leg,kind,side,strokes:Math.min(HABIT[kind]?40:12,Math.floor(strokes)),stroke:0,x:I.x,z:I.z,heading:I.heading,
      keys:[],t:0,length:1,fireAt:Infinity,strength:1,age:0,ending:false,landing:null,
      now:Array(D.Count).fill(0),rate:Array(D.Count).fill(0),foot:leg.planted.clone(),normal:leg.normal.clone(),last:leg.planted.clone(),sag:0,base:leg.planted.y};
    const [along,out]=this.digPlace(dig,leg.planted);
    dig.now[D.Along]=along;dig.now[D.Out]=out;dig.now[D.Yaw]=wrapAngle(leg.plantedYaw-I.heading)*side;
    dig.now[D.Ahead]=this.digShift[0];dig.now[D.Lean]=this.digShift[1]*side;dig.now[D.Rise]=this.digShift[2];dig.now[D.Tip]=this.digShift[3];
    this.dig=dig;
    // Airborne for everything that counts supports; settling keeps the walking
    // presentation (wrist roll, side arc) away from this paw.
    leg.swing=true;leg.swingT=0;leg.swingElapsed=0;leg.swingStall=0;leg.settling=true;
    leg.returning=false;leg.withdrawing=false;leg.supportArc=null;leg.stepDue=false;leg.even=leg.free=leg.wrested=leg.bowed=false;leg.shoulderRise=0;leg.lead=0;
    leg.from.copy(leg.planted);leg.to.copy(leg.planted);leg.fromNormal.copy(leg.normal);leg.toNormal.copy(leg.normal);
    leg.fromYaw=leg.toYaw=leg.plantedYaw;
    this.nextDigStroke(dig);
    return true;
  }

  /** Finish the stroke under way, then put the paw down. */
  endDig(){if(this.dig)this.dig.ending=true;}

  /** World point in the frame of the run: along the body, out on the working side. */
  private digPlace(dig:Dig,p:THREE.Vector3){
    const c=Math.cos(dig.heading),s=Math.sin(dig.heading),dx=p.x-dig.x,dz=p.z-dig.z;
    return [dx*c-dz*s,(dx*s+dz*c)*dig.side];
  }

  private nextDigStroke(dig:Dig){
    const leg=dig.leg,scoop=dig.kind==='scoop',first=dig.stroke===0;
    const home=this.homeWorld(leg,new THREE.Vector3()),[along,out]=this.digPlace(dig,home);
    const [sAlong,sOut]=this.digPlace(dig,this.shoulder(leg)),drop=this.shoulder(leg).y-home.y;
    const a=this.digVary(),b=this.digVary(),c=this.digVary();
    dig.stroke++;
    const start:DigKey={t:0,p:[...dig.now],m:first?Array(D.Count).fill(0):[...dig.rate]};
    // Give the reach up sideways rather than straighten the limb.
    const key=(t:number,u:number,o:number,h:number,pitch:number,yaw:number,curl:number,ahead:number,lean:number,rise:number,tip:number):DigKey=>{
      const wrist=drop-(.12+leg.wristAbove)*K-h-this.digPad(leg)*Math.sin(-pitch);
      const side=Math.sqrt(Math.max(0,(leg.reach*.93)**2-(along+u-sAlong-ahead)**2-wrist*wrist));
      return {t,p:[along+u,Math.min(o,sOut+lean+side),h,pitch,yaw,curl,ahead,lean,rise,tip],m:Array(D.Count).fill(0)};
    };
    // The same for a paw held up: the wrist from its shoulder or hip, ahead, outward and up.
    const top=this.shoulder(leg).y-dig.base,W0=(.12+leg.wristAbove)*K;
    const air=(t:number,u:number,o:number,h:number,pitch:number,yaw:number,curl:number,lean=0,rise=0,tip=0):DigKey=>{
      const far=Math.hypot(u,o,h),k=Math.min(1,leg.reach*.965/far);
      return {t,p:[sAlong+u*k,sOut+o*k,top+h*k+this.digPad(leg)*Math.sin(pitch)-W0*Math.cos(pitch),pitch,yaw,curl,0,lean,rise,tip],m:Array(D.Count).fill(0)};
    };
    let keys:DigKey[];
    if(HABIT[dig.kind]){
      [keys,dig.length]=habitStroke(dig.kind as HabitKind,dig.stroke,dig.strokes,start,air,[a,b,c]);
      dig.fireAt=Infinity;dig.strength=0;
    }else if(scoop){
      // Reach out, press the claws in, draw the sand back under the chest with
      // the palm turning inward like a shovel, and swing on just clear of it.
      const T=.43+.10*a,reach=.027+.006*b,back=-.021-.006*c,inner=out*(.52+.05*b);
      keys=[start,
        key(T*.20,(first?.35:-.05)*reach,out*(first?.94:.80),.011,-.30,.12,-.15,.0005,-.0030,0,-.004),
        key(T*.38,reach,out*.84,.0065,-.42,.05,-.05,.0030,-.0034,0,-.020),
        key(T*.50,reach*.90,out*.80,-.0020,-.62,.12,-.10,.0034,-.0036,0,-.044),
        key(T*.68,reach*.15,out*.66,-.0026,-.72,.34,-.20,.0012,-.0036,0,-.048),
        key(T*.87,back*.90,inner,-.0012,-.66,.52,-.25,-.0016,-.0032,0,-.026),
        key(T,back,inner*1.03,.0060,-.46,.42,-.22,-.0012,-.0030,0,-.010)];
      keys[6].m[D.Height]=.07;
      dig.length=T;dig.fireAt=T*(.66+.05*c);dig.strength=.45+.2*b;
    }else if(dig.kind==='wave'){
      // Up past the shoulder, forward over the top and down again in one slow round,
      // the hand hanging from the wrist; the body leans away onto the other three.
      const T=1.22+.30*a+(first?.18:0),big=.86+.22*b,top=Math.min(leg.reach*.80,.047)*big,fore=.021+.006*c;
      keys=[start,
        ...(first?[key(T*.17,-.002,out*.96,.008,-.30,.04,-.12,-.0018,-.0036,-.0006,.004)]:[]),
        key(T*.36,-.004,out*1.02,top*.72,-.62,.02,-.24,-.0022,-.0050,-.0008,.012),
        key(T*.58,fore*.55,out*1.04,top,-.50,-.04,-.20,-.0020,-.0054,-.0008,.016),
        key(T*.80,fore,out*1.0,top*.62,-.34,-.02,-.10,-.0014,-.0050,-.0008,.012),
        key(T,.007,out*.97,.012,-.40,.03,-.14,-.0016,-.0044,-.0008,.008)];
      keys.at(-1)!.m[D.Along]=-.045;
      dig.length=T;dig.fireAt=Infinity;dig.strength=0;
    }else{
      // Set the foot a little forward, then throw it back in one quick sweep:
      // the sole leaves the sand last and trails up behind.
      const set=.19+.03*a,sweep=.145+.015*b,T=.57+.07*c,back=-.038-.008*b;
      keys=[start,
        key(set*.5,first?.008:.013,out*.97,.0065,-.22,.05,-.1,-.0006,-.0024,.0016,-.018),
        key(set,.017,out*.95,-.0008,-.34,.12,0,-.0014,-.0030,.0024,-.030),
        key(set+sweep*.5,.017+(back-.017)*.52,out*.96,-.0026,-.60,.18,0,.0010,-.0034,.0030,-.036),
        key(set+sweep,back,out*.97,.0050,-1.08,.10,-.05,.0034,-.0034,.0030,-.030),
        key(set+sweep+.07,back-.003,out*.96,.0125,-1.16,.08,-.15,.0026,-.0030,.0024,-.024),
        key(T,.004,out*.96,.0070,-.34,.05,-.15,0,-.0024,.0016,-.018)];
      dig.length=T;dig.fireAt=set+sweep*.55;dig.strength=.85+.15*b;
    }
    dig.keys=digSlopes(keys);
  }

  /** Leave the strokes and put the paw down on a checked foothold near home. */
  private lowerDiggingPaw(dig:Dig,quick:boolean){
    const I=this.inputs,leg=dig.leg,S=this.shoulder(leg),lead=clamp(I.speed*.05,-.010,.010);
    const home=this.homeWorld(leg,new THREE.Vector3(),lead),yaw=this.footYaw(leg);
    const predicted=S.clone().addScaledVector(this.bodyFwd,lead);
    const usable=(h:Foothold)=>{
      const p=this.transferPoseFor(leg,h.point,h.normal,predicted);
      return p.distance<leg.reach*.92&&p.distance>leg.reach*(leg.front?.50:.42)
        &&this.limbObstruction(leg,predicted,p.W,p.plane,LIMB_CONTACT_MARGIN)<LIMB_CONTACT_MARGIN;
    };
    const hold=this.footholds.find(home,predicted,leg.reach,I.heading,leg.side,undefined,leg.footprint,yaw,Infinity,yaw,usable);
    // (With nothing better, back to the print it left.)
    if(hold){leg.to.copy(hold.point);leg.toNormal.copy(hold.normal);leg.toYaw=yaw;}
    const [along,out]=this.digPlace(dig,leg.to),end=Array(D.Count).fill(0);
    end[D.Along]=along;end[D.Out]=out;end[D.Yaw]=wrapAngle(leg.toYaw-dig.heading)*dig.side;
    const travel=Math.hypot(along-dig.now[D.Along],out-dig.now[D.Out]);
    dig.length=HABIT[dig.kind]?quick?clamp(.13+travel*3,.15,.30):clamp(.2+travel*6,.22,.6):quick?clamp(.13+travel*2,.15,.23):clamp(.18+travel*2.4,.20,.30);
    dig.keys=[{t:0,p:[...dig.now],m:[...dig.rate]},{t:dig.length,p:end,m:Array(D.Count).fill(0)}];
    dig.landing={hop:Math.min(.008,.003+travel*.15),normal:dig.normal.clone()};dig.fireAt=Infinity;dig.t=0;
  }

  /** Sole patch, fitted the same way as a foothold's. */
  private solePatch(x:number,z:number,out:THREE.Vector3){
    const e=.007,h=(px:number,pz:number)=>this.footSupport(px,pz).y;
    return out.set(h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e)).normalize();
  }

  /** Advances the working paw and the trunk's give, ahead of the body's own solve. */
  private updateDig(dt:number){
    const dig=this.dig;
    if(dig){
      const leg=dig.leg;
      dig.t+=dt;dig.age+=dt;leg.swingElapsed=0;
      if(!dig.landing){
        if(dig.t<dig.length)digTrack(dig.keys,dig.t,dig.now,dig.rate);
        if(this.digDisturbed()||dig.age>(dig.kind==='stretch'?8:dig.strokes*(dig.kind==='wave'?1.8:.8)+2))this.lowerDiggingPaw(dig,true);
        else if(dig.t>=dig.length){
          const over=dig.t-dig.length;
          digTrack(dig.keys,dig.length,dig.now,dig.rate);
          if(dig.ending||dig.stroke>=dig.strokes)this.lowerDiggingPaw(dig,false);
          else this.nextDigStroke(dig);
          dig.t=over;
        }
      }
      digTrack(dig.keys,Math.min(dig.t,dig.length),dig.now,dig.rate);
      this.placeDiggingPaw(dig,dt);
      if(dig.t>=dig.fireAt){
        dig.fireAt=Infinity;
        const [at,dir]=this.digContact(dig);
        this.onDigStroke?.({kind:dig.kind,at,dir,side:dig.side,strength:dig.strength});
      }
    }
    // The trunk gives with the stroke as far as its three supports allow.
    const p=dig?.now,old=[...this.digShift],goal=p?[p[D.Ahead],p[D.Lean]*dig!.side,p[D.Rise],p[D.Tip]]:[0,0,0,0];
    const next=goal.map((v,i)=>{const step=(i===3?1.1:.07)*dt;return old[i]+clamp(v-old[i],-step,step);});
    if(next.every((v,i)=>v===old[i]))return;
    // (A low chest that meets the sand still sways; it only stops dipping.)
    const level=[next[0],next[1],next[2],Math.max(old[3],next[3])];
    for(const shift of [next,level,old.map((v,i)=>(v+level[i])/2),old]){
      this.digShift=shift;
      if(shift===old)break;
      this.composeBody();this.solveSpine(0);
      if(!dig||this.supportError(.0001)<=.0001)break;
    }
  }

  /** Where the claws meet the ground, and which way they are sweeping. */
  private digContact(dig:Dig){
    const c=Math.cos(dig.heading),s=Math.sin(dig.heading),u=dig.rate[D.Along],v=dig.rate[D.Out]*dig.side;
    const dir=new THREE.Vector3(c*u+s*v,0,-s*u+c*v).normalize(),at=this.digPads(dig);
    at.y=this.footSupport(at.x,at.z).y;
    return [at,dir];
  }
  private digPads(dig:Dig){
    const leg=dig.leg,p=dig.now,yaw=dig.heading+dig.side*p[D.Yaw]+Math.atan2(-leg.data.forward[2],leg.data.forward[0]);
    // The sole itself bears a level foot, the toe pads a pitched one.
    const L=this.digPad(leg)*Math.cos(p[D.Pitch])*smooth(clamp(-p[D.Pitch]/.3,0,1));
    return new THREE.Vector3(dig.foot.x+Math.cos(yaw)*L,0,dig.foot.z-Math.sin(yaw)*L);
  }
  private placeDiggingPaw(dig:Dig,dt:number){
    const leg=dig.leg,p=dig.now,c=Math.cos(dig.heading),s=Math.sin(dig.heading),out=p[D.Out]*dig.side;
    const phase=dig.landing?clamp(dig.t/dig.length,0,1):0;
    dig.foot.set(dig.x+c*p[D.Along]+s*out,0,dig.z-s*p[D.Along]+c*out);
    // The sand under the paw can change from stroke to stroke: ask every tick.
    const pads=this.digPads(dig),under=this.footSupport(pads.x,pads.z).y,floor=HABIT[dig.kind]?dig.base+(under-dig.base)*smooth(phase):under;
    if(dig.age>dt*1.5&&!HABIT[dig.kind])dig.sag=(dig.sag+dig.last.y-this.footSupport(dig.last.x,dig.last.z).y)*Math.exp(-18*dt);
    dig.last.set(pads.x,floor,pads.z);
    // Pitching turns the hand about its wrist; carry the wrist so that the pads
    // keep the height the stroke asks for.
    const pitch=p[D.Pitch],hop=dig.landing?dig.landing.hop*Math.sin(Math.PI*phase)**2:0;
    dig.foot.y=floor+dig.sag*(1-smooth(phase))+p[D.Height]+hop
      -this.digPad(leg)*Math.sin(pitch)-(.12+leg.wristAbove)*K*(1-Math.cos(pitch));
    if(HABIT[dig.kind]){
      // However low the animal lies, knuckles and wrist stay clear of what is under them.
      // (Toes hang from the hand by its pitch and their own bend.)
      const w=(.12+leg.wristAbove)*K,hang=leg.toeReach*.88*Math.max(0,-Math.sin(pitch+p[D.Curl])),palm=Math.max(...leg.data.digits.map(d=>Math.hypot(d.base[0]-leg.data.wrist[0],d.base[2]-leg.data.wrist[2])))*K;
      const low=dig.foot.y+w+Math.min(0,palm*Math.sin(pitch))-Math.max(hang,w*Math.abs(Math.cos(pitch))),short=under+.0012*Math.min(1,Math.abs(pitch)*3)-low;
      dig.foot.y+=short>.002?short:short>-.002?(short+.002)**2/.008:0;
      if(dig.landing)dig.foot.y-=short>.002?0:short>-.002?(short+.002)**2/.008*smooth(phase):0;
    }
    if(dig.landing)dig.normal.copy(dig.landing.normal).lerp(this.solePatch(leg.to.x,leg.to.z,tmpV),smooth(phase)).normalize();
    else dig.normal.lerp(UP,1-Math.exp(-10*dt)).normalize();
  }

  /** Touchdown: from here the paw is an ordinary support again. */
  private landDiggingPaw(){
    const dig=this.dig!,leg=dig.leg;
    if(!dig.landing||dig.t<dig.length)return;
    this.dig=null;leg.settling=false;
    leg.to.y=this.footSupport(leg.to.x,leg.to.z).y;this.solePatch(leg.to.x,leg.to.z,leg.toNormal);
    const wrist=leg.to.clone().addScaledVector(leg.toNormal,(.12+leg.wristAbove)*K);
    if(this.shoulder(leg).distanceTo(wrist)>leg.reach*.955){
      // The body has outrun this landing: the ordinary swing finds another.
      leg.from.copy(leg.to);leg.fromNormal.copy(leg.toNormal);leg.fromYaw=leg.toYaw;
      leg.swingT=.98;leg.swingDur=.24;leg.stepTop=leg.to.y;leg.swingPitch=0;leg.swingArc=0;leg.nextPlanTime=this.time;
      return;
    }
    leg.swing=false;leg.swingT=0;leg.heel=0;
    leg.planted.copy(leg.to);leg.normal.copy(leg.toNormal);leg.plantedYaw=leg.toYaw;
    leg.nextPlanTime=this.moving?this.time:this.time+5;this.setOff=this.moving;
    this.onFootDown?.(leg.planted,leg.front);
  }

  private updateFace(dt: number) {
    const I = this.inputs;
    // blinks: the lower lid rises, quickly
    this.blinkT -= dt;
    if (this.blinkT < 0) {
      this.blink = 1;
      // mostly both lids together, now and then a single eye
      this.blinkSide = Math.random() < .22 ? (Math.random() < .5 ? -1 : 1) : 0;
      this.blinkT = this.moving ? 2.5 + Math.random() * 6 : 5 + Math.random() * 13;
    }
    this.blink = Math.max(0, this.blink - dt * 4.2);
    const b = this.blink > 0 ? Math.sin(this.blink * Math.PI) : 0;
    // Asleep, dragons alternate about every 40 s between still slow-wave sleep
    // and a phase in which the eyes flicker beneath the closed lids.
    this.asleep = I.lid < .05 ? this.asleep + dt : 0;
    if (this.asleep % 80 > 42 && Math.random() < dt * 1.3) this.lidStir = .5 + .5 * Math.random();
    this.lidStir = Math.max(0, this.lidStir - dt * 5);
    for (const e of this.model.eyes) {
      const shut = this.blinkSide === 0 || this.blinkSide === e.side ? b : 0;
      e.open.value = clamp(I.lid * (1 - shut) + Math.sin(this.lidStir * Math.PI) * .05, 0, 1);
    }
    // Quick flicks between long fixations. With the head still, about half of
    // them move one eye only.
    this.eyeHold -= dt;
    if (this.eyeHold < 0) {
      const both = this.moving || Math.random() < .5, only = Math.random() < .5 ? 0 : 1;
      for (const k of [0, 1]) if (both || k === only) this.eyeGoals[k].set((Math.random() - .5) * .30, (Math.random() - .5) * .42);
      const stare = !this.moving && !I.tracking && Math.random() < .14;
      this.eyeHold = this.moving ? .2 + Math.random() * .5 : stare ? 7 + Math.random() * 16 : .8 + Math.random() * 2.4;
    }
    for (const [index, eye] of this.model.eyes.entries()) {
      const goal = this.eyeGoals[index & 1];
      let pitch = goal.x;
      let turn = goal.y * eye.side;
      const at = I.gaze ?? I.look;
      if (at && this.hasPose) {
        // In the eye socket's own frame the pupil faces +Y and +X is forward.
        // Blend into fixation only as a target comes into that eye's view.
        const direction = this.eyeDirection.copy(at)
          .applyMatrix4(this.eyeToHead.copy(eye.group.matrix).invert()).normalize();
        const visible = smooth(clamp((direction.y + .15) / .45, 0, 1));
        const outward = Math.max(.15, direction.y);
        pitch = THREE.MathUtils.lerp(pitch, clamp(Math.atan2(direction.z, outward), -.24, .24), visible);
        turn = THREE.MathUtils.lerp(turn, clamp(-Math.atan2(direction.x, outward), -.37, .37), visible);
      }
      eye.look.x = damp(eye.look.x, pitch, 34, dt);
      eye.look.z = damp(eye.look.z, turn, 34, dt);
    }
  }

  // ---------------------------------------------------------------------------
  private setBone(i: number, pos: THREE.Vector3, rot: THREE.Matrix4, sy = 1, sz = 1) {
    const m = this.boneWorld[i];
    m.copy(rot);
    m.scale(new THREE.Vector3(K, K * sy, K * sz));
    m.setPosition(pos);
    // Bones carry: world = T(pos) * R * S * inverse(bind) — inverse bind is in the skeleton.
    this.model.bones[i].matrix.copy(m);
  }

  private spineScale(k:number,out=new THREE.Vector3()){
    const I=this.inputs,breathe=this.breathing.air,flank=1+.035*breathe*I.breath;
    const flat=k>=2?I.flatten*(k===5?.5:1):0;
    const sy=(k===2||k===3?1+(flank-1)*.6:1)*(1-.14*flat);
    const sz=(k===2||k===3||k===4?flank:1)*(1+.17*flat);
    return out.set(K,K*sy,K*sz);
  }

  private commit() {
    const I = this.inputs;
    const model = this.model;
    // spine
    for (let k = 0; k < 6; k++) {
      const bi = this.spineIdx[k];
      // basking: the ribs spread, so the trunk widens and flattens
      const scale=this.spineScale(k);
      this.setBone(bi, this.spinePos[k], this.spineFrame[k], scale.y/K, scale.z/K);
    }
    // Parallel transport carries the tail's cross-section from the pelvis.
    // Rebuilding every bone from world-up flips its roll at a vertical hang.
    const tailForward = this.spinePos[4].clone().sub(this.spinePos[5]).normalize();
    const tailSide = new THREE.Vector3().setFromMatrixColumn(frameMatrix(tailForward, this.bodyUp, new THREE.Matrix4()), 2);
    for (let i = 0; i < this.tailIdx.length; i++) {
      const bi = this.tailIdx[i];
      const ahead = i === 0 ? this.spinePos[5] : this.tailPts[i - 1];
      const behind = this.tailPts[Math.min(i + 1, this.tailPts.length - 1)];
      const tangent = ahead.clone().sub(behind).normalize();
      if (tangent.lengthSq() < .5) tangent.copy(tailForward);
      tailSide.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(tailForward, tangent));
      tailSide.addScaledVector(tangent, -tailSide.dot(tangent)).normalize();
      const up = new THREE.Vector3().crossVectors(tailSide, tangent).normalize();
      const rot = new THREE.Matrix4().makeBasis(tangent, up, tailSide).multiply(tmpM2.copy(this.bindTilt[bi]).transpose());
      this.setBone(bi, this.tailPts[i], rot);
      tailForward.copy(tangent);
    }
    // jaw and gular hang from head and neck
    const head = model.bone('head'), neck = model.bone('neck');
    const headM = this.boneWorld[head];
    const jawIdx = model.bone('jaw'), gIdx = model.bone('gular');
    const hb = model.data.bones[head].origin, jb = model.data.bones[jawIdx].origin;
    const jawM = headM.clone().multiply(tmpM.makeTranslation(jb[0] - hb[0], jb[1] - hb[1], jb[2] - hb[2])).multiply(tmpM2.makeRotationZ(-this.jawOpen * 0.55));
    model.bones[jawIdx].matrix.copy(jawM);
    this.boneWorld[jawIdx].copy(jawM);
    const nb = model.data.bones[neck].origin, gb = model.data.bones[gIdx].origin;
    const gular = this.breathing.throat;
    const puff = 1 + I.display * 0.12 + gular * 0.05 * I.breath + I.swallow * 0.3;
    const gM = this.boneWorld[neck].clone().multiply(tmpM.makeTranslation(gb[0] - nb[0], gb[1] - nb[1], gb[2] - nb[2])).multiply(tmpM2.makeScale(1, puff, 1 + I.display * 0.08));
    model.bones[gIdx].matrix.copy(gM);
    this.boneWorld[gIdx].copy(gM);
    model.gape = this.jawOpen;
    model.skin.uDisplay.value = I.display;
    model.skin.uTone.value = I.tone;
    model.skin.uBeardDark.value = I.beardDark;
    model.tongueOut = I.tongue;
    model.tongueReach = I.tongueReach;
    model.tongueSide = I.tongueSide; model.tongueCurl = I.tongueCurl;
    model.tongueTarget = I.tracking ? I.look : null;
    if (I.tongue > .02 || I.tongueReach > .01) {
const {snout: s, headForward: f} = this, x = s.x + f.x * .006, z = s.z + f.z * .006;
      model.tongueFloor = this.ground.heightBelow?.(x, z, s.y) ?? this.ground.heightAt(x, z);
    } else model.tongueFloor = -Infinity;
    // mouth point (for drinking, eating): inside the jaw, near the front
    this.mouth.set(12.15 - jb[0], model.data.mouth[1][1] - jb[1] - 0.05, 0).applyMatrix4(jawM);
    // legs
    for (const leg of this.legs) this.solveLeg(leg);
    for (const e of model.eyes) {
      e.look.x = clamp(e.look.x, -0.3, 0.3);
    }
    model.syncAttachments();
    this.hasPose = true;
  }

  private footPosition(leg: Leg, phase = leg.swingT) {
    if (!leg.swing) return leg.planted.clone();
    if (this.dig?.leg === leg) return this.dig.foot.clone();
    const foot=footTransfer(leg.from,leg.to,leg.stepTop,phase,leg.liftScale*K,leg.settling,undefined,leg.even);
    // On the way round a bend the paw passes beside the body, not beneath it,
    // where the leg would have to fold up into the ground.
    if(leg.bowed&&!leg.settling){
      const S=this.shoulder(leg),x=foot.x-S.x,z=foot.z-S.z,out=(x*this.bodyRight.x+z*this.bodyRight.z)*leg.side,along=x*this.bodyFwd.x+z*this.bodyFwd.z;
      const needed=Math.sqrt(Math.max(0,(leg.reach*.42)**2-along*along)),most=smooth(clamp(Math.min(phase,1-phase)*5,0,1));
      if(out<needed)foot.addScaledVector(tmpV3.set(this.bodyRight.x,0,this.bodyRight.z),(needed-out)*leg.side*most);
    }
    // A turning paw sweeps a wider arc than either endpoint. Keep the complete
    // toe fan inside the glass throughout the transfer, not only at touchdown.
    const yaw=leg.fromYaw+wrapAngle(leg.toYaw-leg.fromYaw)*smooth(phase),c=Math.cos(yaw),s=Math.sin(yaw);
    let minX=0,maxX=0,minZ=0,maxZ=0;
    for(const p of leg.footprint){const x=c*p.x+s*p.z,z=-s*p.x+c*p.z;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}
    foot.x=clamp(foot.x,-TANK.w/2+.014-minX,TANK.w/2-.014-maxX);
    foot.z=clamp(foot.z,-TANK.d/2+.014-minZ,TANK.d/2-.014-maxZ);
    return foot;
  }

  /** Room for wrist flexion over the whole stride, including the splayed toes. */
  private freeSwingPitch(leg: Leg) {
    if (this.climbing || this.carefulTurn || Math.abs(this.inputs.speed) < .015) return 0;
    const travel = leg.to.clone().sub(leg.from);
    const forwardTravel = travel.dot(this.bodyFwd);
    const centre = leg.from.clone().lerp(leg.to, .5);
    const {toeReach} = leg;
    const radius = travel.length() * .5 + toeReach + leg.liftScale * K + .014;
    if (Math.abs(centre.x) + radius > TANK.w / 2 || Math.abs(centre.z) + radius > TANK.d / 2
      || this.collision?.overlapsSolid?.(centre, radius)) return 0;
    // Limit the downward excursion of the longest toe to part of the lift.
    // Short shuffles carry less ankle rotation than a full reaching stride.
    const pitch = Math.min(leg.front ? .30 : .39, leg.liftScale * K * .65 / toeReach);
    return pitch * clamp(forwardTravel / .025, -1, 1);
  }

  /** How far the shown trunk stands from the solved one, at the shoulders and at the hips. */
  private shown = [new Shown(), new Shown()];
  private shownAt = -Infinity;

  /** The trunk as it is drawn. The contacts settle the solved one within single
   * ticks; the shown one takes such a jolt up over the next tenth of a second.
   * Stepping one foot at a time, when the body all but stands, it also leans over
   * the paw that bears the load while its neighbour is in the air.
   * Display matrices are separate from the anchors and the accepted route pose.
   * Planted hands and toes retain their world-space targets. */
  gaitPresentation(): ReadonlyMap<THREE.Object3D, THREE.Matrix4> | undefined {
    const elapsed = this.time - this.shownAt, steady = elapsed > 0 && elapsed < this.poseDt * 1.5;
    const calm = this.inputs.lunge < .05 && !this.inputs.bob, serial = this.moving && calm && (this.climbing || this.carefulTurn);
    for (const [i, girdle] of this.shown.entries()) {
      const lean = new THREE.Vector3(), front = i === 0;
      if (serial) for (const leg of this.legs) {
        if (leg.front !== front || !leg.swing || leg.settling || leg.returning || leg === this.dig?.leg) continue;
        const loaded = this.legs.find(other => other.front === front && !other.swing);
        if (loaded) lean.copy(this.bodyRight).multiplyScalar(clamp(loaded.planted.clone().sub(this.shoulder(leg)).dot(this.bodyRight) * .065, -.0035, .0035));
      }
      girdle.follow(this.spinePos[front ? 2 : 5], lean, steady ? elapsed : 0, calm);
    }
    this.shownAt = this.time;
    const [chest, hips] = this.shown;
    const arcs = this.legs.some(leg => leg.swing && !leg.returning && !leg.settling && leg.swingArc);
    if (chest.size + hips.size < 1e-5 && !arcs) return;
    const original = this.spinePos, touched = this.collision?.touchesSolid;
    try {
      // Whether the limbs reach is seen below, when they are fitted. What the
      // solved pose already touches, the shown one may touch as well.
      const allowance = Array.from({length: 46 + this.flankSkin.length}, (_, k) => k < 12 && k % 3 === 1 ? Infinity : 0);
      let touching = false;
      const clear = (at: THREE.Vector3[]) => {
        this.spinePos = at;
        if (this.supportError(.0001, allowance) <= .0001) return true;
        if (touching) return false;
        touching = true; this.spinePos = original;
        const measured: number[] = [];
        this.supportError(Infinity, undefined, measured);
        for (let k = 0; k < allowance.length; k++) allowance[k] += (measured[k] ?? 0) + .0008;
        this.spinePos = at;
        return this.supportError(.0001, allowance) <= .0001;
      };
      // Taper the excursion at an edge if the loaded limbs lack clearance.
      for (const gain of [1, .75, .5, .25, 0]) {
        const at = (i: number) => {
          const p = original[i].clone();
          // (The neck takes up the lean; a jolt is kept from the head as well.)
          if (i < 2) return p.addScaledVector(chest.ease, gain);
          return p.addScaledVector(chest.ease, gain * (5 - i) / 3).addScaledVector(chest.lean, gain * (5 - i) / 3)
            .addScaledVector(hips.ease, gain * (i - 2) / 3).addScaledVector(hips.lean, gain * (i - 2) / 3);
        };
        if (!clear(original.map((_, i) => at(i))) && gain) continue;
        const matrices = new Map<THREE.Object3D, THREE.Matrix4>();
        for (let k = 0; k < 6; k++) {
          const bone = this.model.bones[this.spineIdx[k]];
          matrices.set(bone, bone.matrix.clone().setPosition(this.spinePos[k]));
        }
        for (const [name, k] of [['jaw', 0], ['gular', 1]] as const) {
          const bone = this.model.bones[this.model.bone(name)], p = new THREE.Vector3().setFromMatrixPosition(bone.matrix);
          matrices.set(bone, bone.matrix.clone().setPosition(p.add(this.spinePos[k]).sub(original[k])));
        }
        if (this.legs.every(leg => this.fitDisplayLimb(leg, matrices, original))) {
          if (gain < 1) for (const girdle of this.shown) girdle.scale(gain);
          return matrices;
        }
      }
      for (const girdle of this.shown) girdle.scale(0);
    } finally {
      this.spinePos = original;
      if (this.collision && touched !== undefined) this.collision.touchesSolid = touched;
    }
  }

  private fitDisplayLimb(leg: Leg, matrices: Map<THREE.Object3D, THREE.Matrix4>, solved: THREE.Vector3[]) {
    const bones = leg.data.bones, shoulder = this.shoulder(leg);
    const hand = this.model.bones[bones.hand];
    const wrist = new THREE.Vector3(0, leg.wristAbove, 0).applyMatrix4(hand.matrix), solvedWrist = wrist.clone();
    // A free foot swings around the trunk. Carry the whole toe fan on the
    // same arc and keep its clearance as it crosses the gently sloping sand.
    if (leg.swing && !leg.returning && !leg.settling && leg.swingArc) {
      const arc = leg.swingArc * leg.side * Math.sin(Math.PI * leg.swingT) ** 2;
      const offset = new THREE.Vector3(Math.sin(leg.fromYaw) * arc, 0, Math.cos(leg.fromYaw) * arc);
      const foot = new THREE.Vector3().setFromMatrixPosition(hand.matrix);
      const floor = this.ground.heightAt;
      const c = Math.cos(leg.fromYaw), s = Math.sin(leg.fromYaw);
      for (const toe of leg.footprint) {
        const x = foot.x + c*toe.x + s*toe.z, z = foot.z - s*toe.x + c*toe.z;
        offset.y = Math.max(offset.y, floor(x+offset.x,z+offset.z) - floor(x,z));
      }
      if (offset.y > .002) return false;
      const shift = new THREE.Matrix4().makeTranslation(offset.x, offset.y, offset.z);
      for (const index of [bones.hand, ...bones.digits]) {
        const bone = this.model.bones[index];
        matrices.set(bone, bone.matrix.clone().premultiply(shift));
      }
      wrist.add(offset);
    }
    const direction = wrist.clone().sub(shoulder), distance = direction.length();
    const a = leg.data.upperLength * K, b = leg.data.lowerLength * K;
    if (distance >= a+b || distance <= Math.abs(a-b)+.0001) return false;
    direction.divideScalar(distance);
    const bend = leg.bendDirection.clone().applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(leg.wristDirection, direction));
    if (this.limbObstruction(leg, shoulder, wrist, bend, LIMB_CONTACT_MARGIN) > LIMB_CONTACT_MARGIN) {
      const S = shoulder.clone().sub(this.spinePos[leg.front ? 2 : 5]).add(solved[leg.front ? 2 : 5]);
      if (this.limbObstruction(leg, shoulder, wrist, bend) > this.limbObstruction(leg, S, solvedWrist, leg.bendDirection) + .0008) return false;
    }
    const along = (a*a - b*b + distance*distance) / (2*distance);
    const elbow = shoulder.clone().addScaledVector(direction, along)
      .addScaledVector(bend, Math.sqrt(Math.max(0, a*a - along*along)));
    const plane = bend.cross(direction).normalize(), scale = new THREE.Vector3(K,K,K);
    matrices.set(this.model.bones[bones.upper], limbFrame(shoulder, elbow, plane).scale(scale).setPosition(shoulder));
    matrices.set(this.model.bones[bones.lower], limbFrame(elbow, wrist, plane).scale(scale).setPosition(elbow));
    return true;
  }

  private cacheTransferReach(leg:Leg){
    leg.supportArc=Array.from({length:17},(_,i)=>{
      const phase=i/16,normal=leg.fromNormal.clone().lerp(leg.toNormal,smooth(phase)).normalize();
      return this.footPosition(leg,phase).addScaledVector(normal,(.12+leg.wristAbove)*K);
    });
  }

  private settleBlockedFoot(leg:Leg){
    const S=this.shoulder(leg);
    const normal=leg.fromNormal.clone().lerp(leg.toNormal,smooth(leg.swingT)).normalize();
    const yaw=leg.fromYaw+wrapAngle(leg.toYaw-leg.fromYaw)*smooth(leg.swingT);
    const initial=this.transferPose(leg,leg.swingT);
    // Start from the visible wrist after IK reach limits, not an unreachable
    // curve point underneath the hip. Otherwise every recovery is rejected
    // against a limb pose that the renderer never actually draws.
    const current=initial.W.clone().addScaledVector(normal,-(.12+leg.wristAbove)*K);
    const allowed=Math.max(LIMB_CONTACT_MARGIN,this.limbObstruction(leg,S,initial.W,initial.plane)+.00002);
    const hold=this.footholds.find(current,S,leg.reach,this.inputs.heading,leg.side,undefined,leg.footprint,yaw,current.y+.008,yaw,h=>{
      const landingDistance=S.distanceTo(h.point.clone().addScaledVector(h.normal,(.12+leg.wristAbove)*K));
      if(landingDistance>leg.reach*.92||landingDistance<leg.reach*(leg.front?.40:.30))return false;
      // The recovery puts the paw down; it must not create another raised arc.
      // Follow one continuous elbow/knee plane through the lowering. Finding
      // unrelated clear planes at four samples can approve a transfer whose
      // joint would have to cross the rock to get between those planes.
      const preview={...leg,bendDirection:initial.plane.clone(),wristDirection:initial.direction.clone()};
      for(let sample=1;sample<=16;sample++){
        const t=sample/16;
        const p=current.clone().lerp(h.point,t),n=normal.clone().lerp(h.normal,t).normalize();
        const transfer=this.transferPoseFor(preview,p,n,S),W=transfer.W,dir=transfer.direction;
        if(transfer.distance>leg.reach*.92||transfer.distance<this.minimumTransferReach(leg))return false;
        const plane=this.clearLimbPlane(preview,S,W,transfer.plane,.25/16*3);
        if(this.limbObstruction(leg,S,W,plane,allowed)>allowed)return false;
        preview.bendDirection.copy(plane);preview.wristDirection.copy(dir);
        if(this.collision){const q=p.clone().addScaledVector(n,.003),out=q.clone();this.collision.projectPoint(q,out,.002,new THREE.Vector3());if(q.distanceTo(out)>.001)return false;}
      }
      return true;
    });
    if(!hold)return;
    leg.from.copy(current);leg.to.copy(hold.point);leg.fromNormal.copy(normal);leg.toNormal.copy(hold.normal);
    leg.fromYaw=yaw;leg.toYaw=yaw;leg.swingT=0;leg.swingDur=.25;leg.swingStall=0;leg.settling=true;
    if(leg.supportArc)this.cacheTransferReach(leg);
  }

  /** The same limb is asked about several times in a step, in the same pose: leg, shoulder, wrist and bend, and the whole depth. */
  private limbsAsked=new Float64Array(32*11);private limbTurn=0;private limbUpdate=0;private limbUpdates=0;
  private limbObstruction(leg:Leg,S:THREE.Vector3,W:THREE.Vector3,plane:THREE.Vector3,limit=Infinity){
    if(!this.collision)return 0;
    const known=this.limbsAsked,own=this.legs.indexOf(leg),now=this.limbUpdate;
    if(own>=0&&now)for(let k=0;k<known.length;k+=11)if(known[k]===now&&known[k+1]===own&&known[k+2]===S.x&&known[k+3]===S.y&&known[k+4]===S.z
      &&known[k+5]===W.x&&known[k+6]===W.y&&known[k+7]===W.z&&known[k+8]===plane.x&&known[k+9]===plane.y&&known[k+10]===plane.z){
      const depth=this.limbDepths[k/11];
      // (Where it goes deeper than asked about, the search stops at the first point that does.)
      if(depth<=limit){if(this.limbTouched[k/11])this.collision.touchesSolid=true;return depth;}break;
    }
    const before=this.collision.touchesSolid;this.collision.touchesSolid=false;
    const depth=this.limbDepth(leg,S,W,plane,limit),touched=!!this.collision.touchesSolid;this.collision.touchesSolid=before||touched;
    if(own>=0&&now&&depth<=limit){
      const k=(this.limbTurn++&31)*11;known[k]=now;known[k+1]=own;S.toArray(known,k+2);W.toArray(known,k+5);plane.toArray(known,k+8);this.limbDepths[k/11]=depth;this.limbTouched[k/11]=touched?1:0;
    }
    return depth;
  }
  private limbDepths=new Float64Array(32);private limbTouched=new Uint8Array(32);
  private limbDepth(leg:Leg,S:THREE.Vector3,W:THREE.Vector3,plane:THREE.Vector3,limit:number){
    if(!this.collision)return 0;const open=(p:THREE.Vector3,r:number)=>!!this.collision!.clear?.(p,r);
    const direction=W.clone().sub(S),dist=direction.length();direction.normalize();
    const a=leg.data.upperLength*K,b=leg.data.lowerLength*K;
    const x=(a*a-b*b+dist*dist)/(2*Math.max(dist,.0001)),y=Math.sqrt(Math.max(0,a*a-x*x));
    const E=S.clone().addScaledVector(direction,x).addScaledVector(plane,y);
    let broad=0;
    for(const [from,to,r0,r1] of [[S,E,leg.front?.016:.020,leg.front?.014:.018],[E,W,leg.front?.011:.012,.006]] as [THREE.Vector3,THREE.Vector3,number,number][]){
      for(const t of [0,.25,.5,.75,1]){
        const p=limbPoint.copy(from).lerp(to,t);if(open(p,THREE.MathUtils.lerp(r0,r1,t)))continue;const q=limbOut.copy(p);
        this.collision.projectPoint(p,q,THREE.MathUtils.lerp(r0,r1,t),limbNormal.set(0,0,0));broad=Math.max(broad,p.distanceTo(q));
      }
    }
    if(broad===0)return 0;
    // Capsules are only a broad phase: their empty corners must not trap a
    // perfectly clear bent leg. Test an envelope sampled from the actual sculpt.
    const Z=new THREE.Vector3().crossVectors(plane,direction).normalize();
    let depth=0;
    // The skinned shoulder/hip blend extends behind the upper-bone origin.
    // Cover that rounded joint separately from the rigid limb envelope.
    const joint=S.clone().addScaledVector(E.clone().sub(S).normalize(),-.005),jointOut=joint.clone();
    this.collision.projectPoint(joint,jointOut,leg.front?.0135:.0165,new THREE.Vector3());
    depth=Math.max(depth,joint.distanceTo(jointOut));
    if(depth>limit)return depth;
    const upperX=E.clone().sub(S).normalize(),upperY=new THREE.Vector3().crossVectors(Z,upperX).normalize();
    const lowerX=W.clone().sub(E).normalize(),lowerY=new THREE.Vector3().crossVectors(Z,lowerX).normalize();
    // Bent, the elbow stands out from both segments.
    for(const {upper,lower,share} of leg.jointSkin){
      const p=limbPoint.copy(S).addScaledVector(upperX,upper.x).addScaledVector(upperY,upper.y).addScaledVector(Z,upper.z).multiplyScalar(share)
        .add(tmpV.copy(E).addScaledVector(lowerX,lower.x).addScaledVector(lowerY,lower.y).addScaledVector(Z,lower.z).multiplyScalar(1-share));if(open(p,.0015))continue;const q=limbOut.copy(p);
      this.collision.projectPoint(p,q,.0015,limbNormal.set(0,0,0));depth=Math.max(depth,p.distanceTo(q));
      if(depth>limit)return depth;
    }
    for(let part=0;part<2;part++){
      const origin=part?E:S,X=part?lowerX:upperX,Y=part?lowerY:upperY;
      for(const local of leg.limbSkin[part]){
        const p=limbPoint.copy(origin).addScaledVector(X,local.x).addScaledVector(Y,local.y).addScaledVector(Z,local.z);if(open(p,.0015))continue;const q=limbOut.copy(p);
        this.collision.projectPoint(p,q,.0015,limbNormal.set(0,0,0));depth=Math.max(depth,p.distanceTo(q));
        if(depth>limit)return depth;
      }
    }
    return depth;
  }

  private transferPose(leg:Leg,phase:number){
    const S=this.shoulder(leg),normal=leg.fromNormal.clone().lerp(leg.toNormal,smooth(phase)).normalize();
    return this.transferPoseFor(leg,this.footPosition(leg,phase),normal,S);
  }

  private transferPoseFor(leg:Leg,foot:THREE.Vector3,normal:THREE.Vector3,S:THREE.Vector3){
    const W=foot.clone().addScaledVector(normal,(.12+leg.wristAbove)*K);
    const delta=W.clone().sub(S),a=leg.data.upperLength*K,b=leg.data.lowerLength*K;
    const distance=delta.length();
    if(distance>0)W.copy(S).addScaledVector(delta.divideScalar(distance),clamp(distance,Math.abs(a-b)+.0001,(a+b)*.999));
    const direction=W.clone().sub(S).normalize(),plane=leg.bendDirection.clone();
    if(leg.wristDirection.lengthSq()>.5)plane.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(leg.wristDirection,direction));
    plane.addScaledVector(direction,-plane.dot(direction)).normalize();
    this.boundLimbPlane(leg,direction,plane);
    return {S,W,direction,plane,distance};
  }

  private forearmReference(leg:Leg,direction:THREE.Vector3){
    // The elbow bends back. Using the nearly sideways bind upper arm as the
    // reference becomes singular when a wrist extends outward, causing a flip.
    const p=new THREE.Vector3(-1,-.15,0).transformDirection(this.spineFrame[2]);
    p.addScaledVector(direction,-p.dot(direction));
    // At a straight-arm singularity, retain the transported frame; a tiny
    // projected pole must not flip the forearm by half a revolution.
    const strength=p.length();
    return strength>.12?{axis:p.divideScalar(strength),strength}:null;
  }

  private boundLimbPlane(leg:Leg,direction:THREE.Vector3,plane:THREE.Vector3){
    if(!leg.front)return plane;
    const reference=this.forearmReference(leg,direction);
    if(!reference)return plane;
    const angle=Math.atan2(direction.dot(new THREE.Vector3().crossVectors(reference.axis,plane)),reference.axis.dot(plane));
    // The projected anatomical pole disappears when the wrist points along
    // the upper arm, then reappears on the opposite side. Enforcing its angle
    // instantly can flip an otherwise supported elbow through the rock.
    // Transport the existing plane through that singularity. Fade in the
    // angular bound as the projection becomes reliable, instead of switching
    // from no bound to a 160-degree range at a single threshold.
    const range=THREE.MathUtils.lerp(Math.PI,1.4,smooth(clamp((reference.strength-.12)/.28,0,1)));
    const correction=clamp(clamp(angle,-range,range)-angle,-8*this.poseDt,8*this.poseDt);
    return plane.applyAxisAngle(direction,correction);
  }

  private clearLimbPlane(leg: Leg, S: THREE.Vector3, W: THREE.Vector3, plane: THREE.Vector3,maximumTurn=3*this.poseDt) {
    const direction = W.clone().sub(S), dist = direction.length(); direction.normalize();
    const unbounded=plane.clone();
    this.boundLimbPlane(leg,direction,plane);
    if(!this.collision)return plane;
    if(plane.distanceToSquared(unbounded)>1e-12&&this.limbObstruction(leg,S,W,plane)>
      Math.max(LIMB_CONTACT_MARGIN,this.limbObstruction(leg,S,W,unbounded))+.00002)plane.copy(unbounded);
    const a = leg.data.upperLength * K, b = leg.data.lowerLength * K;
    const x = (a*a-b*b+dist*dist)/(2*Math.max(dist,.0001)), y = Math.sqrt(Math.max(0,a*a-x*x));
    const knee = (p:THREE.Vector3)=>S.clone().addScaledVector(direction,x).addScaledVector(p,y);
    const penetration = (p:THREE.Vector3,limit=Infinity)=>this.limbObstruction(leg,S,W,p,limit);
    let score=penetration(plane);
    if(leg.bendDirection.lengthSq()>.5 && leg.wristDirection.lengthSq()>.5){
      const previous=leg.bendDirection.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(leg.wristDirection,direction));
      previous.addScaledVector(direction,-previous.dot(direction)).normalize();
      const depth=penetration(previous,score-.00005);
      if(depth<score-.00005){plane.copy(previous);score=depth;}
    }
    let best=plane.clone(), angle=0;
    if(score<.0005) return plane;
    for(const turn of [.2,-.2,.45,-.45,.75,-.75,1.05,-1.05,1.4,-1.4]) {
      const p=this.boundLimbPlane(leg,direction,plane.clone().applyAxisAngle(direction,turn)),E=knee(p),upper=E.clone().sub(S);
      if(upper.dot(this.bodyRight)*leg.side<.001 || (leg.front&&upper.dot(this.bodyUp)>.011))continue;
      const s=penetration(p,score-Math.abs(turn)*.0003)+Math.abs(turn)*.0003;
      if(s<score){score=s;best=p;angle=turn;}
    }
    // Contact can change the elbow plane, but cannot snap it around the wrist axis.
    if(angle){
      // The anatomical bound may change the tested candidate's angle. Move
      // toward that actual clear candidate, not its pre-bound search angle;
      // applying the bound again could turn the elbow into the obstacle.
      const actual=Math.atan2(direction.dot(new THREE.Vector3().crossVectors(plane,best)),plane.dot(best));
      const next=plane.clone().applyAxisAngle(direction,clamp(actual,-maximumTurn,maximumTurn));
      return penetration(next)<=penetration(plane)+.00002 ? next : plane;
    }
    return best;
  }

  /** A forepaw that stirs the water carries no weight. */
  private paddling(leg: Leg) {return leg.front && leg.side === this.inputs.paddleSide && (this.inputs.paddle ?? 0) > .01;}

  private solveLeg(leg: Leg) {
    const I = this.inputs;
    const model = this.model;
    const d = leg.data;
    const girdle = leg.front ? 2 : 5; // chest or pelvis
    const gIdx = this.spineIdx[girdle];
    // Shoulder/hip rides on its girdle bone.
    const g = this.boneWorld[gIdx];
    const gOrigin = model.data.bones[gIdx].origin;
    const S = new THREE.Vector3(d.root[0] - gOrigin[0], d.root[1] - gOrigin[1], d.root[2] - gOrigin[2]);
    S.applyMatrix4(g);
    // Foot: planted or swinging.
    const foot = this.footPosition(leg);
    let yaw: number;
    const normal = (leg.swing ? leg.fromNormal : leg.normal).clone();
    const dig = this.dig?.leg === leg ? this.dig : null;
    if (dig) {
      yaw = dig.heading + dig.side * dig.now[D.Yaw];
      normal.copy(dig.normal);
    } else if (leg.swing) {
      const phase = clamp(leg.swingT, 0, 1);
      yaw = leg.fromYaw + wrapAngle(leg.toYaw - leg.fromYaw) * smooth(phase);
      normal.lerp(leg.toNormal, smooth(phase)).normalize();
    } else {
      yaw = leg.plantedYaw;
    }
    let stirred = 0;
    // Paddling: forward just under the surface, down, and slowly back along the flank.
    if (this.paddling(leg)) {
      const w = I.paddle!, c = this.time * Math.PI * 2 * .62;
      stirred = w * .6;
      foot.addScaledVector(this.bodyUp, w * (.62 + .30 * Math.sin(c)) * K);
      foot.addScaledVector(this.bodyFwd, w * .85 * Math.cos(c) * K);
      foot.addScaledVector(this.bodyRight, w * leg.side * (.15 - .25 * Math.sin(c)) * K);
    }
    // Hand frame: forward along the foot's yaw (plus its bind splay), up along the ground normal.
    const splay = Math.atan2(-d.forward[2], d.forward[0]);
    const fYaw = yaw + splay;

    const wantedForward = new THREE.Vector3(Math.cos(fYaw), 0, -Math.sin(fYaw));
    wantedForward.addScaledVector(normal, -wantedForward.dot(normal));
    const handConfidence = smooth(clamp(wantedForward.length() / .3, 0, 1));
    const fwd = leg.handForward.clone();
    if (leg.handNormal.lengthSq() > .5) fwd.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(leg.handNormal, normal));
    fwd.addScaledVector(normal, -fwd.dot(normal));
    if (fwd.lengthSq() < 1e-10) fwd.copy(wantedForward);
    if (fwd.lengthSq() < 1e-10) fwd.copy(this.bodyFwd).addScaledVector(normal, -this.bodyFwd.dot(normal));
    if (fwd.lengthSq() < 1e-10) fwd.crossVectors(this.bodyRight, normal);
    if (fwd.lengthSq() < 1e-10) fwd.crossVectors(UP, normal);
    fwd.normalize();
    if (wantedForward.lengthSq() > 1e-10) {
      wantedForward.normalize();
      const angle = Math.atan2(normal.dot(new THREE.Vector3().crossVectors(fwd, wantedForward)), fwd.dot(wantedForward));
      fwd.applyAxisAngle(normal, angle * handConfidence);
    }
    leg.handForward.copy(fwd); leg.handNormal.copy(normal);
    let handRot = frameMatrix(fwd, normal, new THREE.Matrix4()).clone();
    // Heel peel: rotate the hand about the toe line (lifts the wrist end).
    const peelAngle = leg.heel * (leg.front ? 0.45 : 0.6) + stirred * 0.5;
    const toeLine = new THREE.Vector3(d.palm[0] - d.wrist[0], 0, d.palm[2] - d.wrist[2]).length() * K * 2.2;
    const side = new THREE.Vector3().setFromMatrixColumn(handRot, 2);
    const pivot = foot.clone().addScaledVector(fwd, toeLine);
    // The heel is behind the toe pivot: a negative rotation raises it.
    const rq = tmpQ.setFromAxisAngle(side, -peelAngle);
    const handPos = foot.clone().sub(pivot).applyQuaternion(rq).add(pivot);
    handRot = new THREE.Matrix4().makeRotationFromQuaternion(rq).multiply(handRot);
    // The hand bind origin sits slightly above the sole.
    handPos.addScaledVector(normal, 0.12 * K);
    // Absolute hand axes (fwd, up, side), matching how the bind frame was built.
    this.setBone(d.bones.hand, handPos, handRot);
    // Wrist target sits above the hand origin.
    const up = new THREE.Vector3().setFromMatrixColumn(handRot, 1);
    const W = handPos.clone().addScaledVector(up, leg.wristAbove * K);
    // Roll the unloaded palm about the anatomical wrist, so the elbow and
    // shoulder keep their solved lengths. Flex early, extend before landing.
    if (leg.swing && !leg.returning && !leg.settling && leg.swingPitch) {
      const phase = leg.swingT;
      const envelope = Math.sin(Math.PI * phase) ** 2;
      const pitch = -leg.swingPitch * envelope * Math.sin(2 * Math.PI * phase);
      handRot.multiply(new THREE.Matrix4().makeRotationZ(pitch));
      handPos.copy(W).addScaledVector(up.setFromMatrixColumn(handRot, 1), -leg.wristAbove * K);
      this.setBone(d.bones.hand, handPos, handRot);
    }
    if (dig) {
      handRot.multiply(new THREE.Matrix4().makeRotationZ(dig.now[D.Pitch]));
      handPos.copy(W).addScaledVector(up.setFromMatrixColumn(handRot, 1), -leg.wristAbove * K);
      this.setBone(d.bones.hand, handPos, handRot);
    }
    // Two-bone IK with an outward, raised elbow/knee.
    const a = d.upperLength * K, b = d.lowerLength * K;
    const toW = W.clone().sub(S);
    let dist = toW.length();
    const maxR = (a + b) * 0.999, minR = Math.abs(a - b) + 1e-4;
    if ((leg.swing || stirred > 0) && (dist > maxR || dist < minR)) {
      // Out of reach: the whole foot follows the wrist rather than stretching the skin.
      const clamped = S.clone().addScaledVector(toW.lengthSq() > 1e-12 ? toW.clone().normalize() : this.bodyUp.clone().negate(), clamp(dist, minR, maxR));
      handPos.add(clamped.clone().sub(W));
      W.copy(clamped);
      dist = S.distanceTo(W);
      this.setBone(d.bones.hand, handPos, handRot);
    }
    dist = clamp(dist, minR, maxR);
    const dir = W.clone().sub(S).normalize();
    // (the elbow out and back, the knee out and forward, both held up near the level of the shoulder and hip)
    // The preferred forearm plane and its angular bound use the same
    // posterior reference. A separate sideways bind pole fights that bound
    // at wide stances, winding the elbow up between supported steps.
    const toPole = leg.front
      ? new THREE.Vector3(-1,-.15,0).transformDirection(g)
      : this.bodyRight.clone().multiplyScalar(leg.side * .045).addScaledVector(this.bodyUp, .045).addScaledVector(this.bodyFwd, .022);
    // A digging arm works with the elbow up and out over the paw. Trailing low
    // behind it, as in a stride, it would plough the sand itself.
    if (dig && leg.front) {
      const raised = smooth(clamp(dig.age / .2, 0, 1)) * (dig.landing ? 1 - smooth(clamp(dig.t / dig.length, 0, 1)) : 1);
      toPole.lerp(new THREE.Vector3(-.7, .75, leg.side * .45).transformDirection(g), raised).normalize();
    }
    // Folded, the elbow of a walking arm is carried up and out: straight back
    // from a paw set down ahead of it, it would dip into the sand.
    if (leg.front && !dig && this.moving && this.clearGround) toPole.lerp(new THREE.Vector3(-.7, .6, leg.side * .6).transformDirection(g), smooth(clamp((.80 - dist / leg.reach) / .25, 0, 1))).normalize();
    const poleLength = toPole.length();
    const preferred = toPole.addScaledVector(dir, -toPole.dot(dir));
    const confidence = smooth(clamp((preferred.length() / poleLength - .04) / .28, 0, 1));
    const perp = leg.bendDirection.clone();
    if (leg.wristDirection.lengthSq() > .5) perp.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(leg.wristDirection, dir));
    perp.addScaledVector(dir, -perp.dot(dir));
    if (perp.lengthSq() < 1e-10) {
      perp.copy(preferred);
      if (perp.lengthSq() < 1e-10) perp.copy(this.bodyRight).multiplyScalar(leg.side).addScaledVector(dir, -this.bodyRight.dot(dir) * leg.side);
    }
    perp.normalize();
    const transported=perp.clone();
    const transportedDepth=this.collision?this.limbObstruction(leg,S,W,transported):0;
    // A committed transfer was checked with this transported bend plane.
    // Pulling it toward a cosmetic preferred pole again during flight can
    // rotate the elbow into the riser after the path has passed its checks.
    // Contact clearance may still rotate the plane continuously; the resting
    // preference resumes once the paw has a real support again.
    // (Digging repeats one loop: without that pull each round would wind the
    // transported elbow a little further.)
    // (Over open sand there is no riser to meet, and the elbow swings up as it likes.)
    const loose = this.freeSwing(leg);
    if ((!leg.swing || dig || loose) && !leg.avoiding && preferred.lengthSq() > 1e-10) {
      preferred.normalize();
      const angle = Math.atan2(dir.dot(new THREE.Vector3().crossVectors(perp, preferred)), perp.dot(preferred));
      const rate=dig?(leg.front?9:5)*this.poseDt:leg.front?(loose?9:4)*this.poseDt:loose?9*this.poseDt:Infinity;
      const proposed=perp.clone().applyAxisAngle(dir, clamp(angle * confidence * (1 - Math.exp(-14 * this.poseDt)),-rate,rate));
      if(!this.collision||this.limbObstruction(leg,S,W,proposed)<=Math.max(LIMB_CONTACT_MARGIN,transportedDepth)+1e-7)perp.copy(proposed);
    }
    perp.copy(this.clearLimbPlane(leg, S, W, perp));
    // A preferred resting elbow pose must not undo the support solver's
    // clearance. Keep the transported plane if that cosmetic rotation would
    // sink the forearm into sand/stone faster than contact can rotate it out.
    if(this.collision&&this.limbObstruction(leg,S,W,perp)>
      Math.max(LIMB_CONTACT_MARGIN,transportedDepth)+1e-7)perp.copy(transported);
    leg.bendDirection.copy(perp); leg.wristDirection.copy(dir);
    const x = (a * a - b * b + dist * dist) / (2 * dist);
    const y = Math.sqrt(Math.max(0, a * a - x * x));
    const E = S.clone().addScaledVector(dir, x).addScaledVector(perp, y);
    // Bone frames: x along the segment, z = limb plane normal (as in the bind).
    const plane = new THREE.Vector3().crossVectors(perp, dir).normalize();
    this.setBone(d.bones.upper, S, limbFrame(S, E, plane));
    this.setBone(d.bones.lower, E, limbFrame(E, W, plane));
    // Digits follow the hand; toes stay flat while the heel peels, curl a little in swing.
    const hw = this.boneWorld[d.bones.hand];
    // The habitat is static. A planted hand's toe contacts do not change when
    // the shoulder moves; retain that solved grip until the hand actually moves.
    const sameGrip=!leg.swing && stirred===0 && leg.digitHand!==null
      && hw.elements.every((v,i)=>Math.abs(v-leg.digitHand!.elements[i])<1e-12);
    if(sameGrip)return;
    if(!leg.swing && stirred===0)(leg.digitHand??=new THREE.Matrix4()).copy(hw);
    else leg.digitHand=null;
    // Digging claws go into the sand by this much instead of lying on it.
    const sink = dig && !HABIT[dig.kind] ? Math.max(0, -dig.now[D.Height]) : 0;
    const held = !!dig && !!HABIT[dig.kind];
    d.bones.digits.forEach((bi, i) => {
      const rel = leg.digitRel[i];
      const base = hw.clone().multiply(rel);
      const tip = new THREE.Vector3(...d.digits[i].tip as [number,number,number]).applyMatrix4(model.bind[bi].clone().invert());
      let curl = dig ? dig.now[D.Curl] : leg.swing ? -.25 * Math.sin(Math.PI*leg.swingT) : 0;
      // Each toe meets the local surface separately on rounded wood and broken
      // stone. A single palm normal cannot describe all five long, splayed toes.
      for(let pass=0;pass<2;pass++) {
        const m=base.clone().multiply(new THREE.Matrix4().makeRotationZ(curl));
        let correction=0;
        for(const t of [.4,.7,1]) {
          const point=tip.clone().multiplyScalar(t).applyMatrix4(m);
          const support=this.footholds.support(point.x,point.z,point.y+.018);
          const far=Math.max(.003,tip.length()*K*t),short=support.y+.0006-sink-point.y;
          if(!held){correction=Math.max(correction,Math.atan2(short,far));continue;}
          // Held up, the foot may be turned over: then its toes clear the ground by bending the other way.
          if(short<=0)continue;
          const joint=new THREE.Vector3().setFromMatrixPosition(m),bend=new THREE.Vector3().setFromMatrixColumn(m,2).normalize().cross(point.clone().sub(joint)).y/far;
          const turn=(bend<0?-1:1)*Math.atan2(short,far*Math.max(.35,Math.abs(bend)));
          if(Math.abs(turn)>Math.abs(correction))correction=turn;
        }
        curl=clamp(curl+correction,held?-1.4:-.3,1.0);
      }
      const rotation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),curl);
      const m = base.clone().multiply(new THREE.Matrix4().makeRotationFromQuaternion(rotation));
      if(this.collision){
        const inverse=base.clone().invert();
        // Curl is enough for a rounded top, but a cave wall also needs a small
        // sideways toe flex. Keep the toe base and its length fixed.
        for(let pass=0;pass<3;pass++){
          let deepest=0,target:THREE.Vector3|null=null;
          for(const t of [.5,.75,1]){
            const p=tip.clone().multiplyScalar(t).applyMatrix4(m);p.y+=sink;const q=p.clone();
            this.collision.projectPoint(p,q,.0012,new THREE.Vector3());
            const depth=p.distanceTo(q);
            if(depth>deepest+.0001){deepest=depth;q.y-=sink;target=q.applyMatrix4(inverse).normalize();}
          }
          if(!target || deepest<.0002)break;
          const wanted=new THREE.Quaternion().setFromUnitVectors(tip.clone().normalize(),target);
          if(wanted.angleTo(new THREE.Quaternion())>1.25)break;
          rotation.rotateTowards(wanted,.35);
          m.copy(base).multiply(new THREE.Matrix4().makeRotationFromQuaternion(rotation));
        }
      }
      model.bones[bi].matrix.copy(m);
      this.boneWorld[bi].copy(m);
    });
  }
}
