import * as THREE from 'three';
import type {Nav} from './Nav';
import type {SandTracks} from './SandTracks';
import type {Surface} from './Surface';
import type {Visitor} from './Prey';
import {SurfaceKind} from './Surface';
import {TANK} from './Case';
import {MM, Sculpt, along, blend, bump, contactShade, mix, smooth, type Paint, type V3} from './CricketShape';

/**
 * The rings of a hornworm from head to claspers: length and radius (mm). Head,
 * three rings with true legs, seven with a stripe, the one that bears the horn,
 * and the last. Rings 6 to 9 stand on prolegs.
 */
const RINGS: [number, number][] = [[2.6, 2.0], [2.6, 2.75], [3.0, 3.45], [3.5, 4.0], [4.2, 4.3], [4.4, 4.5], [4.4, 4.6], [4.4, 4.6], [4.4, 4.55], [4.4, 4.45], [4.2, 4.3], [3.6, 3.95], [3.4, 3.0]];
const N = RINGS.length, LENGTH = RINGS.reduce((s, r) => s + r[0], 0);
/** Middle of each ring from the brow (mm). */
const MID = RINGS.map((r, i) => RINGS.slice(0, i).reduce((s, q) => s + q[0], 0) + r[0] / 2);
/** The ring it is taken by, which is also the hindmost that stays down when it rears. */
const HOLD = 5;
/** Its middle rides so far above the ground (mm), on legs that are little more than suckers. */
const CLEAR = 1.05;
/** One wave from the claspers to the head carries it so far (m), and takes so long (s). */
const STRIDE = .0046, WAVE = 1.45;
/** So long it looks for a leaf; then it does what a grown one does, and digs itself in (s). */
const STAY = 400;

const {clamp, lerp} = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0);
const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion();

/**
 * A feeder hornworm (larva of the tobacco hawk moth, Manduca sexta), 48 mm
 * long. It crawls in a wave that starts at the claspers and runs forward, each
 * ring let go, moved up and set down in turn; anything that disturbs it makes it
 * rear up and tuck in its head, the way sphinx moths got their name.
 */
export class Hornworm implements Visitor {
  readonly kind = 'hornworm';
  readonly group = new THREE.Group();
  readonly pos = new THREE.Vector3();
  heading: number;
  airborne = true; caught = false; eaten = false; hidden = false; struggle = 0; consumed = 0; jaws: number | null = null;
  age = 0;
  /** Middle of every ring (scene), and how far it has let go of the ground (0..1). */
  readonly rings = RINGS.map(() => new THREE.Vector3());
  get line() {return this.rings;}
  /** How far it has reared up, and how tightly it is curled after its fall (0..1). */
  rear = 0; curl = 1;
  private lift = RINGS.map(() => 0);
  private was = RINGS.map(() => new THREE.Vector3());
  /** Where its head has been, newest first, one point per millimetre; the rest of it follows there. */
  private trail: THREE.Vector3[] = [];
  private phase = 0; private crawling = false; private bout = 0; private rest = 4; private veer = 0; private aside = 0;
  private fright = 0; private lash = 0; private vy = 0; private side: number; private low = 0; private digging = false; private t = 0;
  private mesh?: THREE.SkinnedMesh; private bones: THREE.Bone[] = []; private shades: THREE.Mesh[] = [];
  private hung = false;

  constructor(at: THREE.Vector3, look?: HornwormLook) {
    this.pos.copy(at); this.group.position.copy(at); this.heading = Math.random() * Math.PI * 2; this.side = Math.random() < .5 ? -1 : 1;
    if (look) this.dress(look);
    this.curled(1);
  }

  startle() {
    if (this.caught || this.airborne) return;
    this.fright = 3 + Math.random() * 3; this.lash = 1; this.crawling = false; this.rest = Math.max(this.rest, this.fright + 1);
  }

