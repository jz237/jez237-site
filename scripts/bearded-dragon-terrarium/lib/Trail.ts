import {LIZARD_SCALE as K, type LizardModel} from './LizardModel';
import type {Nav} from './Nav';
import type {SandTracks} from './SandTracks';
import type {Treads} from './Treads';

export interface Stand {x: number; z: number; heading: number}
type Point = {x: number; z: number};

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** How finely a walk is followed (s): some twelve times a stride. */
const TICK = .04;
/** The gait on sand as `LizardRig` walks it: when in a stride each paw comes down, and how much of it then stands. */
const TOUCH: Record<string, number> = {'front-1': 0, 'hind1': .02, 'front1': .5, 'hind-1': .52}, DUTY = {front: .70, hind: .80};
/** Sculpt x of the body's middle and of the hips, from which the tail hangs; feet under a level body stand this share of their width apart. */
const ROOT = 4.1, HIPS = .9, STANCE = .85;
/** The tail's tip swings about this far (m) to either side at a walk of .15 m/s, once a stride (measured over 118 strides: 5 to 22 mm). */
const SWING = .0155;

/**
 * Lays the marks of a walk without walking it: the body goes along a route as
 * the brain steers it, with its pauses; each paw comes down where the gait would
 * put it, ahead by half the way its stance lasts; and the tail is drawn behind.
 * Shapes, depths and the order of things are those of the live tracks (Treads).
 * Every mark is handed to `later`, to be made in that order when there is time.
 */
export class Trail {
  private legs: {front: boolean; side: number; ahead: number; aside: number; splay: number; touch: number}[];
  private tail: number[];
  private hips = (ROOT - HIPS) * K;

  constructor(model: LizardModel, private treads: Pick<Treads, 'imprint' | 'lain'>, private tracks: Pick<SandTracks, 'print' | 'drag'>, private nav: Pick<Nav, 'path'>,
    private level: (x: number, z: number) => boolean, private random: () => number, private later: (mark: () => void) => void) {
    const {data} = model;
    this.legs = data.limbs.map(l => ({front: l.kind === 'front', side: l.side, ahead: (l.palm[0] - ROOT) * K, aside: l.palm[2] * K * STANCE,
      splay: Math.atan2(-l.forward[2], l.forward[0]), touch: TOUCH[`${l.kind}${l.side}`]}));
    const xs = [HIPS, ...Array.from({length: 10}, (_, i) => data.bones[model.bone(`tail${i + 1}`)].origin[0]), data.profile[0][0]];
    this.tail = xs.slice(1).map((x, i) => Math.abs(xs[i] - x) * K);
  }

  private paw(i: number, at: Stand, speed: number, way: number, ahead = this.legs[i].ahead) {
    const l = this.legs[i], c = Math.cos(at.heading), s = Math.sin(at.heading);
    this.tracks.print(this.treads.imprint(i, at.x + c * ahead + s * l.aside, at.z - s * ahead + c * l.aside, at.heading + l.splay, speed, way));
  }

  /** Where it has rested: the four paws and the belly's hollow. */
  rest(at: Stand) {
    at = {...at};
    this.legs.forEach((l, i) => this.later(() => this.paw(i, at, 0, at.heading, l.front ? l.ahead : l.ahead + .014)));
    this.later(() => this.treads.lain(at.x, at.z, at.heading));
  }

  /** The joints of a tail lying straight behind it. */
  straight(at: Stand): Point[] {
    let far = this.hips; const c = Math.cos(at.heading), s = Math.sin(at.heading);
    return this.tail.map(l => {far += l; return {x: at.x - c * far, z: at.z + s * far};});
  }

