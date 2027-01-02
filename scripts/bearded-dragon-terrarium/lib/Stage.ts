import type * as THREE from 'three';
import type {Feature, Tools} from './Tools';
import type {LizardBrain} from './LizardBrain';
import type {Insects} from './Insects';
import type {Rolling} from './Rolling';

/** One of the big things a visitor can put into the case for a while: a bath, two hands, a mirror. */
export interface Big {
  /** What it is called in a sentence: 'the bath', or in the plural 'your hands'. */
  readonly called: string;
  readonly many?: boolean;
  /** What follows once the case is free, if it is not that it comes in: 'the furniture can be moved'. */
  readonly comes?: string;
  /** Out of the case in less than a second, whatever the dragon does. */
  readonly quick?: boolean;
  /** Anything of it is still there: to be seen, to be stood on, or on the walking map. */
  readonly inside: boolean;
  /** What takes time and can be done while it waits for its turn. */
  begin?(): void;
  /** Brings it in, now that the case is free; false if there is no room for it just now. */
  enter(): boolean;
  /** Asks it to go. It goes as soon as the dragon is clear of it, and sees to it that this is soon. */
  dismiss(): void;
  /** Chosen again while it is still in: it stays, if it can. */
  stay?(): boolean;
  /** It is not to come in after all. */
  refused?(): void;
  /** Where the dragon must not be if it is to have room: is this point there? */
  wants(x: number, z: number): boolean;
}

/** So long (s) it looks for room, and so long it waits for another to go; then the visitor may ask again. */
const ROOM = 16, LONG = 75;
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);

/**
 * There is room for one big thing at a time. Whoever wants to bring another asks
 * here: the one that is in is sent away, and only when nothing of it is left in
 * the case does the new one come in. One can wait; a later choice takes its place.
 */
export class Stage implements Feature {
  private inn: Big | null = null;
  /** Chosen, and waiting for its turn. */
  next: Big | null = null;
  private waited = 0;
  private vain = 0;
  private again = 0;
  /** While this is set nothing new comes in: until when, in the words of a sentence. */
  hold: string | null = null;

  constructor(private app: {brain: LizardBrain; say(text: string): void; tools?: Pick<Tools, 'refresh'>}) {}

  /** The one that is in the case, until the last of it is gone. */
  get owner(): Big | null {return this.inn?.inside ? this.inn : null;}

  /** `big` is to come in, now or as soon as the other one is out. */
  ask(big: Big) {
    if (this.next === big) return;
    if (this.hold) {big.refused?.(); this.app.say(`${upper(big.called)} ${big.many ? 'stay' : 'stays'} out ${this.hold}.`); this.app.tools?.refresh(); return;}
    const other = this.next; this.next = null; if (other) other.refused?.();
    if (this.owner === big && big.stay?.()) {this.app.say(`${upper(big.called)} ${big.many ? 'stay' : 'stays'} in.`); this.app.tools?.refresh(); return;}
    this.next = big; this.waited = this.vain = this.again = 0;
    const {owner} = this; if (owner && owner !== big) owner.dismiss();
    if (this.owner) {
      const it = this.owner; big.begin?.();
      if (!it.quick) this.app.say(it === big ? `${upper(big.called)} ${big.many ? 'are' : 'is'} on the way out, and then ${big.many ? 'come' : 'comes'} back in.`
        : `${upper(it.called)} ${it.many ? 'go' : 'goes'} out first, then ${big.comes ?? `${big.called} ${big.many ? 'come' : 'comes'} in`}.`);
    } else this.before(0);
    this.app.tools?.refresh();
  }

  /** Chosen again while it waits, it stays out. */
  cancel(big: Big) {
    if (this.next !== big) return false;
    this.next = null; this.app.say(`${upper(big.called)} ${big.many ? 'stay' : 'stays'} out.`); this.app.tools?.refresh(); return true;
  }

  before(dt: number) {
    const {next: big, app} = this;
    if (!big) return;
    if (this.owner) {
      if ((this.waited += dt) > LONG) this.refuse('The dragon takes its time. Try again in a moment.');
      return;
    }
    if (this.vain && (this.vain += dt) > ROOM) {this.refuse(`There is no room for ${big.called} just now. Try again in a moment.`); return;}
    if ((this.again -= dt) > 0) return;
    this.next = null; this.inn = big;
    if (big.enter()) {this.vain = 0; app.tools?.refresh(); return;}
    this.inn = null; this.next = big; this.again = .5;
    const was = this.vain; this.vain = Math.max(was, 1e-3);
    // (Who has waited for another thing already knows that it takes a moment.)
    const tell = this.waited ? 5 : 1e-3;
    if (was < tell && this.vain >= tell) app.say(`The dragon is in the way. ${upper(big.called)} ${big.many ? 'come' : 'comes'} in when it has moved on.`);
    // It does not care for things that hang over it, and walks on.
    if ((this.waited || this.vain > 1.6) && app.brain.act !== 'sleep') walkClear(app.brain, (x, z) => big.wants(x, z), 'Making room');
  }