  update(dt: number, surface: Surface, nav: Nav, dragon: THREE.Vector3 | null) {
    this.age += dt; this.t += dt;
    if (this.caught) return;
    this.rings.forEach((r, i) => this.was[i].copy(r));
    if (this.airborne) {
      this.vy -= 9.81 * dt; this.pos.y += this.vy * dt;
      const floor = surface.heightAt(this.pos.x, this.pos.z);
      if (this.pos.y <= floor) {
        this.pos.y = floor;
        // Soft as it is, it hardly bounces.
        if (this.vy < -.6) this.vy *= -.14; else {this.airborne = false; this.vy = 0; this.rest = 2.5 + Math.random() * 2; this.layTrail(surface, nav);}
      }
      this.curled(1); this.group.position.copy(this.pos); return;
    }
    this.pos.y = surface.heightAt(this.pos.x, this.pos.z);
    if ((this.rest -= dt) < 1.6) this.curl = Math.max(0, this.curl - dt / 1.5);
    this.fright = Math.max(0, this.fright - dt); this.lash = Math.max(0, this.lash - dt * .8);
    // A big shadow or a breath close by is enough; it also sits like that when it rests.
    if (dragon && !this.curl && this.fright <= 0 && this.head.distanceTo(dragon) < .06 && Math.random() < dt * 2) this.startle();
    const up = this.curl > 0 || this.digging ? 0 : this.fright > 0 ? 1 : !this.crawling && this.rest > 1.2 ? .55 : 0;
    this.rear += clamp(up - this.rear, -dt * .8, dt * (this.fright > 0 ? 3.5 : .7));
    if (!this.curl) this.crawl(dt, surface, nav);
    this.lay(surface);
    this.group.position.copy(this.pos);
  }

  get head() {return this.rings[0];}

  /** Lying on its side, rolled up like a comma. */
  private curled(k: number) {
    const turn = 4.3; let x = 0, z = 0, h = this.heading + this.side * turn * MID[HOLD] / LENGTH;
    const at = (i: number, x: number, z: number) => {a.set(this.pos.x + x, this.pos.y + RINGS[i][1] * MM * .95, this.pos.z + z); this.rings[i].lerp(a, k);};
    for (const way of [-1, 1]) {
      x = z = 0; h = this.heading;
      for (let i = HOLD; i >= 0 && i < N; i += way) {
        at(i, x, z); const n = i + way; if (n < 0 || n >= N) break;
        const l = Math.abs(MID[n] - MID[i]) * MM, bend = this.side * turn * Math.abs(MID[n] - MID[i]) / LENGTH / 2;
        h += bend * -way; x += Math.cos(h) * l * -way; z -= Math.sin(h) * l * -way; h += bend * -way;
      }
    }
  }

  private layTrail(surface: Surface, nav: Nav) {
    this.trail = []; const c = Math.cos(this.heading), s = -Math.sin(this.heading), ahead = MID[HOLD] * MM;
    for (let i = 0; i < LENGTH + 22; i++) {const k = ahead - i * MM; this.trail.push(new THREE.Vector3(this.pos.x + c * k, 0, this.pos.z + s * k));}
    // Beside a wall it lies along it rather than through it, with its head to where it can go.
    const open = nav.reachable(this.pos.x, this.pos.z);
    for (let k = 0; k < 24; k++) {
      const bad = this.trail.some((p, i) => i < LENGTH && (Math.abs(p.x) > TANK.w / 2 - .008 || Math.abs(p.z) > TANK.d / 2 - .008 || Math.abs(surface.heightAt(p.x, p.z) - this.pos.y) > .006)) || open && !nav.reachable(this.trail[0].x, this.trail[0].z);
      if (!bad) return;
      this.heading += Math.PI / 12; const c = Math.cos(this.heading), s = -Math.sin(this.heading);
      this.trail.forEach((p, i) => {const l = ahead - i * MM; p.set(this.pos.x + c * l, 0, this.pos.z + s * l);});
    }
  }

