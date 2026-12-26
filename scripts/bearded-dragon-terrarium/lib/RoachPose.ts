import * as THREE from 'three';
import type {Surface} from './Surface';
import type {Roach} from './Roach';
import {MM, Sculpt, along, asShell, blend, bump, contactShade, mix, smooth, type CricketUniforms, type V3} from './CricketShape';

/**
 * The body of a dubia nymph, 31 mm long, 17 wide and hardly 6 high, made and
 * moved like the cricket's (see CricketShape and CricketPose): millimetres, +x
 * forward, origin on the ground beneath the middle pair of legs.
 */
const FEELER = {bones: 8, step: 2.7};
interface LegSize {hip: V3; foot: V3; femur: number; tibia: number; tarsus: number}
const LEGS: LegSize[] = [
  {hip: [7.2, 2.1, 2.3], foot: [13.6, .3, 7.6], femur: 5.6, tibia: 5.2, tarsus: 3.2},
  {hip: [2.6, 2.1, 2.8], foot: [1.2, .3, 12.6], femur: 6.6, tibia: 6.8, tarsus: 3.8},
  {hip: [-2.4, 2.1, 2.8], foot: [-13.2, .3, 11.4], femur: 7.8, tibia: 9.2, tarsus: 4.6},
];
const SIDES = ['L', 'R'], JOINTS = ['femur', 'tibia', 'tarsus'];
const BONES = ['body', 'head', ...SIDES.flatMap(s => Array.from({length: FEELER.bones}, (_, i) => `feeler${s}${i}`)), ...SIDES.flatMap(s => LEGS.flatMap((_, i) => JOINTS.map(n => `${n}${s}${i}`)))];
const HEAD: V3 = [9.6, 3.2, 0], ROOT: V3 = [10.9, 2.5, 1.15];
const B = Object.fromEntries(BONES.map((n, i) => [n, i])) as Record<string, number>;

const {clamp, lerp, smoothstep} = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), toe = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), e = new THREE.Euler();
/** How far a foot may trail its place before it is lifted (mm). */
const REACH = 4.6;

interface Leg extends LegSize {side: number; index: number; tripod: number; bones: THREE.Bone[]; at: THREE.Vector3; from: THREE.Vector3; to: THREE.Vector3; swing: number; time: number; local: THREE.Vector3}
interface Feeler {side: number; bones: THREE.Bone[]; yaw: number; lift: number; yawV: number; liftV: number; toYaw: number; toLift: number; next: number}

/** Feet that stand still on the ground and are lifted three at a time, feelers never at rest, and a body carried close above the sand. */
export class RoachPose {
  readonly mesh: THREE.SkinnedMesh;
  readonly bones: THREE.Bone[];
  private shade: THREE.Mesh;
  private legs: Leg[] = [];
  private feelers: Feeler[];
  private tilt = new THREE.Quaternion();
  private body = new THREE.Vector3(0, 0, 0);
  private pitch = 0;
  private t = Math.random() * 100;
  private standing = false;

