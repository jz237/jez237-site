import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Feature} from './Tools';
import {skyUniforms} from './Weather';
import {MOON, moonFace, starField} from './NightSky';
import {ridgeTexture} from './Skyline';
import {plantLightStrength} from './DesertPlants';
import {mulberry32} from './Textures';

const {smoothstep, smootherstep, lerp, clamp} = THREE.MathUtils;

/** How far the lamps are up (0..1) at this hour. They go down from about 17.3 to 18 h and come up again from 6 h. */
export const lampsAt = (hours: number) => smoothstep(Math.sin((hours - 6) / 12 * Math.PI), 0, .18);

/** What the sky does at an hour (0..24). Evening and morning mirror each other, but for the moon and the colour of the glow. */
export function skyAt(hours: number) {
  const late = Math.abs((hours % 24 + 24) % 24 - 12), evening = hours % 24 >= 12;
  return {
    /** From the last of the day's sky (0) to the night's own (1). */
    deep: smoothstep(late, 5.85, 7.35),
    /** What is left of the sun behind the ridge: rises as the lamps go and is gone two hours later. */
    glow: smoothstep(late, 5.3, 6.0) * (1 - smootherstep(late, 6.3, 8.1)),
    stars: smoothstep(late, 6.6, 8.3),
    /** 0: behind the ridge; 1: at its place. It stands there until the morning pales it. */
    risen: evening ? smootherstep(late, 6.5, 8.5) : 1,
    /** How much of its light falls into the case. Never while a lamp is on: the moon borrows their light and its shadows. */
    moon: evening ? smootherstep(late, 6.6, 8.6) : smoothstep(late, 6.15, 7.4),
    evening,
  };
}

/** Which way the moonlight comes from: where the moon stands in the picture, as far as that can be said of a picture; higher, so that shadows end within the case,
 * and a little less from behind, so that the sleeper in the doorway of the hide gets some of it. */
export const MOONLIGHT = new THREE.Vector3(.92, .52, -.13).normalize();
/** A little light of the night comes in from the room too, through the front glass: the sleeper lies with its back to it. */
const WINDOW = new THREE.Vector3(-.42, .44, .80).normalize();
const BEYOND = new THREE.Color().setRGB(52 / 255, 54 / 255, 51 / 255);
const MIDDLE = new THREE.Vector3(0, .12, 0);
const COLOUR = {moon: new THREE.Color(.74, .86, 1), window: new THREE.Color(.62, .78, 1), night: new THREE.Color(0x7f9fd6), glow: new THREE.Color(1, .66, .56)};

/** The sky's colours (as light): at the top and over the ridge, while the glow lasts and when it is night. */
const SKY = {
  dusk: [new THREE.Color(.060, .085, .190), new THREE.Color(.200, .120, .150)],
  night: [new THREE.Color(.0165, .0270, .0620), new THREE.Color(.0420, .0560, .0960)],
  evening: [new THREE.Color(1.05, .37, .085), new THREE.Color(.34, .105, .150)],
  morning: [new THREE.Color(1.00, .47, .20), new THREE.Color(.34, .150, .190)],
};

/** How long an hour takes (s) while night falls: most of the time is given to the dusk, which is what there is to see. */
const slow = (hours: number) => {const late = Math.abs((hours % 24 + 24) % 24 - 12); return .17 * 14 ** (smoothstep(late, 3.2, 5.7) * (1 - smoothstep(late, 7.5, 9.6)));};
/** Where "Nightfall" and "Daybreak" lead to. */
export const NIGHT = 21.6, DAY = 9;

/** One step of the glide through the hours; `t` is how long it has been going on. Null once it is there. */
export function glideHours(hours: number, goal: number, t: number, dt: number, calm = false): number | null {
  const left = ((goal - hours) % 24 + 24) % 24; if (left < .004 || left > 23.9) return null;
  // It starts softly and comes to rest softly.
  const rate = smoothstep(t, -.15, .8) * Math.min(1, left / .9 + .06) / slow(hours) / (calm ? 1.7 : 1);
  return Math.min(left, rate * dt) >= left ? null : (hours + rate * dt) % 24;
}