  private crawl(dt: number, surface: Surface, nav: Nav) {
    if (!this.crawling) {
      // Whatever ring was on its way is still set down.
      const rest = this.phase % 1; if (rest) {this.move(Math.min(dt / WAVE, 1 - rest), surface, nav); if (this.phase % 1 < 1e-6 || this.phase % 1 > 1 - 1e-6) this.phase = Math.round(this.phase);}
      else if (this.rest <= 0 && this.rear < .05) {
        this.crawling = true; this.bout = 9 + Math.random() * 16; this.veer = (Math.random() - .5) * 14;
        if (this.age > STAY && surface.kindAt(this.head.x, this.head.z) === SurfaceKind.Ground) this.digging = true;
      }
      return;
    }
    if (!this.digging && (this.bout -= dt) < 0) {this.crawling = false; this.rest = 3 + Math.random() * 6; return;}
    this.move(dt / WAVE, surface, nav);
  }

  /** The head goes on by so much of a stride; every ring behind takes its own step when the wave reaches it. */
  private move(share: number, surface: Surface, nav: Nav) {
    const step = this.stepped(this.phase + share, 0) - this.stepped(this.phase, 0), way = step * STRIDE; if (way <= 0) {this.phase += share; return;}
    const front = this.trail[0], here = nav.reachable(front.x, front.z), level = surface.heightAt(front.x, front.z);
    const clear = (turn: number) => {
      const h = this.heading + turn, x = front.x + Math.cos(h) * .007, z = front.z - Math.sin(h) * .007;
      return Math.abs(x) < TANK.w / 2 - .012 && Math.abs(z) < TANK.d / 2 - .012 && nav.dry(x, z) && (!here || nav.reachable(x, z)) && Math.abs(surface.heightAt(x, z) - level) < .004;
    };
    if (this.digging) {this.low += way * .75; this.phase += share; this.extend(way); return;}
    if (clear(0)) {this.heading += this.veer * way; if (this.aside && clear(this.aside * .5)) this.aside = 0;}
    else {
      // It feels from side to side, and bends off to the one that is open.
      this.aside ||= clear(.9) ? 1 : clear(-.9) ? -1 : this.veer < 0 ? -1 : 1; this.heading += this.aside * share * WAVE * .9;
      // The wave waits until the head has found a way.
      if (!clear(0)) return;
    }
    this.phase += share; this.extend(way);
  }
  private extend(way: number) {
    const front = this.trail[0]; front.x += Math.cos(this.heading) * way; front.z -= Math.sin(this.heading) * way; front.y = -this.low;
    if (front.distanceTo(this.trail[1]) > .002) {this.trail.unshift(front.clone()); const [p, n, o] = this.trail; n.lerpVectors(o, p, .5); this.trail.length = Math.min(this.trail.length, LENGTH + 24 | 0);}
  }

  /** Strides that a ring has made: the claspers first, the head last, each of them for a good third of the wave. */
  private stepped(phase: number, ring: number) {
    const late = .62 * (N - 1 - ring) / (N - 1), p = phase - late, whole = Math.floor(p);
    return whole + smooth(0, .38, p - whole);
  }

  /** Puts every ring where it belongs along its way, over the ground there. */
  private lay(surface: Surface) {
    const head = this.stepped(this.phase, 0); let k = 0, run = 0, y = this.pos.y;
    for (let i = 0; i < N; i++) {
      // What a ring has gained on the head, it is nearer to it.
      const back = (MID[i] - MID[0]) * MM + (head - this.stepped(this.phase, i) + (this.stepped(0, i) - this.stepped(0, 0))) * STRIDE;
      while (k < this.trail.length - 2) {const l = flat(this.trail[k], this.trail[k + 1]); if (run + l >= back) break; run += l; k++;}
      const p = this.trail[k], n = this.trail[k + 1], l = flat(p, n) || 1e-6, u = clamp((back - run) / l, 0, 4);
      a.lerpVectors(p, n, u); let g = surface.heightAt(a.x, a.z); if (i && Math.abs(g - y) > .005) g = y + clamp(g - y, -.0025, .0025); y = g;
      const late = .62 * (N - 1 - i) / (N - 1), f = ((this.phase - late) % 1 + 1) % 1; this.lift[i] = f < .38 && this.phase % 1 !== 0 ? Math.sin(f / .38 * Math.PI) : 0;
      this.rings[i].set(a.x, g + a.y + (RINGS[i][1] * .96 + CLEAR + .55 * this.lift[i]) * MM, a.z);
    }
    if (this.rear > .001) this.rise();
    if (this.curl > 0) {const k = smooth(0, 1, this.curl); this.curled(k);}
    const hold = this.rings[HOLD]; this.pos.set(hold.x, y, hold.z); this.pos.y = surface.heightAt(hold.x, hold.z);
    b.subVectors(this.rings[HOLD - 1], this.rings[HOLD + 1]);
    if (this.low > 0) {if (this.rings[2].y < surface.heightAt(this.rings[2].x, this.rings[2].z)) this.hidden = true; if (this.rings[N - 1].y < surface.heightAt(this.rings[N - 1].x, this.rings[N - 1].z) - .006) this.eaten = true;}
  }