  constructor(private of: Roach, look: RoachLook) {
    const root = of.group, by = new Map<string, THREE.Bone>();
    this.bones = BONES.map(name => {const bone = new THREE.Bone(); bone.name = name; by.set(name, bone); return bone;});
    for (const bone of this.bones) {
      const chain = /^feeler(.)(\d)$/.exec(bone.name);
      if (chain) {
        const k = Number(chain[2]), s = chain[1] === 'L' ? -1 : 1;
        if (k) bone.position.set(FEELER.step * MM, 0, 0); else bone.position.set(ROOT[0] - HEAD[0], ROOT[1] - HEAD[1], ROOT[2] * s).multiplyScalar(MM);
        by.get(k ? `feeler${chain[1]}${k - 1}` : 'head')!.add(bone);
      } else if (bone.name === 'head') {bone.position.set(...HEAD).multiplyScalar(MM); by.get('body')!.add(bone);} else root.add(bone);
    }
    this.mesh = new THREE.SkinnedMesh(look.geometry, look.material); this.mesh.name = 'roach';
    this.mesh.bind(new THREE.Skeleton(this.bones, BONES.map(name => {
      const k = /^feeler.(\d)/.exec(name); if (k) return new THREE.Matrix4().makeTranslation(-Number(k[1]) * FEELER.step * MM, 0, 0);
      return name === 'head' ? new THREE.Matrix4().makeTranslation(-HEAD[0] * MM, -HEAD[1] * MM, 0) : new THREE.Matrix4();
    })), new THREE.Matrix4());
    this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .004, 0), .05);
    this.shade = new THREE.Mesh(look.shade.geometry, look.shade.material); this.shade.renderOrder = 1; root.add(this.mesh, this.shade); root.scale.setScalar(.92 + Math.random() * .12);
    const viewport = new THREE.Vector2(), tint = new THREE.Color(1, 1, 1).multiplyScalar(.85 + Math.random() * .35);
    this.mesh.onBeforeRender = (renderer, _, camera) => {
      const {uniforms: u} = look, target = renderer.getRenderTarget(); u.uTint.value.copy(tint); u.uJaws.value = of.jaws === null ? -1 : -of.jaws / root.scale.x;
      u.uPixel.value = 2 / ((camera as THREE.PerspectiveCamera).projectionMatrix.elements[5] * (target ? target.height : renderer.getDrawingBufferSize(viewport).y));
      (look.material as THREE.ShaderMaterial).uniformsNeedUpdate = true;
    };
    for (const side of [-1, 1]) LEGS.forEach((leg, index) => this.legs.push({...leg, side, index, tripod: (side > 0 ? index : index + 1) % 2, bones: JOINTS.map(n => by.get(`${n}${side < 0 ? 'L' : 'R'}${index}`)!),
      at: new THREE.Vector3(), from: new THREE.Vector3(), to: new THREE.Vector3(), swing: 1, time: .1, local: new THREE.Vector3(leg.foot[0], leg.foot[1], leg.foot[2] * side)}));
    this.feelers = [-1, 1].map(side => ({side, bones: Array.from({length: FEELER.bones}, (_, i) => by.get(`feeler${side < 0 ? 'L' : 'R'}${i}`)!), yaw: .6, lift: .1, yawV: 0, liftV: 0, toYaw: .6, toLift: .1, next: 0}));
    this.update(0);
  }
  dispose() {this.mesh.skeleton.dispose();}

  update(dt: number, surface?: Surface) {
    const {of} = this, {group} = of, [trunk, head] = this.bones, soft = 1 - Math.exp(-dt * 22); this.t += dt;
    if (!of.caught) {
      if (surface && !of.airborne) {surface.normalAt(of.pos.x, of.pos.z, a); if (a.y < .7 || surface.roofed(of.pos.x, of.pos.z)) a.copy(UP); this.tilt.slerp(q.setFromUnitVectors(UP, a), 1 - Math.exp(-dt * 12));}
      group.quaternion.copy(this.tilt).multiply(q.setFromAxisAngle(UP, of.heading));
      if (of.airborne) group.quaternion.multiply(q.setFromEuler(e.set(.5 * Math.sin(this.t * 6), 0, .35 * Math.sin(this.t * 5))));
    }
    // It squats flat when it stands, and rides up on its legs to run.
    const run = clamp(of.speed / .2, 0, 1), low = of.landT > 0 ? -.7 * Math.sin(of.landT / .2 * Math.PI) : 0, k = of.caught ? of.struggle : 0;
    this.body.y = lerp(this.body.y, (of.hidden ? -.7 : -.25) + run * 1.0 + low + .05 * Math.sin(this.t * 4), soft); this.pitch = lerp(this.pitch, run * .05, soft);
    // Held by its hind end, and drawn in from there.
    this.body.x = of.jaws !== null ? 6.5 - smoothstep(of.consumed, 0, .85) * 21 : 0;
    trunk.position.copy(this.body).multiplyScalar(MM); trunk.quaternion.setFromEuler(e.set(.05 * Math.sin(this.t * 31) * run + .12 * k * Math.sin(this.t * 17), .10 * k * Math.sin(this.t * 13), this.pitch + .08 * k * Math.sin(this.t * 11)));
    head.quaternion.setFromEuler(e.set(0, .12 * Math.sin(this.t * .9), -.05 + .04 * Math.sin(this.t * 1.7)));
    this.sweep(dt); this.step(dt, surface); for (const l of this.legs) this.pose(l);
    this.shade.visible = !of.airborne && !of.caught && of.sunk < .1;
  }

  /** Long feelers, held wide and low, each searching for itself. */
  private sweep(dt: number) {
    const {of} = this, busy = of.caught ? 1.6 : of.speed > .01 ? 1.2 : of.hidden ? .35 : .6;
    for (const f of this.feelers) {
      if ((f.next -= dt) < 0) {f.next = (.15 + .55 * Math.random()) / busy; f.toYaw = .12 + 1.05 * Math.random(); f.toLift = -.06 + .42 * Math.random();}
      let yaw = f.toYaw, lift = f.toLift; const w = of.speed > .1 ? 18 : 10; if (of.speed > .15) {yaw = .35 + yaw * .25; lift *= .5;} if (of.airborne) {yaw = .9; lift = .5;}
      f.yawV += ((yaw - f.yaw) * w * w - f.yawV * w * 1.3) * dt; f.liftV += ((lift - f.lift) * w * w - f.liftV * w * 1.3) * dt; f.yaw += f.yawV * dt; f.lift += f.liftV * dt;
      f.bones.forEach((bone, i) => {
        const whip = i ? .012 * Math.sqrt(i) : 0, quiver = i ? .01 * Math.sin(this.t * 12 - i + f.side) : 0;
        if (!i) bone.quaternion.setFromEuler(e.set(0, -f.side * f.yaw, f.lift, 'YZX'));
        else bone.quaternion.setFromEuler(e.set(0, -f.side * .06 + f.side * clamp(f.yawV * whip, -.16, .16) + quiver, -.035 - clamp(f.liftV * whip, -.14, .14) + quiver, 'YZX'));
      });
    }
  }

  private place(l: Leg, lead: number, surface: Surface, out: THREE.Vector3) {
    const {of} = this, s = of.group.scale.x * MM, cos = Math.cos(of.heading), sin = Math.sin(of.heading), fx = l.foot[0] * s + lead, fz = l.foot[2] * l.side * s;
    out.set(of.pos.x + cos * fx + sin * fz, 0, of.pos.z - sin * fx + cos * fz);
    // Under a roof there is only the sand to stand on.
    const g = surface.groundAt(out.x, out.z), h = surface.heightAt(out.x, out.z), from = of.group.position.y; out.y = Math.abs(h - from) < Math.abs(g - from) ? h : g;
    out.y = clamp(out.y, from - .004, from + .005); return out;
  }

  private step(dt: number, surface?: Surface) {
    const {of} = this, {group} = of, s = group.scale.x * MM, inverse = q.copy(group.quaternion).invert(), t = this.t;
    if (of.caught || of.airborne || !surface) {
      this.standing = false; const k = of.caught ? of.struggle : .8;
      for (const l of this.legs) {const w = 17 + l.index * 3 + l.side; a.set(l.foot[0] + this.body.x + 2.8 * k * Math.sin(t * w), l.foot[1] - 1 + 2.4 * k * Math.sin(t * w * 1.2 + l.side), (l.foot[2] - 2.5 + 1.8 * k * Math.cos(t * w * .9)) * l.side); l.local.lerp(a, dt ? 1 - Math.exp(-dt * 40) : 1);}
      return;
    }
    if (!this.standing) {this.standing = true; for (const l of this.legs) {this.place(l, 0, surface, l.at); l.swing = 1;}}
    const moving = of.speed > .003, lead = Math.min(REACH * MM * .9, of.speed * .05), off = this.legs.map(l => l.swing < 1 ? 0 : this.place(l, 0, surface, a).distanceTo(l.at) / MM);
    for (const tripod of [0, 1]) {
      if (this.legs.some(l => l.tripod !== tripod && l.swing < 1)) continue;
      const most = (own: boolean) => Math.max(...this.legs.map((l, i) => (l.tripod === tripod) === own ? off[i] : 0)), worst = most(true); if (worst < (moving ? REACH : 1.6) || worst < most(false)) continue;
      this.legs.forEach((l, i) => {if (l.tripod !== tripod || off[i] < .4) return; l.from.copy(l.at); l.swing = 0; l.time = moving ? clamp(.0085 / Math.max(of.speed, .03), .026, .15) : .12 + .02 * l.index;});
    }
    for (const l of this.legs) {
      if (l.swing < 1) {
        this.place(l, lead, surface, l.to); l.swing = Math.min(1, l.swing + dt / l.time); const k = smooth(0, 1, l.swing); l.at.lerpVectors(l.from, l.to, k); if (l.swing < 1) l.at.y += .0016 * Math.sin(k * Math.PI);
      }
      l.local.copy(l.at).sub(group.position).applyQuaternion(inverse).multiplyScalar(1 / s); l.local.y += .3;
      a.set(l.hip[0], l.hip[1], l.hip[2] * l.side).add(this.body); b.copy(l.local).sub(a); const far = (l.femur + l.tibia) * .985; if (b.length() > far) l.local.copy(a).add(b.setLength(far));
    }
  }

  private pose(l: Leg) {
    const {femur: f, tibia: s} = l, trunk = this.bones[0], hip = a.set(l.hip[0], l.hip[1], l.hip[2] * l.side).applyQuaternion(trunk.quaternion).add(this.body), foot = b.copy(l.local);
    const reach = c.copy(foot).sub(hip), far = clamp(reach.length(), Math.abs(f - s) + .3, f + s - .02); reach.normalize();
    // The thighs lie flat beneath the body; the knees stand out at its edge.
    d.set(l.index === 2 ? .8 : l.index ? .8 : -.8, .22, .3 * l.side); d.addScaledVector(reach, -d.dot(reach)).normalize();
    const at = (f * f + far * far - s * s) / (2 * far), up = Math.sqrt(Math.max(0, f * f - at * at)), knee = d.multiplyScalar(up).addScaledVector(reach, at).add(hip), ankle = foot.copy(hip).addScaledVector(reach, far);
    const thigh = x.copy(knee).sub(hip).normalize(), shin = y.copy(ankle).sub(knee).normalize(); z.crossVectors(thigh, shin); if (z.lengthSq() < 1e-6) z.copy(Z); else z.normalize();
    const set = (bone: THREE.Bone, p: THREE.Vector3, along: THREE.Vector3, square: THREE.Vector3) => {const ax = t1.crossVectors(along, square).normalize(), az = t2.crossVectors(ax, along); bone.position.copy(p).multiplyScalar(MM); bone.quaternion.setFromRotationMatrix(m.makeBasis(ax, along, az));};
    set(l.bones[0], hip, thigh, z); set(l.bones[1], knee, shin, z);
    toe.set(l.index === 2 ? -.8 : l.index ? .1 : .85, this.standing ? -.04 : -.5, (l.index === 1 ? 1 : .55) * l.side).normalize(); if (l.swing < 1) toe.addScaledVector(shin, .6 * Math.sin(l.swing * Math.PI)).normalize();
    set(l.bones[2], ankle, toe, c.set(-toe.z, 0, toe.x).normalize());
  }
}

