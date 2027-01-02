import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Feature} from './Tools';
import {mulberry32} from './Textures';
import {TANK} from './Case';
import {plantLightStrength} from './DesertPlants';
import {wind} from './Wind';
import {skyUniforms} from './Weather';
import {FOOT, prepareSky, stormMaterial} from './StormSky';
import {StormCourse, type Strike} from './StormCourse';
import {StormFear} from './StormFear';

const {clamp, lerp, smoothstep} = THREE.MathUtils;
/** A second storm within so long (s) finds it half used to them. */
const FORGETS = 420;
/** What is left of each light under the blackest cloud, and what colour that has. */
const GLOOM = {warm: .06, ambient: 1.5, fill: .8, rim: .55, room: .50, sky: new THREE.Color(0x7499dc), fill_: new THREE.Color(0x8fb0e6)};
const GOLD = new THREE.Color(0xffc98e);

/**
 * A desert thunderstorm, as a keeper's storm effect makes one: the lamps go
 * down, and in the picture behind the case cloud comes over, lightning strikes
 * and rain hangs in the distance. StormCourse says what the weather is at each
 * moment and StormFear what the dragon makes of it; here both are brought
 * together with the page, the lamps and the sound.
 */
export class Storm implements Feature {
  private course: StormCourse | null = null;
  private fear: StormFear | null = null;
  private sheet: THREE.Mesh | null = null; private plain!: THREE.Material; private stormy: THREE.Material | null = null;
  private ready: Promise<void> | null = null; private made = false;
  private wanted = false;
  /** Each storm is another one. */
  private seed = () => Math.floor(performance.now() * 7);
  /** `?storm=1`: one comes up by itself as the page opens. */
  private asked = new URLSearchParams(location.search).get('storm') === '1';
  /** How used to storms it is, and since when. */
  private used = 0; private endedAt = -1e9;
  /** So long ago the last of it went by (s). */
  private past = 0;
  /** How the cool lamp was before it was lent to the lightning. */
  private lent: {moonlit: boolean; at: THREE.Vector3; to: THREE.Vector3; color: THREE.Color; angle: number; penumbra: number; decay: number; near: number; far: number; focus: number} | null = null;
  /** The colours of the lights as they are on other days. */
  private own: {fill: THREE.Color; warm: THREE.Color};
  private told = {rain: 0, wind: 0};
  private still = matchMedia('(prefers-reduced-motion:reduce)');
  private ray = new THREE.Ray(); private wall = new THREE.Plane(new THREE.Vector3(0, 0, 1), TANK.d / 2);

  constructor(private app: DesertTerrarium) {
    this.own = {fill: app['fill'].color.clone(), warm: app.habitat.warm.color.clone()};
    app.tools.add({id: 'storm', group: 'play', label: 'Thunderstorm', key: 'T', act: () => this.toggle(), on: () => this.wanted || !!this.course && !this.course.leaving, soon: () => void this.prepare()});
  }

  /** Chosen, or chosen again. */
  toggle() {
    const {app, course} = this;
    if (this.wanted) {this.wanted = false; app.stage.hold = null; app.say('The sky stays clear.');}
    else if (!course) this.begin();
    else if (course.leaving) app.say('The last storm is still moving off.');
    else {course.calm(); app.say('The storm moves off.');}
    app.tools.refresh();
  }

  /** The sheet with the storm in it is made while nothing of it is to be seen yet: nothing waits for it. */
  private prepare() {
    return this.ready ??= (async () => {
      const {app} = this; prepareSky(); app.sound.prepareWeather();
      const sheet = this.sheet = app.habitat.group.children.find(o => o.name === 'printed-backdrop') as THREE.Mesh;
      this.plain = sheet.material as THREE.Material; this.stormy ??= stormMaterial((this.plain as THREE.MeshStandardMaterial).map!);
      await app.rehearse(new THREE.Mesh(sheet.geometry, this.stormy)); this.made = true;
    })();
  }

