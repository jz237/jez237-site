import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Feature} from './Tools';
import type {Big} from './Stage';
import type {LizardBrain} from './LizardBrain';
import type {SandUniforms} from './SandMaterial';
import {tubeOver} from './Habitat';
import {PLANTS} from './DesertPlants';
import {TANK} from './Case';
import {FRONT, HIDE, HOME, KEPT, LAYOUT, LEDGE, MOVED, TRIED} from './Layout';
import {Tasting} from './Tasting';
import {PIECES, STEP, copyOf, extras, outcropAt, roomFor, same, written, type Arrangement, type Piece, type Spot} from './Places';

const NAMES: Record<Piece, string> = {ledge: 'The warm ledge', hide: 'The cool hide', log: 'The driftwood', greens: 'The dish of greens', water: 'The water bowl'};
/** What the page has to know when it opens anew with another arrangement; the picture is shown by index.html before anything else is there. */
const STILL = 'bearded-dragon-still', RETURN = 'bearded-dragon-return';
interface Return {back?: true; failed?: true; hours: number; running: boolean; morph: string; needs: Record<string, number | boolean>; temp: number; eaten: number[]; sound?: boolean; moved?: Piece}
const session = {
  get(key: string) {try {return sessionStorage.getItem(key);} catch {return null;}},
  set(key: string, text: string) {try {sessionStorage.setItem(key, text); return true;} catch {return false;}},
  drop(key: string) {try {sessionStorage.removeItem(key);} catch {/* There was none. */}},
};
/** The piece that has been moved the farthest. */
const farthest = (a: Arrangement, b: Arrangement) => PIECES.map(p => ({p, far: Math.hypot(a[p].x - b[p].x, a[p].z - b[p].z)})).filter(m => m.far > .05).sort((m, n) => n.far - m.far)[0]?.p;
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Whether the dragon can live in the case as it stands: up to the lamp and down
 * again, into the hide and out, to both dishes and to the front glass. The rule
 * in Places.ts sees to that; this asks the map of the real stones once more.
 */
export function livable(brain: LizardBrain): string | null {
  const {nav} = brain, front = nav.nearestWalkable(0, FRONT - .2, nav.mainRegion);
  if (!front) return 'the sand';
  const lamp = brain['baskSpot'], ways: [string, readonly number[] | null][] = [['the lamp', nav.reachable(lamp[0], lamp[1]) ? lamp : null], ['the hide', brain['sleepSpot']], ['the water', brain['drinkSpot']()], ['the greens', brain['grazeSpot']()]];
  for (const [name, at] of ways) {
    if (!at) return name;
    for (const [a, b] of [[front, at], [at, front]]) {
      const way = nav.path(a[0], a[1], b[0], b[1]), end = way?.at(-1);
      if (!end || Math.hypot(end[0] - b[0], end[1] - b[1]) > .05) return name;
    }
  }
  return brain.surface.heightAt(lamp[0], lamp[1]) > .2 && Math.hypot(lamp[0] - LEDGE.x, lamp[1] - LEDGE.z) < .16 && brain.surface.roofed(brain['sleepSpot'][0], brain['sleepSpot'][1] - .06) ? null : 'the lamp';
}

/**
 * Moving the furniture. The dragon and all that is loose are out of the case
 * meanwhile, and its time stands still. The pieces themselves are moved about,
 * each with its lamp; plants and small stones make way. What the dragon walks on
 * is not changed here: a new arrangement is kept and the page opened anew with
 * it, behind a picture of the case as it was left.
 */