  private refuse(text: string) {const big = this.next!; this.next = null; big.refused?.(); this.app.say(text); this.app.tools?.refresh();}
}

/** How far behind its middle the tip of its tail is (m), stretched out. */
const TAIL = .37;

/**
 * Sends the dragon on to where it is clear of a place, tail and all; false if it
 * cannot set out just now, or knows no way. `over`: is this point in that place?
 */
export function walkClear(brain: LizardBrain, over: (x: number, z: number) => boolean, status: string, pace = .15) {
  const {rig, nav, surface} = brain, mode: string = brain['mode'], I = rig.inputs;
  // (On its way to the thing itself it may turn off at any step; up on the climbing stone it comes down first.)
  if (!(mode === 'travel' && brain['after'] === 'water' && rig.canRedirect) && !['idle', 'bask', 'sleep', 'shelter', 'water', 'hand'].includes(mode)) return false;
  if (rig.needsRecovery || rig.motion.transferring || rig.traversing && !rig.canRedirect && surface.heightAt(I.x, I.z) > .14) return false;
  const spots: [number, number, number][] = [];
  for (let x = -.90; x < .90; x += .06) for (let z = -.52; z < .56; z += .06) {
    if (!nav.reachable(x, z) || over(x, z) || nav.isWet(x, z) || surface.heightAt(x, z) > .10 || surface.roofed(x, z)) continue;
    const far = Math.hypot(x - I.x, z - I.z), turn = Math.atan2(-(z - I.z), x - I.x) - I.heading;
    if (far > .08) spots.push([x, z, far + .10 * Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) + .01 * Math.min(8, nav.costAt(x, z))]);
  }
  spots.sort((a, b) => a[2] - b[2]);
  /** Drawn along its way behind it, its tail lies clear by then. */
  const trails = (way: readonly (readonly [number, number])[], tail: number) => {
    for (let i = way.length - 1, left = tail; i > 0 && left > 0; i--) {
      const [bx, bz] = way[i], [ax, az] = way[i - 1], l = Math.hypot(bx - ax, bz - az);
      for (let d = 0; d < Math.min(l, left); d += .02) if (over(bx + (ax - bx) * d / l, bz + (az - bz) * d / l)) return false;
      left -= l;
      if (i === 1 && left > 0) for (let d = 0; d < left; d += .02) if (over(ax - Math.cos(I.heading) * d, az + Math.sin(I.heading) * d)) return false;
    }
    return true;
  };
  for (const tail of [TAIL, .24, .12]) {
    let tried = 0;
    for (const [x, z] of spots) {
      if (!trails([[I.x, I.z], [x, z]], tail)) continue;
      if (++tried > 5) break;
      const way = nav.path(I.x, I.z, x, z);
      if (!way || !trails(way, tail) || !brain.goTo(x, z, brain.night ? 'sleep' : 'idle', pace)) continue;
      brain['faceHeading'] = null; brain['hurry'] = true; brain.status = status; return true;
    }
  }
  return false;
}

/**
 * Small things where something is to be set down: what has legs is frightened
 * off, what is round is rolled aside. True while anything still lies there.
 * `covers`: does it cover this point, or come nearer to it than `by`? `below`:
 * how high it hangs just now; what is above that is not under it.
 */
export function clearAway(insects: Pick<Insects, 'crickets'> & Partial<Pick<Insects, 'others'>>, middle: {x: number; z: number}, covers: (x: number, z: number, by: number) => boolean, below: number, dt: number) {
  let any = false;
  for (const c of [...insects.crickets, ...insects.others ?? []]) {
    if (c.caught || c.eaten) continue;
    // (Round things have a body that rolls; a long one is a row of places.)
    const parts = (c as {body?: unknown}).body, body = parts && 'vel' in (parts as object) ? parts as Rolling : null, p: THREE.Vector3 = body?.at ?? c.pos;
    if (p.y > below || !covers(p.x, p.z, body ? body.r + .004 : c.kind === 'hornworm' ? .03 : .012)) continue;
    any = true;
    if (!body || !dt) continue;
    const dx = p.x - middle.x, dz = p.z - middle.z || 1e-3, l = Math.hypot(dx, dz), out = (body.vel.x * dx + body.vel.z * dz) / l;
    body.still = 0; if (out < .26) {const push = Math.min(.26 - out, 1.6 * dt); body.vel.x += dx / l * push; body.vel.z += dz / l * push;}
  }
  return any;
}

/** Done, or not worth waiting for any longer. (Shaders are never ready if the graphics card is lost meanwhile.) */
export const within = (work: Promise<unknown> | undefined, seconds: number) => new Promise<void>(go => {
  const late = setTimeout(go, seconds * 1000), done = () => {clearTimeout(late); go();};
  Promise.resolve(work).then(done, done);
});