  private begin() {
    const {app} = this; this.wanted = true; void this.prepare();
    // No other big thing comes in while it lasts, and what is in the case goes: no dragon bathes in a storm.
    if (app.stage.next) app.stage.cancel(app.stage.next);
    app.stage.hold = 'until the storm is over'; app.stage.owner?.dismiss();
    app.say('A thunderstorm is coming up over the desert.');
  }

  private start() {
    const {app} = this, {brain, weather} = app, dice = mulberry32(this.seed()), fear = new StormFear(brain, this.used * clamp(1 - (app.time - this.endedAt) / FORGETS, 0, 1), dice);
    this.wanted = false; this.past = 0; this.fear = brain.dread = fear;
    const course = this.course = new StormCourse(weather, dice, this.still.matches, () => this.inSight());
    course.onFlash = s => {app.sound.thunder(s.near, s.late); fear.sees(weather.strike, s); if (s.fork && s.near > .9) app.moments.happened('storm');};
    course.onThunder = s => {fear.hears(s); this.hush(s);};
    this.sheet!.material = this.stormy!; weather.strike.z = -TANK.d / 2;
  }

  /** What of the picture can be seen from where the visitor is (m along it), a little short of its ends. */
  private inSight(): [number, number] {
    const {camera} = this.app, from = new THREE.Vector3(), ends = [-1, 1].map(x => {
      this.ray.origin.setFromMatrixPosition(camera.matrixWorld); this.ray.direction.set(x, .2, .5).unproject(camera).sub(this.ray.origin).normalize();
      return this.ray.intersectPlane(this.wall, from) ? clamp(from.x, -.95, .95) : x * .9;
    });
    // (From within the case or close by it may look elsewhere: then anywhere.)
    return ends[1] - ends[0] < .3 ? [-.85, .85] : [ends[0], ends[1]];
  }

  /** Crickets fall silent at the first rumble, and run from a near one. */
  private hush(s: Strike) {
    const {insects} = this.app;
    for (const c of insects.crickets) c.hush();
    if (s.near > .6) insects.scatter(this.app.weather.strike, 9);
  }

  before(dt: number) {
    const {app} = this;
    if (this.asked && app.time > 1) {this.asked = false; this.begin();}
    if (this.wanted && this.made && app.stage.next === null) this.start();
    const {course, fear} = this; if (!course || !fear) return;
    course.soft = this.still.matches;
    if (course.leaving) fear.passes();
    course.step(dt, fear.animal); app.weather.dread = fear.dread;
    const {rain, wind: blows} = app.weather, t = this.told;
    if (Math.abs(rain - t.rain) + Math.abs(blows - t.wind) > .03 || (rain + blows === 0) !== (t.rain + t.wind === 0)) {t.rain = rain; t.wind = blows; app.sound.weather(rain, blows);}
    // (Whoever has asked for a storm is watching it: the film does not begin by itself before the worst is over.)
    if (!course.leaving) app.watching['idle'] = 0;
    // There is more to see in the sky than usual: the view from across the room sinks a little, until it is under the front rail.
    app.view.skyward = course.soft ? 0 : THREE.MathUtils.smootherstep(app.weather.cloud, 0, 1);
    if (course.phase === 'after' || course.over) app.stage.hold = null;
    // (Should it not find its way out, the sky does not wait for it for ever.)
    if (course.over && ((this.past += dt) > 90 || fear.over)) this.end();
  }
  private end() {
    const {app} = this; this.course = this.fear = null; app.brain.dread = null; app.weather.dread = 0; app.view.skyward = 0; this.used = 1; this.endedAt = app.time;
    this.sheet!.material = this.plain; app.tools.refresh();
    app['fill'].color.copy(this.own.fill); if (!app.night.moonlit) app.habitat.warm.color.copy(this.own.warm); this.lend(false, 0, 0); wind.value.set(0, 0, 0, 0);
  }