interface Soft {ambient: THREE.HemisphereLight; fill: THREE.DirectionalLight; rim: THREE.DirectionalLight}
/** How a spotlight is set up as a lamp, to be given back in the morning. */
interface Setting {position: THREE.Vector3; target: THREE.Vector3; color: THREE.Color; angle: number; penumbra: number; decay: number; distance: number; near: number; far: number; bias: number; normalBias: number; radius: number; focus: number}
const settingOf = (l: THREE.SpotLight): Setting => ({position: l.position.clone(), target: l.target.position.clone(), color: l.color.clone(), angle: l.angle, penumbra: l.penumbra, decay: l.decay, distance: l.distance,
  near: l.shadow.camera.near, far: l.shadow.camera.far, bias: l.shadow.bias, normalBias: l.shadow.normalBias, radius: l.shadow.radius, focus: l.shadow.focus});
function setUp(l: THREE.SpotLight, s: Setting) {
  l.position.copy(s.position); l.target.position.copy(s.target); l.color.copy(s.color); l.angle = s.angle; l.penumbra = s.penumbra; l.decay = s.decay; l.distance = s.distance;
  const {shadow} = l; shadow.camera.near = s.near; shadow.camera.far = s.far; shadow.bias = s.bias; shadow.normalBias = s.normalBias; shadow.radius = s.radius; shadow.focus = s.focus; shadow.camera.updateProjectionMatrix();
  l.updateMatrixWorld(); l.target.updateMatrixWorld();
}
/** Light from so far away that its rays run nearly side by side. Beyond the case it fades out so slowly that nobody sees the edge of a beam on the table or the wall;
 * the shadows can be drawn less wide (`focus`). */
const fromAfar = (from: THREE.Vector3, color: THREE.Color, radius: number, focus = 1): Setting => ({position: from.clone().multiplyScalar(7).add(MIDDLE), target: MIDDLE.clone(), color, angle: .30, penumbra: .55, decay: 0, distance: 0,
  near: 4.5, far: 9.5, bias: -.0003, normalBias: .0016, radius, focus});

/**
 * The night: moon, stars and afterglow in the picture behind the case, moonlight
 * in it, and a way to get there. No lamp is added for it, since that would make
 * every shader anew: the two lamps that are off at night throw the moonlight,
 * with their shadows, and change over only in the dark.
 */
export class Night implements Feature {
  /** The two lamps are the moon just now. */
  moonlit = false;
  private lamps: {light: THREE.SpotLight; day: Setting; night: Setting}[];
  private bulbs: THREE.Color[];
  private field: THREE.Points | null = null; private sheet: THREE.Object3D | null = null;
  private made = false;
  /** What throws a shadow in lamplight only. */
  private above: THREE.Object3D[] = [];
  private going: {to: number; t: number} | null = null;
  private still = matchMedia('(prefers-reduced-motion:reduce)');
  private dice = mulberry32(Date.now() & 0xffff); private falls = 14; private fall = {t: 9, took: 1, s: 0, y: 0, lean: 0, far: 0};
  private named = ''; private seen = false; private day = 0;