  /** The front third off the ground, arched, the head drawn in beneath it. */
  private rise() {
    const pitch = [-.75, .25, .75, .95, .75, .3], yaw = this.lash * .55 * Math.sin(this.t * 17) + .05 * Math.sin(this.t * .8);
    a.subVectors(this.rings[HOLD - 1], this.rings[HOLD + 1]).setY(0).normalize(); let h = Math.atan2(-a.z, a.x);
    b.copy(this.rings[HOLD]);
    for (let i = HOLD - 1; i >= 0; i--) {
      const p = (pitch[i] + pitch[i + 1]) / 2 * this.rear, l = (MID[i + 1] - MID[i]) * MM; h += yaw / HOLD;
      b.x += Math.cos(h) * Math.cos(p) * l; b.y += Math.sin(p) * l; b.z -= Math.sin(h) * Math.cos(p) * l;
      this.rings[i].lerp(b, smooth(0, .25, this.rear));
    }
  }

  /** A faint double row of dimples where it has walked. */
  mark(tracks?: SandTracks | null) {
    if (!tracks || this.caught || this.airborne || this.curl || this.low) return;
    const p = this.trail[Math.min(this.trail.length - 1, 34)]; if (this.phase - this.marked < 1 || !p) return; this.marked = this.phase;
    for (const s of [-1, 1]) tracks.speck(p.x + Math.sin(this.heading) * .0022 * s, p.z + Math.cos(this.heading) * .0022 * s, .0009, .22);
  }
  private marked = 0;

  /**
   * In the jaws: both ends stick out at the corners of the mouth and hang down
   * by their own weight, writhing less and less, and are drawn in with every
   * bite. Called once the dragon has moved.
   */
  private hang(dt: number, surface: Surface) {
    if (!this.caught) return;
    const {group, rings, was} = this, mouth = c.copy(group.position), right = d.set(1, 0, 0).applyQuaternion(group.quaternion).clone(), down = Math.exp(-dt * 5), done = clamp(this.consumed / .85, 0, 1);
    if (!this.hung) {this.hung = true; this.held = 0;}
    this.held += dt;
    for (const way of [-1, 1]) {
      const out = way < 0 ? right : a.copy(right).negate().clone(), whole = way < 0 ? MID[HOLD] : LENGTH - MID[HOLD], left = whole * (way < 0 ? 1 - smooth(0, .42, done) : 1 - smooth(.12, 1, done));
      let last = mouth, lastAt = 0; const dir = out.clone();
      for (let i = HOLD + (way < 0 ? 0 : 1); i >= 0 && i < N; i += way) {
        const at = Math.abs(MID[i] - MID[HOLD]) - (whole - left), r = rings[i];
        if (at <= 9) {
          // Between the lips it lies straight across; what has been swallowed is gone.
          b.copy(mouth).addScaledVector(out, Math.max(0, at) * MM); r.lerp(b, 1 - Math.exp(-this.held * 60)); was[i].copy(r); if (at > 0) {last = r; lastAt = at;} continue;
        }
        b.subVectors(r, was[i]).multiplyScalar(down); was[i].copy(r); r.add(b); r.y -= 9.81 * dt * dt * .8;
        // It is a stiff bag of water, and bends itself to and fro.
        const kick = this.struggle * .55 * Math.sin(this.t * 10.5 + at * .16 + way), swing = this.struggle * .4 * Math.sin(this.t * 7.3 + at * .11);
        b.copy(dir).addScaledVector(UP, kick).addScaledVector(a.crossVectors(out, UP), swing).normalize().multiplyScalar((at - lastAt) * MM).add(last);
        r.lerp(b, 1 - Math.exp(-dt * (6 + 26 * this.struggle)));
        b.subVectors(r, last); if (b.lengthSq() < 1e-12) b.copy(dir); r.copy(last).add(b.setLength((at - lastAt) * MM));
        const floor = surface.heightAt(r.x, r.z) + RINGS[i][1] * MM; if (r.y < floor && floor - r.y < .02) r.y = floor;
        dir.subVectors(r, last).normalize(); last = r; lastAt = at;
      }
    }
    this.dressed();
  }
  private held = 0;

