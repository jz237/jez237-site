import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Feature} from './Tools';
import {qualityLevels} from './AdaptiveQuality';
import {Director} from './Director';
import type {LizardRig} from './LizardRig';
import {DragonEye} from './DragonEye';
import {Room} from './Room';
import {TANK} from './Case';
import {Sightlines} from './Sightlines';
import type {Doing, Habit} from './Habits';

/** Untouched for so long (s), the film begins by itself. */
export const IDLE = 25;
/** So far into a habit (s) the film still comes in for it. */
const IN_TIME: Record<Habit, number> = {yawn: .9, sneeze: .1, stretch: 1.8, scratch: 1.2, wipe: 1};
/** A hand on the desk moves the mouse a little; this far (px) within a second means it. */
const NUDGE = 14;

/** The dragon where it is seen: higher than where it is, while the visitor's hands hold it up. */
function shownRig(rig: LizardRig, raised: THREE.Vector3) {
  const up = (p: THREE.Vector3) => raised.y ? p.clone().add(raised) : p, all = (ps: readonly THREE.Vector3[]) => raised.y ? ps.map(up) : ps;
  return {get snout() {return up(rig.snout);}, get mouth() {return up(rig.mouth);}, get headForward() {return rig.headForward;}, inputs: rig.inputs, get motion() {return rig.motion;},
    get pawPlaces() {return all(rig.pawPlaces);}, spinePoints: () => all(rig.spinePoints()), tailPoint: (i: number) => up(rig.tailPoint(i)), model: rig.model};
}

/**
 * Other eyes than the visitor's: the automatic camera, which films the dragon
 * and starts by itself when nobody touches anything, and the dragon's own.
 */
export class Watching implements Feature {
  mode: 'film' | 'eye' | null = null;
  /** The film began by itself: any touch ends it. */
  private self = false;
  /** The finger that is down now has only ended the film; it does not knock on the glass as well. */
  woke = false;
  /** Switched off for the rest of this visit. */
  private never = false;
  private idle = 0; private last = 0;
  private moved = 0; private movedAt = 0; private from: {x: number; y: number} | null = null;
  private director?: Director; private eye?: DragonEye; private room?: Room; private sight?: Sightlines;
  /** The lens can blur what is out of focus: its shader is there. */
  private lens = false;
  private known = new Set<THREE.Object3D>();
  private still = matchMedia('(prefers-reduced-motion:reduce)');
  private label = document.createElement('button');
  private veil = document.createElement('canvas');
  private usual = {exposure: 0, vignette: 0};
  private dragging: {id: number; x: number; y: number} | null = null;
  private labelTimer = 0;
  private wakeTimer = 0;
  /** Not in a picture taken without controls, nor in a page that a script draws. */
  private auto = !['ui', 'capture', 'frames', 'film'].some(k => new URLSearchParams(location.search).has(k));

