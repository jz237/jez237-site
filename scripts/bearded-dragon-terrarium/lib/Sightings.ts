import * as THREE from 'three';
import {HIDE} from './Layout';
import type {LizardBrain} from './LizardBrain';
import type {Moment} from './Moments';
import type {PreyKind} from './Prey';

const {clamp, smoothstep} = THREE.MathUtils;
type V = THREE.Vector3;

/** Something the dragon is doing right now that the journal has a page for. */
export interface Sighting {
  moment: Moment;
  /** How good this very instant of it is for a picture (0..1): the arm up, the jaws open. Below LEAST the act is not well under way. */
  worth: number;
  /** What the picture is about: its head, all of it, a hind leg at work, or what is to be seen of it from outside when it lies in the hide. */
  about: 'face' | 'body' | 'leg' | 'hind';
  /** What must be in the picture besides: the prey in its jaws, the raised paw. Seen, not only framed. */
  look?: V[];
  /** What makes it a better picture if it can be seen: the paw that digs. */
  wish?: V[];
  /** What should be in the picture as well, if there is room. */
  round?: V[];
  /** The raised arm from the shoulder down: the head must be seen past it. */
  arm?: V[];
}
export const LEAST = .3;
const EATEN: Record<PreyKind, Moment> = {cricket: 'catch', hornworm: 'worm', roach: 'roach', blueberry: 'berry', ball: 'ball'};

/** What it needs to know. All of it is only read. */
export interface Scene {brain: LizardBrain; raised: V}

/** Where the paw or foot of this side is, or another joint of that limb. */
function limb({rig}: LizardBrain, side: number, hind: boolean, joint: 'upper' | 'lower' | 'hand' = 'hand') {
  const {bones, data} = rig.model, l = data.limbs.find(l => l.side === side && l.kind === (hind ? 'hind' : 'front'))!;
  return new THREE.Vector3().setFromMatrixPosition(bones[l.bones[joint]].matrix);
}

