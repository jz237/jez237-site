import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {Ahead} from './Ahead';
import {HandVisit} from './HandVisit';
import {Kept} from './Kept';
import {OldSkin} from './OldSkin';
import {posts, Rubbing, type Post} from './Rubbing';
import {Calendar, Course, DULL, fits, type Remembered} from './ShedCourse';
import {ShedMap, type Piece} from './ShedSkin';
import {Slough, type Around} from './Slough';
import {mulberry32} from './Textures';
import type {Feature, Touch} from './Tools';
import {Moisture} from './Water';

/** So many pieces may lie about, and so long before sand has covered one (s). */
const MOST = 18, LIES = 260;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/**
 * The dragon sheds its skin: when, what comes off next, and where it falls. What
 * it looks like is in OldSkin, the course of it in ShedCourse. Until a shed is
 * near there is nothing of it but a clock.
 */
export class Shed implements Feature {
  skin?: OldSkin;
  course?: Course;
  readonly bits: Slough[] = [];
  /** `?shed=0..1` shows a shed as far on as that, and lets it go on. */
  private given: number | null;
  private kept: Kept<Remembered>;
  private calendar: Calendar;
  private rnd = mulberry32(0x5ed1 ^ Date.now());
  private ahead?: Ahead;
  private water?: Moisture;
  private wait = 0; private next = 0; private saved = 0; private reported = false; private takenOne = false;
  private body: Around['body'] = Array.from({length: 12}, () => ({at: new THREE.Vector3(), r: 0}));
  private v = new THREE.Vector3(); private wet = 0;
  private around: Around;