export interface RoachLook {geometry: THREE.BufferGeometry; material: THREE.Material; uniforms: CricketUniforms; shade: {geometry: THREE.BufferGeometry; material: THREE.Material}}
const DARK: V3 = [.020, .009, .005], BROWN: V3 = [.062, .024, .010], RUST: V3 = [.17, .060, .018], SPOT: V3 = [.46, .20, .058], LEG: V3 = [.24, .10, .032];

export function roachLook(): RoachLook {
  const s = new Sculpt();
  /** Hind edges of the plates, front to rear: the collar shield, two of the breast, seven of the belly. */
  const plates = [12, 4.3, .7, -2.6, -5.3, -8, -10.6, -13, -15.2, -17.2, -19.2];
  const outline = [[-12, .25, .15], [-11.3, 3.5, 1.0], [-10, 5.4, 1.8], [-7, 7.4, 2.8], [-3, 8.2, 3.5], [3, 8.7, 3.8], [9, 8.3, 3.4], [14, 6.6, 2.5], [17.5, 4.1, 1.3], [19, 1.6, .5], [19.2, .1, .1]];
  const plateAt = (x: number) => {let i = 0; while (i < plates.length - 2 && x < plates[i + 1]) i++; return i;};
  const spread = (p: V3) => {const [w] = along(outline, -p[0]); return Math.min(1, Math.abs(p[2]) / Math.max(w, .3));};
  s.sheet(200, 60, true, (u, v) => {
    const x = mix(12, -19.2, u), a = v * Math.PI * 2, [w, h] = along(outline, -x), cy = Math.cos(a), sz = Math.sin(a), out = Math.abs(sz);
    // Hind corners of the plates are drawn back, so the seams bow.
    const bowed = x + 1.0 * out ** 3 * smooth(6, -2, x), i = plateAt(bowed), ph = (plates[i] - bowed) / (plates[i] - plates[i + 1]), lap = (ph - .55) * .30 * smooth(0, .12, ph);
    const flange = 1 + .02 * (ph - .5) + .012 * Math.sin(x * 2);
    return [x, 3.05 + (cy > 0 ? cy ** 1.35 * h + (cy > .05 ? lap * Math.min(1, h) : 0) : -((-cy) ** .8) * Math.min(1.45, h)), sz * w * flange];
  }, (p, u, v) => {
    const a = v * Math.PI * 2, top = Math.cos(a), k = spread(p), bowed = p[0] + 1.0 * k ** 3 * smooth(6, -2, p[0]), i = plateAt(bowed), long = plates[i] - plates[i + 1], ph = (plates[i] - bowed) / long, wild = Math.sin(p[0] * 3.7 + p[2] * 1.9) * Math.sin(p[2] * 2.7 - p[0] * 1.3);
    if (top < -.02) {let c = blend(RUST, BROWN, .35 + .3 * smooth(.2, .9, ph)); c = blend(c, DARK, .5 * bump(k, .82, .1)); return {c, rough: .3};}
    let c = blend(BROWN, DARK, .35 + .3 * wild), spot = 0;
    if (!i) {
      // The shield: a pale rim, and a mottled dark middle.
      spot = Math.max(.85 * smooth(.80, .95, k) * smooth(1.1, .9, ph * .3 + k * .7), .8 * smooth(.14, .02, ph), .55 * bump(k, .48, .12) * bump(ph, .5, .2) * (.6 + .4 * wild));
    } else spot = Math.max(bump(k, .66, .13) * bump(ph, .52, .27), .8 * bump(k, .93, .05) * bump(ph, .45, .25), .5 * bump(k, .30, .08) * bump(ph, .55, .18), i > 2 ? .35 * bump(k, 0, .05) * bump(ph, .6, .2) : 0);
    c = blend(c, RUST, .55 * smooth(.12, .4, spot)); c = blend(c, SPOT, .9 * smooth(.38, .72, spot + .10 * wild)); c = blend(c, DARK, .85 * smooth(.90, .97, ph) + .4 * bump(p[2], 0, .08) * (i < 3 ? 1 : 0));
    return {c, rough: .23 + .1 * smooth(.3, .8, spot)};
  }, B.body);
  // Head: bent down beneath the shield, only its brow showing.
  s.ball([10.1, 2.35, 0], [1.3, 1.6, 1.95], p => ({c: blend(RUST, DARK, .7 * smooth(1.8, 3.2, p[1])), rough: .25}), B.head, 14, 20);
  for (const z of [-1, 1]) {
    s.ball([10.55, 2.75, 1.45 * z], [.6, .8, .5], () => ({c: [.006, .004, .003], rough: .1}), B.head, 10, 12);
    s.spike([10.8, 1.3, .7 * z], [.7, -.55, .5 * z], 2.0, .17, LEG, B.head);
    // Feelers: as long as the body is wide and more, thin as a hair.
    const side = z < 0 ? 'L' : 'R', whole = FEELER.bones * FEELER.step, first = B[`feeler${side}0`], r = (l: number) => mix(.17, .035, (l / whole) ** .7) * (1 + .12 * Math.sin(l * 9));
    s.sheet(FEELER.bones * 7, 6, true, (u, v) => {const l = u * whole, a = v * Math.PI * 2; return [l, Math.cos(a) * r(l), Math.sin(a) * r(l)];}, (p, u) => ({c: blend(RUST, SPOT, .25 + .3 * u), rough: .5, thin: r(p[0])}), p => {
      const k = clamp(p[0] / FEELER.step, 0, FEELER.bones - 1e-4), i = Math.floor(k), f = k - i; return f < .5 && i ? [first + i - 1, first + i, smooth(-.5, .5, f)] : f >= .5 && i < FEELER.bones - 1 ? [first + i, first + i + 1, smooth(.5, 1.5, f)] : first + i;
    });
    // Two short feelers behind, which feel the air.
    s.sheet(8, 8, true, (u, v) => {const a = v * Math.PI * 2, w = .42 * Math.sin(Math.PI * (.18 + .8 * u)) + .02; return [-18 - u * 2.0, 3.0 + Math.cos(a) * w * .7 + .25 * u, z * (2.0 + 1.5 * u) + Math.sin(a) * w];}, () => ({c: BROWN, rough: .4}), B.body);
    LEGS.forEach((l, i) => {
      const bone = (n: string) => B[`${n}${side}${i}`], f = l.femur, t = l.tibia, g = l.tarsus;
      s.ball([l.hip[0] + .3, l.hip[1] + .2, l.hip[2] * z * .8], [1.3, .75, 1.7], () => ({c: blend(LEG, BROWN, .4), rough: .3}), B.body, 9, 12);
      s.limb([[-.2, .5, .4], [f * .25, .95, .5], [f * .6, .9, .48], [f * .9, .55, .4], [f + .12, .42, .36]], bone('femur'), (_, u) => ({c: blend(LEG, BROWN, .25 + .35 * smooth(.7, 1, u)), rough: .28}), 16, 10);
      s.limb([[-.15, .38, .34], [t * .15, .42, .36], [t * .7, .36, .32], [t, .40, .36], [t + .1, .2, .2]], bone('tibia'), (_, u) => ({c: blend(LEG, DARK, .25 + .35 * u), rough: .3}), 16, 9);
      s.limb([[-.05, .22, .22], [g * .38, .25, .25], [g * .44, .17, .17], [g * .6, .22, .22], [g * .66, .15, .15], [g * .8, .19, .19], [g * .95, .13, .13], [g, .05, .05]], bone('tarsus'), () => ({c: blend(LEG, SPOT, .2), rough: .4}), 20, 7);
      for (const k of [-1, 1]) s.spike([0, g * .97, 0], [-.3, .8, .6 * k], .55, .05, DARK, bone('tarsus'));
      // The shins bristle with spines.
      const count = 7 + i * 2; for (let n = 0; n < count; n++) {const u = .15 + .82 * n / (count - 1), w = n % 3 - 1; s.spike([-.3 * (w ? .6 : 1), t * u, w * .28], [-.8, .75, w * .75], .95 + .25 * (n % 2), .075, BROWN, bone('tibia'));}
      for (let n = 0; n < 4; n++) s.spike([.6, f * (.35 + .16 * n), .2], [.8, .5, .3], .55, .06, BROWN, bone('femur'));
    });
  }
  const uniforms: CricketUniforms = {uTint: {value: new THREE.Color(1, 1, 1)}, uJaws: {value: -1}, uPixel: {value: 0}};
  const material = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 1, clearcoat: .55, clearcoatRoughness: .22, side: THREE.DoubleSide}); asShell(material, uniforms, 'roach-v1');
  return {geometry: s.geometry(), material, uniforms, shade: contactShade([[66, 32, 56, 27, .72], [64, 32, 40, 18, .45]], 42, 26, -3)};
}