/** What there is to be seen of it in this step; mostly nothing. */
export function sightings({brain: b, raised}: Scene): Sighting[] {
  const {rig, act} = b, I = rig.inputs, t: number = b['modeT'], out: Sighting[] = [], lid: number = b['pose'].lid;
  const add = (moment: Moment, worth: number, about: Sighting['about'], more: Partial<Sighting> = {}) => {if (worth >= LEAST) out.push({moment, worth: Math.min(1, worth), about, ...more});};
  // (A blink spoils a portrait.)
  const awake = lid < .3 ? .6 : 1;
  if (act.startsWith('hunt:')) {
    const prey = b['prey']; if (!prey) return out;
    const phase = act.slice(5), moment = EATEN[prey.kind];
    if (prey.kind === 'ball') {
      // Its snout or its tongue against it.
      const k: number = b['phaseT'], near = prey.pos.distanceTo(rig.mouth) < .035;
      if (near && phase === 'strike') add(moment, .5 + .5 * clamp(I.tongueReach ?? 0, 0, 1), 'face', {look: [prey.pos.clone().setY(prey.pos.y + .012)]});
      if (near && phase === 'shove' && k > .08 && k < .5) add(moment, 1 - 2 * Math.abs(k - .22), 'face', {look: [prey.pos.clone().setY(prey.pos.y + .012)]});
      return out;
    }
    if (!prey.caught || !prey.group.visible || prey.consumed > .5) return out;
    // Well held, and the jaws open on it rather than shut. The first moment is over in a flash and blurs into the pounce.
    const open = smoothstep(I.jaw, .10, .36), whole = 1 - smoothstep(prey.consumed, .1, .5);
    if (phase === 'grip' && b['phaseT'] > .25) add(moment, .55 + .2 * open, 'face', {look: [rig.mouth.clone()]});
    if (phase === 'chew') add(moment, (.45 + .55 * open) * (.4 + .6 * whole), 'face', {look: [rig.mouth.clone()]});
    return out;
  }
  const d = rig.digging, now = b.habits.doing ? b.habits.now : null;
  // Its small habits, each at the instant that shows what it is. (No portrait is taken meanwhile: a yawn is not basking.)
  if (now) {
    const {what, t: at, side} = now, paw = what === 'yawn' || what === 'sneeze' ? null : limb(b, side, what !== 'wipe'), busy = d?.phase ?? 0;
    if (what === 'yawn') add('yawn', smoothstep(I.jaw, .95, 1.24), 'face', {look: [rig.mouth.clone()]});
    // The breath is out and the head down.
    else if (what === 'sneeze') add('sneeze', Math.max(...[.55, 1.25].map(s => smoothstep(at, s + .02, s + .07) * (1 - smoothstep(at, s + .12, s + .24)))), 'face');
    else if (what === 'stretch') add('stretch', smoothstep(busy, .33, .41) * (1 - smoothstep(busy, .74, .80)), 'leg', {look: [paw!]});
    else if (d && d.stroke > 1 && busy < 1) {
      // (Not when it is on its way down again.)
      const there = 1 - smoothstep(paw!.distanceTo(now.paw!), .018, .032);
      if (what === 'scratch') add('scratch', there * (.6 + .4 * Math.sin(Math.PI * busy)), 'leg', {look: [paw!]}); else add('wipe', there * (.35 + .65 * (1 - smoothstep(paw!.distanceTo(rig.snout), .043, .056))), 'face', {look: [paw!]});
    }
    return out;
  }
  if (d?.kind === 'wave') {
    const paw = limb(b, d.side, false), elbow = limb(b, d.side, false, 'lower'), up = paw.y - b.surface.groundAt(paw.x, paw.z);
    add('wave', smoothstep(up, .018, .048) * awake, 'face', {look: [paw], arm: [limb(b, d.side, false, 'upper').lerp(elbow, .5), elbow, elbow.clone().lerp(paw, .5), paw]});
  }
  // In the hide only what sticks out of it can be seen; the picture shows where it is.
  if (b['inDen'] && ['idle', 'shelter', 'sleep'].includes(act) && t > 4 && Math.abs(rig.motion.speed) < .004) {
    const door = [new THREE.Vector3(HIDE.x - .10, .02, HIDE.z + .12), new THREE.Vector3(HIDE.x + .10, .13, HIDE.z + .12)];
    if (!b.night) add('hide', .8, 'hind', {round: door}); else if (lid < .25 && t > 7) add('sleep', .8, 'hind', {round: door});
    return out;
  }
  switch (act) {
    // Stretched out in the warmth; with its mouth open it is a sight.
    case 'bask': if (t > 6 && b.lampOnIt > .35 && !b.night) add('bask', (.62 + .38 * smoothstep(I.jaw, .08, .28)) * awake, 'body'); break;
    case 'sleep': if (t > 7 && lid < .25) add('sleep', .85, 'body'); break;
    case 'graze': {
      const phase = b['grazePhase'], hangs = !!b.dish?.inJaws;
      if (phase === 'chew' && hangs) add('greens', .95 * (1 - smoothstep(b['eatenGreens'], .15, .7)), 'face', {look: [rig.mouth.clone()], round: [b.dish!.centre.clone()]});
      break;
    }
    case 'drink': case 'sip': if (t > 1.5) add('drink', .4 + .6 * clamp(I.tongue / .6, 0, 1), 'face', {look: [rig.mouth.clone()]}); break;
    // Once there is a hollow. Best is the hind foot flung back; a forepaw at work looks much like one that stands.
    case 'dig': if (d && d.kind !== 'wave' && b['dig'].strokes > 5) {
      const kick = d.kind === 'kick', paw = limb(b, d.side, kick);
      add('dig', kick ? .4 + .6 * smoothstep(d.phase, .45, .7) * (1 - smoothstep(d.phase, .85, 1)) : .4 + .25 * Math.sin(Math.PI * clamp(d.phase, 0, 1)), 'body', {wish: [paw], round: [paw]});
    } break;
    case 'petted': if (!b['ducking'] && t > .5) add('stroke', 1 - smoothstep(lid, .2, .7), 'face'); break;
    case 'held': {
      const up = raised.y > .1;
      if (b.status === 'Resting on your hands') add('hands', (up ? .85 : .4) * awake, 'body');
      break;
    }
    case 'water': {
      const bath = b.water as {phase?: string; soaked?: number} | null;
      if (bath?.phase === 'lie' && (bath.soaked ?? 0) > 5) add('bath', .8, 'body');
      break;
    }
    case 'display': {
      const w = b.warning, r = b.rival;
      if (w && b.guest) add('warning', smoothstep(b.guest.black, .45, .95) * (.6 + .4 * smoothstep(I.jaw, .25, .44)), 'body');
      if (b.displayKind !== 'rival' || !r?.glass) break;
      const g = r.glass, c = Math.cos(g.yaw), s = Math.sin(g.yaw), edge = [-.5, .5].map(k => new THREE.Vector3(g.x + c * g.width * k, g.top, g.z - s * g.width * k));
      // At the top of a bob, once its beard is black.
      if (r.phase === 'bob') add('bob', smoothstep(I.beardDark ?? 0, .35, .85) * (.55 + .45 * clamp(I.bob ?? 0, 0, 1)), 'body', {round: edge});
      if (['size', 'bob', 'hold', 'close', 'touch', 'cower'].includes(r.phase) && r.sees(b) === 'itself') add('mirror', r.phase === 'bob' ? .6 : r.phase === 'size' ? .75 : .85, 'body', {round: edge});
      break;
    }
  }
  if ((b.guide as {stroked?: number} | null)?.stroked! > .5 && act === 'held' && lid < .5) add('stroke', .9, 'face');
  return out;
}