  // ---- its looks ----

  private dress(look: HornwormLook) {
    this.bones = RINGS.map((_, i) => {const bone = new THREE.Bone(); bone.name = `ring${i}`; this.group.add(bone); return bone;});
    this.mesh = new THREE.SkinnedMesh(look.geometry, look.material);
    this.mesh.bind(new THREE.Skeleton(this.bones, MID.map(x => new THREE.Matrix4().makeTranslation(x * MM, 0, 0))), new THREE.Matrix4());
    this.mesh.name = 'hornworm'; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), .07);
    this.shades = [2, 5, 8, 11].map(() => {const s = new THREE.Mesh(look.shade.geometry, look.shade.material); s.renderOrder = 1; this.group.add(s); return s;}); this.group.add(this.mesh);
  }

  /** Bones to the rings: each looks along the body, and is as thick as its share of it leaves it. */
  private dressed(surface?: Surface) {
    if (!this.mesh) return;
    const {rings, bones, group} = this, back = q.copy(group.quaternion).invert().clone(), done = this.caught ? clamp(this.consumed / .85, 0, 1) : 0, side = c.set(0, 0, 0), roll = smooth(0, 1, this.curl) * this.side * 1.35;
    const upright = UP.clone();
    for (let i = 0; i < N; i++) {
      const f = rings[Math.max(0, i - 1)], r = rings[Math.min(N - 1, i + 1)], x = a.subVectors(f, r); const long = x.length();
      if (long < 1e-5) x.set(1, 0, 0).applyQuaternion(group.quaternion); x.normalize();
      const want = (MID[Math.min(N - 1, i + 1)] - MID[Math.max(0, i - 1)]) * MM;
      side.crossVectors(x, upright); if (side.lengthSq() < .02) side.set(0, 0, 1).applyQuaternion(group.quaternion); side.normalize();
      const up = b.crossVectors(side, x).normalize(); if (this.caught) upright.lerp(up, .5).normalize();
      if (roll) {up.applyAxisAngle(x, roll); side.crossVectors(x, up);}
      const bone = bones[i]; bone.position.copy(rings[i]).sub(group.position).applyQuaternion(back);
      bone.quaternion.setFromRotationMatrix(m.makeBasis(x, up, side)).premultiply(back);
      // What it is shortened by it grows thicker, and the other way round: it is full of water.
      const l = clamp(long / want, .25, 1.25), thick = clamp(1 / Math.sqrt(l), .92, 1.14);
      if (!this.caught) {bone.scale.set(1, thick, thick); continue;}
      const whole = i <= HOLD ? MID[HOLD] : LENGTH - MID[HOLD], left = whole * (i <= HOLD ? 1 - smooth(0, .42, done) : 1 - smooth(.12, 1, done)), at = Math.abs(MID[i] - MID[HOLD]) - (whole - left);
      // Nipped flat where the jaws have it, and emptier with every bite; what is inside has no size.
      const eaten = done > 0 ? smooth(-3.5, .5, at) : 1, nip = smooth(11, 3, at) * smooth(0, .1, this.held), empty = 1 - .22 * done;
      bone.scale.set(Math.max(.02, eaten), Math.max(.02, eaten * empty * (1 - .42 * nip)), Math.max(.02, eaten * empty * (1 + .10 * nip)));
    }
    this.shades.forEach((s, k) => {
      const r = rings[2 + k * 3]; s.visible = !this.caught && !this.airborne && !this.hidden && !!surface; if (!s.visible) return;
      const g = surface!.heightAt(r.x, r.z), over = r.y - g; s.visible = over < .011 && over > .001; s.position.set(r.x, g + .0003, r.z).sub(group.position); s.rotation.y = this.heading;
    });
  }

  after(dt: number, surface: Surface) {if (this.caught) this.hang(dt, surface); else {this.group.quaternion.identity(); this.dressed(surface);}}
  *moves() {yield this.group; yield* this.bones;}
  dispose() {this.mesh?.skeleton.dispose();}
}
const flat = (p: THREE.Vector3, n: THREE.Vector3) => Math.hypot(p.x - n.x, p.z - n.z);