  /**
   * A walk from one place to the next. `stays`: it is standing at the end of it
   * now, so the last print of each paw is still under that paw. `backs`: so far
   * (m) it goes back at the end, once it faces the right way. Returns where it
   * came to a stop, how its tail lies, and the way it went; null if there is none.
   */
  walk(from: Stand, to: Stand, stays = false, backs = 0): {end: Stand; tail: Point[]; way: Stand[]; steps: number} | null {
    const route = this.nav.path(from.x, from.z, to.x, to.z), {random} = this;
    if (!route || route.length < 2) return null;
    const at = {x: from.x, z: from.z, heading: from.heading}, way: Stand[] = [{...at}], tail = this.straight(at), marks: (() => void)[] = [], last: number[] = [];
    // Some walks it makes with its tail held up, and those leave no groove.
    const cruise = .16 * (.85 + .3 * random()), groove = random() > .28;
    const lengths = route.map((p, i) => i ? Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1]) : 0);
    let leg = 1, speed = 0, turn = 0, phase = 0, steps = 0, pause = 0, bout = .12 + random() * .3, back = 0, swing = 0, beside = 0, still = 0;
    let tip: Point | null = null;
    // Too sharp a turn to the way out, and it first backs off a little.
    const out = this.along(route, 1, at, .1).at, first = Math.abs(wrap(Math.atan2(-(out.z - at.z), out.x - at.x) - at.heading));
    if (first > 1.7) back = .07;
    let arrived = false;
    for (let t = 0; t < 90 && still < .3; t += TICK) {
      let goal = 0, spin = 0;
      const ahead = this.along(route, leg, at, .062), left = Math.hypot(route[leg][0] - at.x, route[leg][1] - at.z) + lengths.slice(leg + 1).reduce((a, b) => a + b, 0);
      if (back > 0) {goal = -.05; back -= .05 * TICK;}
      else if (pause > 0) pause -= TICK;
      else if (!arrived) {
        const off = wrap(Math.atan2(-(ahead.at.z - at.z), ahead.at.x - at.x) - at.heading);
        leg = ahead.leg;
        goal = Math.abs(off) > 1.25 ? 0 : cruise * Math.cos(off) ** 2 * clamp(left / .05, .4, 1); spin = clamp(off * 3.3, -1.15, 1.15);
        bout -= speed * TICK;
        if (bout <= 0 && left > .08) {bout = .12 + random() * .3; pause = random() < .25 ? 1.2 + random() * 2.5 : .25 + random() * .7;}
        arrived = left < .012 || left < .03 && Math.abs(off) > 1;
      } else {
        const off = wrap(to.heading - at.heading);
        spin = Math.abs(off) < .06 ? 0 : clamp(off * 3.2, -1.25, 1.25);
        if (!spin && backs > 0) back = backs; else if (!spin) still += TICK;
        if (back) backs = 0;
      }
      speed += clamp((goal - speed) * (1 - Math.exp(-TICK / .07)), -1.35 * TICK, 1.35 * TICK); turn += (spin - turn) * (1 - Math.exp(-TICK / .08));
      at.heading = wrap(at.heading + turn * TICK); at.x += Math.cos(at.heading) * speed * TICK; at.z -= Math.sin(at.heading) * speed * TICK;
      way.push({...at});
      const pace = Math.abs(speed) + Math.min(3, Math.abs(turn)) * .11, going = pace > .012, hz = pace / (.058 + .17 * pace) * 1.03;
      if (going) {
        const was = phase; phase += hz * TICK;
        this.legs.forEach((l, i) => {
          if (Math.floor(phase - l.touch) === Math.floor(was - l.touch)) return;
          // It reaches so far forward that the body is over it in the middle of its stance.
          const T = (l.front ? DUTY.front : DUTY.hind) / 2 / hz, mid = at.heading + turn * T / 2, v = speed;
          const then = {x: at.x + Math.cos(mid) * v * T, z: at.z - Math.sin(mid) * v * T, heading: at.heading + clamp(turn * T, -.42, .42)}, course = at.heading + (v < 0 ? Math.PI : 0);
          if (!this.level(then.x, then.z)) return;
          last[i] = marks.length; steps++; marks.push(() => this.paw(i, then, Math.abs(v), course));
        });
      }
      // The tail follows the hips joint by joint, and its thin end swings from side to side with them.
      let a = {x: at.x - Math.cos(at.heading) * this.hips, z: at.z + Math.sin(at.heading) * this.hips};
      tail.forEach((p, i) => {
        const l = this.tail[i], dx = i ? p.x - a.x : -Math.cos(at.heading), dz = i ? p.z - a.z : Math.sin(at.heading), d = Math.hypot(dx, dz) || 1;
        p.x = a.x + dx / d * l; p.z = a.z + dz / d * l; a = p;
      });
      // (It crosses over steeply and lingers at the ends: its line meanders more roundly than a sine.)
      if (going) swing += (SWING * clamp(speed / .15, 0, 1.3) - swing) * (1 - Math.exp(-TICK * 5));
      const [o, p] = tail.slice(-2), d = Math.hypot(p.x - o.x, p.z - o.z) || 1, ux = (p.x - o.x) / d, uz = (p.z - o.z) / d;
      const swung = (q: Point, beat: number, share: number) => {
        const aside = swing * share * Math.sin(beat), on = swing * share * .36 * Math.sin(beat * 2);
        return {x: q.x + uz * aside + ux * on, z: q.z - ux * aside + uz * on};
      };
      const beat = phase * Math.PI * 2 - .9, now = swung(p, beat, 1);
      if (groove && going && tip && this.level(now.x, now.z)) {
        // Its last joint follows in the same line, but for a touch beside it as it swings back.
        const b = tip, half = Math.floor((beat - .6) / Math.PI), touch = half !== beside ? swung(o, beat + .8, .7) : null; beside = half;
        marks.push(() => {if (touch) this.tracks.drag(touch.x, touch.z, now.x, now.z, .0021, .7); for (let n = 0; n < 2; n++) this.tracks.drag(b.x, b.z, now.x, now.z, .0021, 1.03);});
      }
      if (going || !tip) tip = now;
    }
    marks.forEach((mark, i) => {if (!stays || !last.includes(i)) this.later(mark);});
    if (tip && groove) tail[tail.length - 1] = tip;
    return {end: at, tail, way, steps};
  }

  /** The point so far (m) along the route from the nearest place on it at or after its leg `leg`, and which leg that place is on. */
  private along(route: [number, number][], leg: number, p: Point, far: number) {
    // On to the next leg once this one's end is nearer than the way ahead.
    for (;; leg++) {
      const [ax, az] = route[leg - 1], [bx, bz] = route[leg], length = Math.hypot(bx - ax, bz - az) || 1e-6, ux = (bx - ax) / length, uz = (bz - az) / length;
      const on = clamp((p.x - ax) * ux + (p.z - az) * uz, 0, length);
      if (on < length - .004 || leg === route.length - 1) {
        let x = ax + ux * on, z = az + uz * on, left = far;
        for (let i = leg; i < route.length; i++) {
          const d = Math.hypot(route[i][0] - x, route[i][1] - z);
          if (d >= left) return {leg, at: {x: x + (route[i][0] - x) / d * left, z: z + (route[i][1] - z) / d * left}};
          left -= d; [x, z] = route[i];
        }
        return {leg, at: {x, z}};
      }
    }
  }
}