  constructor(readonly app: DesertTerrarium) {
    const {surface} = app, given = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('shed');
    this.given = given === null ? null : clamp(Number(given) || 0);
    this.kept = new Kept<Remembered>('shed');
    this.calendar = new Calendar(this.kept.read(fits) ?? Calendar.fresh(Date.now()), Date.now);
    if (this.given === null) this.calendar.arrive(this.rnd); else this.calendar.kept.shed = {seed: 5, at: 0, gone: [], told: false, seenOff: false};
    // The visitor's hands are no ground for it: they are raised in the picture only, and what lay on them would stay behind in the air.
    let hands: HandVisit | undefined; const over = (x: number, z: number) => (hands ??= app.features.find((f): f is HandVisit => f instanceof HandVisit))?.over(x, z);
    this.around = {height: (x, z) => over(x, z) ? surface.groundAt(x, z) : surface.heightAt(x, z), sand: (x, z) => over(x, z) || surface.kindAt(x, z) === 0, water: (x, z) => this.water?.level?.(x, z) ?? -Infinity, body: this.body};
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {if (document.hidden) this.save(); else this.saved = 0;});
    if (this.now) this.make(true);
  }

  rubbing?: Rubbing;
  private posts: Post[] | null = null; private finding?: Generator<void, Post[]>; private itch = 25;
  /** Loose skin itches: now and then it goes to rub a cheek on a stone, where the skin there comes off. */
  private rub(dt: number) {
    const {app, course, rubbing} = this, {brain} = app; rubbing?.watch();
    if (rubbing?.phase) {if (app.stage.owner || brain['prey'] || brain.night) rubbing.hurry(); return;}
    if (course?.phase !== 'loose' || app.stage.owner) return;
    if (!this.posts) {const step = (this.finding ??= posts(brain)).next(); if (step.done) {this.posts = step.value; this.finding = undefined;} return;}
    if ((this.itch -= dt) > 0) return;
    this.itch = 5; if (brain['prey'] || app.stage.owner) return;
    if (!this.rubbing) {
      this.rubbing = new Rubbing(brain, this.rnd);
      this.rubbing.onStroke = at => {this.loosen(at, .03, 3, this.rnd() < .4 ? 2 : 1); app.moments.happened('rubbing');};
      this.rubbing.onDone = rubbed => {this.itch = rubbed ? 70 + 110 * this.rnd() : 15;};
    }
    const good = this.posts.filter(p => !p.poor); if (!good.length) {this.posts = null; this.itch = 240; return;}
    this.rubbing.begin(good);
  }

  private get now() {return this.calendar.kept.shed;}
  private save() {
    const {now, course} = this; if (now && course) {now.at = course.at; now.gone = course.pieces.filter(p => p.gone && course.ways[p.id].off > course.at - 1e6).map(p => p.id);}
    // This page may have lain in the background while another window went on with it: then that is how far it is.
    const other = this.kept.read(fits), there = other && new Calendar(other, Date.now);
    this.further = there && this.calendar.behind(there) ? there : null; if (!this.further) this.kept.write(this.calendar.kept);
  }
  private further: Calendar | null = null;
  /** Goes on from where another window has got to. */
  private catchUp(there: Calendar) {
    this.further = null; this.calendar = there; const {now, course, skin} = this; if (!course || !skin) return;
    if (now?.seed !== this.seed) return this.clear();
    course.resume(now.at, now.gone); skin.changed(true);
  }

  /**
   * Has everything a shed needs made, in small pieces between the pictures. `soon`: one
   * is under way while the page opens, and is to be seen as early as can be.
   */
  private make(soon = false) {
    const {app} = this, seed = this.now?.seed ?? 1 + Math.floor(this.rnd() * 1e6), work = ShedMap.make(app.lizard, seed); this.seed = seed;
    this.ahead = new Ahead(soon ? 40 : undefined);
    this.ahead.add(() => {
      // (Behind the closed veil it takes longer strides.)
      const from = performance.now(), ms = !app.frames ? 12 : soon ? 6 : 4; let s; do {s = work.next(); if (s.value) this.skin ??= new OldSkin(app, s.value);} while (!s.done && performance.now() - from < ms); return !s.done;
    }, () => {const t0 = app.time; return this.skin!.prepare(() => this.given !== null || app.time > t0 + (soon ? 4 : 40) || !app.rig.moving);});
    this.ahead.begin(0);
  }
  private seed = 0;

  /** The shed that is due begins, or goes on where it was. */
  private begin() {
    const {skin, now} = this; if (!skin || !now) return;
    if (now.seed !== this.seed) {now.seed = this.seed; now.gone = [];} // (It was cut before the day was known.)
    const {map} = skin, course = this.course = new Course(map.pieces, now.seed);
    course.onLift = (p, gap) => map.lift(p, gap?.at ?? null, this.rnd);
    course.onOff = p => this.off(p);
    if (this.given !== null) now.at = this.given * (course.end + 1);
    course.resume(now.at, now.gone); this.water = this.app.features.find((f): f is Moisture => f instanceof Moisture);
    // (It is seen already by whoever has just opened the page.)
    if (now.at > 10) this.app.watching.dissolve(700);
    skin.milk.value = course.milk; skin.show(true); skin.changed(true); this.reported = now.seenOff;
    // What came off meanwhile lies about.
    const gone = map.pieces.filter(p => p.gone && p.r > .55); if (course.phase === 'loose') for (let k = Math.min(7, Math.floor(gone.length / 6)); k > 0; k--) this.strewn.push(gone.splice(Math.floor(this.rnd() * gone.length), 1)[0]);
    const {brain} = this.app, dig = brain.onDig; if (!this.digs) {this.digs = true; brain.onDig = (at, dir, strength, count) => {dig?.(at, dir, strength, count); for (const b of this.bits) if (b.phase === 'lies' && b.mesh.position.distanceTo(at) < .05 + .06 * strength) b.blow(this.v.copy(dir).multiplyScalar(.35 * strength).setY(.18));};}
  }
  private digs = false; private strewn: Piece[] = [];
  private scatter(p: Piece) {
    const {nav, rig: {inputs: I}} = this.app, bit = this.skin!.cut(p); if (!bit) return;
    for (let k = 0; k < 30; k++) {
      const a = this.rnd() * 6.28, d = .12 + this.rnd() * .5, x = I.x + Math.cos(a) * d, z = I.z + Math.sin(a) * d;
      if (nav.walkable(x, z) && this.around.sand(x, z)) {this.add(bit); bit.put(x, z, this.around); return;}
    }
    bit.dispose();
  }
  private add(bit: Slough) {this.bits.push(bit); this.app.scene.add(bit.mesh);}

  /** A piece lets go of the body. */
  private off(p: Piece) {
    // Not on the visitor's hands, which may be shown elsewhere than they are.
    const {brain} = this.app; if (brain.mode === 'held' || brain.guide?.aboard) return false;
    const bit = this.skin!.cut(p); if (bit) this.add(bit);
    const lying = this.bits.filter(b => b.phase !== 'sinks' && b.phase !== 'taken'), over = lying.length - (this.app.modest ? 10 : MOST);
    if (over > 0) lying.filter(b => b.phase === 'lies').sort((a, b) => b.age - a.age).slice(0, over).forEach(b => b.onSand ? b.bury() : b.take());
    return true;
  }

  /** What loose skin there is near a place (or skin about to loosen) comes off soon: it rubs there. */
  loosen(at: THREE.Vector3, reach: number, within: number, most = 2) {
    const {course, skin} = this; if (!course || !skin || course.at < DULL * .5) return 0;
    const near = course.pieces.filter(p => !p.gone).map(p => ({p, d: skin.place(p, this.v).distanceTo(at) - p.r * .008})).filter(n => n.d < reach).sort((a, b) => a.d - .02 * a.p.loose - b.d + .02 * b.p.loose).slice(0, most);
    for (const {p} of near) course.hasten(p, within * (.5 + this.rnd())); return near.length;
  }
  private soak(dt: number) {
    // Each piece in turn: how wet it is where it sits.
    const {course} = this, {uWetMap, uWetPlace} = this.app.lizard.skin, map = uWetMap.value as THREE.DataTexture | null; if (!course || !map) {this.wet = 0; return;}
    if ((this.wait -= dt) > 0) return; this.wait = .5;
    const {data, width, height} = map.image as {data: Uint8Array; width: number; height: number}, at = uWetPlace.value; let sum = 0;
    for (const p of course.pieces) {
      const i = clamp(Math.floor((p.at.x - at.x) / at.z * width), 0, width - 1), j = clamp(Math.floor((p.at.z - at.y) / at.w * height), 0, height - 1), w = data[(j * width + i) * 4 + (p.out.y < -.15 ? 1 : 0)] / 255; sum += w;
      const way = course.ways[p.id]; if (w < .3 || p.gone || way.wetted || course.at < DULL * .45) continue;
      // Not all of what is wet lets go at once; some of it holds on for all the water.
      way.wetted = true; if (this.rnd() < .15 + .35 * w) course.hasten(p, 10 + 220 * this.rnd());
    }
    this.wet = sum / course.pieces.length; if (this.wet < .02) for (const w of course.ways) w.wetted = false;
  }

  before(dt: number) {
    const {app, calendar} = this;
    if (this.given === null) {calendar.watch(dt, this.rnd); if (app.time > this.saved) {this.saved = app.time + 6; this.save();} if (this.further) this.catchUp(this.further);}
    if (!this.ahead && calendar.near && app.frames > 0) this.make();
    if (this.now && !this.course && this.skin?.ready) this.begin();
    if (this.strewn.length && this.skin?.shown) this.scatter(this.strewn.pop()!);
    if (this.course || this.rubbing?.phase) this.rub(dt);
  }
  after(dt: number) {
    const {course, skin, app, now} = this;
    if (this.bits.length) this.fall(dt);
    if (!course || !skin || !now) return;
    this.soak(dt);
    // Water softens all of it: the whole goes on faster for as long as it is wet.
    if (course.step(dt * (1 + 2.5 * this.wet))) skin.changed(true); now.at = course.at;
    if ((this.next -= dt) <= 0) {this.next = 1; skin.changed(); skin.milk.value = course.milk; this.tell();}
    else if (course.pieces.some(p => p.loose > 0)) skin.changed();
    if (course.phase === 'over') this.finish();
  }
  private tell() {
    const {app} = this, course = this.course!, now = this.now!, {phase} = course;
    // (One sentence after another: it does not cut short what is being said, nor the first word on coming back.)
    const quiet = app.time > 4 && !(typeof document !== 'undefined' && document.getElementById?.('toast')?.classList.contains('on'));
    if (quiet && !now.told && course.at > 45 && phase !== 'fresh') {now.told = true; app.say(phase === 'dull' ? 'Its colours are turning dull: the dragon is about to shed its skin. A bath or a little mist helps it.' : 'The dragon is shedding its skin, piece by piece. A bath or a little mist helps it.');}
    if (!this.reported && phase === 'loose' && course.pieces.filter(p => p.gone || p.loose > .2).length > 5) {this.reported = now.seenOff = true; app.moments.happened('shedding');}
    if (quiet && phase === 'fresh' && !this.bright) {this.bright = true; if (now.seenOff) {app.moments.happened('fresh'); app.say('The old skin is off. The colours beneath it are fresh and bright.'); now.seenOff = false;}}
  }
  private bright = false;
  private clear() {this.rubbing?.hurry(); this.skin!.dispose(); this.skin = this.course = this.ahead = undefined; this.bright = false; this.posts = null;}
  private finish() {this.clear(); if (this.given === null) {this.calendar.end(this.rnd); this.save();} else this.calendar.kept.shed = null;}

  private fall(dt: number) {
    const {rig} = this.app, spine = rig.spinePoints();
    for (let k = 0; k < 12; k++) {const b = this.body[k]; if (k < 6) {b.at.copy(spine[k]); b.r = [.019, .024, .032, .036, .034, .026][k];} else {b.at.copy(rig.tailPoint(k - 6)); b.r = .016 * (1 - (k - 6) / 11);}}
    for (const bit of [...this.bits]) {
      const {mesh} = bit; bit.step(dt, this.around);
      if (bit.phase === 'lies' && bit.age > (bit.onSand ? LIES : 70) * (.7 + bit.r * 25)) {
        // Sand creeps over it. On stone a breath of air takes it down, by and by.
        if (bit.onSand) bit.bury(); else if (this.rnd() < dt * .05) {
          const a = this.v.set(this.rnd() - .5, 0, .25 + this.rnd() * .5).normalize(); let far = .06; while (far < .3 && !this.around.sand(mesh.position.x + a.x * far, mesh.position.z + a.z * far)) far += .03;
          bit.blow(a.multiplyScalar(.25 + far * 2).setY(.55)); bit.age = 40;
        }
      }
      if (bit.phase === 'gone') {bit.dispose(); this.bits.splice(this.bits.indexOf(bit), 1);}
    }
  }

  /** A tap on a piece that lies there takes it out. */
  tap(t: Touch) {
    let best: Slough | null = null, near = Infinity; const {ray} = t.ray;
    for (const b of this.bits) {
      if (b.phase !== 'lies' && b.phase !== 'settles' && b.phase !== 'sinks') continue; const p = b.mesh.position, d = ray.distanceToPoint(p), far = p.distanceTo(ray.origin);
      // (A finger covers more than a small piece.)
      if (d < Math.max(b.r * 1.1, far * .012) && far < near) {near = far; best = b;}
    }
    if (!best || t.point && t.point.distanceTo(ray.origin) < near - .03) return false;
    best.take(); if (!this.takenOne) {this.takenOne = true; this.app.say('A piece of its old skin: thin and light as paper, with every scale in it.');}
    return true;
  }

  draw() {this.skin?.draw();}
  *moving() {for (const b of this.bits) if (b.phase === 'falls' || b.phase === 'taken') yield b.mesh;}
}