/** The picture somebody is looking at. */
export interface Eye {
  camera: THREE.PerspectiveCamera;
  /** Its size on the screen (CSS pixels). */
  width: number; height: number;
  /** Nothing of the case stands between two points. */
  sees(from: V, to: V): boolean;
  /** Nothing of the page lies over the picture there (CSS pixels). */
  open(x: number, y: number): boolean;
}
/** The dragon as it is shown: a few points from its snout to its tail. */
export function shape({brain: {rig}, raised}: Scene) {
  const up = (p: V) => p.clone().add(raised), s = rig.spinePoints();
  return {snout: up(rig.snout), spine: s.map(up), tail: [0, 2, 4].map(i => up(rig.tailPoint(i))), forward: rig.headForward};
}
/** Its trunk (m); and how long that must be on the screen to count as seen, and to be seen well (px). */
const TRUNK = .22, SMALL = 55, LARGE = 260;

/** How well what it does can be seen (0..1), or 0 if it cannot: out of the picture, behind a stone, too small, or its face turned away where that is what counts. */
export function clarity(it: Sighting, scene: Scene, eye: Eye): number {
  const {camera} = eye, from = camera.position, dragon = shape(scene), {spine, snout, tail} = dragon, p = new THREE.Vector3();
  const middle = spine[2], far = from.distanceTo(middle), size = camera.projectionMatrix.elements[5] * eye.height / 2 / far * TRUNK;
  if (size < SMALL) return 0;
  const shown = (q: V) => {
    p.copy(q).project(camera); if (Math.abs(p.x) > .97 || Math.abs(p.y) > .97 || p.z > 1 || p.z < -1) return false;
    return eye.open((p.x + 1) / 2 * eye.width, (1 - p.y) / 2 * eye.height) && eye.sees(from, q);
  };
  let clear: number, covered = false;
  if (it.about === 'hind') {
    const all = [snout, spine[3], spine[4], spine[5], tail[0], tail[1]], n = all.filter(shown).length;
    if (n < 2) return 0; clear = n / all.length;
  } else if (it.about === 'leg') {
    // (The leg itself is asked for below.)
    const all = [spine[1], spine[2], spine[3], spine[4]], n = all.filter(shown).length; if (n < 2) return 0; clear = n / all.length;
  } else {
    // Its head, always; and of the rest as much as may be.
    const head = snout.clone().lerp(spine[0], .35); if (!shown(head) || !shown(spine[0])) return 0;
    covered = it.about === 'face' && (hidden(from, head, dragon) || !!it.arm?.some(q => before(from, head, q.clone().add(scene.raised), .016)));
    const rest = [spine[2], spine[3], spine[4]], n = rest.filter(shown).length;
    if (it.about === 'body' && n < 2) return 0; clear = (n + 1) / 4;
  }
  for (const q of it.look ?? []) if (!shown(p.copy(q).add(scene.raised).clone()) || hidden(from, q.clone().add(scene.raised), dragon)) return 0;
  // (A foot stretched out lies beside the root of the tail, and a paw on a cheek beside the head: either may be behind that.)
  const rod = it.about === 'leg' ? [spine[5], tail[1]] : it.moment === 'wipe' ? [spine[0], snout] : null;
  if (rod) for (const q of it.look!) if ([0, .33, .67, 1].some(k => before(from, q.clone().add(scene.raised), rod[0].clone().lerp(rod[1], k), .013))) return 0;
  const wished = !it.wish || it.wish.every(q => shown(q.clone().add(scene.raised)) && !hidden(from, q.clone().add(scene.raised), dragon));
  // From behind there is no face to be seen; best is from the side or half in front.
  const {forward} = dragon, away = p.subVectors(from, snout).setY(0).normalize(), turned = away.x * forward.x + away.z * forward.z, face = smoothstep(turned, -.85, -.05);
  if (it.about === 'face' && turned < -.55) return 0;
  return (it.about === 'hind' || it.about === 'leg' ? 1 : .4 + .6 * face) * (.84 + .16 * smoothstep(size, SMALL, LARGE)) * (.6 + .4 * clear) * (wished ? 1 : .55) * (covered ? .4 : 1);
}
/** Something as thick as that (radius, m) round `c` lies before `q`. */
function before(from: V, q: V, c: V, r: number) {
  const far = from.distanceTo(q), dir = q.clone().sub(from).divideScalar(far), v = c.clone().sub(from), along = v.dot(dir);
  return along < far - .012 && v.addScaledVector(dir, -along).length() < r;
}
/** Behind its own body or neck. */
const hidden = (from: V, q: V, {spine}: ReturnType<typeof shape>) => spine.slice(1).some((c, i) => before(from, q, c, i > 1 ? .024 : .014));