export interface HornwormLook {geometry: THREE.BufferGeometry; material: THREE.Material; shade: {geometry: THREE.BufferGeometry; material: THREE.Material}}

/** Linear colours of one raised on feeder diet, which is bluer than one from a tomato plant. */
const SKIN: V3 = [.27, .45, .325], TAN: V3 = [.42, .27, .14], DARK: V3 = [.03, .018, .012], HORN: V3 = [.36, .045, .028];

export function hornwormLook(): HornwormLook {
  const s = new Sculpt(), edge = RINGS.map((_, i) => MID[i] - RINGS[i][0] / 2);
  const ringAt = (x: number) => {let i = 0; while (i < N - 1 && x > edge[i + 1]) i++; return i;};
  /** Two neighbouring rings share the skin between them. */
  const bind = (x: number): [number, number, number] => {let i = 0; while (i < N - 2 && x > MID[i + 1]) i++; return [i, i + 1, smooth(.12, .88, clamp((x - MID[i]) / (MID[i + 1] - MID[i]), 0, 1))];};
  const outline = [...RINGS.map((r, i) => [MID[i], r[1]])]; outline.unshift([edge[1] - .4, 2.45]); outline.splice(1, 1); outline.push([LENGTH - .7, 2.1], [LENGTH, .05]);
  // The body: rings swell between the folds, and beneath it is flat.
  s.sheet(190, 52, true, (u, v) => {
    const x = mix(edge[1] - .4, LENGTH, u), i = ringAt(x), ph = (x - edge[i]) / RINGS[i][0], a = v * Math.PI * 2, y = Math.cos(a), start = smooth(0, .03, u) * .35 + .65;
    const fold = Math.exp(-Math.min(ph, 1 - ph) * RINGS[i][0] / .38), belly = y < 0 ? 1 - .10 * y * y : 1, pleat = .035 * bump(y, -.42, .14);
    const r = along(outline, x)[0] * start * (1 - .075 * fold + pleat + (u === 0 ? -.4 : 0));
    return [-x, y * r * belly, Math.sin(a) * r];
  }, () => ({c: SKIN, rough: .46, thin: 1}), p => bind(-p[0]), (u, v) => {
    const x = mix(edge[1] - .4, LENGTH, u), i = ringAt(x); return [i - 3 + (x - edge[i]) / RINGS[i][0], Math.min(v, 1 - v) * 2];
  });
  const flesh = (tone = 1): (() => Paint) => () => ({c: SKIN.map(x => x * tone) as V3, rough: .5});
  // Head: a smooth green ball, a pale line down each cheek, a few simple eyes low on it, and the jaws beneath.
  s.ball([-1.75, -.35, 0], [1.85, 2.4, 2.25], p => {
    const z = Math.abs(p[2]); let c = blend([.21, .40, .20], [.40, .53, .34], .75 * bump(z, 1.28 - .12 * p[1], .17) * smooth(-1.6, -.4, p[1]) * smooth(-2.2, -1.2, p[0])); c = blend(c, [.08, .2, .08], .5 * bump(z, 0, .07) * smooth(-.4, .6, p[1])); return {c, rough: .3};
  }, 0, 22, 28);
  for (const z of [-1, 1]) {
    for (let k = 0; k < 5; k++) {const w = k / 4 * 2.2; s.ball([-1.05 - .30 * Math.sin(w), -1.75 - .36 * Math.cos(w), (1.68 - .10 * Math.cos(w)) * z], [.075, .075, .075], () => ({c: DARK, rough: .1}), 0, 5, 7);}
    s.ball([-.62, -2.15, .42 * z], [.45, .45, .42], p => ({c: blend([.2, .3, .12], [.10, .035, .015], smooth(-2.2, -2.5, p[1])), rough: .35}), 0, 8, 10);
    s.spike([-.6, -2.0, 1.05 * z], [.7, -.5, .25 * z], .55, .11, [.35, .42, .22], 0);
    // Three pairs of true legs: small, jointed, horny, ending in a claw.
    for (let i = 1; i <= 3; i++) {
      const r = RINGS[i][1], root: V3 = [-MID[i] + .1, -r * .78, r * .42 * z]; s.ball(root, [.62, .6, .55], () => ({c: SKIN, rough: .5}), i, 8, 10);
      s.sheet(12, 9, true, (u, v) => {
        const a = v * Math.PI * 2, w = (.42 * (1 - u) ** .7 + .03) * (1 + .1 * Math.sin(u * 19)), len = 1.0 + r * .3 + CLEAR * .55; // bent inwards and forward, like a hook
        return [root[0] + .55 * u * u + Math.cos(a) * w, root[1] - .25 - u * len, root[2] - z * (.35 * u * u) + Math.sin(a) * w];
      }, (_, u) => ({c: blend(blend([.45, .5, .3], TAN, smooth(.1, .4, u)), DARK, smooth(.72, .95, u)), rough: .32}), i);
    }
    // Four pairs of prolegs: fleshy stubs on a flat sole with a fringe of hooks; the claspers behind are the strongest.
    for (const i of [6, 7, 8, 9, 12]) {
      const last = i === 12, r = RINGS[i][1], x = -MID[i] - (last ? .7 : 0), w = last ? 1.35 : 1.12, root = -r * (last ? .45 : .62), sole = -(r * .96 + CLEAR) + .1;
      s.sheet(16, 18, true, (u, v) => {
        const a = v * Math.PI * 2, t = Math.min(1, u / .82), y = u > .82 ? sole : mix(root, sole, t), k = u > .82 ? Math.max(0, (1 - u) / .18) : 1, wide = w * (1 - .30 * bump(t, .72, .2) + .06 * smooth(.85, 1, t)) * k;
        return [x + Math.cos(a) * wide * .86, y + (u > .97 ? .08 : 0), z * (r * .40 + .32 * t) + Math.sin(a) * wide * .8];
      }, (_, u) => ({c: blend(SKIN.map(q => q * .92) as V3, blend(TAN, DARK, .55), .85 * bump(u, .80, .05)), rough: .5}), i);
    }
    // The shield over each clasper.
    s.ball([-LENGTH + 2.2, .1, 1.75 * z], [1.5, 1.25, .75], () => ({c: SKIN.map(q => q * .85) as V3, rough: .4}), 12, 10, 12);
  }
  s.ball([-LENGTH + 1.15, .75, 0], [1.25, .95, 1.25], flesh(.86), 12, 10, 14);
  // The horn: curved back, finely warted, and quite harmless.
  s.sheet(26, 12, true, (u, v) => {
    const a = v * Math.PI * 2, w = (.62 * (1 - u) ** .8 + .05) * (1 + .10 * Math.sin(u * 60) * Math.sin(a * 4)), k = u * 5.2, bend = .42 + .55 * u;
    return [-MID[11] - .4 - Math.sin(bend) * k + Math.cos(a) * w * Math.cos(bend), 3.35 + Math.cos(bend) * k + Math.cos(a) * w * -Math.sin(bend) * -1, Math.sin(a) * w];
  }, (_, u) => ({c: blend(blend(SKIN, HORN, smooth(.02, .2, u)), DARK, .6 * smooth(.75, 1, u)), rough: .45}), 11);
  const material = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 1, side: THREE.DoubleSide, sheen: .35, sheenRoughness: .5, sheenColor: new THREE.Color(.45, .7, .55)});
  skin(material);
  return {geometry: s.geometry(), material, shade: contactShade([[64, 32, 62, 30, .6], [64, 32, 46, 19, .62]], 18, 15)};
}