export class Arrange implements Feature, Big {
  readonly called = 'the furniture'; readonly comes = 'the furniture can be moved'; readonly quick = true;
  /** The case is the visitor's to arrange. */
  inside = false;
  private plan = copyOf(LAYOUT);
  /** The others go back to where they stood in this one if they can. */
  private from = copyOf(LAYOUT);
  private chosen: Piece | null = null;
  private held: {x: number; z: number; y: number; id: number} | null = null;
  /** Where each piece is shown, on its way to its place, and how far it is lifted. */
  private shown = {} as Record<Piece, {x: number; z: number; up: number}>;
  private pieces = {} as Record<Piece, THREE.Object3D[]>;
  private home = new Map<THREE.Object3D, THREE.Vector3>();
  private plants: (THREE.Object3D | null)[] = [];
  /** Plants that had no room before and have it now. */
  private fresh: THREE.Object3D[] = [];
  private guest = {position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 33};
  private flight = {position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), to: new THREE.Vector3(), look: new THREE.Quaternion(), t: 1, took: 1.1};
  private leaving: 'done' | 'cancel' | null = null;
  private page?: {root: HTMLElement; name: HTMLElement; note: HTMLElement; done: HTMLButtonElement; first: HTMLButtonElement};
  private ray = new THREE.Raycaster();
  private still = matchMedia('(prefers-reduced-motion:reduce)');
  private back: Return | null = null;
  private seen = 0;
  /** Where it stood when it was back in a changed case, until it has gone out from there. */
  private start: Spot | null = null;
  private tastes = false; private told = false;
  /** What it is on its way to, or busy with. */
  private tasting: Tasting | null = null;
  /** Chosen with the keyboard: it stays lifted, so that one sees which it is. */
  private keys = false;

  constructor(private app: DesertTerrarium) {
    app.tools.add({id: 'arrange', group: 'play', label: 'Move the furniture', key: 'V', act: () => this.ask(), on: () => this.inside});
    this.arrive();
    addEventListener('keydown', e => this.key(e), {capture: true});
    addEventListener('resize', () => {if (this.inside && !this.leaving) this.look(.3);});
  }

  // ---------------------------------------------------------------- coming and going
  private ask() {
    const {app} = this; if (this.inside) return;
    app.tools.pick(null); app.watching.stop(); app.stage.ask(this);
  }
  enter() {
    const {app} = this;
    this.gather(); this.plan = copyOf(LAYOUT); this.from = copyOf(LAYOUT); this.chosen = null; this.held = null; this.leaving = null;
    for (const p of PIECES) this.shown[p] = {...LAYOUT[p], up: 0};
    app.watching.stop(); app.journal.page.close(); app.tools.close(); app.watching.dissolve(450); app.controls.enabled = false; app.pace = 1;
    this.away(true); this.lift(); this.inside = true; document.body.classList.add('arranging'); document.getElementById('toast')!.classList.remove('on');
    const {guest} = this; guest.position.copy(app.camera.position); guest.quaternion.copy(app.camera.quaternion); guest.fov = app.camera.fov;
    app.view.lend(guest); app.standstill = dt => this.step(dt); this.look(1.1); this.show();
    return true;
  }
  dismiss() {if (!this.leaving) this.cancel();}
  wants() {return false;}

  /** The dragon and whatever runs or rolls about: out of the case, or back where they were. */
  /**
   * Sand is darker and smoother right against whatever stands in it, and damp round
   * the water: that is written into one small picture of the floor (SandSite). Each
   * piece takes its own share of it along.
   */
  private ground?: {uniform: {value: THREE.Texture | null}; first: THREE.Texture; mine: THREE.DataTexture; rest: Uint8Array; share: {cells: number[]; values: number[]; by: () => Spot}[]; last: string};
  private lift() {
    const uniform = (this.app.habitat.sand.mesh.material.userData.sand as SandUniforms | undefined)?.uSite, first = uniform?.value as THREE.DataTexture | null; if (!uniform || !first?.image) return;
    const {width: nx, height: nz} = first.image, data = first.image.data as Uint8Array, rest = data.slice(), owner = new Int16Array(nx * nz).fill(-1), v = new THREE.Vector3(), queue: number[] = [];
    const cell = (x: number, z: number) => Math.floor((x + TANK.w / 2) / TANK.w * nx) + nx * Math.floor((z + TANK.d / 2) / TANK.d * nz);
    const items: {objects: THREE.Object3D[]; by: () => Spot}[] = PIECES.map(p => ({objects: this.pieces[p], by: () => ({x: this.shown[p].x - LAYOUT[p].x, z: this.shown[p].z - LAYOUT[p].z})}));
    for (const o of [...this.plants, ...this.app.habitat.lying, this.app.habitat.outcrop]) if (o) {const h = this.home.get(o)!; items.push({objects: [o], by: () => o.visible && o.position.y > h.y - .1 ? {x: o.position.x - h.x, z: o.position.z - h.z} : {x: 9, z: 9}});}
    items.forEach(({objects}, i) => {for (const o of objects) {o.updateWorldMatrix(true, true); o.traverse(m => {
      const at = (m as THREE.Mesh).isMesh && !(m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.Mesh).geometry.attributes.position : null; if (!at) return;
      for (let k = 0; k < at.count; k++) {v.fromBufferAttribute(at, k).applyMatrix4(m.matrixWorld); if (v.y > .115 || Math.abs(v.x) >= TANK.w / 2 || Math.abs(v.z) >= TANK.d / 2) continue; const c = cell(v.x, v.z); if (owner[c] < 0) {owner[c] = i; queue.push(c);}}
    });}});
    // From where it touches the ground, outwards as far as there is anything written.
    for (const c of queue) for (const n of [c - 1, c + 1, c - nx, c + nx]) if (n >= 0 && n < owner.length && owner[n] < 0 && (data[n * 4 + 1] || data[n * 4])) {owner[n] = owner[c]; queue.push(n);}
    const share = items.map(({by}) => ({cells: [] as number[], values: [] as number[], by}));
    owner.forEach((i, c) => {if (i >= 0 && (data[c * 4] || data[c * 4 + 1])) {share[i].cells.push(c); share[i].values.push(data[c * 4], data[c * 4 + 1]); rest[c * 4] = rest[c * 4 + 1] = 0;}});
    const mine = new THREE.DataTexture(data.slice(), nx, nz); mine.magFilter = mine.minFilter = THREE.LinearFilter; mine.needsUpdate = true;
    this.ground = {uniform, first, mine, rest, share, last: ''}; uniform.value = mine;
  }
  private shade() {
    const g = this.ground; if (!g) return;
    const {width: nx, height: nz} = g.mine.image, data = g.mine.image.data as Uint8Array, by = g.share.map(s => {const d = s.by(); return [Math.round(d.x / TANK.w * nx), Math.round(d.z / TANK.d * nz)];}), now = by.join();
    if (now === g.last) return; g.last = now; data.set(g.rest);
    g.share.forEach(({cells, values}, i) => cells.forEach((c, k) => {
      const x = c % nx + by[i][0], z = Math.floor(c / nx) + by[i][1]; if (x < 0 || z < 0 || x >= nx || z >= nz) return;
      const n = (x + z * nx) * 4; data[n] = Math.max(data[n], values[k * 2]); data[n + 1] = Math.max(data[n + 1], values[k * 2 + 1]);
    }));
    g.mine.needsUpdate = true;
  }

  private away(out: boolean) {const {lizard, insects, shed} = this.app; lizard.root.visible = insects.group.visible = !out; for (const b of shed?.bits ?? []) b.mesh.visible = !out;}

  private cancel() {
    this.plan = copyOf(LAYOUT); this.held = null; this.chosen = null; this.leaving = 'cancel'; this.homeward(); this.show();
  }
  private done() {
    if (this.leaving) return;
    if (same(this.plan, LAYOUT)) return this.cancel();
    this.held = null; this.chosen = null; this.leaving = 'done'; this.homeward(); this.show();
  }
  /** Back to the view the page opens with, or the visitor's own if nothing changes. */
  private homeward() {
    const {app, flight} = this;
    if (this.leaving === 'done') {
      const target = new THREE.Vector3(), {view} = app; view['along'] = app.brain['baskSpot'][0] - LEDGE.x + this.plan.ledge.x; view.home(flight.to, target); this.aim(flight.to, target);
    } else {flight.to.copy(app.view.visitor); this.aim(flight.to, app.controls.target);}
    this.fly(.9);
  }
  private end() {
    const {app} = this;
    app.watching.dissolve(450); this.place(true); this.away(false); if (this.ground) {this.ground.uniform.value = this.ground.first; this.ground.mine.dispose(); this.ground = undefined;} for (const p of this.fresh.splice(0)) p.removeFromParent();
    app.view.giveBack(false); app.standstill = null; this.inside = false; this.leaving = null; app.controls.enabled = true;
    document.body.classList.remove('arranging'); this.page!.root.hidden = true; app.tools.refresh(); document.getElementById('tool-arrange')?.closest('.menu')?.querySelector('button')?.focus();
  }

  /** The page opens anew: the stones the dragon walks on are worked out once, when it does. */
  private reopen() {
    const {app} = this, {brain, dish} = app;
    this.standstillPicture();
    const state: Return = {back: true, hours: app.hours, running: app.dayRunning, morph: app.lizard.morph, needs: {...brain.needs} as never, temp: brain['bodyTemp'], eaten: dish.eaten, sound: app.sound.on, moved: farthest(this.plan, LAYOUT)};
    session.set(RETURN, JSON.stringify(state));
    const kept = !TRIED && (same(this.plan, HOME) ? (KEPT.forget(), true) : KEPT.write(this.plan));
    if (kept) return location.reload();
    // Tried out with the address, or where nothing can be kept: the arrangement goes along in the address.
    // (Without the name in it, the kept one would come back instead of the first.)
    const url = new URL(location.href); url.searchParams.set('layout', written(this.plan));
    if (url.href === location.href) location.reload(); else location.replace(url);
  }
  private standstillPicture() {
    const {app} = this, from = app.renderer.domElement, k = Math.min(1, 1440 / Math.max(from.width, from.height)), c = document.createElement('canvas');
    // (The canvas keeps its picture only until it has been shown: it is drawn once more.)
    app.drawPose(1); c.width = Math.round(from.width * k); c.height = Math.round(from.height * k); c.getContext('2d')!.drawImage(from, 0, 0, c.width, c.height);
    if (!session.set(STILL, c.toDataURL('image/jpeg', .86))) session.set(STILL, c.toDataURL('image/jpeg', .5));
  }

  /** The page has just been opened: is there an arrangement to be lived in for the first time? */
  private arrive() {
    const {app} = this, text = session.get(RETURN); session.drop(RETURN);
    try {this.back = text ? JSON.parse(text) : null;} catch {/* Damaged: as on any other day. */}
    const wrong = MOVED ? livable(app.brain) : null;
    if (wrong) {
      console.warn(`No way to ${wrong}: the furniture goes back.`);
      if (!TRIED) {KEPT.forget(); if (session.set(RETURN, JSON.stringify({...this.back ?? {hours: app.hours, running: false, morph: app.lizard.morph, needs: {}, temp: app.brain['bodyTemp'], eaten: []}, back: undefined, failed: true}))) return location.reload();}
    }
    const {back} = this; if (!back) return;
    const {brain, dish} = app;
    if (Number.isFinite(back.hours) && !new URLSearchParams(location.search).has('hours')) app.hours = THREE.MathUtils.clamp(back.hours, 0, 24);
    if (back.running) queueMicrotask(() => {if (!app.dayRunning) document.getElementById('play')!.click();});
    if (['red', 'citrus', 'hypo'].includes(back.morph)) {app.lizard.setMorph(back.morph); document.getElementById('morph')!.textContent = `Colour · ${back.morph[0].toUpperCase()}${back.morph.slice(1)}`;}
    for (const [k, v] of Object.entries(back.needs ?? {})) if (k in brain.needs && typeof v === typeof brain.needs[k as never]) (brain.needs as never as Record<string, unknown>)[k] = typeof v === 'number' ? THREE.MathUtils.clamp(v, 0, 1) : v;
    if (Number.isFinite(back.temp)) brain['bodyTemp'] = THREE.MathUtils.clamp(back.temp, 0, 1);
    if (back.sound) {
      // A page that has just been opened may only sound once it is touched.
      const on = (e: Event) => {
        for (const k of ['pointerdown', 'keydown']) removeEventListener(k, on, true);
        const own = (e.target as Element | null)?.closest?.('#sound') || (e as KeyboardEvent).key?.toLowerCase() === 's'; if (!own && !app.sound.on) document.getElementById('sound')!.click();
      };
      for (const k of ['pointerdown', 'keydown']) addEventListener(k, on, true);
    }
    if (Array.isArray(back.eaten)) dish.without(back.eaten.filter(Number.isInteger));
  }
  /** It is back in: once it has been seen there, it goes to find its new ways. */
  after(dt: number) {
    const {back, app} = this;
    if (this.tasting) {if (!this.tasting.update()) this.tasting = null;}
    else if (this.start) this.explores(dt);
    if (!back || !document.body.classList.contains('ready') || (this.seen += dt) < 1.4) return;
    const {brain} = app;
    if (this.seen - dt < 1.4) app.say(back.failed ? 'There was no way through for the dragon, so the furniture stands as it did at first.' : MOVED ? 'The dragon is back in, and finds its case changed.' : 'The dragon is back in, and everything is as it was at first.');
    if (this.seen < 4.5) return;
    this.back = null; document.querySelector('#veil.still')?.replaceChildren(); if (!back.back) return;
    if (MOVED) this.start = {x: brain.rig.inputs.x, z: brain.rig.inputs.z};
    // First to what the visitor has moved: it wants to know what that is.
    const {moved} = back, calm = !brain.night && (brain.act === 'bask' || brain.act === 'idle');
    if (calm && moved && PIECES.includes(moved)) {
      const {habitat, dish} = app, name = NAMES[moved][0].toLowerCase() + NAMES[moved].slice(1);
      const it = new Tasting(brain, moved === 'greens' ? [dish.group] : habitat.parts[moved], LAYOUT[moved], name, () => {if (this.told) return; this.told = true; this.start = null; app.moments.happened('moved'); app.say(`It tastes ${name} you moved, to find out what it is.`);});
      if (it.begin()) {this.tasting = it; return;}
    }
    // It tastes its way through a case that is no longer as it knew it.
    if (!brain.night && (brain.act === 'bask' || brain.act === 'idle') && brain.goTo(HIDE.x + (HIDE.x > 0 ? -.13 : .13), HIDE.z + .33, 'idle')) brain['faceHeading'] = null;
  }
  /** Down on the sand on this first walk, now or whenever that is, it stops once and puts its tongue to the ground a few times. That is what the journal shows; or the walk alone, if it can stop nowhere. */
  private explores(dt: number) {
    const {brain, moments} = this.app, I = brain.rig.inputs, far = Math.hypot(I.x - this.start!.x, I.z - this.start!.z);
    if (brain.night || brain.act !== 'travel' || far < .25 || brain.surface.heightAt(I.x, I.z) > .10) return;
    if (!this.tastes) {if (brain['mayStop']) {brain.halt(2.6); this.tastes = true;} else if (far < .8) return;}
    if (brain['pauseT'] > .5 && brain['lickT'] <= 0 && Math.random() < 3 * dt) brain['lickT'] = .5;
    // (The brain's own tap is so slight that it stays behind the lips.)
    const out = brain['lickT'] > .1 && brain['lickT'] < .4 ? Math.sin((.4 - brain['lickT']) / .3 * Math.PI) : 0; I.tongue = Math.max(I.tongue, out); I.tongueReach = Math.max(I.tongueReach, .45 * out); I.jaw = Math.max(I.jaw, .17 * out);
    if (!this.told && (out > .8 || brain['pauseT'] <= 0)) {this.told = true; moments.happened('moved');}
    if (this.told && brain['pauseT'] <= .5) this.start = null;
  }

  // ---------------------------------------------------------------- the pieces
  private gather() {
    const {habitat, dish} = this.app; if (this.page) return;
    for (const p of PIECES) this.pieces[p] = [...habitat.parts[p], ...p === 'greens' ? [dish.group] : []];
    for (const o of habitat.group.children) if (o.userData.extra !== undefined) this.plants[o.userData.extra] = o;
    for (const o of [...PIECES.flatMap(p => this.pieces[p]), ...this.plants, ...habitat.lying, habitat.outcrop, ...habitat.tube]) if (o) this.home.set(o, o.position.clone());
    this.build();
  }
  /** Shows everything where it is on its way to, or at once where it belongs. */
  private place(now = false, dt = 0) {
    const {habitat} = this.app, k = now || this.still.matches ? 1 : 1 - Math.exp(-dt / .085), base = extras(LAYOUT), next = extras(this.plan);
    let moving = false;
    for (const p of PIECES) {
      const s = this.shown[p], to = this.plan[p], away = Math.hypot(to.x - s.x, to.z - s.z), up = this.held && p === this.chosen ? .030 : away > .012 ? .018 : p === this.chosen && this.keys ? .024 : 0;
      s.x += (to.x - s.x) * k; s.z += (to.z - s.z) * k; s.up += (up - s.up) * k; moving ||= away > .0008 || Math.abs(up - s.up) > .0008;
      for (const o of this.pieces[p]) {
        const h = this.home.get(o)!;
        // (By night the two lamps' light is the moon's, which stays where it is.)
        if (o.userData.light && this.app.night.moonlit) {o.position.copy(h); continue;}
        o.position.set(h.x + s.x - LAYOUT[p].x, h.y + (h.y > .55 || o.userData.light ? 0 : s.up), h.z + s.z - LAYOUT[p].z);
      }
    }
    const by = tubeOver({x: this.shown.ledge.x}) - tubeOver(LAYOUT.ledge); for (const o of habitat.tube) o.position.x = this.home.get(o)!.x + by;
    this.drift(habitat.outcrop, outcropAt(this.plan) - outcropAt(LAYOUT), 0, k, now, .30);
    PLANTS.forEach((make, i) => {
      const to = next.plants[i], was = base.plants[i]; let o = this.plants[i];
      if (!o && to) {o = make(to.x, to.z); o.scale.setScalar(.001); this.plants[i] = o; this.fresh.push(o); this.home.set(o, o.position.clone()); habitat.group.add(o); void this.app.compile(o);}
      if (o) {const h = was ?? {x: this.home.get(o)!.x, z: this.home.get(o)!.z}; this.drift(o, to ? to.x - h.x : null, to ? to.z - h.z : 0, k, now);}
    });
    habitat.lying.forEach((o, i) => {const to = next.stones[i], was = base.stones[i]; if (o && was) this.drift(o, to ? to.x - was.x : null, to ? to.z - was.z : 0, k, now);});
    if (now) for (const o of this.fresh) this.plants[this.plants.indexOf(o)] = null;
    return moving;
  }
  /** Something that makes way: over a short distance it slides along, otherwise it is gone here and comes up there. Null: no room for it. */
  private drift(o: THREE.Object3D, dx: number | null, dz: number, k: number, now: boolean, sink = 0) {
    const h = this.home.get(o)!, there = dx !== null && Math.hypot(h.x + dx - o.position.x, h.z + dz - o.position.z) < .16, size: number = sink ? o.userData.risen ?? 1 : o.scale.x;
    if (now) {o.visible = dx !== null; o.scale.setScalar(1); if (sink) o.userData.risen = 1; o.position.set(h.x + (dx ?? 0), h.y, h.z + dz); return;}
    const grow = dx !== null && (there || size < .02);
    if (dx !== null && (there || size < .02)) {const q = there ? k : 1; o.position.x += (h.x + dx - o.position.x) * q; o.position.z += (h.z + dz - o.position.z) * q;}
    const next = size + ((grow ? 1 : .001) - size) * Math.min(1, k * .8); o.scale.setScalar(next > .999 ? 1 : next); o.visible = next > .01;
    // (The rock in the wall is as long as the case is deep: it sinks away instead of shrinking towards its middle.)
    if (sink) {o.scale.setScalar(1); o.position.y = h.y - sink * (1 - next); o.userData.risen = next;}
  }

  // ---------------------------------------------------------------- one step of standing still
  private step(dt: number) {
    const {flight, guest} = this, moving = this.place(false, dt); this.shade();
    if (flight.t < 1) {
      flight.t = Math.min(1, flight.t + dt / flight.took); const k = ease(flight.t);
      guest.position.lerpVectors(flight.position, flight.to, k); guest.quaternion.slerpQuaternions(flight.quaternion, flight.look, k);
    }
    if (!this.leaving || flight.t < 1 || moving) return;
    if (this.leaving === 'cancel') return this.end();
    if (this.waiting) return; this.waiting = true;
    // (Not from within a step: the picture is drawn once more.)
    setTimeout(() => this.reopen());
  }
  private waiting = false;
  private aim(from: THREE.Vector3, at: THREE.Vector3) {this.flight.look.setFromRotationMatrix(new THREE.Matrix4().lookAt(from, at, THREE.Object3D.DEFAULT_UP));}
  private fly(took: number) {
    const {flight, guest} = this; flight.position.copy(guest.position); flight.quaternion.copy(guest.quaternion); flight.t = 0; flight.took = this.still.matches ? 1e-3 : took;
  }
  /** From higher up than usual, all of the sand between the front frame and the back wall. */
  private look(took: number) {
    // (A window that has just been turned is told before the camera has its new shape.)
    const {flight} = this, aspect = innerWidth / innerHeight, half = Math.tan(THREE.MathUtils.degToRad(33 / 2)), low = innerHeight < 480 ? .05 : .02;
    // As near as the case is wide, but not so near that its front edge or the lamps are out of the picture.
    const tilt = .43, far = Math.max((TANK.w / 2 + .10) / (half * aspect) + TANK.d / 2 * Math.cos(tilt), 1.75), at = new THREE.Vector3(0, .17 - low, .02);
    flight.to.set(0, at.y + Math.sin(tilt) * far, at.z + Math.cos(tilt) * far); this.aim(flight.to, at); this.fly(took);
  }

  // ---------------------------------------------------------------- the hand
  private cast(e: PointerEvent) {
    const {camera, renderer} = this.app, b = renderer.domElement.getBoundingClientRect();
    camera.updateMatrixWorld(); this.ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), camera);
  }
  private find(e: PointerEvent): {piece: Piece; y: number; x: number; z: number} | null {
    this.cast(e); let best: {piece: Piece; y: number; x: number; z: number} | null = null, least = Infinity;
    for (const p of PIECES) for (const o of this.pieces[p]) {
      if (this.home.get(o)!.y > .55) continue; // Its lamp is not a handle.
      const hit = this.ray.intersectObject(o, true)[0]; if (hit && hit.distance < least) {least = hit.distance; best = {piece: p, y: hit.point.y, x: hit.point.x, z: hit.point.z};}
    }
    if (best) return best;
    // A finger that has just missed something small.
    const v = new THREE.Vector3(); least = e.pointerType === 'mouse' ? 22 : 40;
    for (const p of PIECES) {
      const s = this.shown[p], w = this.app.camera; v.set(s.x + (p === 'ledge' ? .12 : p === 'log' ? .1 : 0), p === 'water' || p === 'greens' ? .09 : .2, s.z).project(w);
      const d = Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY);
      if (d < least) {least = d; best = {piece: p, y: .09, ...this.level(.09)!};}
    }
    return best;
  }
  /** Where the pointer is at this height. */
  private level(y: number): Spot | null {const p = this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3()); return p && {x: p.x, z: p.z};}

  private down(e: PointerEvent) {
    if (this.leaving || this.held || e.button > 0) return;
    const hit = this.find(e); if (!hit) return;
    if (hit.piece !== this.chosen) this.from = copyOf(this.plan);
    this.chosen = hit.piece; this.keys = false; const at = this.level(hit.y) ?? hit;
    this.held = {x: this.plan[hit.piece].x - at.x, z: this.plan[hit.piece].z - at.z, y: hit.y, id: e.pointerId}; this.note = ''; this.show();
    try {this.page!.root.setPointerCapture(e.pointerId);} catch {/* A pointer that is gone already. */}
  }
  private drag(e: PointerEvent) {
    const {held, chosen} = this;
    if (!held || held.id !== e.pointerId) {if (!held && e.pointerType === 'mouse' && !this.leaving) this.page!.root.style.cursor = this.find(e) ? 'grab' : ''; return;}
    this.cast(e); const at = this.level(held.y); if (!at || !chosen) return;
    this.want(at.x + held.x, at.z + held.z);
  }
  private up(e: PointerEvent) {if (this.held?.id === e.pointerId) {this.held = null; this.page!.root.style.cursor = 'grab'; this.show();}}

  private note = '';
  /** The chosen piece is to stand there, or as near as it can. */
  private want(x: number, z: number, way?: Spot) {
    const piece = this.chosen!, was = this.plan, next = roomFor(this.from, piece, x, z, way); if (!next) {this.note = 'It cannot go any farther.'; return this.show();}
    const off = way ? 0 : Math.hypot(next[piece].x - x, piece === 'log' ? 0 : next[piece].z - z), others = PIECES.filter(p => p !== piece && (next[p].x !== this.from[p].x));
    this.plan = next;
    this.note = off > .085 ? 'There is no room for it there.' : others.length > 1 ? 'The others move over to make room.' : others.length ? `${NAMES[others[0]]} moves over to make room.` : '';
    if (!same(was, next) || this.page!.note.textContent !== this.note) this.show();
  }

  // ---------------------------------------------------------------- the keyboard
  private key(e: KeyboardEvent) {
    if (!this.inside || e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)) return;
    e.stopImmediatePropagation(); e.preventDefault(); if (this.leaving) return;
    this.keys = true; const k = e.key, ways: Record<string, Spot> = {ArrowLeft: {x: -1, z: 0}, ArrowRight: {x: 1, z: 0}, ArrowUp: {x: 0, z: -1}, ArrowDown: {x: 0, z: 1}};
    if (k === 'Escape') {if (!e.repeat) this.cancel();} else if (k === 'Enter') {if (!e.repeat) this.done();} else if (k === 'Backspace' || k === 'Delete') this.first();
    else if (k === 'Tab') {
      const order: Piece[] = [...PIECES].sort((a, b) => this.plan[a].x - this.plan[b].x), i = this.chosen ? order.indexOf(this.chosen) : e.shiftKey ? 0 : -1;
      this.held = null; this.chosen = order[(i + (e.shiftKey ? -1 : 1) + order.length) % order.length]; this.from = copyOf(this.plan); this.note = ''; this.show();
    } else if (ways[k]) {
      if (!this.chosen) {this.chosen = 'ledge'; this.from = copyOf(this.plan);}
      // From where it is, in this direction, to the next place there is; the others as they stood when it was chosen.
      const from = this.from; this.from = {...from, [this.chosen]: this.plan[this.chosen]}; const at = this.plan[this.chosen]; this.want(at.x + ways[k].x * STEP, at.z + ways[k].z * STEP, ways[k]); this.from = from;
    }
  }
  private first() {if (this.leaving) return; this.held = null; this.chosen = null; this.plan = copyOf(HOME); this.from = copyOf(HOME); this.note = 'Everything as it was at first.'; this.show();}

  // ---------------------------------------------------------------- what is written on the page
  private build() {
    const root = document.createElement('div'), bar = document.createElement('div'), text = document.createElement('p'), name = document.createElement('b'), note = document.createElement('span'), row = document.createElement('div');
    const button = (label: string, key: string, act: () => void) => {const b = document.createElement('button'), k = document.createElement('kbd'); k.textContent = key; b.append(label, k); b.onclick = act; row.append(b); return b;};
    root.id = 'arrange'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Move the furniture'); bar.className = 'bar'; text.setAttribute('role', 'status'); text.append(name, note);
    const done = button('Done', 'Enter', () => this.done()), first = button('As it was at first', '⌫', () => this.first()); button('Cancel', 'Esc', () => {if (!this.leaving) this.cancel();}); done.className = 'main';
    bar.append(text, row); root.append(bar); document.body.append(root); this.page = {root, name, note, done, first};
    bar.addEventListener('pointerdown', e => e.stopPropagation()); bar.addEventListener('pointermove', e => {if (!this.held) e.stopPropagation();});
    root.addEventListener('pointerdown', e => this.down(e)); root.addEventListener('pointermove', e => this.drag(e));
    root.addEventListener('pointerup', e => this.up(e)); root.addEventListener('pointercancel', e => this.up(e));
  }
  private show() {
    const {page, chosen, plan} = this; if (!page) return;
    page.root.hidden = false; page.root.classList.toggle('leaving', !!this.leaving); page.root.classList.toggle('held', !!this.held);
    const cm = (m: number) => Math.round(m * 100);
    page.name.textContent = this.leaving === 'done' ? 'Everything is in its place' : chosen ? NAMES[chosen] : 'Move the furniture';
    page.note.textContent = this.leaving === 'done' ? 'Now the dragon goes back in.' : this.leaving ? '' : this.note || (chosen ? `${cm(plan[chosen].x + TANK.w / 2)} cm from the left, ${cm(FRONT - plan[chosen].z)} cm from the front`
      : matchMedia('(pointer:coarse)').matches ? 'Drag a piece over the sand. The dragon is out of the case until you are done.' : 'Drag a piece over the sand, or use Tab and the arrow keys. The dragon is out of the case until you are done.');
    page.first.disabled = same(plan, HOME); page.done.disabled = !!this.leaving;
  }
}
