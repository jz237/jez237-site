import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Feature} from './Tools';
import type {Moment} from './PoseInterpolation';
import type {Prey} from './Prey';
import {TANK} from './Case';
import {groundHeight} from './Ground';
import type {Sightlines} from './Sightlines';

/** What is kept of a catch: so long before and after it (s); and what is shown of it goes at this speed, and at that one when the tongue is out. */
const BEFORE = 1.25, AFTER = 1.0, SLOW = .42, SLOWEST = .085;
/** So long the button is offered after a catch (s of the visitor's time). */
const OFFER = 14;
const {smoothstep, lerp, clamp} = THREE.MathUtils;

/** One step of it: where everything was, and what of the dragon and its prey is not a place. */
interface Entry {
  time: number; moment: Moment; snout: THREE.Vector3; mouth: THREE.Vector3; prey: THREE.Vector3;
  floor: number; water: number; jaws: number | null; free: boolean; shade: boolean;
}
interface Catch {tape: Entry[]; at: number; prey: Prey; forward: THREE.Vector3}

/** How fast the replay runs, so long before (-) or after the catch (s). */
export const speedAt = (t: number) => lerp(SLOW, SLOWEST, smoothstep(t, -.42, -.24) * (1 - smoothstep(t, .10, .32)));

/**
 * The last catch once more: slowly, and from close by. While the dragon has
 * something in view every step is kept for a moment; when it has caught it, the
 * seconds round that are put aside and offered. Meanwhile time stands still in
 * the case, and it goes on afterwards as if nothing had been shown.
 */
export class Replay implements Feature {
  private tape: Entry[] = [];
  private spare: Entry[] = [];
  private last: Catch | null = null;
  private pending: {prey: Prey; at: number; forward: THREE.Vector3} | null = null;
  private was: Prey | null = null;
  private button = document.createElement('button');
  private offered = 0;
  /** Of the one that is being shown: where it is (s), and everything to be put back. */
  private playing: {t: number; index: number; guest: {position: THREE.Vector3; quaternion: THREE.Quaternion; fov: number}; restore: () => void; side: number; up: number; far: number; aim: THREE.Vector3} | null = null;

  constructor(private app: DesertTerrarium) {
    const {button} = this, {view} = app, grab = view.onGrab;
    button.id = 'replay'; button.hidden = true; button.onclick = () => this.playing ? this.stop() : this.start(); document.body.append(button);
    app.tools.add({id: 'replay', group: 'view', label: 'Replay last catch', key: 'L', act: () => this.start(), ready: () => !!this.last && !this.playing && !app.standstill});
    view.onGrab = () => {if (this.playing) this.stop(); else grab?.();};
    // (Its own button stops it as well, and a picture or a film can be taken of it.)
    addEventListener('pointerdown', e => {if (this.playing && !(e.target as Element | null)?.closest?.('#replay,#photo,#clip,#snap,#scene')) this.stop();}, {capture: true});
    addEventListener('keydown', e => {if (this.playing && !e.ctrlKey && !e.metaKey && !e.altKey && !['p', 'c', 'escape', 'shift', 'tab', 'enter', ' '].includes(e.key.toLowerCase())) this.stop();}, {capture: true});
  }