  /** What the weather makes of the lamps and the light, called at the end of every `applyClimate`, which has just set them for a clear sky. */
  climate(day: number) {
    const {app} = this, w = app.weather, u = skyUniforms, {warm} = app.habitat, ambient = app['ambient'], fill = app['fill'], rim = app['rim'];
    if (!this.course) return;
    u.uStrike.value.set(w.strike.x, w.strike.y - FOOT, w.fork); u.uBolt.value.set(w.fork, w.bolt); u.uAfterGlow.value = w.glow; u.uFront.value.copy(w.front);
    app.brain.storm = w.dread;
    const dark = smoothstep(w.cloud, 0, 1), less = (k: number) => 1 - dark * (1 - k), {shown} = this.course;
    warm.intensity *= less(GLOOM.warm); app.brain.lampOnIt *= less(.3);
    // (By night the lamps may have another use, and a colour of their own.)
    if (!app.night.moonlit) warm.color.copy(this.own.warm).lerp(EMBER, .55 * w.glow * smoothstep(day, .05, .5));
    plantLightStrength.value *= less(.35);
    for (const b of app.habitat.bulbs) b.emissiveIntensity *= less(b === app.habitat.bulbs[1] ? .14 : .05);
    ambient.intensity = lerp(ambient.intensity, GLOOM.ambient * lerp(1.7, 1, day), dark); ambient.color.lerp(GLOOM.sky, dark * .85).lerp(GOLD, .45 * w.glow * day);
    fill.intensity *= less(GLOOM.fill); fill.color.copy(this.own.fill).lerp(GLOOM.fill_, dark).lerp(GOLD, .55 * w.glow); fill.intensity *= 1 + .35 * w.glow;
    rim.intensity *= less(GLOOM.rim); app.scene.environmentIntensity *= less(GLOOM.room); app.post.beyond.multiplyScalar(lerp(1, .25, dark * day));
    // The cool lamp goes out under the cloud. What light and shadow a near flash throws into the case then comes from
    // it, moved for that moment to where the lightning is: no light is added, so no shader has to be made again.
    const flash = w.flash * (shown ? .10 + .90 * shown.near : 0);
    this.lend(flash > .012 && dark > .9, flash, dark);
    rim.intensity += .7 * flash; ambient.intensity += .42 * flash;
    wind.value.set(w.wind * (this.course.soft ? .35 : 1), app.time, 0, 0);
  }
  /** By night the lamp's shadow is not drawn for every picture (see Night.ts); a flash needs it at once. */
  draw() {
    const {app} = this, {weather} = app;
    // (Time stands still while a catch is shown again: no flash stays in the sky so long.)
    if (app.standstill && weather.flash > 0) {weather.flash = weather.bolt = 0; app['applyClimate'](0);}
    if (this.lent) app.habitat.daylight.shadow.needsUpdate = true;
  }
  private lend(now: boolean, flash: number, dark: number) {
    const l = this.app.habitat.daylight, {strike} = this.app.weather, {camera} = l.shadow, {moonlit} = this.app.night;
    // (Should dusk or dawn come in that very moment, the night has set the lamp up anew, and what was kept is out of date.)
    if (this.lent && this.lent.moonlit !== moonlit) this.lent = null;
    const was = this.lent;
    if (now) {
      this.lent ??= {moonlit, at: l.position.clone(), to: l.target.position.clone(), color: l.color.clone(), angle: l.angle, penumbra: l.penumbra, decay: l.decay, near: camera.near, far: camera.far, focus: l.shadow.focus};
      l.position.set(strike.x * .96, TANK.h - .075, -TANK.d / 2 + .05); l.target.position.set(strike.x * .45, .02, .30); l.color.copy(SPARK); l.intensity = 5.2 * flash;
      l.angle = 1.05; l.penumbra = .75; l.decay = 2; camera.near = .03; camera.far = 2; l.shadow.focus = 1;
    } else {
      l.intensity *= Math.max(0, 1 - dark * 1.15); if (!was) return;
      l.position.copy(was.at); l.target.position.copy(was.to); l.color.copy(was.color); l.angle = was.angle; l.penumbra = was.penumbra; l.decay = was.decay; camera.near = was.near; camera.far = was.far; l.shadow.focus = was.focus; l.shadow.needsUpdate = true; this.lent = null;
    }
    camera.updateProjectionMatrix(); l.target.updateMatrixWorld();
  }
}
const SPARK = new THREE.Color(0xc4d6ff), EMBER = new THREE.Color(0xff9d4a);