/** A part of the picture, in shares of its half height, the middle at 0: its centre, and its size. */
export interface Frame {x: number; y: number; w: number; h: number}
/** The least that is shown across (m): nearer than that it is a study of scales. */
const NARROW = {face: .175, body: .34, leg: .22, hind: .36};
export const ASPECT = 4 / 3;

/** What a photographer standing there would take: the animal large, with room before its nose. */
export function frame(it: Sighting, scene: Scene, camera: THREE.PerspectiveCamera): Frame {
  const {snout, spine, tail, forward} = shape(scene), {raised} = scene, up = (p: V) => p.clone().add(raised);
  const paws = scene.brain.rig.pawPlaces.map(up), tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const parts = it.about === 'face' ? [snout, spine[0], spine[1]] : it.about === 'body' ? [snout, ...spine, tail[0], ...paws] : it.about === 'leg' ? [spine[2], spine[4], tail[0]] : [...spine.slice(3), ...tail];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const take = (q: V, r: number) => {
    const v = q.clone().applyMatrix4(camera.matrixWorldInverse), z = Math.max(.02, -v.z);
    x0 = Math.min(x0, (v.x - r) / z); x1 = Math.max(x1, (v.x + r) / z); y0 = Math.min(y0, (v.y - r) / z); y1 = Math.max(y1, (v.y + r) / z);
  };
  for (const q of parts) take(q, .020);
  for (const q of it.look ?? []) take(up(q), it.about === 'leg' ? .028 : .014);
  // (What stands about it widens the picture, but does not make a small thing of the dragon.)
  const near = Math.max(.02, -spine[2].clone().applyMatrix4(camera.matrixWorldInverse).z), own = {x0, x1, y0, y1}, most = .62 / near;
  for (const q of it.round ?? []) {take(up(q), .01); if (x1 - x0 > most || y1 - y0 > most) ({x0, x1, y0, y1} = own);}
  let w = Math.max((x1 - x0) * 1.24, NARROW[it.about] / near), h = (y1 - y0) * 1.30;
  if (w / h > ASPECT) h = w / ASPECT; else w = h * ASPECT;
  const side = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).dot(forward);
  // Never more than a little beyond what the visitor sees.
  const view = 1.15 * Math.min(2 * tan * camera.aspect, 2 * tan * ASPECT), k = Math.min(1, view / w);
  const cx = (x0 + x1) / 2 + side * w * (it.about === 'hind' || it.about === 'leg' ? 0 : .06), cy = (y0 + y1) / 2 + h * .02, head = up(it.about === 'leg' ? it.look![0] : scene.brain.rig.snout).applyMatrix4(camera.matrixWorldInverse), z = Math.max(.02, -head.z);
  // Cut short, it is the head that stays in, or the leg that this is about.
  const f = {x: THREE.MathUtils.lerp(head.x / z, cx, k * k), y: THREE.MathUtils.lerp(head.y / z, cy, k * k), w: w * k, h: h * k};
  return {x: f.x / tan, y: f.y / tan, w: f.w / tan, h: f.h / tan};
}