  // ---------------------------------------------------------------- keeping
  /** After everything of this step has been put where it is shown. */
  record() {
    const {app, tape} = this, {brain, rig, lizard, time} = app, prey: Prey | null = brain['prey'] ?? null;
    // (Also before it has made up its mind: a catch can be over in a moment.)
    const of = prey ?? this.pending?.prey ?? app.insects.nearest(rig.snout);
    if (!of) {if (tape.length) this.spare.push(...tape.splice(0)); this.was = null; return;}
    const e = this.spare.pop() ?? {time: 0, moment: {nodes: [], at: new Float32Array(0), values: []}, snout: new THREE.Vector3(), mouth: new THREE.Vector3(), prey: new THREE.Vector3(), floor: 0, water: 0, jaws: null, free: true, shade: true};
    e.time = time; app.poses.keep(e.moment, app.camera); e.snout.copy(rig.snout); e.mouth.copy(rig.mouth); e.prey.copy(of.pos); e.floor = lizard.tongueFloor; e.water = lizard.tongueWater; e.jaws = of.jaws; e.free = !of.caught; e.shade = !of.airborne && !of.caught;
    tape.push(e);
    if (prey?.caught && this.was === prey && tape.length > 1 && tape[tape.length - 2].free && !this.pending) this.pending = {prey, at: time, forward: rig.headForward.clone()};
    this.was = of;
    const from = (this.pending?.at ?? time) - BEFORE; while (tape.length && tape[0].time < from) this.spare.push(tape.shift()!);
    const p = this.pending; if (!p || time < p.at + AFTER) return;
    this.pending = null; if (this.last) this.spare.push(...this.last.tape); this.spare.length = Math.min(this.spare.length, 180);
    this.last = {tape: tape.splice(0), at: p.at, prey: p.prey, forward: p.forward}; this.was = null; this.offer('Replay the catch', OFFER); app.tools.refresh();
  }
  after(dt: number) {if (this.offered > 0 && (this.offered -= dt / this.app.pace) <= 0) this.button.hidden = true;}

  private offer(text: string, seconds: number) {
    const i = document.createElement('i'); this.button.replaceChildren(i, text); this.button.classList.remove('on'); this.button.hidden = false; this.offered = seconds;
  }

  // ---------------------------------------------------------------- showing
  private start() {
    const {app, last} = this; if (!last || this.playing || app.standstill) return;
    app.watching.stop(); app.tools.close(); app.tools.pick(null); app.watching.dissolve(450);
    const {prey, tape} = last, {insects, lizard, post} = app, {settings} = post;
    // What was eaten is there once more; what came in later is not there yet.
    const known = new Set(tape[0].moment.nodes), gone = !prey.group.parent, hidden: THREE.Object3D[] = [];
    if (gone) insects.group.add(prey.group);
    for (const o of insects.group.children) if (o !== prey.group && o.visible && !known.has(o)) {o.visible = false; hidden.push(o);}
    const {jaws, group: {visible}} = prey, shade = (prey as {pose?: {shade?: THREE.Object3D}}).pose?.shade, dark = shade?.visible, floor = lizard.tongueFloor, water = lizard.tongueWater, before = {dof: settings.dof, focus: settings.focus, aperture: settings.aperture};
    prey.group.visible = true;
    const restore = () => {
      if (gone) {insects.group.remove(prey.group); (prey as {dispose?: () => void; pose?: {dispose(): void}}).pose?.dispose(); (prey as {dispose?: () => void}).dispose?.();}
      for (const o of hidden) o.visible = true;
      prey.jaws = jaws; prey.group.visible = visible; if (shade) shade.visible = dark!; lizard.tongueFloor = floor; lizard.tongueWater = water; Object.assign(settings, before);
    };
    this.playing = {t: tape[0].time, index: 0, guest: {position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 28}, restore, side: 0, up: .2, far: .2, aim: new THREE.Vector3()};
    this.choose(last); this.show(0); app.view.lend(this.playing.guest); app.poses.cut(); app.standstill = dt => this.step(dt);
    this.button.replaceChildren(document.createElement('i'), 'Slow motion', Object.assign(document.createElement('small'), {textContent: 'stop'})); this.button.classList.add('on'); this.button.hidden = false; this.offered = 0; document.body.classList.add('replaying');
  }

