import * as THREE from 'three';
import type {LizardBrain} from './LizardBrain';
import {SurfaceKind} from './Surface';

/** A place to rub: where it stands and how, which cheek meets the stone, and how far it turns its head for that (rad, away from the body's own line, + left). */
export interface Post {x: number; z: number; heading: number; side: 1 | -1; yaw: number; wood: boolean; at: THREE.Vector3; /** It did not go well there. */ poor?: boolean; /** Bouts there. */ used?: number}
const STILL = {speed: 0, turn: 0};
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (t: number) => {t = clamp(t); return t * t * (3 - 2 * t);};
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** From the middle of the body to the root of the neck and to the cheek; half the head's width there (m). */
const NECK = .066, CHEEK = .102, HALF = .021;

/**
 * Finds places where a cheek can be rubbed: a face of stone or wood upright at
 * the height of the head, with room beside it for the body and all four feet.
 * A few positions at a time.
 */
export function* posts(brain: LizardBrain): Generator<void, Post[]> {
  const {surface, nav} = brain, found: Post[] = [], p = new THREE.Vector3(), solid = (x: number, y: number, z: number, r: number) => surface.tailContacts.overlapsSolid(p.set(x, y, z), r);
  for (let x = -1.0; x <= 1.0; x += .02) for (let z = -.50; z <= .46; z += .02) {
    if (!nav.reachable(x, z) || surface.kindAt(x, z) !== SurfaceKind.Ground || surface.roofed(x, z) || nav.costAt(x, z) > 8) continue;
    const y = surface.heightAt(x, z); let near = false;
    for (let a = 0; a < 12 && !near; a++) near = solid(x + Math.cos(a * Math.PI / 6) * .115, y + .028, z - Math.sin(a * Math.PI / 6) * .115, .02);
    if (!near) continue;
    yield;
    for (let k = 0; k < 24; k++) {
      const heading = k * Math.PI / 12, c = Math.cos(heading), s = Math.sin(heading), to = (f: number, l: number): [number, number] => [x + c * f - s * l, z - s * f - c * l]; // l: to its left
      const free = (f: number, l: number, h: number, r: number) => {const [a, b] = to(f, l); return !solid(a, y + h, b, r);};
      if (![[.045, .078], [.045, -.078], [-.050, .080], [-.050, -.080], [.070, .052], [.070, -.052]].every(([f, l]) => {const [a, b] = to(f, l); return free(f, l, .024, .020) && Math.abs(surface.heightAt(a, b) - y) < .012;})) continue;
      if (![[.03, 0, .03], [-.05, 0, .034], [-.11, 0, .02], [-.18, 0, .012]].every(([f, l, r]) => free(f, l, .03, r))) continue;
      for (const side of [1, -1] as const) for (const yaw of [0, .2, .4, -.15]) {
        // The head turned by `yaw` away from the stone's side: is the stone beside the cheek, and not before the nose?
        const t = -side * yaw, hx = (d: number, out: number): [number, number] => [NECK + Math.cos(t) * d - Math.sin(t) * out, Math.sin(t) * d + Math.cos(t) * out];
        const beside = (d: number, out: number, h: number, r: number) => {const [f, l] = hx(d, side * out); return free(f, l, h, r);};
        if (!beside(CHEEK - NECK, HALF, .030, .010) || !beside(.056, 0, .030, .014) || !beside(.075, 0, .030, .014) || !beside(.095, side * .004, .030, .008)) continue;
        if (beside(CHEEK - NECK, HALF + .016, .030, .004) || beside(CHEEK - NECK, HALF + .016, .022, .004)) continue;
        const [f, l] = hx(CHEEK - NECK, side * (HALF + .012)), [ax, az] = to(f, l);
        found.push({x, z, heading, side, yaw: t, wood: surface.kindAt(ax, az) === SurfaceKind.Wood, at: new THREE.Vector3(ax, y + .03, az)});
      }
    }
  }
  return found;
}

type Phase = 'turn' | 'lean' | 'rub' | 'rest' | 'away';
/**
 * The itch of a loosening skin: it goes to a stone or the log, leans a cheek
 * against it, and pushes along it a few times, slowly, on planted feet. The head
 * is held off the stone by the same contacts as ever; it only leans on them.
 */