  constructor(private app: DesertTerrarium) {
    const {habitat, tools, ahead} = app;
    this.lamps = [{light: habitat.warm, day: settingOf(habitat.warm), night: fromAfar(MOONLIGHT, COLOUR.moon, 1.7, .215 / .30)},
      {light: habitat.daylight, day: settingOf(habitat.daylight), night: fromAfar(WINDOW, COLOUR.window, 1.7)}];
    this.bulbs = habitat.bulbs.map(b => b.color.clone());
    this.sheet = habitat.group.getObjectByName('printed-backdrop') ?? null;
    // By day the film keeps the lamps' light in; the moon shines in from behind it. And the shadows of the frame and the lamps, which hang over
    // everything, would lie across the sand as bars and blots that nobody could explain.
    habitat.group.traverse(o => {if (o instanceof THREE.Mesh && o.castShadow && (o === this.sheet || o.name === 'frame' || o.getWorldPosition(new THREE.Vector3()).y > .60)) this.above.push(o);});
    if (this.sheet) {this.field = starField(); this.field.visible = false; habitat.group.add(this.field);}
    tools.add({id: 'nightfall', group: 'view', label: 'Nightfall', key: 'D', act: () => this.turn()});
    // Whoever takes the slider, or lets the day run, has the hours in hand.
    for (const [id, event] of [['hours', 'input'], ['hours', 'pointerdown'], ['play', 'click']] as const) document.getElementById(id)?.addEventListener(event, () => {this.going = null;});
    ahead.add(() => this.make());
  }

  /** The moon's face and the skyline, before they are first needed. */
  private make() {
    if (this.made) return; this.made = true;
    skyUniforms.uRidge.value ??= ridgeTexture(); skyUniforms.uMoonFace.value = moonFace();
  }

  /** It is night, or will be in a moment. (In the afterglow the stars are still to come.) */
  get dark() {
    if (this.going) return this.going.to === NIGHT;
    const sky = skyAt(this.app.hours); return lampsAt(this.app.hours) < .1 && !(sky.evening && sky.stars < .5);
  }
  /** For those who have not found it. */
  get hint() {return !this.seen && this.day > 150 ? ' · for the stars: View, then Nightfall' : '';}

  /** Lets night fall, or the day begin; once more: the other way again. */
  turn() {
    const {app} = this, to = this.dark ? DAY : NIGHT, asleep = app.brain.mode === 'sleep';
    this.make(); this.going = {to, t: 0}; this.name();
    app.say(to === NIGHT ? 'The sun goes down, and the lamps with it. The dragon looks for its sleeping place.' : asleep ? 'A new day. The lamps come on, and the dragon wakes as it gets light.' : 'A new day. The lamps come on again.');
  }
  private name() {
    const word = this.dark ? 'Daybreak' : 'Nightfall'; if (word === this.named) return;
    const b = document.getElementById('tool-nightfall'); if (!b?.firstChild) return;
    this.named = b.firstChild.nodeValue = word;
  }

  /** The faint light from the room has shadows that nobody follows with their eyes: a third of the pictures is enough to draw them for. */
  draw() {const {shadow} = this.lamps[1].light; shadow.autoUpdate = !this.moonlit; if (this.moonlit && ++this.turnOf % 3 === 0) shadow.needsUpdate = true;}
  private turnOf = 0;

  before(dt: number) {
    const {app, going} = this, real = dt / app.pace; this.name();
    if (lampsAt(app.hours) < .1) this.seen = true; else this.day += real;
    if (going) {
      going.t += real; const next = glideHours(app.hours, going.to, going.t, real, this.still.matches);
      app.hours = next ?? going.to; if (next === null) this.going = null;
      const h = Math.floor(app.hours), m = Math.floor((app.hours - h) * 60), clock = document.getElementById('time'), slider = document.getElementById('hours') as HTMLInputElement | null;
      if (clock) clock.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; if (slider) slider.value = String(app.hours);
    }
    this.shoot(real);
  }