  /** From the side, a little from the front, where nothing stands between and the case is behind it. */
  private choose({tape, at, forward}: Catch) {
    const {app} = this, p = this.playing!, w = app.watching; w['build'](); w['visitors'](); const sight = w['sight'] as Sightlines;
    const e = tape.find(e => e.time >= at) ?? tape[tape.length - 1], first = tape.find(e => e.time >= at - .3) ?? e, middle = this.middle(e, new THREE.Vector3()), from = new THREE.Vector3(), away = Math.atan2(forward.x, forward.z), tan = Math.tan(THREE.MathUtils.degToRad(14));
    const near = Math.max(.040 / tan, .043 / tan / app.camera.aspect); let best = Infinity; p.aim.copy(this.middle(tape[0], from));
    for (const far of [near, near * .8, near * .62]) for (const up of [.14, .26, .42, .62]) for (let a = .7; a <= 1.75; a += .15) for (const s of [-1, 1]) {
      const side = away + s * a, eye = this.place(side, up, far, middle, from);
      const inside = Math.abs(eye.x) < TANK.w / 2 - .01 && eye.z > -TANK.d / 2 + .01; if (!inside || eye.y < groundHeight(eye.x, eye.z) + .008 || eye.z < TANK.d / 2 && !sight.clear(eye, .008)) continue;
      if (!sight.sees(eye, e.mouth) || !sight.sees(eye, new THREE.Vector3(first.prey.x, first.prey.y + .004, first.prey.z))) continue;
      // Looking out of the front there is only the room.
      const out = Math.max(0, -Math.cos(side)), cost = Math.abs(a - 1.2) + .5 * up + 2.2 * out + 1.5 * (1 - far / near);
      if (cost < best) {best = cost; p.side = side; p.up = up; p.far = far;}
    }
    if (best === Infinity) {p.side = Math.cos(away + 1.3) > Math.cos(away - 1.3) ? away + 1.3 : away - 1.3; p.up = .9; p.far = near;}
  }
  private middle(e: Entry, to: THREE.Vector3) {return to.copy(e.mouth).lerp(e.prey, e.free ? .30 : .15);}
  private place(side: number, up: number, far: number, at: THREE.Vector3, to: THREE.Vector3) {return to.set(Math.sin(side) * Math.cos(up), Math.sin(up), Math.cos(side) * Math.cos(up)).multiplyScalar(far).add(at);}

  /** While the case stands still. */
  private step(dt: number) {
    const p = this.playing!, {tape, at} = this.last!; p.t += dt * speedAt(p.t - at);
    if (p.t >= tape[tape.length - 1].time) {this.stop(); return;}
    this.show(dt);
  }
  private show(dt: number) {
    const {app} = this, p = this.playing!, {tape, prey} = this.last!, {settings} = app.post;
    while (p.index < tape.length - 2 && tape[p.index + 1].time <= p.t) p.index++;
    const a = tape[p.index], b = tape[p.index + 1], k = clamp((p.t - a.time) / (b.time - a.time), 0, 1);
    app.poses.play(a.moment, b.moment, k);
    app.lizard.tongueFloor = a.floor; app.lizard.tongueWater = a.water; prey.jaws = a.jaws; const {shade} = (prey as {pose?: {shade?: THREE.Object3D}}).pose ?? {}; if (shade) shade.visible = a.shade;
    const goal = this.middle(a, new THREE.Vector3()).lerp(this.middle(b, new THREE.Vector3()), k); p.aim.lerp(goal, dt ? 1 - Math.exp(-dt / .35) : 1);
    // A slow move round it, and nearer.
    const share = (p.t - tape[0].time) / (tape[tape.length - 1].time - tape[0].time), {guest} = p, eye = new THREE.PerspectiveCamera();
    this.place(p.side + .16 * (share - .5), p.up, p.far * (1.12 - .16 * smoothstep(share, 0, .75)), p.aim, eye.position); eye.lookAt(p.aim); guest.position.copy(eye.position); guest.quaternion.copy(eye.quaternion);
    settings.dof = app.watching['canBlur'] && app.watching['lens']; settings.focus = eye.position.distanceTo(a.mouth); settings.aperture = .4;
    app.watching['surround'](app.brain.heat);
  }

  /** Ends it; false if none is shown. */
  stop() {
    const {app, playing: p} = this; if (!p) return false;
    app.watching.dissolve(450); this.playing = null; p.restore(); app.poses.play(null); app.standstill = null;
    if (app.view.guest === p.guest) app.view.giveBack(false);
    app.watching['room']!.group.visible = false; for (const o of app.habitat.outside) o.visible = true;
    app.poses.cut(); document.body.classList.remove('replaying'); this.offer('Replay again', 9); app.tools.refresh(); return true;
  }
}