export class Rubbing {
  phase: Phase | null = null;
  post: Post | null = null;
  /** Seconds its cheek has really touched the stone in this bout, and pushes made. */
  touched = 0; strokes = 0;
  /** A push with contact has ended; the place it rubs. */
  onStroke?: (at: THREE.Vector3) => void;
  onDone?: (rubbed: boolean) => void;
  private t = 0; private lean = 0; private planned = 4; private pace = 1; private push = 0; private back = false; private stroked = 0; private stuck = 0; private pressed = 0; private tries = 0;
  private a = new THREE.Vector3(); private look = new THREE.Vector3();

  constructor(private brain: LizardBrain, private rnd: () => number) {}

  /** Off to a place to rub, if it has nothing better to do. */
  begin(all: readonly Post[]) {
    const b = this.brain, I = b.rig.inputs;
    if (!b.calm || b.mode !== 'idle' && b.mode !== 'bask' || b.night || b.rig.motion.transferring) return false;
    const near = all.filter(p => !p.poor).map(p => ({p, d: Math.hypot(p.x - I.x, p.z - I.z) + Math.abs(wrap(p.heading - I.heading)) * .04 + this.rnd() * .25 + (p.used ?? 0) * .2})).sort((p, q) => p.d - q.d);
    for (const {p} of near.slice(0, 6)) {
      // (Somebody may have moved the stone meanwhile.)
      if (!b.nav.walkable(p.x, p.z) || !b.surface.tailContacts.overlapsSolid(this.a.copy(p.at), .013) || b.surface.tailContacts.overlapsSolid(this.a.set(p.x, b.surface.heightAt(p.x, p.z) + .03, p.z), .026)) {p.poor = true; continue;}
      const away = Math.hypot(p.x - I.x, p.z - I.z) > .02; if (away && !b.goTo(p.x, p.z, 'rub', .13)) continue;
      this.post = p; p.used = (p.used ?? 0) + 1; this.enter('turn'); this.strokes = this.touched = this.tries = this.push = this.stroked = this.stuck = this.pressed = 0; this.lean = -.12; this.planned = 3 + Math.floor(this.rnd() * 4); this.pace = .85 + .4 * this.rnd();
      b.rubbing = this; if (!away) b['setMode']('rub', ''); b['faceHeading'] = p.heading; b.status = 'Off to rub its itching skin';
      return true;
    }
    return false;
  }
  /** Once per step before the brain decides: something else may have taken its mind off it. */
  watch() {if (this.phase && this.brain.mode !== 'rub' && !(this.brain.mode === 'travel' && this.brain['after'] === 'rub')) this.end();}
  /** Something calls it away: it leaves it at that. */
  hurry() {if (this.brain.mode === 'travel') {this.brain['path'] = []; this.brain['setMode']('idle', 'Watching'); this.brain['faceHeading'] = null; this.end();} else if (this.phase === 'lean' || this.phase === 'rub') {this.enter('rest'); this.t = 1;}}
  private enter(phase: Phase) {this.phase = phase; this.t = 0;}
  end() {this.brain.rig.gentle = false; const rubbed = this.strokes > 0; this.phase = null; this.post = null; this.brain.rubbing = null; this.onDone?.(rubbed);}