  constructor(private app: DesertTerrarium) {
    const {tools, view} = app, {label, veil} = this;
    this.usual.exposure = app.post.settings.exposure; this.usual.vignette = app.post.settings.vignette;
    for (const o of app.scene.children) this.known.add(o);
    tools.add({id: 'film', group: 'view', label: 'Automatic camera', key: 'A', act: () => this.mode === 'film' && !this.self ? this.leave() : this.enter('film', false), on: () => this.mode === 'film'},
      {id: 'eye', group: 'view', label: 'Dragon’s eye', key: 'E', act: () => this.mode === 'eye' ? this.leave() : this.enter('eye', false), on: () => this.mode === 'eye'});
    label.id = 'watching'; label.hidden = true; veil.id = 'dissolve'; veil.hidden = true; veil.setAttribute('aria-hidden', 'true');
    label.onclick = () => this.pressed();
    document.body.append(veil, label);
    view.mayGlide = () => this.clearWay();
    view.onGrab = () => {if (this.mode === 'film') this.leave();};
    const own = (e: Event) => !!(e.target as Element | null)?.closest?.('#watching,#replay,#photo,#clip,#snap');
    addEventListener('pointerdown', e => {
      if (e.isPrimary) this.down.clear();
      this.down.add(e.pointerId);
      this.moved = 0; this.from = null;
      this.woke = false;
      if (own(e)) {this.idle = 0; return;}
      this.woke = this.self && !!this.mode; this.touched();
      // The controls come back under the finger that woke the page: they are not to be pressed by it.
      if (this.woke) {clearTimeout(this.wakeTimer); document.body.classList.add('waking');}
      if (this.mode !== 'eye' || e.target !== app.renderer.domElement) return;
      // In its eye a drag looks aside; the controls keep out of it.
      app.controls.enabled = false;
      if (!this.dragging && !app.tools.active?.press) this.dragging = {id: e.pointerId, x: e.clientX, y: e.clientY};
    }, {capture: true});
    addEventListener('pointermove', e => {
      const d = this.dragging;
      if (d && !e.buttons) this.dragging = null;
      else if (d && d.id === e.pointerId && this.eye) {
        const k = THREE.MathUtils.degToRad(app.camera.fov) / innerHeight;
        this.eye.look((e.clientX - d.x) * k, (e.clientY - d.y) * k); d.x = e.clientX; d.y = e.clientY;
      }
      if (this.from) {if (e.timeStamp - this.movedAt > 1000) {this.moved = 0; this.movedAt = e.timeStamp;} this.moved += Math.hypot(e.clientX - this.from.x, e.clientY - this.from.y);} else this.movedAt = e.timeStamp;
      this.from = {x: e.clientX, y: e.clientY};
      if (this.moved > NUDGE || e.buttons) {this.moved = 0; this.touched();}
    }, {capture: true, passive: true});
    for (const end of ['pointerup', 'pointercancel'] as const) addEventListener(end, e => {if (this.woke) this.wakeTimer = window.setTimeout(() => document.body.classList.remove('waking'), 400);}, {capture: true});
    for (const end of ['pointerup', 'pointercancel'] as const) addEventListener(end, e => {if (this.dragging?.id === e.pointerId) {this.dragging = null; if (this.eye) this.eye.pull.held = false;}});
    for (const end of ['pointerup', 'pointercancel'] as const) addEventListener(end, e => this.released(e.pointerId), {capture: true});
    addEventListener('blur', () => this.down.clear());
    addEventListener('wheel', e => {if (this.mode === 'film' && e.target === app.renderer.domElement) this.leave(); this.touched();}, {capture: true, passive: true});
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      // What the keyboard was on before the film began is not to be seen: Enter only wakes the page.
      if (this.self && this.mode && (k === 'escape' || k === 'enter' || k === ' ')) {e.preventDefault(); e.stopImmediatePropagation(); this.touched(); return;}
      // (A picture can be taken of the film; and A means the film itself.)
      if (k !== 'p' && k !== 'c' && k !== 'shift' && !(k === 'a' && this.self)) this.touched();
      if (k === 'a' && this.self) {e.stopImmediatePropagation(); this.leave();}
    }, {capture: true});
  }

  /** Leaves the film or the dragon's eye; false if neither is shown. */
  stop() {if (!this.mode) return false; this.leave(); return true;}
  /** What a pointer does in the picture that is shown now, if it is not the visitor's own. */
  get hint() {return this.mode === 'eye' ? 'Drag to look around · choose “leave” above to come back' : this.mode ? 'Drag to take the camera back' : '';}

  /** Something worth a close look is about to happen: if nobody has touched anything for a while, the film need not wait longer. */
  soon(still = 6) {
    // (An open menu is being read, and on a small screen the card with a new photo lies where the dragon would be.)
    if (!this.mode && this.idle > still && !document.querySelector('.menu .list:not([hidden]), #snap:not(.off)')) this.idle = IDLE + 1;
    return !!this.mode;
  }
  /** A small habit it is at or about to begin, raised with the dragon. */
  private get habit(): Doing | null {const {brain, raised} = this.app, now = brain.habits.now; if (now?.paw && raised.y) now.paw = now.paw.clone().add(raised); return now;}
  /** One of those is nothing from across the case: whoever only looks on sees it from near. A view they have chosen for themself stays, and so do hands held in, a thing in hand and a picture that is shown already. */
  private habits() {
    const {app} = this, {view} = app; if (this.mode || view.guest || view.mode !== 'home' || view.offered !== null || app.tools.active) return;
    const now = this.habit; if (now && now.t < IN_TIME[now.what]) this.soon();
  }
  /** A finger or button is down, or the visitor is filming for themself: neither wants another picture now. */
  private down = new Set<number>();
  /** This finger or button is up again. Whoever keeps that to themself has to say so here. */
  released(id: number) {this.down.delete(id); this.idle = 0;}
  private get engaged() {return this.down.size > 0 || document.getElementById('filming')?.hidden === false;}

  /** The visitor is there. */
  private touched() {this.idle = 0; if (this.self && this.mode) this.leave(true);}

  /** Counts the seconds in which nobody does anything. */
  before() {
    const now = performance.now(), dt = Math.min(.25, (now - this.last) / 1000); this.last = now;
    if (this.mode || this.never || !this.auto || this.still.matches || document.hidden || this.dragging || this.engaged) {if (!this.mode) this.idle = 0; return;}
    this.idle += dt; this.habits();
    if (this.idle > IDLE && document.body.classList.contains('ready')) this.enter('film', true);
  }

  /** After the dragon has moved: where is it seen from? */
  after(dt: number) {
    const {app, mode} = this;
    if (!mode) {if (app.pace !== 1 && this.slowed) {app.pace = 1; this.slowed = false;} return;}
    if (!app.view.guest) return this.end();
    const real = dt / app.pace, {settings} = app.post, day = app.brain.heat;
    app.controls.enabled = mode !== 'eye';
    if (mode === 'film') {
      const d = this.director!; d.calm = this.still.matches;
      if (d.step(real, app.camera.aspect)) {this.visitors(); app.view.onCut?.();}
      app.pace = d.pace; this.slowed = d.pace !== 1;
      settings.dof = d.iris > 0 && this.canBlur && this.lens; settings.focus = d.focus; settings.aperture = d.iris;
      // A film camera opens up in the dark: at night, and in the shade of the hide.
      settings.exposure = this.usual.exposure * (1 + .30 * (1 - day)) * (1 + .45 * d.shade);
    } else {
      this.eye!.step(real, app.camera.aspect, app.brain.act, this.quarry); this.eye!.shown.position.add(app.raised);
      // The blow itself is over in a tenth of a second: slowed a little, it can be followed.
      const act = app.brain.act, want = this.still.matches ? 1 : act === 'hunt:strike' ? .38 : act === 'hunt:fix' ? .7 : 1;
      app.pace += (want - app.pace) * (1 - Math.exp(-real / (want < app.pace ? .08 : .4))); if (Math.abs(app.pace - 1) < .004) app.pace = 1; this.slowed = app.pace !== 1;
      const shut = this.eye!.shut; settings.vignette = .62 + .38 * shut;
      // A dark picture has to say why it is dark.
      const said = shut > .8 ? 'Dragon’s eye (closed)' : 'Dragon’s eye', words = this.label.childNodes[1]; if (words && words.textContent !== said) words.textContent = said; settings.exposure = this.usual.exposure * (1 + .30 * (1 - day)) * (1 - .90 * shut * shut);
    }
    app.sound.pace = app.pace; this.surround(day);
  }
  /** Seen from in the case, there is a room beyond the glass; from in front of it, all is as the visitor has it. */
  private surround(day: number) {
    // (The camera itself moves there only later in this step: at a cut its place would be that of the last shot.)
    const inside = (this.app.view.guest ?? this.app.camera).position.z < TANK.d / 2, {group} = this.room!;
    this.room!.set(day); if (group.visible === inside) return;
    group.visible = inside; for (const o of this.app.habitat.outside) o.visible = !inside;
  }
  private slowed = false;
  /** Where its prey is, as long as that is not in its jaws. */
  private get quarry() {const prey = this.app.brain['prey']; return prey && !prey.caught ? prey.pos : null;}
  /** Depth of field costs as much as the rest of the finishing together: only where there is time for it. */
  private get canBlur() {return this.app.quality.level < 2 && qualityLevels[this.app.quality.level].samples > 0 && this.app.post.samples > 0;}

  /** What others have put into the case since the last look: no camera may stand in it. */
  private visitors() {
    const {app} = this, own = new Set<THREE.Object3D>([app.insects.group, app.grains.mesh, app.lizard.root, app.dish.group, this.room!.group]);
    this.sight!.visit(app.scene.children.filter(o => o.visible && !this.known.has(o) && !own.has(o)));
  }

  /** Everything these eyes need, in pieces small enough to be done between two pictures. */
  private *making() {
    const {app} = this, {habitat, brain} = app, sight = this.sight = new Sightlines(app.surface);
    // Everything that fills room without being solid to the dragon.
    const solid = new Set<THREE.Object3D>(habitat.hard.map(h => h.mesh));
    // The visitor's arms reach in through the front.
    sight.outside = p => app.view.offered !== null && Math.abs(p.x - app.view.offered) < .30 && p.y < .55 && p.z < TANK.d / 2 + 1;
    for (const o of habitat.group.children) if (!solid.has(o) && (o.name === 'seen-only-outcrop' || o.name.startsWith('photographic'))) {sight.add(o); yield;}
    this.director = new Director({surface: app.surface, sight, rig: shownRig(app.rig, app.raised), raised: app.raised, act: () => brain.act, prey: () => brain['prey'],
      way: () => brain['path'].slice(brain['pathI']), crickets: () => [...app.insects.crickets, ...app.insects.others.filter(c => c.kind !== 'ball' && !c.hidden)], home: (p, t) => app.view.home(p, t),
      habit: () => this.habit, wild: () => app.weather.cloud > .8,
      glass: () => {const r = brain.act === 'display' && brain.displayKind === 'rival' ? brain.rival : null; return r?.glass ? {x: r.glass.x, z: r.glass.z, yaw: r.glass.yaw, waves: r.answer === 'yield'} : null;}}, Math.floor(performance.now()));
    this.eye = new DragonEye(app.rig, app.surface, sight);
    this.room = new Room(habitat.outside[0].material as THREE.Material); this.room.group.visible = false; app.scene.add(this.room.group);
  }
  private rest = this.making();
  /** What is still to be done of it, or only the next piece; true if there is more. */
  private build(all = true) {let more; do more = !this.rest.next().done; while (more && all); return more;}
  /** The same in advance, between the visitor's first looks round (see Ahead.ts). */
  readonly pieces = [() => this.build(false), () => this.app.compile(this.room!.group), () => this.focus()];
  private async focus() {await this.app.post.prepare(); this.lens = true;}

  private enter(mode: 'film' | 'eye', self: boolean) {
    const {app} = this; this.build(); if (!this.lens) {void app.compile(this.room!.group); void this.focus();}
    // (A sneeze does not wait for a slow one.)
    this.dissolve(this.habit ? 450 : self ? 1100 : 550);
    if (this.mode) this.tidy();
    this.mode = mode; this.self = self; this.idle = 0; this.dragging = null;
    if (mode === 'film') {
      this.visitors(); this.director!.calm = this.still.matches; this.director!.start(); this.director!.step(1 / 60, app.camera.aspect); app.view.lend(this.director!.shown);
    } else {this.eye!.start(); this.eye!.step(1 / 60, app.camera.aspect, app.brain.act); app.view.lend(this.eye!.shown);}
    this.surround(app.brain.heat); document.body.classList.toggle('film-self', self);
    this.say(mode === 'eye' ? 'Dragon’s eye' : 'Automatic camera', mode === 'eye' ? 'leave' : self ? 'keep it off' : 'leave');
    app.tools.refresh();
  }

  /** Back to the visitor's own place. `touch`: they have only just moved; the label stays a moment for those who never want it again. */
  private leave(touch = false) {
    if (!this.mode) return;
    const self = this.self; this.app.view.giveBack(); this.end();
    if (touch && self) {this.offer = true; this.label.hidden = false; clearTimeout(this.labelTimer); this.labelTimer = window.setTimeout(() => {this.offer = false; this.label.hidden = true;}, 6000);}
  }
  private offer = false;

  private end() {
    this.tidy(); this.mode = null; this.self = false; this.idle = 0; this.dragging = null;
    this.label.hidden = true; document.body.classList.remove('film-self'); this.app.controls.enabled = true; this.app.tools.refresh();
  }
  /** Everything as the visitor's own view has it. */
  private tidy() {
    const {app} = this, {settings} = app.post;
    settings.dof = false; settings.focus = 0; settings.exposure = this.usual.exposure; settings.vignette = this.usual.vignette;
    app.pace = 1; app.sound.pace = 1; this.slowed = false;
    this.room!.group.visible = false; for (const o of app.habitat.outside) o.visible = true;
  }

  private pressed() {
    if (this.self || this.offer) {this.never = true; this.app.say('The automatic camera stays off. You’ll find it under View.');}
    if (this.offer) {this.offer = false; clearTimeout(this.labelTimer); this.label.hidden = true;}
    this.leave();
  }
  private say(what: string, how: string) {
    const {label} = this; clearTimeout(this.labelTimer); this.offer = false;
    const i = document.createElement('i'), s = document.createElement('small'); s.textContent = how; label.replaceChildren(i, what, s); label.hidden = false;
  }

  /** May the camera fly from here to the visitor's place? Otherwise the pictures melt into each other. */
  private clearWay() {
    const {app} = this, {camera, view} = app, look = camera.getWorldDirection(new THREE.Vector3());
    if (!this.still.matches && this.mode === 'film' && look.z < -.2 && this.sight!.way(camera.position, view.visitor, .02)) return true;
    this.dissolve(500); return false;
  }

  /** The picture as it is now stays for a moment and fades over what comes next. */
  dissolve(ms: number) {
    const {app, veil} = this, from = app.renderer.domElement, k = Math.min(1, 1600 / Math.max(from.width, from.height));
    if (document.hidden || !from.width) return;
    // The canvas keeps its picture only until it has been shown: it is drawn once more.
    app.drawPose(app.simulationClock.alpha);
    veil.width = Math.round(from.width * k); veil.height = Math.round(from.height * k); veil.getContext('2d')!.drawImage(from, 0, 0, veil.width, veil.height);
    veil.hidden = false; veil.getAnimations().forEach(a => a.cancel());
    veil.animate([{opacity: 1}, {opacity: 0}], {duration: ms, easing: 'ease-in-out', fill: 'forwards'}).onfinish = () => {veil.hidden = true; veil.width = veil.height = 1;};
  }
}