/** Draws what is too fine to be modelled: stripes, breathing holes, wrinkles and white points; uv holds the ring (stripes begin at 1) and the way from the back (0) to the belly (1). */
function skin(material: THREE.Material) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; varying vec3 vSkin; varying float vRough; varying vec3 vRest;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin = vec3(uv, aux.y > 0.0 ? 1.0 : 0.0); vRough = aux.x; vRest = position * 1000.0;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSkin; varying float vRough; varying vec3 vRest;
float h31(vec3 p) {p = fract(p * 0.3183 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z));}
float grain(vec3 p) {vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);}
float line(float d, float w, float e) {return 1.0 - smoothstep(w - e, w + e, abs(d));}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float body = step(0.5, vSkin.z), k = vSkin.x, f = vSkin.y, px = length(fwidth(vRest)), near = 1.0 - smoothstep(0.12, 0.45, px), wrinkle = 0.0;
float cloud = grain(vRest * 0.55);
diffuseColor.rgb *= 0.90 + 0.2 * cloud;
if (body > 0.5) {
  // Bluer on the back, greener and darker towards the feet.
  diffuseColor.rgb = mix(diffuseColor.rgb * vec3(1.0, 1.05, 1.16), diffuseColor.rgb * vec3(0.80, 0.86, 0.60), smoothstep(0.25, 0.85, f));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.055, 0.20, 0.17), 0.55 * line(f, 0.018, 0.014 + px * 0.04)); // the vessel along its back
  float ring = fract(k), n8 = ring * 8.0; wrinkle = pow(abs(sin(n8 * 3.14159)), 0.6);
  diffuseColor.rgb *= mix(1.0, 0.80 + 0.24 * wrinkle, near);
  // White points along every wrinkle, thickest on the front rings and low on the sides.
  vec2 cell = vec2(floor(n8), floor(f * 26.0)); float dice = h31(vec3(cell, floor(k))); vec2 at = vec2(fract(n8) - 0.5, fract(f * 26.0) - 0.3 - 0.4 * dice);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.60, 0.74, 0.62), 0.6 * near * step(0.42, dice) * (1.0 - smoothstep(0.10, 0.26, length(at * vec2(1.0, 0.85)))));
  // Seven slanting stripes, each from low on one ring up to the back of the next; the last one points at the horn.
  float up = clamp((0.665 - f) / 0.47, -0.2, 1.2), t = k - 0.02 - up * 1.32, n = floor(t + 0.5), off = t - n, e = 0.012 + px * 0.14;
  float some = step(0.5, n) * step(n, 7.5) * smoothstep(-0.03, 0.05, up) * (1.0 - smoothstep(0.88, 1.02, up)), wide = 0.066 * (0.55 + 0.45 * sin(clamp(up, 0.0, 1.0) * 3.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.022, 0.045, 0.035), 0.88 * some * line(off + wide + 0.040, 0.036, e) * smoothstep(0.02, 0.2, up));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.86, 0.78), some * line(off, wide, e));
  // A breathing hole beneath each stripe, and one just behind the head.
  float m = floor(k), hole = max(step(0.5, m) * step(m, 8.5), step(-2.5, m) * step(m, -1.5)); vec2 h = vec2((ring - 0.60) * 4.3, (f - 0.60) * 13.8); float o = length(h * vec2(1.35, 1.0)), oe = 0.05 + px * 0.6;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.05, 0.03), hole * (1.0 - smoothstep(0.62 - oe, 0.62 + oe, o)));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.66, 0.42), hole * (1.0 - smoothstep(0.50 - oe, 0.50 + oe, o)));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.05, 0.02), hole * (1.0 - smoothstep(0.24 - oe, 0.24 + oe, o)));
}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vRough + 0.12 * (cloud - 0.5), 0.1, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float hh = wrinkle * 0.000055 * near + grain(vRest * 7.0) * 0.000008 * near; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1); vec3 grad = sign(det) * (dFdx(hh) * r1 + dFdy(hh) * r2);
  if (abs(det) > 1e-14) normal = normalize(abs(det) * normal - grad); }`);

  };
  material.customProgramCacheKey = () => 'hornworm-v1';
}