  /** What it does in this step; null once it is over. */
  act(dt: number): {speed: number; turn: number} | null {
    const b = this.brain, I = b.rig.inputs, p = this.post; if (!p || !this.phase) return null;
    this.t += dt; b['faceHeading'] = null;
    const touch = b.rig.headContact, touching = touch > .0002; if (touching) this.touched += dt;
    // Where the head points: turned out of the stone's way, and against it as far as it leans.
    const turned = (extra: number, pitch: number) => {const h = p.heading + p.yaw + p.side * extra; this.look.copy(b.rig.spinePoints()[2]).add(this.a.set(Math.cos(h) * .4, pitch * .4, -Math.sin(h) * .4)); this.look.y = b.rig.spinePoints()[1].y + pitch * .4; I.look = this.look;};
    if (this.phase === 'turn') {
      b['posePreset']('alert'); b.status = 'Off to rub its itching skin';
      // It never stands quite where it meant to: a centimetre nearer the stone, and the body turns that much further away from it.
      const near = p.side * (-Math.sin(p.heading) * (I.x - p.x) - Math.cos(p.heading) * (I.z - p.z)), to = p.heading - p.side * clamp(near / CHEEK, -.3, .3), e = wrap(to - I.heading);
      this.lean = clamp(this.lean + dt * (touch > .0004 ? -.5 : .1), -.6, -.12); turned(this.lean, 0);
      this.pressed = touch > .001 ? this.pressed + dt : 0; if (this.pressed > .6) return {speed: -.035, turn: 0};
      if (Math.abs(e) > .07 && this.t < 7) return {speed: 0, turn: b.turnToward(to)};
      if (this.t < .5 || b.rig.motion.transferring && this.t < 8) return STILL;
      if (Math.hypot(I.x - p.x, I.z - p.z) > .05 || Math.abs(e) > .35) {this.end(); return null;}
      this.enter('lean'); return STILL;
    }
    b.rig.gentle = true; b['posePreset']('rest'); Object.assign(b['poseGoal'], {clearance: .3, chestLift: .75, headPitch: .02});
    // Pressed harder than it means to, it lets go and steps back.
    this.pressed = touch > .0011 ? this.pressed + dt : Math.max(0, this.pressed - dt); if (this.pressed > .35 && (this.phase === 'lean' || this.phase === 'rub')) {p.poor = true; this.enter('away'); return STILL;}
    if (this.phase === 'lean') {
      b.status = 'Leaning its cheek against the ' + (p.wood ? 'wood' : 'stone');
      this.lean += dt * (touch > .0002 ? 0 : .30 - .14 * smooth(this.t)); turned(this.lean, 0);
      if (touching && this.t > .5) {this.enter('rub'); this.back = false; return STILL;}
      if (this.lean > .62 || this.t > 4.5) {p.poor = true; this.enter('rest');}
      return STILL;
    }
    if (this.phase === 'rub') {
      b.status = 'Rubbing its skin on the ' + (p.wood ? 'wood' : 'stone');
      // It feels its way: the cheek is held lightly on the stone, which gives the head its line, and the
      // push waits wherever the stone stands against it. Then it eases off, draws back and comes again.
      const speed = .46 * this.pace, f = b.rig.headForward, turnedNow = p.side * wrap(Math.atan2(-f.z, f.x) - p.heading - p.yaw);
      // (Something other than the cheek is in the way: it cannot turn as it means to. It draws back.)
      this.stuck = touching && Math.abs(turnedNow - this.lean) > .09 ? this.stuck + dt : 0;
      if (!this.back) {
        this.lean = clamp(this.lean + dt * (touching ? clamp((.00030 - touch) * 700, -.45, .05) : .11), -.55, .62);
        this.push += dt * speed * smooth(this.t / .5) * clamp((.00065 - touch) / .0003);
        if (this.push >= .40 || this.stuck > .3 || this.t > 1.9 / this.pace) {if (this.stuck > .3) this.tries++; this.back = true; this.t = this.stuck = 0; if (this.stroked > .25 && this.push > .1) {this.strokes++; this.onStroke?.(this.a.copy(p.at));} else this.tries++; if (this.tries > 2) {p.poor = true; this.enter('rest'); return STILL;}}
        else if (touching) this.stroked += dt;
      } else {
        this.lean = Math.max(-.6, this.lean - dt * (touch > .0001 ? .16 : .02)); this.push = Math.max(0, this.push - dt * speed * 1.15 * smooth(this.t / .3));
        if (this.push === 0 && this.t > .5) {
          this.back = false; this.t = this.stroked = 0; this.pace = .8 + .5 * this.rnd();
          if (this.strokes >= this.planned) this.enter('rest');
        }
      }
      I.lunge = this.push; const out = smooth(this.push / .4); I.headTilt = -p.side * .12 * out; b['poseGoal'].headPitch = .02 - .07 * out; b['poseGoal'].lid = this.back ? .8 : .8 - .45 * out;
      turned(this.lean, 0); return STILL;
    }
    if (this.phase === 'rest') {
      b['posePreset']('alert'); b.status = 'Watching'; turned(-.16, .05); b['poseGoal'].lid = 1;
      I.lunge = this.push = Math.max(0, this.push - dt * .4); if (this.t < 1.6) return STILL;
      this.enter('away'); return STILL;
    }
    b['posePreset']('alert'); I.look = null;
    if (this.t > 1.6) {this.end(); return null;}
    return {speed: -.03, turn: 0};
  }
}