  /** A shooting star now and then: the first soon after dark, the others rarely. */
  private shoot(dt: number) {
    const {fall, dice} = this, at = skyUniforms.uFall.value, light = skyUniforms.uFallLight;
    if (fall.t < fall.took) {
      fall.t += dt; const k = clamp(fall.t / fall.took, 0, 1), head = fall.far * k, tail = fall.far * Math.max(0, k - .34 - .2 * k);
      at.set(fall.s + Math.cos(fall.lean) * head, fall.y - Math.sin(fall.lean) * Math.abs(head), fall.s + Math.cos(fall.lean) * tail, fall.y - Math.sin(fall.lean) * Math.abs(tail));
      light.value = k < 1 ? smoothstep(k, 0, .25) * (1 - smoothstep(k, .6, 1)) : 0; return;
    }
    if (skyUniforms.uStars.value < .97 || this.still.matches || (this.falls -= dt) > 0) return;
    this.falls = 45 + dice() * 90;
    Object.assign(fall, {t: 0, took: .45 + dice() * .5, s: -.75 + dice() * 1.35, y: .585 + dice() * .09, lean: dice() < .5 ? .20 + dice() * .35 : Math.PI - .20 - dice() * .35, far: .16 + dice() * .20});
  }

  /** The night's share of applyClimate. `daylight`: how far the lamps are up. By day it touches nothing. */
  light(daylight: number, {ambient, fill, rim}: Soft) {
    const {app} = this, {scene, habitat} = app, u = skyUniforms, night = daylight < 1, dark = daylight <= 0;
    if (dark !== this.moonlit) {
      this.moonlit = dark; this.lamps[1].light.shadow.needsUpdate = true; for (const l of this.lamps) setUp(l.light, dark ? l.night : l.day);
      for (const o of this.above) o.castShadow = !dark;
    }
    habitat.bulbs.forEach((m, i) => m.color.copy(this.bulbs[i]).multiplyScalar(.10 + .90 * daylight));
    app.view.evening = night && !this.still.matches ? skyAt(app.hours).deep : 0;
    // What is to be seen past the end of the room's wall is as dark as that.
    app.post.beyond.copy(BEYOND).multiplyScalar(lerp(.16, 1, daylight));
    app.post.settings.night = 0; if (this.field) this.field.visible = false; u.uStars.value = 0;
    if (!night) return;
    this.make();
    const sky = skyAt(app.hours), {deep, glow} = sky, clear = 1 - app.weather.cloud, moon = dark ? sky.moon * clear : 0;
    // The sky.
    u.uDeep.value = deep; u.uStars.value = sky.stars; if (this.field) this.field.visible = sky.stars > 0 && app.weather.cloud < 1;
    u.uZenith.value.copy(SKY.dusk[0]).lerp(SKY.night[0], deep); u.uLow.value.copy(SKY.dusk[1]).lerp(SKY.night[1], deep);
    const hot = sky.evening ? SKY.evening : SKY.morning; u.uGlow.value.copy(hot[0]).multiplyScalar(glow); u.uRose.value.copy(hot[1]).multiplyScalar(glow);
    u.uMoon.value.set(MOON.s + (1 - sky.risen) * -.035, lerp(MOON.under, MOON.y, sky.risen), MOON.r, sky.evening ? smoothstep(sky.risen, 0, .25) : smoothstep(sky.deep, 0, .7));
    u.uTwinkle.value = this.still.matches ? 0 : 1;
    // The afterglow is the only light while the lamps are out and the moon is not up yet.
    ambient.intensity += .62 * glow * clear; ambient.color.lerp(COLOUR.glow, .42 * glow);
    if (!dark) return;
    // The light in the case. Eyes used to the dark: pale and clear where the moon falls, and the shadows not quite black.
    const [key, soft] = this.lamps, dusk = 1 - sky.moon;
    key.light.intensity = 3.1 * moon; soft.light.intensity = 1.0 * moon;
    plantLightStrength.value = .22 * moon;
    ambient.color.lerp(COLOUR.night, sky.moon);
    ambient.intensity = lerp(ambient.intensity, .40, sky.moon) * (1 - .35 * app.weather.cloud);
    rim.intensity *= .15 + .85 * dusk; fill.intensity += .06 * sky.moon; scene.environmentIntensity = lerp(scene.environmentIntensity, .10, sky.moon);
    app.post.settings.night = sky.moon;
  }
}
